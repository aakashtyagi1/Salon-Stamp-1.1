import { Salon } from '../models/Salon.js';
import { Customer } from '../models/Customer.js';
import { Visit } from '../models/Visit.js';
import { LoyaltyCard } from '../models/LoyaltyCard.js';
import { Redemption } from '../models/Redemption.js';
import { Reward } from '../models/Reward.js';
import { generateQRCodeDataUrl, generateQRCodeSVG } from '../utils/qrGenerator.js';

/**
 * Get current user's salon details
 * GET /api/salon/my-salon
 */
export const getMySalon = async (req, res, next) => {
  try {
    let salon;
    if (req.user.salonId) {
      salon = await Salon.findById(req.user.salonId);
    } else {
      salon = await Salon.findOne({ ownerId: req.user._id });
    }

    if (!salon) {
      return res.status(404).json({
        success: false,
        message: 'No salon found associated with this account.',
      });
    }

    const clientBaseUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const scanUrl = `${clientBaseUrl}/s/${salon.slug}`;

    res.json({
      success: true,
      salon,
      scanUrl,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Update salon profile
 * PUT /api/salon/my-salon
 */
export const updateMySalon = async (req, res, next) => {
  try {
    let salon = await Salon.findOne({
      $or: [{ ownerId: req.user._id }, { _id: req.user.salonId }],
    });

    if (!salon) {
      return res.status(404).json({
        success: false,
        message: 'Salon not found.',
      });
    }

    const {
      name,
      phone,
      email,
      street,
      city,
      state,
      tagline,
      description,
      logo,
      banner,
      brandColor,
      defaultReward,
      visitCooldownHours,
      staffSecretPin,
    } = req.body;

    if (name) salon.name = name;
    if (phone) salon.phone = phone;
    if (email) salon.email = email;
    if (street !== undefined) salon.address.street = street;
    if (city !== undefined) salon.address.city = city;
    if (state !== undefined) salon.address.state = state;
    if (tagline !== undefined) salon.tagline = tagline;
    if (description !== undefined) salon.description = description;
    if (logo !== undefined) salon.logo = logo;
    if (banner !== undefined) salon.banner = banner;
    if (brandColor !== undefined) salon.brandColor = brandColor;
    if (defaultReward) salon.defaultReward = { ...salon.defaultReward, ...defaultReward };
    if (visitCooldownHours !== undefined) salon.visitCooldownHours = Number(visitCooldownHours);
    if (staffSecretPin !== undefined) salon.staffSecretPin = staffSecretPin;

    await salon.save();

    res.json({
      success: true,
      message: 'Salon profile updated successfully.',
      salon,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get / Regenerate QR Code for salon
 * GET /api/salon/my-salon/qr
 */
export const getSalonQR = async (req, res, next) => {
  try {
    const salon = await Salon.findOne({
      $or: [{ ownerId: req.user._id }, { _id: req.user.salonId }],
    });

    if (!salon) {
      return res.status(404).json({ success: false, message: 'Salon not found.' });
    }

    const clientBaseUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const scanUrl = `${clientBaseUrl}/s/${salon.slug}`;

    const pngDataUrl = await generateQRCodeDataUrl(scanUrl, {
      darkColor: salon.brandColor || '#141416',
      width: 600,
    });

    const svgString = await generateQRCodeSVG(scanUrl, {
      darkColor: salon.brandColor || '#141416',
      width: 600,
    });

    // Update in database if empty
    if (!salon.qrCodeDataUrl) {
      salon.qrCodeDataUrl = pngDataUrl;
      await salon.save();
    }

    res.json({
      success: true,
      scanUrl,
      pngDataUrl,
      svgString,
      salonName: salon.name,
      tagline: salon.tagline,
      defaultReward: salon.defaultReward,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get comprehensive Salon Analytics and Overview
 * GET /api/salon/my-salon/stats
 */
export const getSalonStats = async (req, res, next) => {
  try {
    const salon = await Salon.findOne({
      $or: [{ ownerId: req.user._id }, { _id: req.user.salonId }],
    });

    if (!salon) {
      return res.status(404).json({ success: false, message: 'Salon not found.' });
    }

    const salonId = salon._id;

    // Parallel aggregation for high performance
    const [
      totalCustomers,
      totalVisits,
      pendingVisits,
      activeCards,
      rewardsUnlocked,
      rewardsRedeemed,
      recentVisits,
      recentCustomers,
    ] = await Promise.all([
      Customer.countDocuments({ salonId }),
      Visit.countDocuments({ salonId, status: 'approved' }),
      Visit.countDocuments({ salonId, status: 'pending' }),
      LoyaltyCard.countDocuments({ salonId, status: 'active' }),
      Redemption.countDocuments({ salonId, status: 'unlocked' }),
      Redemption.countDocuments({ salonId, status: 'redeemed' }),
      Visit.find({ salonId })
        .sort({ createdAt: -1 })
        .limit(8)
        .populate('customerId', 'name phone')
        .populate('approvedBy', 'name'),
      Customer.find({ salonId })
        .sort({ createdAt: -1 })
        .limit(6),
    ]);

    // Calculate visits over last 7 days for trend
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const visitsLast7Days = await Visit.aggregate([
      {
        $match: {
          salonId,
          status: 'approved',
          approvedAt: { $gte: sevenDaysAgo },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$approvedAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      success: true,
      stats: {
        totalCustomers,
        totalVisits,
        pendingVisits,
        activeCards,
        rewardsUnlocked,
        rewardsRedeemed,
      },
      visitsLast7Days,
      recentVisits,
      recentCustomers,
      salon: {
        id: salon._id,
        name: salon.name,
        slug: salon.slug,
        stampsRequired: salon.stampsRequired,
        defaultReward: salon.defaultReward,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Manage Services: Add or update service list
 * POST /api/salon/my-salon/services
 */
export const updateServices = async (req, res, next) => {
  try {
    const salon = await Salon.findOne({
      $or: [{ ownerId: req.user._id }, { _id: req.user.salonId }],
    });

    if (!salon) {
      return res.status(404).json({ success: false, message: 'Salon not found.' });
    }

    const { services } = req.body;

    if (!Array.isArray(services)) {
      return res.status(400).json({ success: false, message: 'Services must be an array.' });
    }

    salon.services = services;
    await salon.save();

    res.json({
      success: true,
      message: 'Salon services updated successfully.',
      services: salon.services,
    });
  } catch (err) {
    next(err);
  }
};
