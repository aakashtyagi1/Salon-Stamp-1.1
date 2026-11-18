import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { Salon } from '../models/Salon.js';
import { Reward } from '../models/Reward.js';
import { generateQRCodeDataUrl } from '../utils/qrGenerator.js';

const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'salonperks_super_secret_jwt_key_2026_luxury_beauty',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

/**
 * Register Salon Owner + create Salon profile
 * POST /api/auth/register-salon
 */
export const registerSalonOwner = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      salonName,
      address,
      city,
      tagline,
      defaultRewardTitle,
    } = req.body;

    if (!name || !email || !password || !salonName || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: name, email, password, salonName, and phone.',
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    // Generate unique slug for salon
    let baseSlug = salonName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

    if (!baseSlug) baseSlug = 'salon';

    let uniqueSlug = baseSlug;
    let counter = 1;
    while (await Salon.findOne({ slug: uniqueSlug })) {
      uniqueSlug = `${baseSlug}-${counter++}`;
    }

    // Create User
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      phone,
      role: 'salon_owner',
    });

    // Frontend base URL for QR scan destination
    const clientBaseUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const scanUrl = `${clientBaseUrl}/s/${uniqueSlug}`;
    const qrDataUrl = await generateQRCodeDataUrl(scanUrl);

    // Create Salon
    const salon = await Salon.create({
      name: salonName,
      slug: uniqueSlug,
      ownerId: user._id,
      phone,
      email: email.toLowerCase(),
      address: {
        street: address || '',
        city: city || '',
      },
      tagline: tagline || 'Where Beauty Meets Luxury & Care',
      qrCodeDataUrl: qrDataUrl,
      defaultReward: {
        title: defaultRewardTitle || 'Free Luxury Hair Spa or Facial',
        description: 'Complimentary luxury treatment on completing 7 verified salon visits.',
        category: 'Hair Care',
      },
      services: [
        { name: 'Luxury Hair Wash & Blowdry', category: 'Hair Care', price: 25, durationMinutes: 30 },
        { name: 'Deep Conditioning Hair Spa', category: 'Hair Care', price: 45, durationMinutes: 45 },
        { name: 'Radiance Glow Facial', category: 'Skin Care', price: 55, durationMinutes: 50 },
        { name: 'Precision Haircut & Styling', category: 'Hair Care', price: 40, durationMinutes: 40 },
        { name: 'Eyebrow Threading & Upper Lip', category: 'Beauty & Grooming', price: 15, durationMinutes: 15 },
        { name: 'Deluxe Manicure & Pedicure', category: 'Nail Care', price: 50, durationMinutes: 60 },
      ],
    });

    // Associate salon with user
    user.salonId = salon._id;
    await user.save();

    // Create initial default rewards
    await Reward.create([
      {
        salonId: salon._id,
        title: defaultRewardTitle || 'Free Luxury Hair Spa or Facial',
        description: 'Complimentary luxury salon treatment after completing 7 verified visits.',
        category: 'Hair Care',
        stampsRequired: 7,
        estimatedValue: 45,
        iconName: 'Sparkles',
        isActive: true,
        isDefault: true,
      },
      {
        salonId: salon._id,
        title: 'Free Haircut & Styling',
        description: 'Custom designer haircut with wash and blowout.',
        category: 'Hair Care',
        stampsRequired: 7,
        estimatedValue: 40,
        iconName: 'Scissors',
        isActive: true,
        isDefault: false,
      },
      {
        salonId: salon._id,
        title: 'Free Eyebrow Threading & Tint',
        description: 'Shape and enhance brows with expert threading and tinting.',
        category: 'Beauty & Grooming',
        stampsRequired: 7,
        estimatedValue: 20,
        iconName: 'Eye',
        isActive: true,
        isDefault: false,
      },
    ]);

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Salon registered successfully!',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        salonId: salon._id,
      },
      salon: {
        id: salon._id,
        name: salon.name,
        slug: salon.slug,
        phone: salon.phone,
        qrCodeDataUrl: salon.qrCodeDataUrl,
        scanUrl,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Login User (Salon Owner, Superadmin, Staff)
 * POST /api/auth/login
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password.',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password credentials.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'This account has been deactivated. Please contact support.',
      });
    }

    user.lastLogin = new Date();
    await user.save();

    let salon = null;
    if (user.salonId) {
      salon = await Salon.findById(user.salonId);
    } else if (user.role === 'salon_owner') {
      salon = await Salon.findOne({ ownerId: user._id });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        salonId: salon?._id || null,
      },
      salon: salon
        ? {
            id: salon._id,
            name: salon.name,
            slug: salon.slug,
            phone: salon.phone,
            qrCodeDataUrl: salon.qrCodeDataUrl,
          }
        : null,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get current authenticated user + salon details
 * GET /api/auth/me
 */
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    let salon = null;

    if (user.salonId) {
      salon = await Salon.findById(user.salonId);
    } else if (user.role === 'salon_owner') {
      salon = await Salon.findOne({ ownerId: user._id });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        salonId: salon?._id || null,
      },
      salon,
    });
  } catch (err) {
    next(err);
  }
};
