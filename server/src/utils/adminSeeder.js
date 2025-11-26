const bcrypt = require('bcryptjs');
const { User } = require('../models/User');

const DEFAULT_ADMIN_EMAIL = process.env.DEFAULT_ADMIN_EMAIL || 'admin@gmail.com';
const DEFAULT_ADMIN_PASSWORD = process.env.DEFAULT_ADMIN_PASSWORD || '11111111';

const seedDefaultAdmin = async () => {
  const existing = await User.findOne({ email: DEFAULT_ADMIN_EMAIL.toLowerCase() });
  if (existing) {
    return;
  }

  const passwordHash = await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 12);

  await User.create({
    name: 'Admin',
    email: DEFAULT_ADMIN_EMAIL.toLowerCase(),
    passwordHash,
    role: 'admin'
  });

  console.log(`Default admin created: ${DEFAULT_ADMIN_EMAIL}`);
};

module.exports = {
  seedDefaultAdmin
};
