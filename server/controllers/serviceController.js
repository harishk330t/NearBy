const Service = require('../models/Service');
const Provider = require('../models/Provider');

// @desc    Get services by providerId
// @route   GET /api/services?providerId=xyz
// @access  Public
const getServices = async (req, res) => {
  try {
    const { providerId } = req.query;
    if (!providerId) {
      return res.status(400).json({ message: 'providerId query parameter is required' });
    }

    const services = await Service.find({ providerId });
    return res.json(services);
  } catch (error) {
    console.error('getServices error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Create a new service
// @route   POST /api/services
// @access  Private (Provider only)
const createService = async (req, res) => {
  try {
    const { name, price, duration, description, category } = req.body;
    if (!name || price === undefined) {
      return res.status(400).json({ message: 'Name and price are required' });
    }

    const provider = await Provider.findOne({ userId: req.user._id });
    if (!provider) {
      return res.status(404).json({ message: 'Provider profile not found for this user' });
    }

    const service = await Service.create({
      providerId: provider._id,
      name,
      price: Number(price),
      duration: duration || '60 mins',
      description: description || '',
      category: category || provider.category,
    });

    return res.status(201).json(service);
  } catch (error) {
    console.error('createService error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Update a service
// @route   PUT /api/services/:id
// @access  Private (Provider only)
const updateService = async (req, res) => {
  try {
    const provider = await Provider.findOne({ userId: req.user._id });
    if (!provider) {
      return res.status(403).json({ message: 'Not authorized as a provider' });
    }

    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    if (service.providerId.toString() !== provider._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to edit this service' });
    }

    const { name, price, duration, description, category } = req.body;
    if (name) service.name = name;
    if (price !== undefined) service.price = Number(price);
    if (duration) service.duration = duration;
    if (description !== undefined) service.description = description;
    if (category) service.category = category;

    const updated = await service.save();
    return res.json(updated);
  } catch (error) {
    console.error('updateService error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Delete a service
// @route   DELETE /api/services/:id
// @access  Private (Provider only)
const deleteService = async (req, res) => {
  try {
    const provider = await Provider.findOne({ userId: req.user._id });
    if (!provider) {
      return res.status(403).json({ message: 'Not authorized as a provider' });
    }

    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    if (service.providerId.toString() !== provider._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this service' });
    }

    await service.deleteOne();
    return res.json({ message: 'Service deleted successfully' });
  } catch (error) {
    console.error('deleteService error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Create bulk services
// @route   POST /api/services/bulk
// @access  Private (Provider only)
const createBulkServices = async (req, res) => {
  try {
    const servicesData = req.body; // Expecting an array of services

    if (!Array.isArray(servicesData) || servicesData.length === 0) {
      return res.status(400).json({ message: 'A non-empty array of services is required' });
    }

    const provider = await Provider.findOne({ userId: req.user._id });
    if (!provider) {
      return res.status(404).json({ message: 'Provider profile not found for this user' });
    }

    // Map through array and prepare for insertMany
    const servicesToInsert = servicesData.map(svc => {
      if (!svc.name || svc.price === undefined) {
        throw new Error(`Service Name and Price are required. Failed on: ${JSON.stringify(svc)}`);
      }
      return {
        providerId: provider._id,
        name: svc.name,
        price: Number(svc.price),
        duration: svc.duration || '60 mins',
        description: svc.description || '',
        category: svc.category || provider.category,
      };
    });

    const insertedServices = await Service.insertMany(servicesToInsert);
    return res.status(201).json(insertedServices);
  } catch (error) {
    console.error('createBulkServices error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

module.exports = {
  getServices,
  createService,
  createBulkServices,
  updateService,
  deleteService,
};
