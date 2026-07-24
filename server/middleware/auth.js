const jwt = require('jsonwebtoken');
const asyncHandler = require('./asyncHandler');
const ErrorResponse = require('../utils/errorResponse');
const Admin = require('../models/Admin');

// Protect routes - verifies JWT from Authorization header or httpOnly cookie
const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    return next(new ErrorResponse('Not authorized to access this route', 401));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await Admin.findById(decoded.id);

    if (!admin) {
      return next(new ErrorResponse('Admin belonging to this token no longer exists', 401));
    }

    req.admin = admin;
    next();
  } catch (err) {
    return next(new ErrorResponse('Not authorized, token failed or expired', 401));
  }
});

module.exports = { protect };
