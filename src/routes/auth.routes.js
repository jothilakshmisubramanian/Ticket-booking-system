const express = require('express');
const authSecurity = require('../security/auth.security');
const { PATTERNS, validateBody } = require('../middlewares/validation.middleware');

const router = express.Router();

const registerSchema = {
  name: {
    required: true,
    pattern: PATTERNS.name,
    message: 'name must contain only letters and spaces (2-50 chars)'
  },
  email: {
    required: true,
    pattern: PATTERNS.email,
    message: 'email must be a valid email address'
  },
  phone: {
    required: true,
    pattern: PATTERNS.phone,
    message: 'phone must be a 10-digit Indian mobile number starting with 6-9'
  },
  password: {
    required: true,
    pattern: PATTERNS.password,
    message: 'password must be at least 8 chars and include uppercase, lowercase, digit, and special character'
  },
  role: {
    required: false,
    pattern: PATTERNS.role,
    message: 'role must be customer or admin'
  },
  adminKey: {
    required: false,
    pattern: PATTERNS.adminKey,
    message: 'adminKey format is invalid'
  }
};

const loginSchema = {
  email: {
    required: true,
    pattern: PATTERNS.email,
    message: 'email must be a valid email address'
  },
  password: {
    required: true,
    pattern: /^.{1,100}$/,
    message: 'password is required'
  }
};

router.post('/register', validateBody(registerSchema), authSecurity.register);
router.post('/login', validateBody(loginSchema), authSecurity.login);

module.exports = router;
