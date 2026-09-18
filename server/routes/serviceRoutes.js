const express = require('express');
const router = express.Router();
const {
  getServices,
  createService,
  updateService,
  deleteService,
  createBulkServices,
} = require('../controllers/serviceController');
const { protect, requireProvider } = require('../middleware/authMiddleware');

router.get('/', getServices);
router.post('/', protect, requireProvider, createService);
router.post('/bulk', protect, requireProvider, createBulkServices);
router.put('/:id', protect, requireProvider, updateService);
router.delete('/:id', protect, requireProvider, deleteService);

module.exports = router;
