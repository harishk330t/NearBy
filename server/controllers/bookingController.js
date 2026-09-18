const Booking = require('../models/Booking');
const Service = require('../models/Service');
const Provider = require('../models/Provider');

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Private (Logged in user)
const createBooking = async (req, res) => {
  try {
    const {
      providerId,
      serviceId,
      date,
      timeSlot,
      customerNotes,
      customerAddress,
      customerPhone,
    } = req.body;

    if (!providerId || !serviceId || !date || !timeSlot || !customerAddress) {
      return res.status(400).json({
        message: 'Please provide provider, service, date, time slot, and address',
      });
    }

    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ message: 'Selected service not found' });
    }

    const provider = await Provider.findById(providerId);
    if (!provider) {
      return res.status(404).json({ message: 'Provider not found' });
    }

    const booking = await Booking.create({
      userId: req.user._id,
      providerId,
      serviceId,
      date,
      timeSlot,
      customerNotes: customerNotes || '',
      customerAddress,
      customerPhone: customerPhone || req.user.phone || '',
      totalPrice: service.price,
      status: 'pending',
    });

    const populated = await Booking.findById(booking._id)
      .populate('providerId', 'businessName category area phone fakeX fakeY')
      .populate('serviceId', 'name price duration')
      .populate('userId', 'name email phone');

    return res.status(201).json(populated);
  } catch (error) {
    console.error('createBooking error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Get current user's bookings
// @route   GET /api/bookings/my
// @access  Private
const getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate('providerId', 'businessName category area phone image fakeX fakeY rating')
      .populate('serviceId', 'name price duration')
      .sort({ createdAt: -1 });

    return res.json(bookings);
  } catch (error) {
    console.error('getUserBookings error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Get provider's incoming bookings
// @route   GET /api/bookings/provider
// @access  Private (Provider only)
const getProviderBookings = async (req, res) => {
  try {
    const provider = await Provider.findOne({ userId: req.user._id });
    if (!provider) {
      return res.status(404).json({ message: 'Provider profile not found' });
    }

    const bookings = await Booking.find({ providerId: provider._id })
      .populate('userId', 'name email phone avatar')
      .populate('serviceId', 'name price duration')
      .sort({ createdAt: -1 });

    return res.json(bookings);
  } catch (error) {
    console.error('getProviderBookings error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Update booking status (accept/reject/complete/cancel)
// @route   PUT /api/bookings/:id/status
// @access  Private
const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Permission check: User can cancel their own booking. Provider can update their bookings. Admin can update any.
    const isUser = booking.userId.toString() === req.user._id.toString();
    const provider = await Provider.findOne({ userId: req.user._id });
    const isProvider = provider && booking.providerId.toString() === provider._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isUser && !isProvider && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to update this booking' });
    }

    // If user is cancelling, only allowed if status is not already completed
    if (isUser && !isProvider && !isAdmin && status !== 'cancelled') {
      return res.status(403).json({ message: 'Customers can only cancel bookings' });
    }

    booking.status = status;
    const updated = await booking.save();

    const populated = await Booking.findById(updated._id)
      .populate('providerId', 'businessName category area phone')
      .populate('serviceId', 'name price duration')
      .populate('userId', 'name email phone');

    return res.json(populated);
  } catch (error) {
    console.error('updateBookingStatus error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

module.exports = {
  createBooking,
  getUserBookings,
  getProviderBookings,
  updateBookingStatus,
};
