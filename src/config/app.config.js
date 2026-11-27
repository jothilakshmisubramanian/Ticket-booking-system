const express = require('express');
const apiRoutes = require('../routes/index.routes');
const { notFoundHandler, globalErrorHandler } = require('../utils/error.utils');

const createApp = () => {
  const app = express();

  app.use(express.json());
  app.use('/api', apiRoutes);

  app.use(notFoundHandler);
  app.use(globalErrorHandler);

  return app;
};

module.exports = createApp;
