const crypto = require('crypto');
const bookings = require('../models/booking.model');
const trainService = require('./train.service');
const refundService = require('./refund.service');
const { createHttpError } = require('../utils/error.utils');

const PNR_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

const generateUniquePnr = () => {
  let pnr = '';
  let exists = true;
  while (exists) {
    const bytes = crypto.randomBytes(10);
    pnr = Array.from(bytes, (b) => PNR_CHARS[b % PNR_CHARS.length]).join('');
    exists = bookings.some((b) => b.pnr === pnr);
  }
  return pnr;
};

const assignSeats = (passengers, totalSeats, alreadyBookedSeats) => {
  const takenSeats = new Set(alreadyBookedSeats);
  const resolvedSeats = new Array(passengers.length);

  passengers.forEach((passenger, idx) => {
    if (passenger.seatNumber !== undefined) {
      const seat = Number(passenger.seatNumber);
      if (!Number.isInteger(seat) || seat < 1 || seat > totalSeats) {
        throw createHttpError(400, `Preferred seatNumber must be between 1 and ${totalSeats}`);
      }
      if (takenSeats.has(seat)) {
        throw createHttpError(409, `Seat ${seat} is already taken or duplicated`);
      }
      takenSeats.add(seat);
      resolvedSeats[idx] = seat;
    }
  });

  let candidateSeat = 1;
  passengers.forEach((passenger, idx) => {
    if (resolvedSeats[idx] === undefined) {
      while (candidateSeat <= totalSeats && takenSeats.has(candidateSeat)) {
        candidateSeat += 1;
      }
      if (candidateSeat > totalSeats) {
        throw createHttpError(409, 'Insufficient seat availability');
      }
      takenSeats.add(candidateSeat);
      resolvedSeats[idx] = candidateSeat;
    }
  });

  return passengers.map((passenger, idx) => ({
    name: passenger.name,
    age: Number(passenger.age),
    gender: passenger.gender.toUpperCase(),
    seatNumber: resolvedSeats[idx]
  }));
};

const createBooking = (userId, { trainId, travelDate, passengers }) => {
  const train = trainService.findTrainById(trainId);
  if (!train) {
    throw createHttpError(404, 'Train not found');
  }

  if (train.status !== 'ACTIVE') {
    throw createHttpError(400, 'Cannot book tickets on an inactive train');
  }

  const today = trainService.getTodayDateString();
  if (travelDate < today) {
    throw createHttpError(400, 'travelDate cannot be in the past');
  }

  const departureTimestamp = trainService.getDepartureTimestamp(travelDate, train.departureTime);
  if (departureTimestamp <= Date.now()) {
    throw createHttpError(400, 'Train has already departed for the selected date');
  }

  const dayOfWeek = trainService.getDayOfWeek(travelDate);
  if (!train.runningDays.includes(dayOfWeek)) {
    throw createHttpError(400, 'Train does not operate on the selected travelDate');
  }

  const bookedSeats = trainService.getBookedSeatSet(train.id, travelDate);
  const availableCount = train.totalSeats - bookedSeats.size;
  if (passengers.length > availableCount) {
    throw createHttpError(409, `Only ${availableCount} seat(s) available for ${travelDate}`);
  }

  const assignedPassengers = assignSeats(passengers, train.totalSeats, bookedSeats);
  const totalFare = Number((train.farePerSeat * assignedPassengers.length).toFixed(2));

  const newBooking = {
    id: crypto.randomUUID(),
    pnr: generateUniquePnr(),
    userId,
    trainId: train.id,
    travelDate,
    passengers: assignedPassengers,
    totalFare,
    status: 'CONFIRMED',
    refundStatus: 'NONE',
    bookedAt: new Date().toISOString(),
    cancelledAt: null
  };

  bookings.push(newBooking);
  return newBooking;
};

const getMyBookings = (userId) => bookings.filter((b) => b.userId === userId);

const getBookingById = (id, caller) => {
  const booking = bookings.find((b) => b.id === id);
  if (!booking) {
    throw createHttpError(404, 'Booking not found');
  }

  if (caller.role !== 'admin' && booking.userId !== caller.id) {
    throw createHttpError(403, 'You are not authorized to view this booking');
  }

  return booking;
};

const getBookingByPnr = (pnr, caller) => {
  const normalizedPnr = pnr.toUpperCase();
  const booking = bookings.find((b) => b.pnr === normalizedPnr);
  if (!booking) {
    throw createHttpError(404, 'Booking not found');
  }

  if (caller.role !== 'admin' && booking.userId !== caller.id) {
    throw createHttpError(403, 'You are not authorized to view this booking');
  }

  return booking;
};

const getAllBookings = ({ trainId, userId, status, travelDate }) => (
  bookings.filter((b) => {
    if (trainId && b.trainId !== trainId) return false;
    if (userId && b.userId !== userId) return false;
    if (status && b.status !== status) return false;
    if (travelDate && b.travelDate !== travelDate) return false;
    return true;
  })
);

const cancelBooking = (id, userId) => {
  const booking = bookings.find((b) => b.id === id);
  if (!booking) {
    throw createHttpError(404, 'Booking not found');
  }

  if (booking.userId !== userId) {
    throw createHttpError(403, 'You are not authorized to cancel this booking');
  }

  if (booking.status !== 'CONFIRMED') {
    throw createHttpError(409, 'Only confirmed bookings can be cancelled');
  }

  const train = trainService.findTrainById(booking.trainId);
  if (!train) {
    throw createHttpError(404, 'Associated train not found');
  }

  const departureTimestamp = trainService.getDepartureTimestamp(
    booking.travelDate,
    train.departureTime
  );
  const hoursUntilDeparture = (departureTimestamp - Date.now()) / (1000 * 60 * 60);

  if (hoursUntilDeparture <= 0) {
    throw createHttpError(400, 'Cannot cancel booking after train departure');
  }

  const refundRate = hoursUntilDeparture > 24 ? 0.9 : 0.5;
  const refundAmount = Number((booking.totalFare * refundRate).toFixed(2));

  booking.status = 'CANCELLED';
  booking.cancelledAt = new Date().toISOString();
  booking.refundStatus = 'PENDING';

  const refund = refundService.createRefundRecord({
    bookingId: booking.id,
    userId: booking.userId,
    amount: refundAmount
  });

  return { booking, refund };
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  getBookingByPnr,
  getAllBookings,
  cancelBooking
};
