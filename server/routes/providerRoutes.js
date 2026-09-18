const express = require('express');
const router = express.Router();
const {
  getProviders,
  getProviderById,
  getMyProviderProfile,
  saveProviderProfile,
} = require('../controllers/providerController');
const { protect, requireProvider } = require('../middleware/authMiddleware');

router.get('/', getProviders);
router.get('/me/profile', protect, requireProvider, getMyProviderProfile);
router.get('/:id', getProviderById);
router.post('/', protect, requireProvider, saveProviderProfile);
router.put('/:id', protect, requireProvider, saveProviderProfile);

module.exports = router;
