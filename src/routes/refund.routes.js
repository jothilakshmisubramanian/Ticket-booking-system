const express = require('express');
const refundController = require('../controllers/refund.controller');
const { authenticate, authorizeRoles } = require('../middlewares/auth.middleware');
const {
  PATTERNS,
  validateBody,
  validateParams,
  validateQuery
} = require('../middlewares/validation.middleware');

const router = express.Router();

const refundQuerySchema = {
  status: {
    required: false,
    pattern: PATTERNS.refundStatus,
    message: 'status must be PENDING, APPROVED, or REJECTED'
  }
};

const refundIdParamSchema = {
  id: {
    required: true,
    pattern: PATTERNS.id,
    message: 'id must contain only alphanumeric characters and hyphens'
  }
};

const processRefundSchema = {
  decision: {
    required: true,
    pattern: PATTERNS.refundDecision,
    message: 'decision must be APPROVED or REJECTED'
  },
  remarks: {
    required: false,
    pattern: PATTERNS.remarks,
    message: 'remarks must be between 2 and 300 characters'
  }
};

router.get(
  '/my',
  authenticate,
  authorizeRoles('customer'),
  refundController.getMyRefunds
);

router.get(
  '/',
  authenticate,
  authorizeRoles('admin'),
  validateQuery(refundQuerySchema),
  refundController.getAllRefunds
);

router.patch(
  '/:id/process',
  authenticate,
  authorizeRoles('admin'),
  validateParams(refundIdParamSchema),
  validateBody(processRefundSchema),
  refundController.processRefund
);

module.exports = router;
