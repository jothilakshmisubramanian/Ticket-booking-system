const express = require('express');
const trainController = require('../controllers/train.controller');
const { authenticate, authorizeRoles } = require('../middlewares/auth.middleware');
const {
  PATTERNS,
  isValidCalendarDate,
  validateBody,
  validateParams,
  validateQuery
} = require('../middlewares/validation.middleware');

const router = express.Router();

const trainIdParamSchema = {
  id: {
    required: true,
    pattern: PATTERNS.id,
    message: 'id must contain only alphanumeric characters and hyphens'
  }
};

const searchTrainQuerySchema = {
  source: {
    required: false,
    pattern: PATTERNS.station,
    message: 'source must contain letters, spaces, or hyphens (2-50 chars)'
  },
  destination: {
    required: false,
    pattern: PATTERNS.station,
    message: 'destination must contain letters, spaces, or hyphens (2-50 chars)'
  },
  travelDate: {
    required: false,
    pattern: PATTERNS.date,
    validate: isValidCalendarDate,
    message: 'travelDate must be a valid YYYY-MM-DD calendar date'
  },
  status: {
    required: false,
    pattern: PATTERNS.trainStatus,
    message: 'status must be ACTIVE or INACTIVE'
  }
};

const getTrainQuerySchema = {
  travelDate: {
    required: false,
    pattern: PATTERNS.date,
    validate: isValidCalendarDate,
    message: 'travelDate must be a valid YYYY-MM-DD calendar date'
  }
};

const createTrainSchema = {
  trainNumber: {
    required: true,
    pattern: PATTERNS.trainNumber,
    message: 'trainNumber must be exactly 5 digits'
  },
  name: {
    required: true,
    pattern: PATTERNS.station,
    message: 'name must contain letters, spaces, or hyphens (2-50 chars)'
  },
  source: {
    required: true,
    pattern: PATTERNS.station,
    message: 'source must contain letters, spaces, or hyphens (2-50 chars)'
  },
  destination: {
    required: true,
    pattern: PATTERNS.station,
    message: 'destination must contain letters, spaces, or hyphens (2-50 chars)'
  },
  departureTime: {
    required: true,
    pattern: PATTERNS.time,
    message: 'departureTime must be in 24-hour HH:mm format'
  },
  arrivalTime: {
    required: true,
    pattern: PATTERNS.time,
    message: 'arrivalTime must be in 24-hour HH:mm format'
  },
  runningDays: {
    required: false,
    type: 'array',
    minItems: 1,
    maxItems: 7,
    itemPattern: PATTERNS.runningDay,
    itemCoerce: 'int',
    itemMessage: 'runningDays items must be integers between 0 and 6'
  },
  totalSeats: {
    required: true,
    pattern: PATTERNS.positiveInt,
    coerce: 'int',
    message: 'totalSeats must be a positive integer'
  },
  farePerSeat: {
    required: true,
    pattern: PATTERNS.fare,
    coerce: 'float',
    message: 'farePerSeat must be a positive number'
  },
  status: {
    required: false,
    pattern: PATTERNS.trainStatus,
    message: 'status must be ACTIVE or INACTIVE'
  }
};

const updateTrainSchema = {
  trainNumber: {
    required: false,
    pattern: PATTERNS.trainNumber,
    message: 'trainNumber must be exactly 5 digits'
  },
  name: {
    required: false,
    pattern: PATTERNS.station,
    message: 'name must contain letters, spaces, or hyphens (2-50 chars)'
  },
  source: {
    required: false,
    pattern: PATTERNS.station,
    message: 'source must contain letters, spaces, or hyphens (2-50 chars)'
  },
  destination: {
    required: false,
    pattern: PATTERNS.station,
    message: 'destination must contain letters, spaces, or hyphens (2-50 chars)'
  },
  departureTime: {
    required: false,
    pattern: PATTERNS.time,
    message: 'departureTime must be in 24-hour HH:mm format'
  },
  arrivalTime: {
    required: false,
    pattern: PATTERNS.time,
    message: 'arrivalTime must be in 24-hour HH:mm format'
  },
  runningDays: {
    required: false,
    type: 'array',
    minItems: 1,
    maxItems: 7,
    itemPattern: PATTERNS.runningDay,
    itemCoerce: 'int',
    itemMessage: 'runningDays items must be integers between 0 and 6'
  },
  totalSeats: {
    required: false,
    pattern: PATTERNS.positiveInt,
    coerce: 'int',
    message: 'totalSeats must be a positive integer'
  },
  farePerSeat: {
    required: false,
    pattern: PATTERNS.fare,
    coerce: 'float',
    message: 'farePerSeat must be a positive number'
  },
  status: {
    required: false,
    pattern: PATTERNS.trainStatus,
    message: 'status must be ACTIVE or INACTIVE'
  }
};

router.get(
  '/',
  authenticate,
  authorizeRoles('customer', 'admin'),
  validateQuery(searchTrainQuerySchema),
  trainController.searchTrains
);

router.get(
  '/:id',
  authenticate,
  authorizeRoles('customer', 'admin'),
  validateParams(trainIdParamSchema),
  validateQuery(getTrainQuerySchema),
  trainController.getTrainById
);

router.post(
  '/',
  authenticate,
  authorizeRoles('admin'),
  validateBody(createTrainSchema),
  trainController.createTrain
);

router.put(
  '/:id',
  authenticate,
  authorizeRoles('admin'),
  validateParams(trainIdParamSchema),
  validateBody(updateTrainSchema),
  trainController.updateTrain
);

router.delete(
  '/:id',
  authenticate,
  authorizeRoles('admin'),
  validateParams(trainIdParamSchema),
  trainController.deleteTrain
);

module.exports = router;
