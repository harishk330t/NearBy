const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Provider = require('../models/Provider');

// Generate JWT token helper
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'nearby_bengaluru_super_secret_jwt_key_2026',
    { expiresIn: '30d' }
  );
};

// @desc    Register a new user or provider
// @route   POST /api/auth/signup
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, phone, businessName, category, area, fakeX, fakeY } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const userRole = role === 'provider' ? 'provider' : role === 'admin' ? 'admin' : 'user';

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: userRole,
      phone: phone || '',
    });

    let provider = null;
    // If registering as a provider, create initial provider profile
    if (userRole === 'provider') {
      provider = await Provider.create({
        userId: user._id,
        businessName: businessName || `${name}'s Services`,
        category: category || 'Electrician',
        area: area || 'Koramangala',
        fakeX: fakeX !== undefined ? Number(fakeX) : 48,
        fakeY: fakeY !== undefined ? Number(fakeY) : 62,
        phone: phone || '',
        description: `Professional ${category || 'Electrician'} services in ${area || 'Koramangala'}, Bengaluru.`,
      });
    }

    const token = generateToken(user._id);

    return res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      providerProfile: provider,
      token,
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ message: error.message || 'Server error during registration' });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    let provider = null;
    if (user.role === 'provider') {
      provider = await Provider.findOne({ userId: user._id });
    }

    const token = generateToken(user._id);

    return res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      providerProfile: provider,
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: error.message || 'Server error during login' });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    let provider = null;
    if (user.role === 'provider') {
      provider = await Provider.findOne({ userId: user._id });
    }

    return res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      providerProfile: provider,
    });
  } catch (error) {
    console.error('GetMe error:', error);
    return res.status(500).json({ message: error.message || 'Server error' });
  }
};

module.exports = { registerUser, loginUser, getMe };
