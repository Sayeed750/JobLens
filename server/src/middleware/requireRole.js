const { User } = require('../models/User');

const requireRole = (...roles) => {
  return async (req, res, next) => {
    if (!req.user?.id) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    let role = req.user.role;
    if (!role) {
      const user = await User.findById(req.user.id).select('role').lean();
      if (!user) {
        return res.status(401).json({ error: 'User not found' });
      }
      role = user.role || 'user';
      req.user.role = role;
    }

    if (!roles.includes(role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    return next();
  };
};

module.exports = requireRole;
