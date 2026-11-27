const { sendError } = require('./response.utils');

const createHttpError = (statusCode, message, errors = []) => {
  const err = Error(message);
  err.statusCode = statusCode;
  err.errors = Array.isArray(errors) ? errors : [];
  err.isOperational = true;
  return err;
};

const notFoundHandler = (req, res, next) => {
  next(createHttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

const globalErrorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err && err.type === 'entity.parse.failed') {
    return sendError(res, 400, 'Invalid JSON request body');
  }

  if (err && err.isOperational && err.statusCode) {
    return sendError(res, err.statusCode, err.message, err.errors);
  }

  return sendError(res, 500, 'Internal server error');
};

module.exports = {
  createHttpError,
  notFoundHandler,
  globalErrorHandler
};
