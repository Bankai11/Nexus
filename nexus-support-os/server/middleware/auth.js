const jwt = require('jsonwebtoken');
const db = require('../config/db');

/**
 * Protect routes - verify valid JWT and bind user to request object
 */
const verifyToken = async (req, res, next) => {
  try {
    let token = req.header('Authorization');

    if (!token) {
      return res.status(401).json({ success: false, message: 'Authorization denied. No token provided.' });
    }

    // Handle Bearer <token> format
    if (token.startsWith('Bearer ')) {
      token = token.slice(7, token.length).trim();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'nexus_secret_key_2026_soc');
    
    // Check if user still exists in database
    const userQuery = await db.query('SELECT id, name, email, role FROM users WHERE id = $1', [decoded.id]);
    
    if (userQuery.rows.length === 0) {
      return res.status(401).json({ success: false, message: 'User session expired or user no longer exists.' });
    }

    req.user = userQuery.rows[0];
    next();
  } catch (err) {
    console.error('JWT Verification Error:', err.message);
    return res.status(401).json({ success: false, message: 'Session invalid or expired. Please login again.' });
  }
};

/**
 * Admin check - verify role is 'admin'
 */
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({ success: false, message: 'Access denied. Administrator privileges required.' });
  }
};

module.exports = { verifyToken, isAdmin };
