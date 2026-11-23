import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { User } from '../models/User.js';
import { Salon } from '../models/Salon.js';
import { Reward } from '../models/Reward.js';
import { generateQRCodeDataUrl } from '../utils/qrGenerator.js';
import { isDbConnected, getMemoryStore } from '../utils/memoryStore.js';

const generateToken = (id) => {
  return jwt.sign(
    { id: String(id) },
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

    const cleanEmail = email.toLowerCase().trim();

    // Generate unique slug for salon
    let baseSlug = salonName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

    if (!baseSlug) baseSlug = 'salon';

    // Frontend base URL for QR scan destination
    const clientBaseUrl = process.env.CLIENT_URL || 'https://salon-stamp.vercel.app';

    if (isDbConnected()) {
      const existingUser = await User.findOne({ email: cleanEmail });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'An account with this email address already exists.',
        });
      }

      let uniqueSlug = baseSlug;
      let counter = 1;
      while (await Salon.findOne({ slug: uniqueSlug })) {
        uniqueSlug = `${baseSlug}-${counter++}`;
      }

      const scanUrl = `${clientBaseUrl}/s/${uniqueSlug}`;
      const qrDataUrl = await generateQRCodeDataUrl(scanUrl);

      const user = await User.create({
        name,
        email: cleanEmail,
        password,
        phone,
        role: 'salon_owner',
      });

      const salon = await Salon.create({
        name: salonName,
        slug: uniqueSlug,
        ownerId: user._id,
        phone,
        email: cleanEmail,
        address: { street: address || '', city: city || '' },
        tagline: tagline || 'Where Beauty Meets Luxury & Care',
        qrCodeDataUrl: qrDataUrl,
        defaultReward: {
          title: defaultRewardTitle || 'Free Luxury Hair Spa & Scalp Massage',
          description: 'Complimentary luxury treatment on completing 7 verified visits.',
          category: 'Hair Care',
        },
        services: [
          { name: 'Signature Blowout & Style', category: 'Hair Care', price: 45, durationMinutes: 45 },
          { name: 'Deep Botanical Hair Spa', category: 'Hair Care', price: 65, durationMinutes: 60 },
          { name: 'Radiance Golden Facial', category: 'Skin Care', price: 85, durationMinutes: 60 },
        ],
      });

      user.salonId = salon._id;
      await user.save();

      await Reward.create({
        salonId: salon._id,
        title: defaultRewardTitle || 'Free Luxury Hair Spa & Scalp Massage',
        description: 'Complimentary luxury salon treatment after completing 7 verified visits.',
        category: 'Hair Care',
        stampsRequired: 7,
        estimatedValue: 65,
        iconName: 'Sparkles',
        isActive: true,
        isDefault: true,
      });

      const token = generateToken(user._id);

      return res.status(201).json({
        success: true,
        message: 'Salon registered successfully!',
        token,
        user: { id: user._id, name: user.name, email: user.email, role: user.role, salonId: salon._id },
        salon: { id: salon._id, name: salon.name, slug: salon.slug, phone: salon.phone, qrCodeDataUrl: salon.qrCodeDataUrl, scanUrl },
      });
    }

    // Memory store fallback
    const store = await getMemoryStore();
    const existing = store.users.find((u) => u.email === cleanEmail);
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    let uniqueSlug = baseSlug;
    let counter = 1;
    while (store.salons.some((s) => s.slug === uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${counter++}`;
    }

    const userId = 'usr_' + crypto.randomBytes(4).toString('hex');
    const salonId = 'sln_' + crypto.randomBytes(4).toString('hex');
    const scanUrl = `${clientBaseUrl}/s/${uniqueSlug}`;
    const qrDataUrl = await generateQRCodeDataUrl(scanUrl);
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      _id: userId,
      id: userId,
      name,
      email: cleanEmail,
      password: hashedPassword,
      phone,
      role: 'salon_owner',
      salonId,
      isActive: true,
    };
    store.users.push(newUser);

    const newSalon = {
      _id: salonId,
      id: salonId,
      name: salonName,
      slug: uniqueSlug,
      ownerId: userId,
      phone,
      email: cleanEmail,
      address: { street: address || '', city: city || '' },
      tagline: tagline || 'Where Beauty Meets Luxury & Care',
      qrCodeDataUrl: qrDataUrl,
      stampsRequired: 7,
      defaultReward: {
        title: defaultRewardTitle || 'Free Luxury Hair Spa & Scalp Massage',
        description: 'Complimentary luxury treatment on completing 7 verified salon visits.',
        category: 'Hair Care',
      },
      services: [
        { name: 'Signature Blowout & Style', category: 'Hair Care', price: 45, durationMinutes: 45, _id: 'srv_1' },
        { name: 'Deep Botanical Hair Spa', category: 'Hair Care', price: 65, durationMinutes: 60, _id: 'srv_2' },
        { name: 'Radiance Golden Facial', category: 'Skin Care', price: 85, durationMinutes: 60, _id: 'srv_3' },
      ],
      createdAt: new Date(),
    };
    store.salons.push(newSalon);

    store.rewards.push({
      _id: 'rwd_' + crypto.randomBytes(4).toString('hex'),
      id: 'rwd_' + crypto.randomBytes(4).toString('hex'),
      salonId,
      title: defaultRewardTitle || 'Free Luxury Hair Spa & Scalp Massage',
      description: 'Complimentary luxury salon treatment after completing 7 verified visits.',
      category: 'Hair Care',
      stampsRequired: 7,
      estimatedValue: 65,
      iconName: 'Sparkles',
      isActive: true,
      isDefault: true,
      createdAt: new Date(),
    });

    const token = generateToken(userId);

    res.status(201).json({
      success: true,
      message: 'Salon registered successfully!',
      token,
      user: { id: userId, name: newUser.name, email: newUser.email, role: newUser.role, salonId },
      salon: { id: salonId, name: newSalon.name, slug: newSalon.slug, phone: newSalon.phone, qrCodeDataUrl, scanUrl },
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

    const cleanEmail = email.toLowerCase().trim();

    if (isDbConnected()) {
      const user = await User.findOne({ email: cleanEmail }).select('+password');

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

      return res.json({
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
    }

    // Memory store fallback
    const store = await getMemoryStore();
    const user = store.users.find((u) => u.email === cleanEmail);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password credentials.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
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

    const salon = store.salons.find(
      (s) => s._id === user.salonId || s.ownerId === user._id
    );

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
    if (isDbConnected()) {
      const user = await User.findById(req.user._id);
      let salon = null;

      if (user.salonId) {
        salon = await Salon.findById(user.salonId);
      } else if (user.role === 'salon_owner') {
        salon = await Salon.findOne({ ownerId: user._id });
      }

      return res.json({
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
    }

    const store = await getMemoryStore();
    const user = store.users.find((u) => u._id === req.user._id || u.id === req.user.id);
    const salon = store.salons.find(
      (s) => s._id === user?.salonId || s.ownerId === user?._id
    );

    res.json({
      success: true,
      user: {
        id: user?._id || req.user.id,
        name: user?.name || req.user.name,
        email: user?.email || req.user.email,
        phone: user?.phone || req.user.phone,
        role: user?.role || req.user.role,
        salonId: salon?._id || null,
      },
      salon: salon || null,
    });
  } catch (err) {
    next(err);
  }
};
