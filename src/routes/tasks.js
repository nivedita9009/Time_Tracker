const express = require('express');
const AppError = require('../utils/appError');
const { isFutureDate, ok } = require('../utils/validation');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateTransition } = require('../services/taskStatusService');
const {
  listKey,
  getCached,
  setCached,
  invalidateOrgTaskCache
} = require('../services/cacheService');

const Task = require('../models/Task');
const Project = require('../models/Project');
const User = require('../models/User');

const router = express.Router();

router.use(requireAuth);

function taskResponse(task) {
  return {
    id: String(task._id),
    organization_id: String(task.organizationId),
    project_id: String(task.projectId),
    title: task.title,
    description: task.description,
    priority: task.priority,
    status: task.status,
    assignee_id: String(task.assigneeId),
    due_date: task.dueDate,
    created_by: String(task.createdBy),
    created_at: task.created_at,
    updated_at: task.updated_at
  };
}

// GET TASKS
router.get('/', async (req, res) => {
  const page = Math.max(Number(req.query.page || 1), 1);
  const limit = Math.min(Math.max(Number(req.query.limit || 10), 1), 100);

  const { status, priority, assignee } = req.query;

  const cacheKey = listKey(req.user.orgId, {
    requester: req.user.sub,
    assignee,
    status,
    priority,
    page,
    limit
  });

  const cached = await getCached(cacheKey);

  if (cached) {
    return res.json({ ...cached, cached: true });
  }

  const filter = { organizationId: req.user.orgId };

  if (req.user.role === 'MEMBER') {
    filter.assigneeId = req.user.sub;
  } else if (assignee) {
    filter.assigneeId = assignee;
  }

  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  const tasks = await Task.find(filter)
    .sort({ created_at: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const payload = {
    page,
    limit,
    data: tasks.map(taskResponse)
  };

  await setCached(req.user.orgId, cacheKey, payload);

  return res.json({
    ...payload,
    cached: false
  });
});

// CREATE TASK
router.post(
  '/',
  requireRole('ADMIN', 'MANAGER', 'MEMBER'),
  async (req, res) => {
    const {
      project_id,
      title,
      description,
      priority,
      assignee_id,
      due_date
    } = req.body;

    ok(
      project_id && title && assignee_id,
      'project_id, title and assignee_id are required'
    );

    if (due_date && !isFutureDate(due_date)) {
      throw new AppError(
        400,
        'VALIDATION_ERROR',
        'due_date must be a future date'
      );
    }

    const project = await Project.findOne({
      _id: project_id,
      organizationId: req.user.orgId
    });

    if (!project) {
      throw new AppError(404, 'NOT_FOUND', 'Project not found');
    }

    const assignee = await User.findOne({
      _id: assignee_id,
      organizationId: req.user.orgId
    });

    if (!assignee) {
      throw new AppError(
        400,
        'VALIDATION_ERROR',
        'Assignee must belong to same organization'
      );
    }

    if (
      req.user.role === 'MEMBER' &&
      assignee_id !== req.user.sub
    ) {
      throw new AppError(
        403,
        'FORBIDDEN',
        'Members can only assign tasks to themselves'
      );
    }

    const created = await Task.create({
      organizationId: req.user.orgId,
      projectId: project_id,
      title,
      description: description || null,
      priority: priority || 'MEDIUM',
      assigneeId: assignee_id,
      dueDate: due_date || null,
      createdBy: req.user.sub
    });

    await invalidateOrgTaskCache(req.user.orgId);

    return res.status(201).json(taskResponse(created));
  }
);

// UPDATE STATUS
router.patch(
  '/:id/status',
  requireRole('ADMIN', 'MANAGER', 'MEMBER'),
  async (req, res) => {
    const { status } = req.body;

    ok(status, 'status is required');

    const task = await Task.findOne({
      _id: req.params.id,
      organizationId: req.user.orgId
    });

    if (!task) {
      throw new AppError(404, 'NOT_FOUND', 'Task not found');
    }

    const isManager =
      req.user.role === 'MANAGER' ||
      req.user.role === 'ADMIN';

    const isAssignee =
      String(task.assigneeId) === req.user.sub;

    if (!isManager && !isAssignee) {
      throw new AppError(
        403,
        'FORBIDDEN',
        'Only assignee or manager can advance task status'
      );
    }

    validateTransition(task.status, status);

    task.status = status;

    await task.save();

    await invalidateOrgTaskCache(req.user.orgId);

    return res.json(taskResponse(task));
  }
);

// UPDATE TASK
router.put(
  '/:id',
  requireRole('ADMIN', 'MANAGER', 'MEMBER'),
  async (req, res) => {
    const {
      title,
      description,
      priority,
      assignee_id,
      due_date
    } = req.body;

    const task = await Task.findOne({
      _id: req.params.id,
      organizationId: req.user.orgId
    });

    if (!task) {
      throw new AppError(404, 'NOT_FOUND', 'Task not found');
    }

    const isManager =
      req.user.role === 'MANAGER' ||
      req.user.role === 'ADMIN';

    const isAssignee =
      String(task.assigneeId) === req.user.sub;

    if (!isManager && !isAssignee) {
      throw new AppError(
        403,
        'FORBIDDEN',
        'Only assignee or manager can edit this task'
      );
    }

    if (due_date && !isFutureDate(due_date)) {
      throw new AppError(
        400,
        'VALIDATION_ERROR',
        'due_date must be a future date'
      );
    }

    if (assignee_id) {
      const assignee = await User.findOne({
        _id: assignee_id,
        organizationId: req.user.orgId
      });

      if (!assignee) {
        throw new AppError(
          400,
          'VALIDATION_ERROR',
          'Assignee must belong to same organization'
        );
      }

      task.assigneeId = assignee_id;
    }

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (priority !== undefined) task.priority = priority;
    if (due_date !== undefined) task.dueDate = due_date || null;

    await task.save();

    await invalidateOrgTaskCache(req.user.orgId);

    return res.json(taskResponse(task));
  }
);

// DELETE TASK
router.delete(
  '/:id',
  requireRole('ADMIN', 'MANAGER'),
  async (req, res) => {
    const deleted = await Task.findOneAndDelete({
      _id: req.params.id,
      organizationId: req.user.orgId
    });

    if (!deleted) {
      throw new AppError(404, 'NOT_FOUND', 'Task not found');
    }

    await invalidateOrgTaskCache(req.user.orgId);

    return res.status(204).send();
  }
);

module.exports = router;