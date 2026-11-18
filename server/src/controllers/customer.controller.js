import { Customer } from '../models/Customer.js';
import { Salon } from '../models/Salon.js';
import { LoyaltyCard } from '../models/LoyaltyCard.js';
import { Visit } from '../models/Visit.js';
import { Redemption } from '../models/Redemption.js';

/**
 * Public Customer Registration or Scan Sign-in
 * When customer scans QR code at the salon or registers
 * POST /api/customer/register-or-login
 */
export const registerOrLoginCustomer = async (req, res, next) => {
  try {
    const { name, phone, salonSlug } = req.body;

    if (!phone || !salonSlug) {
      return res.status(400).json({
        success: false,
        message: 'Mobile number and salon identifier are required.',
      });
    }

    // Find salon
    const salon = await Salon.findOne({ slug: salonSlug, isActive: true });
    if (!salon) {
      return res.status(404).json({
        success: false,
        message: 'Salon not found or currently inactive.',
      });
    }

    const cleanPhone = phone.trim().replace(/[^\d+]/g, '');

    // Check if customer exists for this salon
    let customer = await Customer.findOne({ phone: cleanPhone, salonId: salon._id });

    let isNewCustomer = false;
    if (!customer) {
      if (!name || name.trim() === '') {
        return res.status(400).json({
          success: false,
          isNewCustomer: true,
          message: 'Welcome! Please provide your name to register your loyalty card.',
        });
      }

      customer = await Customer.create({
        name: name.trim(),
        phone: cleanPhone,
        salonId: salon._id,
      });
      isNewCustomer = true;
    } else if (name && name.trim() && customer.name !== name.trim()) {
      customer.name = name.trim();
      await customer.save();
    }

    // Find active loyalty card or create one
    let loyaltyCard = await LoyaltyCard.findOne({
      customerId: customer._id,
      salonId: salon._id,
      status: { $in: ['active', 'reward_unlocked'] },
    }).sort({ createdAt: -1 });

    if (!loyaltyCard) {
      loyaltyCard = await LoyaltyCard.create({
        customerId: customer._id,
        salonId: salon._id,
        currentStamps: 0,
        targetStamps: salon.stampsRequired || 7,
        cycleNumber: 1,
        status: 'active',
      });
    }

    res.json({
      success: true,
      isNewCustomer,
      customer: {
        id: customer._id,
        name: customer.name,
        phone: customer.phone,
        totalVisits: customer.totalVisits,
        totalRewardsEarned: customer.totalRewardsEarned,
        totalRewardsRedeemed: customer.totalRewardsRedeemed,
      },
      loyaltyCard: {
        id: loyaltyCard._id,
        cardToken: loyaltyCard.cardToken,
        currentStamps: loyaltyCard.currentStamps,
        targetStamps: loyaltyCard.targetStamps,
        cycleNumber: loyaltyCard.cycleNumber,
        status: loyaltyCard.status,
        unlockedReward: loyaltyCard.unlockedReward,
        lastStampDate: loyaltyCard.lastStampDate,
      },
      salon: {
        id: salon._id,
        name: salon.name,
        slug: salon.slug,
        phone: salon.phone,
        brandColor: salon.brandColor,
        tagline: salon.tagline,
        defaultReward: salon.defaultReward,
        services: salon.services,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get customer loyalty card by token or ID
 * GET /api/customer/card/:token
 */
export const getCardByToken = async (req, res, next) => {
  try {
    const { token } = req.params;

    const loyaltyCard = await LoyaltyCard.findOne({ cardToken: token })
      .populate('customerId', 'name phone totalVisits')
      .populate('salonId', 'name slug phone brandColor tagline defaultReward services');

    if (!loyaltyCard) {
      return res.status(404).json({
        success: false,
        message: 'Loyalty card not found.',
      });
    }

    // Get recent visits for this customer
    const visits = await Visit.find({
      customerId: loyaltyCard.customerId._id,
      salonId: loyaltyCard.salonId._id,
    })
      .sort({ createdAt: -1 })
      .limit(10);

    // Get any available redemptions
    const redemptions = await Redemption.find({
      customerId: loyaltyCard.customerId._id,
      salonId: loyaltyCard.salonId._id,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      loyaltyCard,
      visits,
      redemptions,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Salon Owner: Get all customers for their salon
 * GET /api/customer/salon-customers
 */
export const getSalonCustomers = async (req, res, next) => {
  try {
    const salonId = req.user.salonId;
    if (!salonId) {
      return res.status(400).json({ success: false, message: 'No salon associated with user.' });
    }

    const { search, status } = req.query;
    let query = { salonId };

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { phone: regex }];
    }

    if (status) {
      query.status = status;
    }

    const customers = await Customer.find(query)
      .sort({ lastVisitAt: -1, createdAt: -1 })
      .limit(100);

    // Fetch active cards for these customers
    const customerIds = customers.map((c) => c._id);
    const activeCards = await LoyaltyCard.find({
      customerId: { $in: customerIds },
      salonId,
      status: { $in: ['active', 'reward_unlocked'] },
    });

    const cardMap = {};
    activeCards.forEach((card) => {
      cardMap[card.customerId.toString()] = card;
    });

    const enrichedCustomers = customers.map((c) => {
      const card = cardMap[c._id.toString()];
      return {
        ...c.toObject(),
        currentStamps: card ? card.currentStamps : 0,
        cardStatus: card ? card.status : 'inactive',
        cardToken: card ? card.cardToken : null,
      };
    });

    res.json({
      success: true,
      count: enrichedCustomers.length,
      customers: enrichedCustomers,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Salon Owner: Get single customer full profile
 * GET /api/customer/:customerId
 */
export const getCustomerDetails = async (req, res, next) => {
  try {
    const salonId = req.user.salonId;
    const { customerId } = req.params;

    const customer = await Customer.findOne({ _id: customerId, salonId });
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found.' });
    }

    const [loyaltyCard, visits, redemptions] = await Promise.all([
      LoyaltyCard.findOne({
        customerId,
        salonId,
        status: { $in: ['active', 'reward_unlocked'] },
      }).sort({ createdAt: -1 }),
      Visit.find({ customerId, salonId }).sort({ createdAt: -1 }),
      Redemption.find({ customerId, salonId }).sort({ createdAt: -1 }),
    ]);

    res.json({
      success: true,
      customer,
      loyaltyCard,
      visits,
      redemptions,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Salon Owner: Update customer notes / VIP status
 * PUT /api/customer/:customerId
 */
export const updateCustomerStatus = async (req, res, next) => {
  try {
    const salonId = req.user.salonId;
    const { customerId } = req.params;
    const { notes, status } = req.body;

    const customer = await Customer.findOne({ _id: customerId, salonId });
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found.' });
    }

    if (notes !== undefined) customer.notes = notes;
    if (status && ['active', 'inactive', 'vip'].includes(status)) {
      customer.status = status;
    }

    await customer.save();

    res.json({
      success: true,
      message: 'Customer profile updated.',
      customer,
    });
  } catch (err) {
    next(err);
  }
};
