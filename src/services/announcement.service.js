const crypto = require('crypto');
const announcements = require('../models/announcement.model');
const trainService = require('./train.service');
const { createHttpError } = require('../utils/error.utils');

const getAnnouncements = ({ trainId }) => (
  announcements.filter((a) => {
    if (trainId && a.trainId !== trainId) {
      return false;
    }
    return true;
  })
);

const createAnnouncement = (adminId, { title, message, trainId }) => {
  if (trainId) {
    const train = trainService.findTrainById(trainId);
    if (!train) {
      throw createHttpError(404, 'Referenced train not found');
    }
  }

  const now = new Date().toISOString();
  const newAnnouncement = {
    id: crypto.randomUUID(),
    title,
    message,
    trainId: trainId || null,
    createdBy: adminId,
    createdAt: now,
    updatedAt: now
  };

  announcements.push(newAnnouncement);
  return newAnnouncement;
};

const updateAnnouncement = (id, updates) => {
  const announcement = announcements.find((a) => a.id === id);
  if (!announcement) {
    throw createHttpError(404, 'Announcement not found');
  }

  if (Object.keys(updates).length === 0) {
    throw createHttpError(400, 'At least one field must be provided for update');
  }

  if (updates.trainId) {
    const train = trainService.findTrainById(updates.trainId);
    if (!train) {
      throw createHttpError(404, 'Referenced train not found');
    }
  }

  if (updates.title !== undefined) announcement.title = updates.title;
  if (updates.message !== undefined) announcement.message = updates.message;
  if (updates.trainId !== undefined) announcement.trainId = updates.trainId;

  announcement.updatedAt = new Date().toISOString();
  return announcement;
};

const deleteAnnouncement = (id) => {
  const index = announcements.findIndex((a) => a.id === id);
  if (index === -1) {
    throw createHttpError(404, 'Announcement not found');
  }

  const [deleted] = announcements.splice(index, 1);
  return deleted;
};

module.exports = {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement
};
