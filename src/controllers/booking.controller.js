const bookingService = require('../services/booking.service');
const { sendSuccess } = require('../utils/response.utils');

const createBooking = (req, res, next) => {
  try {
    const booking = bookingService.createBooking(req.user.id, req.body);
    return sendSuccess(res, 201, 'Booking confirmed successfully', { booking });
  } catch (err) {
    return next(err);
  }
};

const getMyBookings = (req, res, next) => {
  try {
    const bookings = bookingService.getMyBookings(req.user.id);
    return sendSuccess(res, 200, 'Bookings fetched successfully', { bookings });
  } catch (err) {
    return next(err);
  }
};

const getBookingById = (req, res, next) => {
  try {
    const booking = bookingService.getBookingById(req.params.id, req.user);
    return sendSuccess(res, 200, 'Booking fetched successfully', { booking });
  } catch (err) {
    return next(err);
  }
};

const getBookingByPnr = (req, res, next) => {
  try {
    const booking = bookingService.getBookingByPnr(req.params.pnr, req.user);
    return sendSuccess(res, 200, 'Booking fetched successfully', { booking });
  } catch (err) {
    return next(err);
  }
};

const getAllBookings = (req, res, next) => {
  try {
    const bookings = bookingService.getAllBookings(req.query);
    return sendSuccess(res, 200, 'All bookings fetched successfully', { bookings });
  } catch (err) {
    return next(err);
  }
};

const cancelBooking = (req, res, next) => {
  try {
    const result = bookingService.cancelBooking(req.params.id, req.user.id);
    return sendSuccess(res, 200, 'Booking cancelled and refund requested', result);
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  getBookingByPnr,
  getAllBookings,
  cancelBooking
};
