const crypto = require('crypto');
const users = require('../models/user.model');
const bookings = require('../models/booking.model');
const refunds = require('../models/refund.model');
const { createHttpError } = require('../utils/error.utils');

const sanitizeUser = (user) => {
  if (!user) {
    return null;
  }
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt
  };
};

const findUserByEmail = (email) => {
  const normalized = String(email).trim().toLowerCase();
  return users.find((u) => u.email === normalized) || null;
};

const findUserById = (id) => users.find((u) => u.id === id) || null;

const createUser = ({ name, email, phone, passwordHash, salt, role }) => {
  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = findUserByEmail(normalizedEmail);
  if (existing) {
    throw createHttpError(409, 'Email is already registered');
  }

  const newUser = {
    id: crypto.randomUUID(),
    name: String(name).trim(),
    email: normalizedEmail,
    phone: String(phone).trim(),
    passwordHash,
    salt,
    role,
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  return sanitizeUser(newUser);
};

const getUserProfile = (userId) => {
  const user = findUserById(userId);
  if (!user) {
    throw createHttpError(404, 'User not found');
  }

  const userBookings = bookings.filter((b) => b.userId === userId);
  const userRefunds = refunds.filter((r) => r.userId === userId);

  return {
    user: sanitizeUser(user),
    bookings: userBookings,
    refunds: userRefunds
  };
};

module.exports = {
  sanitizeUser,
  findUserByEmail,
  findUserById,
  createUser,
  getUserProfile
};
