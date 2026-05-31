const express = require('express');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const {requireAuth, requireRole} = require('../middleware/auth');
const AppError = require('../utils/appError');
const {ok} = require('../utils/validation');
  
console.log({
  requireAuth,
  requireRole,
  
});
const router = express.Router();
router.use(requireAuth);

function userResponse(user) {
  return {
    id: String(user._id),
    organization_id: String(user.organizationId),
    name: user.name,
    email: user.email,
    role: user.role,
    created_at: user.created_at,
  };
}

router.get('/', requireRole('ADMIN'), async (req, res) => {
  const users = await User.find({ organizationId: req.user.orgId}).sort({created_at: -1 });
  return res.json({data: users.map(userResponse) });
});

router.post('/', requireRole('ADMIN'), async (req, res) => {
  const {name, email, password, role} = req.body;
  ok(name && email && password && role, 'name, email, password, role are required');

  if(!['ADMIN', 'MANAGER', 'MEMBER'].includes(role)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid role');
  }

  const normalizedEmail = email.toLowerCase();
  const existing = await User.findOne({email: normalizedEmail});
  if(existing) {
    throw new AppError(409, 'CONFLICT', 'Email already exists');
  }
  
  const hash = await bcrypt.hash(password, 10);
  const created = await User.create({
    organizationId: req.user.orgId,
    name,
    email: normalizedEmail,
    passwordHash: hash,
    role,
  });

  return res.status(201).json(userResponse(created));
});

module.exports = router;