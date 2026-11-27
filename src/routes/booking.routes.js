const express = require('express');
const bookingController = require('../controllers/booking.controller');
const { authenticate, authorizeRoles } = require('../middlewares/auth.middleware');
const {
  PATTERNS,
  isValidCalendarDate,
  validateBody,
  validateParams,
  validateQuery
} = require('../middlewares/validation.middleware');

const router = express.Router();

const createBookingSchema = {
  trainId: {
    required: true,
    pattern: PATTERNS.id,
    message: 'trainId must contain only alphanumeric characters and hyphens'
  },
  travelDate: {
    required: true,
    pattern: PATTERNS.date,
    validate: isValidCalendarDate,
    message: 'travelDate must be a valid YYYY-MM-DD calendar date'
  },
  passengers: {
    required: true,
    type: 'array',
    minItems: 1,
    maxItems: 10,
    itemSchema: {
      name: {
        required: true,
        pattern: PATTERNS.name,
        message: 'passenger name must contain only letters and spaces (2-50 chars)'
      },
      age: {
        required: true,
        pattern: PATTERNS.age,
        coerce: 'int',
        message: 'passenger age must be an integer between 1 and 120'
      },
      gender: {
        required: true,
        pattern: PATTERNS.gender,
        message: 'passenger gender must be M, F, O, MALE, FEMALE, or OTHER'
      },
      seatNumber: {
        required: false,
        pattern: PATTERNS.positiveInt,
        coerce: 'int',
        message: 'seatNumber must be a positive integer'
      }
    }
  }
};

const bookingIdParamSchema = {
  id: {
    required: true,
    pattern: PATTERNS.id,
    message: 'id must contain only alphanumeric characters and hyphens'
  }
};

const bookingPnrParamSchema = {
  pnr: {
    required: true,
    pattern: PATTERNS.pnr,
    message: 'pnr must be a 10-character alphanumeric code'
  }
};

const adminBookingQuerySchema = {
  trainId: {
    required: false,
    pattern: PATTERNS.id,
    message: 'trainId must contain only alphanumeric characters and hyphens'
  },
  userId: {
    required: false,
    pattern: PATTERNS.id,
    message: 'userId must contain only alphanumeric characters and hyphens'
  },
  status: {
    required: false,
    pattern: PATTERNS.bookingStatus,
    message: 'status must be CONFIRMED or CANCELLED'
  },
  travelDate: {
    required: false,
    pattern: PATTERNS.date,
    validate: isValidCalendarDate,
    message: 'travelDate must be a valid YYYY-MM-DD calendar date'
  }
};

router.post(
  '/',
  authenticate,
  authorizeRoles('customer'),
  validateBody(createBookingSchema),
  bookingController.createBooking
);

router.get(
  '/my',
  authenticate,
  authorizeRoles('customer'),
  bookingController.getMyBookings
);

router.get(
  '/pnr/:pnr',
  authenticate,
  authorizeRoles('customer', 'admin'),
  validateParams(bookingPnrParamSchema),
  bookingController.getBookingByPnr
);

router.get(
  '/',
  authenticate,
  authorizeRoles('admin'),
  validateQuery(adminBookingQuerySchema),
  bookingController.getAllBookings
);

router.patch(
  '/:id/cancel',
  authenticate,
  authorizeRoles('customer'),
  validateParams(bookingIdParamSchema),
  bookingController.cancelBooking
);

router.get(
  '/:id',
  authenticate,
  authorizeRoles('customer', 'admin'),
  validateParams(bookingIdParamSchema),
  bookingController.getBookingById
);

module.exports = router;
