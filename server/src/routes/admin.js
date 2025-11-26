const express = require('express');
const authenticate = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');
const { User, sanitizeUser } = require('../models/User');

const router = express.Router();
const ALLOWED_ROLES = ['user', 'company', 'admin'];

router.get('/users', authenticate, requireRole('admin'), async (req, res) => {
  const { role, includeBlocked } = req.query || {};
  const filter = {};
  if (role && ALLOWED_ROLES.includes(role.toString().toLowerCase())) {
    filter.role = role.toString().toLowerCase();

    
  }
  if (!includeBlocked || includeBlocked === 'false') {
    filter.isBlocked = { $ne: true };
  }

  const users = await User.find(filter).sort({ createdAt: -1 }).lean();
  return res.json({ users: users.map(sanitizeUser) });
});

router.patch(
  '/users/:id/role',
  authenticate,
  requireRole('admin'),
  async (req, res) => {
    const { role } = req.body || {};
    const normalizedRole = role?.toString().toLowerCase();

    if (!ALLOWED_ROLES.includes(normalizedRole)) {
      return res
        .status(400)
        .json({ error: 'Invalid role. Allowed roles are user, company, or admin.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    user.role = normalizedRole;
    await user.save();

    return res.json({ user: sanitizeUser(user) });
  }
);

module.exports = router;

router.patch(
  '/users/:id/block',
  authenticate,
  requireRole('admin'),
  async (req, res) => {
    const { blocked } = req.body || {};
    const isBlocked = blocked === true || blocked === 'true';

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBlocked },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    return res.json({ user: sanitizeUser(user) });
  }
);
