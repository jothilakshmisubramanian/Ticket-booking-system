const announcementService = require('../services/announcement.service');
const { sendSuccess } = require('../utils/response.utils');

const getAnnouncements = (req, res, next) => {
  try {
    const announcements = announcementService.getAnnouncements(req.query);
    return sendSuccess(res, 200, 'Announcements fetched successfully', { announcements });
  } catch (err) {
    return next(err);
  }
};

const createAnnouncement = (req, res, next) => {
  try {
    const announcement = announcementService.createAnnouncement(req.user.id, req.body);
    return sendSuccess(res, 201, 'Announcement created successfully', { announcement });
  } catch (err) {
    return next(err);
  }
};

const updateAnnouncement = (req, res, next) => {
  try {
    const announcement = announcementService.updateAnnouncement(req.params.id, req.body);
    return sendSuccess(res, 200, 'Announcement updated successfully', { announcement });
  } catch (err) {
    return next(err);
  }
};

const deleteAnnouncement = (req, res, next) => {
  try {
    const announcement = announcementService.deleteAnnouncement(req.params.id);
    return sendSuccess(res, 200, 'Announcement deleted successfully', { announcement });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement
};
