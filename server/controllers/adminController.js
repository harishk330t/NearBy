const User = require('../models/User');
const Provider = require('../models/Provider');
const Booking = require('../models/Booking');

// @desc    Get system overview stats
// @route   GET /api/admin/stats
// @access  Private (Admin only)
const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalProviders = await Provider.countDocuments();
    const totalBookings = await Booking.countDocuments();
    const completedBookings = await Booking.countDocuments({ status: 'completed' });

    // Sum completed bookings revenue
    const revenueResult = await Booking.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' } } },
    ]);
    const totalRevenue = revenueResult[0]?.totalRevenue || 0;

    const recentBookings = await Booking.find()
      .populate('userId', 'name email')
      .populate('providerId', 'businessName category')
      .populate('serviceId', 'name price')
      .sort({ createdAt: -1 })
      .limit(6);

    return res.json({
      totalUsers,
      totalProviders,
      totalBookings,
      completedBookings,
      totalRevenue,
      recentBookings,
    });
  } catch (error) {
    console.error('getAdminStats error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Get all providers for admin (including unapproved)
// @route   GET /api/admin/providers
// @access  Private (Admin only)
const getAllProviders = async (req, res) => {
  try {
    const providers = await Provider.find()
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });

    return res.json(providers);
  } catch (error) {
    console.error('getAllProviders error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Toggle provider approval
// @route   PUT /api/admin/providers/:id/toggle-approval
// @access  Private (Admin only)
const toggleProviderApproval = async (req, res) => {
  try {
    const provider = await Provider.findById(req.params.id);
    if (!provider) {
      return res.status(404).json({ message: 'Provider not found' });
    }

    provider.isApproved = !provider.isApproved;
    await provider.save();

    return res.json({
      message: `Provider ${provider.isApproved ? 'approved' : 'suspended'} successfully`,
      isApproved: provider.isApproved,
    });
  } catch (error) {
    console.error('toggleProviderApproval error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Get all bookings for admin
// @route   GET /api/admin/bookings
// @access  Private (Admin only)
const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('userId', 'name email phone')
      .populate('providerId', 'businessName category area')
      .populate('serviceId', 'name price duration')
      .sort({ createdAt: -1 });

    return res.json(bookings);
  } catch (error) {
    console.error('getAllBookings error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Get all registered customers/users with booking metrics
// @route   GET /api/admin/users
// @access  Private (Admin only)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'user' })
      .select('-password')
      .sort({ createdAt: -1 });

    const usersWithStats = await Promise.all(
      users.map(async (u) => {
        const bookingsCount = await Booking.countDocuments({ userId: u._id });
        const completed = await Booking.find({ userId: u._id, status: 'completed' });
        const totalSpent = completed.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
        return {
          ...u.toObject(),
          bookingsCount,
          totalSpent,
        };
      })
    );

    return res.json(usersWithStats);
  } catch (error) {
    console.error('getAllUsers error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Get single customer details with full booking history
// @route   GET /api/admin/users/:id
// @access  Private (Admin only)
const getUserDetails = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    const bookings = await Booking.find({ userId: user._id })
      .populate('providerId', 'businessName category area phone')
      .populate('serviceId', 'name price duration')
      .sort({ createdAt: -1 });

    return res.json({
      user,
      bookings,
    });
  } catch (error) {
    console.error('getUserDetails error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

module.exports = {
  getAdminStats,
  getAllProviders,
  toggleProviderApproval,
  getAllBookings,
  getAllUsers,
  getUserDetails,
};
