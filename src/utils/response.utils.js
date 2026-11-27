const sendSuccess = (res, statusCode, message, data = null) => {
  const payload = {
    success: true,
    message,
    data
  };
  return res.status(statusCode).json(payload);
};

const sendError = (res, statusCode, message, errors) => {
  const payload = {
    success: false,
    message
  };
  if (Array.isArray(errors) && errors.length > 0) {
    payload.errors = errors;
  }
  return res.status(statusCode).json(payload);
};

module.exports = {
  sendSuccess,
  sendError
};
