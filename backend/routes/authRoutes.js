const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });

    if (mongoose.connection.readyState === 1) {
      const existing = await User.findOne({ email });
      if (existing) return res.status(400).json({ message: 'Email already in use' });

      const saltRounds = 10;
      const hashed = await bcrypt.hash(password, saltRounds);

      const user = new User({ name, email, password: hashed });
      await user.save();

      return res.status(201).json({ message: 'Account created' });
    }

    // Fallback: in-memory users when DB not available (development)
    global.__RW_USERS = global.__RW_USERS || [];
    if (global.__RW_USERS.find(u => u.email === email)) return res.status(400).json({ message: 'Email already in use' });
    const hashed = await bcrypt.hash(password, 10);
    const user = { id: `mem_${Date.now()}`, name, email, password: hashed, createdAt: new Date().toISOString() };
    global.__RW_USERS.push(user);
    return res.status(201).json({ message: 'Account created (in-memory)' });
  } catch (err) {
    console.error('Signup error', err);
    return res.status(500).json({ message: 'Error creating account' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Missing fields' });

    if (mongoose.connection.readyState === 1) {
      const user = await User.findOne({ email });
      if (!user) return res.status(401).json({ message: 'Invalid credentials' });

      const match = await bcrypt.compare(password, user.password);
      if (!match) return res.status(401).json({ message: 'Invalid credentials' });

      const payload = { id: user._id, name: user.name, email: user.email };
      const secret = process.env.JWT_SECRET || 'change_this_secret';
      const token = jwt.sign(payload, secret, { expiresIn: '7d' });

      return res.json({ token, user: payload });
    }

    // Fallback: in-memory users
    global.__RW_USERS = global.__RW_USERS || [];
    const user = global.__RW_USERS.find(u => u.email === email);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });
    const payload = { id: user.id, name: user.name, email: user.email };
    const secret = process.env.JWT_SECRET || 'change_this_secret';
    const token = jwt.sign(payload, secret, { expiresIn: '7d' });
    return res.json({ token, user: payload });
  } catch (err) {
    console.error('Login error', err);
    return res.status(500).json({ message: 'Error during login' });
  }
});

module.exports = router;
