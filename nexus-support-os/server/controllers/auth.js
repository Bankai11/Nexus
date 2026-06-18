const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

/**
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }

    // Password strength check
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }

    // Check if user already exists
    const checkUser = await db.query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
    if (checkUser.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'Email is already registered.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Assign admin role if email is admin@nexus.os
    const role = email.toLowerCase() === 'admin@nexus.os' ? 'admin' : 'user';

    // Save user
    const newUser = await db.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, created_at',
      [name, email.toLowerCase(), passwordHash, role]
    );

    // Write audit log
    await db.query(
      'INSERT INTO logs (action, details) VALUES ($1, $2)',
      ['USER_REGISTER', `Registered user: ${email} (${role})`]
    );

    // Return success
    return res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      user: newUser.rows[0]
    });

  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please enter email and password.' });
    }

    // Find user
    const userQuery = await db.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    if (userQuery.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid email or password.' });
    }

    const user = userQuery.rows[0];

    // Check password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid email or password.' });
    }

    // Sign JWT
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || 'nexus_secret_key_2026_soc',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // Write audit log
    await db.query(
      'INSERT INTO logs (action, details) VALUES ($1, $2)',
      ['USER_LOGIN', `Logged in user: ${email}`]
    );

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        created_at: user.created_at
      }
    });

  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/auth/profile
 */
const getProfile = async (req, res, next) => {
  try {
    // req.user is bound by verifyToken middleware
    return res.status(200).json({
      success: true,
      user: req.user
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/users
 * Retrieve list of all users and admin/agents (restricted to admin)
 */
const getUsers = async (req, res, next) => {
  try {
    const allUsersQuery = await db.query(
      'SELECT id, name, email, role, created_at FROM users ORDER BY name ASC'
    );
    return res.status(200).json({
      success: true,
      users: allUsersQuery.rows
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getProfile, getUsers };
