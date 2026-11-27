const userService = require('../services/user.service');
const { sendSuccess } = require('../utils/response.utils');

const getProfile = (req, res, next) => {
  try {
    const profile = userService.getUserProfile(req.user.id);
    return sendSuccess(res, 200, 'User profile fetched successfully', profile);
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getProfile
};
