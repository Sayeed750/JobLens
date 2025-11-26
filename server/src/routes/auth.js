const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authenticate = require('../middleware/auth');
const { User, sanitizeUser } = require('../models/User');

const router = express.Router();

const createToken = (user) =>
  jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

const REGISTERABLE_ROLES = ['user', 'company'];

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    }

    const normalizedEmail = email.toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: 'A user with that email already exists.' });
    }

    const normalizedRole = (role || 'user').toLowerCase();
    if (!REGISTERABLE_ROLES.includes(normalizedRole)) {
      return res.status(400).json({ error: 'Invalid role. Allowed roles are user or company.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const newUser = await User.create({
      name,
      email: normalizedEmail,
      passwordHash,
      role: normalizedRole
    });

    const token = createToken(newUser);

    return res.status(201).json({ token, user: sanitizeUser(newUser) });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ error: 'A user with that email already exists.' });
    }
    return res.status(500).json({ error: 'Failed to register user.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const normalizedEmail = email.toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (user.isBlocked) {
      return res.status(403).json({ error: 'Your account has been blocked. Contact support.' });
    }

    const passwordMatch = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (!user.role) {
      user.role = 'user';
      await user.save();
    }

    const token = createToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to sign in.' });
  }
});

router.get('/profile', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load profile.' });
  }
});

module.exports = router;
