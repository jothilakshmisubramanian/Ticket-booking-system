const express = require('express');
const announcementController = require('../controllers/announcement.controller');
const { authenticate, authorizeRoles } = require('../middlewares/auth.middleware');
const {
  PATTERNS,
  validateBody,
  validateParams,
  validateQuery
} = require('../middlewares/validation.middleware');

const router = express.Router();

const announcementQuerySchema = {
  trainId: {
    required: false,
    pattern: PATTERNS.id,
    message: 'trainId must contain only alphanumeric characters and hyphens'
  }
};

const announcementIdParamSchema = {
  id: {
    required: true,
    pattern: PATTERNS.id,
    message: 'id must contain only alphanumeric characters and hyphens'
  }
};

const createAnnouncementSchema = {
  title: {
    required: true,
    pattern: PATTERNS.title,
    message: 'title must be between 3 and 120 characters'
  },
  message: {
    required: true,
    pattern: PATTERNS.message,
    message: 'message must be between 3 and 1000 characters'
  },
  trainId: {
    required: false,
    pattern: PATTERNS.id,
    message: 'trainId must contain only alphanumeric characters and hyphens'
  }
};

const updateAnnouncementSchema = {
  title: {
    required: false,
    pattern: PATTERNS.title,
    message: 'title must be between 3 and 120 characters'
  },
  message: {
    required: false,
    pattern: PATTERNS.message,
    message: 'message must be between 3 and 1000 characters'
  },
  trainId: {
    required: false,
    pattern: PATTERNS.id,
    message: 'trainId must contain only alphanumeric characters and hyphens'
  }
};

router.get(
  '/',
  validateQuery(announcementQuerySchema),
  announcementController.getAnnouncements
);

router.post(
  '/',
  authenticate,
  authorizeRoles('admin'),
  validateBody(createAnnouncementSchema),
  announcementController.createAnnouncement
);

router.put(
  '/:id',
  authenticate,
  authorizeRoles('admin'),
  validateParams(announcementIdParamSchema),
  validateBody(updateAnnouncementSchema),
  announcementController.updateAnnouncement
);

router.delete(
  '/:id',
  authenticate,
  authorizeRoles('admin'),
  validateParams(announcementIdParamSchema),
  announcementController.deleteAnnouncement
);

module.exports = router;
