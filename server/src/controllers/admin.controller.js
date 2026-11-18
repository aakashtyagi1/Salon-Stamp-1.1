import { Salon } from '../models/Salon.js';
import { User } from '../models/User.js';
import { Customer } from '../models/Customer.js';
import { Visit } from '../models/Visit.js';
import { Redemption } from '../models/Redemption.js';

/**
 * Superadmin: Get platform overview stats
 * GET /api/admin/stats
 */
export const getAdminStats = async (req, res, next) => {
  try {
    const [
      totalSalons,
      activeSalons,
      totalUsers,
      totalCustomers,
      totalVisits,
      totalRedemptions,
      recentSalons,
    ] = await Promise.all([
      Salon.countDocuments(),
      Salon.countDocuments({ isActive: true }),
      User.countDocuments(),
      Customer.countDocuments(),
      Visit.countDocuments({ status: 'approved' }),
      Redemption.countDocuments({ status: 'redeemed' }),
      Salon.find()
        .sort({ createdAt: -1 })
        .limit(6)
        .populate('ownerId', 'name email phone'),
    ]);

    // Platform growth by month
    const salonGrowth = await Salon.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]);

    res.json({
      success: true,
      stats: {
        totalSalons,
        activeSalons,
        totalUsers,
        totalCustomers,
        totalVisits,
        totalRedemptions,
      },
      salonGrowth,
      recentSalons,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Superadmin: List all salons with details & stats
 * GET /api/admin/salons
 */
export const getAllSalons = async (req, res, next) => {
  try {
    const { search, active } = req.query;
    let query = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { slug: regex }, { phone: regex }, { email: regex }];
    }

    if (active !== undefined && active !== '') {
      query.isActive = active === 'true';
    }

    const salons = await Salon.find(query)
      .sort({ createdAt: -1 })
      .populate('ownerId', 'name email phone lastLogin');

    // Aggregate stats per salon
    const salonIds = salons.map((s) => s._id);

    const [customerCounts, visitCounts, redemptionCounts] = await Promise.all([
      Customer.aggregate([
        { $match: { salonId: { $in: salonIds } } },
        { $group: { _id: '$salonId', count: { $sum: 1 } } },
      ]),
      Visit.aggregate([
        { $match: { salonId: { $in: salonIds }, status: 'approved' } },
        { $group: { _id: '$salonId', count: { $sum: 1 } } },
      ]),
      Redemption.aggregate([
        { $match: { salonId: { $in: salonIds }, status: 'redeemed' } },
        { $group: { _id: '$salonId', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = {};
    customerCounts.forEach((c) => {
      countMap[c._id.toString()] = { ...(countMap[c._id.toString()] || {}), customers: c.count };
    });
    visitCounts.forEach((v) => {
      countMap[v._id.toString()] = { ...(countMap[v._id.toString()] || {}), visits: v.count };
    });
    redemptionCounts.forEach((r) => {
      countMap[r._id.toString()] = { ...(countMap[r._id.toString()] || {}), redemptions: r.count };
    });

    const enrichedSalons = salons.map((salon) => {
      const counts = countMap[salon._id.toString()] || {};
      return {
        ...salon.toObject(),
        totalCustomers: counts.customers || 0,
        totalVisits: counts.visits || 0,
        totalRedemptions: counts.redemptions || 0,
      };
    });

    res.json({
      success: true,
      count: enrichedSalons.length,
      salons: enrichedSalons,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Superadmin: Toggle salon active/inactive status
 * PATCH /api/admin/salons/:salonId/toggle-status
 */
export const toggleSalonStatus = async (req, res, next) => {
  try {
    const { salonId } = req.params;
    const salon = await Salon.findById(salonId);

    if (!salon) {
      return res.status(404).json({ success: false, message: 'Salon not found.' });
    }

    salon.isActive = !salon.isActive;
    await salon.save();

    res.json({
      success: true,
      message: `Salon "${salon.name}" is now ${salon.isActive ? 'active' : 'deactivated'}.`,
      salon,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Superadmin: View global visits feed
 * GET /api/admin/visits
 */
export const getGlobalVisits = async (req, res, next) => {
  try {
    const visits = await Visit.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('salonId', 'name slug')
      .populate('customerId', 'name phone')
      .populate('approvedBy', 'name');

    res.json({
      success: true,
      visits,
    });
  } catch (err) {
    next(err);
  }
};
