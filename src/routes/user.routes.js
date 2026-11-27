const express = require('express');
const userController = require('../controllers/user.controller');
const { authenticate, authorizeRoles } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get(
  '/profile',
  authenticate,
  authorizeRoles('customer', 'admin'),
  userController.getProfile
);

module.exports = router;
