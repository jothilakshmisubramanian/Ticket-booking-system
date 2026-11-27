const express = require('express');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const trainRoutes = require('./train.routes');
const bookingRoutes = require('./booking.routes');
const refundRoutes = require('./refund.routes');
const announcementRoutes = require('./announcement.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/trains', trainRoutes);
router.use('/bookings', bookingRoutes);
router.use('/refunds', refundRoutes);
router.use('/announcements', announcementRoutes);

module.exports = router;
