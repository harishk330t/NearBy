const express = require('express');
const router = express.Router();
const {
  createBooking,
  getUserBookings,
  getProviderBookings,
  updateBookingStatus,
} = require('../controllers/bookingController');
const { protect, requireProvider } = require('../middleware/authMiddleware');

router.post('/', protect, createBooking);
router.get('/my', protect, getUserBookings);
router.get('/provider', protect, requireProvider, getProviderBookings);
router.put('/:id/status', protect, updateBookingStatus);

module.exports = router;
