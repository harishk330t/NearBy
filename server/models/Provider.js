const mongoose = require('mongoose');

const providerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    businessName: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Electrician',
        'Plumber',
        'Salon',
        'Cleaning',
        'Tutoring',
        'Appliance Repair',
        'Carpentry',
        'Painting',
      ],
    },
    description: {
      type: String,
      default: '',
    },
    priceRange: {
      type: String,
      default: '₹299 - ₹999',
    },
    area: {
      type: String,
      required: [true, 'Bengaluru area locality is required'],
      trim: true,
    },
    fakeX: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 50,
    },
    fakeY: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 50,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewsCount: {
      type: Number,
      default: 0,
    },
    isApproved: {
      type: Boolean,
      default: true,
    },
    experienceYears: {
      type: Number,
      default: 3,
    },
    phone: {
      type: String,
      default: '',
    },
    image: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

// Virtual for populated services
providerSchema.virtual('services', {
  ref: 'Service',
  localField: '_id',
  foreignField: 'providerId',
});

module.exports = mongoose.model('Provider', providerSchema);
