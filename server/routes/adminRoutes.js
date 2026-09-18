const express = require('express');
const router = express.Router();
const {
  getAdminStats,
  getAllProviders,
  toggleProviderApproval,
  getAllBookings,
  getAllUsers,
  getUserDetails,
} = require('../controllers/adminController');
const { protect, requireAdmin } = require('../middleware/authMiddleware');

router.use(protect, requireAdmin);

router.get('/stats', getAdminStats);
router.get('/providers', getAllProviders);
router.put('/providers/:id/toggle-approval', toggleProviderApproval);
router.get('/bookings', getAllBookings);
router.get('/users', getAllUsers);
router.get('/users/:id', getUserDetails);

module.exports = router;
