const express = require('express');
const Project = require('../models/Project');
const { requireAuth, requireRole } = require('../middleware/auth');
const { ok } = require('../utils/validation');

const router = express.Router();
router.use(requireAuth);

function projectResponse(project) {
  return {
    id: String(project._id),
    organization_id: String(project.organizationId),
    name: project.name,
    description: project.description,
    created_by: String(project.createdBy),
    created_at: project.created_at,
  };
}

router.get('/', async (req, res) => {
  const projects = await Project.find({
    organizationId: req.user.orgId,
  }).sort({ created_at: -1 });

  return res.json({
    data: projects.map(projectResponse),
  });
});

router.post(
  '/',
  requireRole('ADMIN', 'MANAGER'),
  async (req, res) => {
    const { name, description } = req.body;

    ok(name, 'name is required');

    const created = await Project.create({
      organizationId: req.user.orgId,
      name,
      description: description || null,
      createdBy: req.user.sub,
    });

    return res.status(201).json(projectResponse(created));
  }
);

module.exports = router;