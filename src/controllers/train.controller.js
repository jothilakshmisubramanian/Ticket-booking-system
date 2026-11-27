const trainService = require('../services/train.service');
const { sendSuccess } = require('../utils/response.utils');

const createTrain = (req, res, next) => {
  try {
    const train = trainService.createTrain(req.body);
    return sendSuccess(res, 201, 'Train created successfully', { train });
  } catch (err) {
    return next(err);
  }
};

const searchTrains = (req, res, next) => {
  try {
    const trains = trainService.searchTrains({
      source: req.query.source,
      destination: req.query.destination,
      travelDate: req.query.travelDate,
      status: req.query.status,
      viewerRole: req.user.role
    });
    return sendSuccess(res, 200, 'Trains fetched successfully', { trains });
  } catch (err) {
    return next(err);
  }
};

const getTrainById = (req, res, next) => {
  try {
    const train = trainService.getTrainById(req.params.id, req.query.travelDate, req.user.role);
    return sendSuccess(res, 200, 'Train fetched successfully', { train });
  } catch (err) {
    return next(err);
  }
};

const updateTrain = (req, res, next) => {
  try {
    const train = trainService.updateTrain(req.params.id, req.body);
    return sendSuccess(res, 200, 'Train updated successfully', { train });
  } catch (err) {
    return next(err);
  }
};

const deleteTrain = (req, res, next) => {
  try {
    const train = trainService.deleteTrain(req.params.id);
    return sendSuccess(res, 200, 'Train deleted successfully', { train });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  createTrain,
  searchTrains,
  getTrainById,
  updateTrain,
  deleteTrain
};
