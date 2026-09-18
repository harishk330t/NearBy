const Provider = require('../models/Provider');
const Service = require('../models/Service');
const Review = require('../models/Review');

// @desc    Get all providers with filters
// @route   GET /api/providers
// @access  Public
const getProviders = async (req, res) => {
  try {
    const { category, area, rating, search, sortBy } = req.query;
    let query = { isApproved: true };

    if (category && category !== 'All') {
      // Find providers who offer services in this category
      const services = await Service.find({ category }).select('providerId');
      const providerIds = services.map(s => s.providerId);
      
      query.$or = [
        { category: category },
        { _id: { $in: providerIds } }
      ];
    }

    if (area && area !== 'All') {
      query.area = { $regex: new RegExp(area, 'i') };
    }

    if (rating) {
      query.rating = { $gte: Number(rating) };
    }

    if (search) {
      const regex = new RegExp(search, 'i');
      const searchOr = [
        { businessName: regex },
        { description: regex },
        { category: regex },
        { area: regex },
      ];
      
      if (query.$or) {
        query.$and = [{ $or: query.$or }, { $or: searchOr }];
        delete query.$or;
      } else {
        query.$or = searchOr;
      }
    }

    let sortOption = { rating: -1 }; // default top rated
    if (sortBy === 'experience') {
      sortOption = { experienceYears: -1 };
    } else if (sortBy === 'reviews') {
      sortOption = { reviewsCount: -1 };
    } else if (sortBy === 'name') {
      sortOption = { businessName: 1 };
    }

    const providers = await Provider.find(query)
      .populate('userId', 'name email phone avatar')
      .sort(sortOption);

    return res.json(providers);
  } catch (error) {
    console.error('getProviders error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Get single provider by ID with services & reviews
// @route   GET /api/providers/:id
// @access  Public
const getProviderById = async (req, res) => {
  try {
    const provider = await Provider.findById(req.params.id).populate(
      'userId',
      'name email phone avatar'
    );

    if (!provider) {
      return res.status(404).json({ message: 'Provider not found' });
    }

    const services = await Service.find({ providerId: provider._id });
    const reviews = await Review.find({ providerId: provider._id })
      .populate('userId', 'name avatar')
      .sort({ createdAt: -1 });

    return res.json({
      ...provider.toObject(),
      services,
      reviews,
    });
  } catch (error) {
    console.error('getProviderById error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Get current user's provider profile
// @route   GET /api/providers/me/profile
// @access  Private (Provider only)
const getMyProviderProfile = async (req, res) => {
  try {
    let provider = await Provider.findOne({ userId: req.user._id });
    if (!provider) {
      return res.status(404).json({ message: 'Provider profile not found' });
    }

    const services = await Service.find({ providerId: provider._id });
    return res.json({
      ...provider.toObject(),
      services,
    });
  } catch (error) {
    console.error('getMyProviderProfile error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Create or update provider profile
// @route   POST /api/providers / PUT /api/providers/:id
// @access  Private (Provider only)
const saveProviderProfile = async (req, res) => {
  try {
    const {
      businessName,
      category,
      description,
      priceRange,
      area,
      fakeX,
      fakeY,
      experienceYears,
      phone,
      image,
    } = req.body;

    let provider = await Provider.findOne({ userId: req.user._id });

    if (provider) {
      // Update existing
      provider.businessName = businessName || provider.businessName;
      provider.category = category || provider.category;
      provider.description = description !== undefined ? description : provider.description;
      provider.priceRange = priceRange || provider.priceRange;
      provider.area = area || provider.area;
      if (fakeX !== undefined) provider.fakeX = Number(fakeX);
      if (fakeY !== undefined) provider.fakeY = Number(fakeY);
      if (experienceYears !== undefined) provider.experienceYears = Number(experienceYears);
      if (phone !== undefined) provider.phone = phone;
      if (image !== undefined) provider.image = image;

      const updated = await provider.save();
      return res.json(updated);
    } else {
      // Create new
      provider = await Provider.create({
        userId: req.user._id,
        businessName: businessName || `${req.user.name}'s Services`,
        category: category || 'Electrician',
        description: description || '',
        priceRange: priceRange || '₹299 - ₹999',
        area: area || 'Koramangala',
        fakeX: fakeX !== undefined ? Number(fakeX) : 48,
        fakeY: fakeY !== undefined ? Number(fakeY) : 62,
        experienceYears: experienceYears ? Number(experienceYears) : 3,
        phone: phone || req.user.phone || '',
        image: image || '',
      });
      return res.status(201).json(provider);
    }
  } catch (error) {
    console.error('saveProviderProfile error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

module.exports = {
  getProviders,
  getProviderById,
  getMyProviderProfile,
  saveProviderProfile,
};
