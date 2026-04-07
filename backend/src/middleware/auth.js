const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ═══════════════════════════════════════════════════════════════════════════
// STANDARD AUTHENTICATION - Required
// ═══════════════════════════════════════════════════════════════════════════

exports.protect = async (req, res, next) => {
  let token;
  
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  
  if (!token) {
    return res.status(401).json({ 
      success: false, 
      message: 'Not authorized, no token provided' 
    });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = await User.findById(decoded.id).select('-password');
    
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: 'User not found' 
      });
    }
    
    next();
  } catch (err) {
    console.error('Auth error:', err.message);
    return res.status(401).json({ 
      success: false, 
      message: 'Token invalid or expired' 
    });
  }
};

// ═══════════════════════════════════════════════════════════════════════════
// OPTIONAL AUTHENTICATION - Works with or without token
// ═══════════════════════════════════════════════════════════════════════════

exports.optionalAuth = async (req, res, next) => {
  let token;
  
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  
  // If no token, continue without user (guest access)
  if (!token) {
    console.log('ℹ️ No token provided - continuing as guest');
    req.user = null;
    return next();
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = await User.findById(decoded.id).select('-password');
    
    if (!req.user) {
      console.log('⚠️ User not found for token - continuing as guest');
      req.user = null;
      return next();
    }
    
    console.log('✅ User authenticated:', req.user.email);
    next();
  } catch (err) {
    // Token invalid or expired - continue as guest
    console.log('⚠️ Token invalid/expired - continuing as guest:', err.message);
    req.user = null;
    next();
  }
};

// ═══════════════════════════════════════════════════════════════════════════
// ADMIN AUTHORIZATION - Must be logged in and admin role
// ═══════════════════════════════════════════════════════════════════════════

exports.admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  
  return res.status(403).json({ 
    success: false, 
    message: 'Admin access required' 
  });
};

// ═══════════════════════════════════════════════════════════════════════════
// CHECK IF USER IS AUTHENTICATED (doesn't fail, just sets flag)
// ═══════════════════════════════════════════════════════════════════════════

exports.checkAuth = async (req, res, next) => {
  req.isAuthenticated = false;
  
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  
  if (!token) {
    return next();
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = await User.findById(decoded.id).select('-password');
    
    if (req.user) {
      req.isAuthenticated = true;
    }
  } catch (err) {
    // Silent fail
  }
  
  next();
};

// ═══════════════════════════════════════════════════════════════════════════
// EXPORTS
// ═══════════════════════════════════════════════════════════════════════════

module.exports = {
  protect: exports.protect,
  optionalAuth: exports.optionalAuth,
  admin: exports.admin,
  checkAuth: exports.checkAuth,
};