const crypto = require('crypto');
const trains = require('../models/train.model');
const bookings = require('../models/booking.model');
const { createHttpError } = require('../utils/error.utils');

const getTodayDateString = () => new Date().toISOString().slice(0, 10);

const getDayOfWeek = (dateStr) => {
  const [year, month, day] = dateStr.split('-').map((n) => Number.parseInt(n, 10));
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
};

const getDepartureTimestamp = (travelDate, departureTime) => {
  const [year, month, day] = travelDate.split('-').map((n) => Number.parseInt(n, 10));
  const [hour, minute] = departureTime.split(':').map((n) => Number.parseInt(n, 10));
  return new Date(year, month - 1, day, hour, minute, 0, 0).getTime();
};

const getBookedSeatSet = (trainId, travelDate) => {
  const seatSet = new Set();
  bookings.forEach((booking) => {
    if (
      booking.trainId === trainId &&
      booking.travelDate === travelDate &&
      booking.status === 'CONFIRMED'
    ) {
      booking.passengers.forEach((p) => {
        seatSet.add(p.seatNumber);
      });
    }
  });
  return seatSet;
};

const getAvailableSeatsCount = (train, travelDate) => {
  const bookedCount = getBookedSeatSet(train.id, travelDate).size;
  return Math.max(0, train.totalSeats - bookedCount);
};

const findTrainById = (id) => trains.find((t) => t.id === id) || null;

const createTrain = (payload) => {
  const existing = trains.find((t) => t.trainNumber === payload.trainNumber);
  if (existing) {
    throw createHttpError(409, `Train with number ${payload.trainNumber} already exists`);
  }

  if (payload.source.toLowerCase() === payload.destination.toLowerCase()) {
    throw createHttpError(400, 'Source and destination cannot be the same');
  }

  const now = new Date().toISOString();
  const runningDays = Array.isArray(payload.runningDays) && payload.runningDays.length > 0
    ? [...new Set(payload.runningDays)].sort((a, b) => a - b)
    : [0, 1, 2, 3, 4, 5, 6];

  const newTrain = {
    id: crypto.randomUUID(),
    trainNumber: payload.trainNumber,
    name: payload.name,
    source: payload.source,
    destination: payload.destination,
    departureTime: payload.departureTime,
    arrivalTime: payload.arrivalTime,
    runningDays,
    totalSeats: Number(payload.totalSeats),
    farePerSeat: Number(payload.farePerSeat),
    status: payload.status || 'ACTIVE',
    createdAt: now,
    updatedAt: now
  };

  trains.push(newTrain);
  return newTrain;
};

const searchTrains = ({ source, destination, travelDate, status, viewerRole }) => {
  const effectiveDate = travelDate || getTodayDateString();
  const targetDay = travelDate ? getDayOfWeek(travelDate) : null;

  return trains
    .filter((train) => {
      if (viewerRole !== 'admin' && train.status !== 'ACTIVE') {
        return false;
      }
      if (viewerRole === 'admin' && status && train.status !== status) {
        return false;
      }
      if (source && train.source.toLowerCase() !== source.toLowerCase()) {
        return false;
      }
      if (destination && train.destination.toLowerCase() !== destination.toLowerCase()) {
        return false;
      }
      if (targetDay !== null && !train.runningDays.includes(targetDay)) {
        return false;
      }
      return true;
    })
    .map((train) => ({
      ...train,
      travelDate: effectiveDate,
      availableSeats: getAvailableSeatsCount(train, effectiveDate)
    }));
};

const getTrainById = (id, travelDate, viewerRole) => {
  const train = findTrainById(id);
  if (!train || (viewerRole !== 'admin' && train.status !== 'ACTIVE')) {
    throw createHttpError(404, 'Train not found');
  }

  const effectiveDate = travelDate || getTodayDateString();
  return {
    ...train,
    travelDate: effectiveDate,
    availableSeats: getAvailableSeatsCount(train, effectiveDate)
  };
};

const updateTrain = (id, updates) => {
  const train = findTrainById(id);
  if (!train) {
    throw createHttpError(404, 'Train not found');
  }

  if (Object.keys(updates).length === 0) {
    throw createHttpError(400, 'At least one field must be provided for update');
  }

  if (updates.trainNumber && updates.trainNumber !== train.trainNumber) {
    const duplicate = trains.find(
      (t) => t.id !== id && t.trainNumber === updates.trainNumber
    );
    if (duplicate) {
      throw createHttpError(409, `Train with number ${updates.trainNumber} already exists`);
    }
  }

  const nextSource = updates.source || train.source;
  const nextDestination = updates.destination || train.destination;
  if (nextSource.toLowerCase() === nextDestination.toLowerCase()) {
    throw createHttpError(400, 'Source and destination cannot be the same');
  }

  if (updates.totalSeats !== undefined) {
    const nextTotalSeats = Number(updates.totalSeats);
    const now = Date.now();
    const conflictingBooking = bookings.find((b) => (
      b.trainId === id &&
      b.status === 'CONFIRMED' &&
      getDepartureTimestamp(b.travelDate, train.departureTime) > now &&
      b.passengers.some((p) => p.seatNumber > nextTotalSeats)
    ));
    if (conflictingBooking) {
      throw createHttpError(409, 'Cannot reduce totalSeats below already-confirmed future seat numbers');
    }
  }

  if (updates.trainNumber !== undefined) train.trainNumber = updates.trainNumber;
  if (updates.name !== undefined) train.name = updates.name;
  if (updates.source !== undefined) train.source = updates.source;
  if (updates.destination !== undefined) train.destination = updates.destination;
  if (updates.departureTime !== undefined) train.departureTime = updates.departureTime;
  if (updates.arrivalTime !== undefined) train.arrivalTime = updates.arrivalTime;
  if (updates.runningDays !== undefined) {
    train.runningDays = [...new Set(updates.runningDays)].sort((a, b) => a - b);
  }
  if (updates.totalSeats !== undefined) train.totalSeats = Number(updates.totalSeats);
  if (updates.farePerSeat !== undefined) train.farePerSeat = Number(updates.farePerSeat);
  if (updates.status !== undefined) train.status = updates.status;

  train.updatedAt = new Date().toISOString();
  return train;
};

const deleteTrain = (id) => {
  const index = trains.findIndex((t) => t.id === id);
  if (index === -1) {
    throw createHttpError(404, 'Train not found');
  }

  const train = trains[index];
  const now = Date.now();
  const hasConfirmedFutureBooking = bookings.some((b) => (
    b.trainId === id &&
    b.status === 'CONFIRMED' &&
    getDepartureTimestamp(b.travelDate, train.departureTime) > now
  ));

  if (hasConfirmedFutureBooking) {
    throw createHttpError(409, 'Cannot delete train with confirmed future bookings');
  }

  const [deleted] = trains.splice(index, 1);
  return deleted;
};

module.exports = {
  getTodayDateString,
  getDayOfWeek,
  getDepartureTimestamp,
  getBookedSeatSet,
  getAvailableSeatsCount,
  findTrainById,
  createTrain,
  searchTrains,
  getTrainById,
  updateTrain,
  deleteTrain
};
