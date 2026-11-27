const crypto = require('crypto');
const refunds = require('../models/refund.model');
const bookings = require('../models/booking.model');
const { createHttpError } = require('../utils/error.utils');

const createRefundRecord = ({ bookingId, userId, amount }) => {
  const newRefund = {
    id: crypto.randomUUID(),
    bookingId,
    userId,
    amount,
    status: 'PENDING',
    requestedAt: new Date().toISOString(),
    processedAt: null,
    processedBy: null,
    remarks: null
  };

  refunds.push(newRefund);
  return newRefund;
};

const getMyRefunds = (userId) => refunds.filter((r) => r.userId === userId);

const getAllRefunds = ({ status }) => (
  refunds.filter((r) => {
    if (status && r.status !== status) {
      return false;
    }
    return true;
  })
);

const processRefund = (refundId, adminId, { decision, remarks }) => {
  const refund = refunds.find((r) => r.id === refundId);
  if (!refund) {
    throw createHttpError(404, 'Refund record not found');
  }

  if (refund.status !== 'PENDING') {
    throw createHttpError(409, 'Refund has already been processed');
  }

  refund.status = decision;
  refund.processedAt = new Date().toISOString();
  refund.processedBy = adminId;
  refund.remarks = remarks || '';

  const linkedBooking = bookings.find((b) => b.id === refund.bookingId) || null;
  if (linkedBooking) {
    linkedBooking.refundStatus = decision;
  }

  return {
    refund,
    booking: linkedBooking
  };
};

module.exports = {
  createRefundRecord,
  getMyRefunds,
  getAllRefunds,
  processRefund
};
