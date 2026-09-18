const Review = require('../models/Review');
const Provider = require('../models/Provider');
const Booking = require('../models/Booking');

// @desc    Add review for provider
// @route   POST /api/reviews
// @access  Private (Logged in customer)
const createReview = async (req, res) => {
  try {
    const { providerId, bookingId, rating, comment } = req.body;

    if (!providerId || !rating || !comment) {
      return res.status(400).json({ message: 'Provider ID, rating, and comment are required' });
    }

    const numRating = Number(rating);
    if (numRating < 1 || numRating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    const provider = await Provider.findById(providerId);
    if (!provider) {
      return res.status(404).json({ message: 'Provider not found' });
    }

    const review = await Review.create({
      userId: req.user._id,
      providerId,
      bookingId: bookingId || null,
      rating: numRating,
      comment: comment.trim(),
    });

    // Recalculate average rating & reviewsCount for provider
    const allReviews = await Review.find({ providerId });
    const avgRating = (
      allReviews.reduce((acc, item) => acc + item.rating, 0) / allReviews.length
    ).toFixed(1);

    provider.rating = parseFloat(avgRating);
    provider.reviewsCount = allReviews.length;
    await provider.save();

    const populatedReview = await Review.findById(review._id).populate('userId', 'name avatar');

    return res.status(201).json(populatedReview);
  } catch (error) {
    console.error('createReview error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Get reviews for a provider
// @route   GET /api/reviews/provider/:providerId
// @access  Public
const getProviderReviews = async (req, res) => {
  try {
    const { providerId } = req.params;
    const reviews = await Review.find({ providerId })
      .populate('userId', 'name avatar')
      .sort({ createdAt: -1 });

    return res.json(reviews);
  } catch (error) {
    console.error('getProviderReviews error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

module.exports = { createReview, getProviderReviews };
