const refundService = require('../services/refund.service');
const { sendSuccess } = require('../utils/response.utils');

const getMyRefunds = (req, res, next) => {
  try {
    const refunds = refundService.getMyRefunds(req.user.id);
    return sendSuccess(res, 200, 'Refund history fetched successfully', { refunds });
  } catch (err) {
    return next(err);
  }
};

const getAllRefunds = (req, res, next) => {
  try {
    const refunds = refundService.getAllRefunds(req.query);
    return sendSuccess(res, 200, 'Refunds fetched successfully', { refunds });
  } catch (err) {
    return next(err);
  }
};

const processRefund = (req, res, next) => {
  try {
    const result = refundService.processRefund(req.params.id, req.user.id, req.body);
    return sendSuccess(res, 200, `Refund ${req.body.decision.toLowerCase()} successfully`, result);
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getMyRefunds,
  getAllRefunds,
  processRefund
};
