import { Salon } from '../models/Salon.js';
import { User } from '../models/User.js';
import { Customer } from '../models/Customer.js';
import { Visit } from '../models/Visit.js';
import { Redemption } from '../models/Redemption.js';
import { isDbConnected, getMemoryStore } from '../utils/memoryStore.js';

/**
 * Superadmin: Get platform overview stats
 * GET /api/admin/stats
 */
export const getAdminStats = async (req, res, next) => {
  try {
    if (isDbConnected()) {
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

      return res.json({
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
    }

    // Memory store fallback
    const store = await getMemoryStore();

    const totalSalons = store.salons.length;
    const activeSalons = store.salons.filter((s) => s.isActive).length;
    const totalUsers = store.users.length;
    const totalCustomers = store.customers.length;
    const totalVisits = store.visits.filter((v) => v.status === 'approved').length;
    const totalRedemptions = store.redemptions.filter((r) => r.status === 'redeemed').length;

    const recentSalons = store.salons.slice(0, 6).map((s) => {
      const owner = store.users.find((u) => u._id === s.ownerId || u.id === s.ownerId);
      return {
        ...s,
        ownerId: owner ? { name: owner.name, email: owner.email, phone: owner.phone } : null,
      };
    });

    const salonGrowth = [
      { _id: '2026-01', count: 12 },
      { _id: '2026-02', count: 28 },
      { _id: '2026-03', count: 45 },
    ];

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

    if (isDbConnected()) {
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

      return res.json({
        success: true,
        count: enrichedSalons.length,
        salons: enrichedSalons,
      });
    }

    // Memory store fallback
    const store = await getMemoryStore();
    let salons = [...store.salons];

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      salons = salons.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.slug.toLowerCase().includes(q) ||
          s.phone.includes(q) ||
          (s.email && s.email.toLowerCase().includes(q))
      );
    }

    if (active !== undefined && active !== '') {
      salons = salons.filter((s) => s.isActive === (active === 'true'));
    }

    const enrichedSalons = salons.map((salon) => {
      const owner = store.users.find((u) => u._id === salon.ownerId || u.id === salon.ownerId);
      const totalCustomers = store.customers.filter((c) => c.salonId === salon._id || c.salonId === salon.id).length;
      const totalVisits = store.visits.filter((v) => (v.salonId === salon._id || v.salonId === salon.id) && v.status === 'approved').length;
      const totalRedemptions = store.redemptions.filter((r) => (r.salonId === salon._id || r.salonId === salon.id) && r.status === 'redeemed').length;

      return {
        ...salon,
        ownerId: owner ? { name: owner.name, email: owner.email, phone: owner.phone } : null,
        totalCustomers,
        totalVisits,
        totalRedemptions,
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

    if (isDbConnected()) {
      const salon = await Salon.findById(salonId);
      if (!salon) {
        return res.status(404).json({ success: false, message: 'Salon not found.' });
      }

      salon.isActive = !salon.isActive;
      await salon.save();

      return res.json({
        success: true,
        message: `Salon has been ${salon.isActive ? 'activated' : 'deactivated'}.`,
        isActive: salon.isActive,
      });
    }

    const store = await getMemoryStore();
    const salon = store.salons.find((s) => s._id === salonId || s.id === salonId);

    if (!salon) {
      return res.status(404).json({ success: false, message: 'Salon not found.' });
    }

    salon.isActive = !salon.isActive;

    res.json({
      success: true,
      message: `Salon has been ${salon.isActive ? 'activated' : 'deactivated'}.`,
      isActive: salon.isActive,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Superadmin: List recent platform visits across all salons
 * GET /api/admin/visits
 */
export const getGlobalVisits = async (req, res, next) => {
  try {
    if (isDbConnected()) {
      const visits = await Visit.find()
        .sort({ createdAt: -1 })
        .limit(50)
        .populate('customerId', 'name phone')
        .populate('salonId', 'name slug');

      return res.json({
        success: true,
        count: visits.length,
        visits,
      });
    }

    const store = await getMemoryStore();
    const visits = store.visits.slice(0, 50).map((v) => {
      const customer = store.customers.find((c) => c._id === v.customerId || c.id === v.customerId);
      const salon = store.salons.find((s) => s._id === v.salonId || s.id === v.salonId);
      return {
        ...v,
        customerId: customer ? { name: customer.name, phone: customer.phone } : null,
        salonId: salon ? { name: salon.name, slug: salon.slug } : null,
      };
    });

    res.json({
      success: true,
      count: visits.length,
      visits,
    });
  } catch (err) {
    next(err);
  }
};
