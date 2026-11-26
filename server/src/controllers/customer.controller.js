import crypto from 'crypto';
import { Customer } from '../models/Customer.js';
import { Salon } from '../models/Salon.js';
import { LoyaltyCard } from '../models/LoyaltyCard.js';
import { Visit } from '../models/Visit.js';
import { Redemption } from '../models/Redemption.js';
import { isDbConnected, getMemoryStore } from '../utils/memoryStore.js';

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

    const cleanPhone = phone.trim().replace(/[^\d+]/g, '');

    if (isDbConnected()) {
      let salon = await Salon.findOne({ slug: salonSlug.toLowerCase(), isActive: true });
      if (!salon) {
        const formattedName = req.body.salonName || salonSlug
          .split('-')
          .filter(Boolean)
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
        salon = await Salon.create({
          name: formattedName,
          slug: salonSlug.toLowerCase(),
          phone: '+1 (555) 349-8812',
          tagline: 'VIP Digital Loyalty & Beauty Rewards',
          defaultReward: {
            title: 'Free Luxury Hair Spa & Scalp Massage',
            description: 'Complimentary luxury treatment on completing 7 verified visits.',
            category: 'Hair Care',
          },
          services: [
            { name: 'Signature Blowout & Style', category: 'Hair Care', price: 45, durationMinutes: 45 },
            { name: 'Deep Botanical Hair Spa', category: 'Hair Care', price: 65, durationMinutes: 60 },
            { name: 'Radiance Golden Facial', category: 'Skin Care', price: 85, durationMinutes: 60 },
          ],
          isActive: true,
        });
      }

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

      return res.json({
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
    }

    // Memory store fallback
    const store = await getMemoryStore();
    let salon = store.salons.find(
      (s) => s.slug.toLowerCase() === salonSlug.toLowerCase() && s.isActive
    );

    if (!salon) {
      const formattedName = req.body.salonName || salonSlug
        .split('-')
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      const salonId = 'sln_' + salonSlug.toLowerCase().replace(/[^a-z0-9]/g, '_');
      salon = {
        _id: salonId,
        id: salonId,
        name: formattedName,
        slug: salonSlug.toLowerCase(),
        stampsRequired: 7,
        brandColor: '#D4AF37',
        tagline: 'VIP Digital Loyalty & Beauty Rewards',
        defaultReward: {
          title: 'Free Luxury Hair Spa & Scalp Massage',
          description: 'Complimentary luxury treatment on completing 7 verified visits.',
          category: 'Hair Care',
        },
        services: [
          { name: 'Signature Blowout & Style', category: 'Hair Care', price: 45 },
          { name: 'Deep Botanical Hair Spa', category: 'Hair Care', price: 65 },
          { name: 'Radiance Golden Facial', category: 'Skin Care', price: 85 },
        ],
        isActive: true,
        createdAt: new Date(),
      };
      store.salons.push(salon);
    }

    let customer = store.customers.find(
      (c) => c.phone === cleanPhone && (c.salonId === salon._id || c.salonId === salon.id)
    );

    let isNewCustomer = false;
    if (!customer) {
      if (!name || name.trim() === '') {
        return res.status(400).json({
          success: false,
          isNewCustomer: true,
          message: 'Welcome! Please provide your name to register your loyalty card.',
        });
      }

      const custId = 'cst_' + crypto.randomBytes(4).toString('hex');
      customer = {
        _id: custId,
        id: custId,
        name: name.trim(),
        phone: cleanPhone,
        salonId: salon._id || salon.id,
        totalVisits: 0,
        totalRewardsEarned: 0,
        totalRewardsRedeemed: 0,
        status: 'active',
        createdAt: new Date(),
      };
      store.customers.push(customer);
      isNewCustomer = true;
    } else if (name && name.trim()) {
      customer.name = name.trim();
    }

    let loyaltyCard = store.loyaltyCards.find(
      (card) =>
        (card.customerId === customer._id || card.customerId === customer.id) &&
        (card.salonId === salon._id || card.salonId === salon.id) &&
        ['active', 'reward_unlocked'].includes(card.status)
    );

    if (!loyaltyCard) {
      const cardId = 'crd_' + crypto.randomBytes(4).toString('hex');
      const cardToken = 'SP-' + crypto.randomBytes(3).toString('hex').toUpperCase();
      loyaltyCard = {
        _id: cardId,
        id: cardId,
        customerId: customer._id || customer.id,
        salonId: salon._id || salon.id,
        cardToken,
        currentStamps: 0,
        targetStamps: salon.stampsRequired || 7,
        cycleNumber: 1,
        status: 'active',
        unlockedReward: {
          rewardId: null,
          title: '',
          description: '',
          unlockedAt: null,
          redemptionCode: '',
        },
        lastStampDate: null,
        createdAt: new Date(),
      };
      store.loyaltyCards.push(loyaltyCard);
    }

    res.json({
      success: true,
      isNewCustomer,
      customer: {
        id: customer._id || customer.id,
        name: customer.name,
        phone: customer.phone,
        totalVisits: customer.totalVisits || 0,
        totalRewardsEarned: customer.totalRewardsEarned || 0,
        totalRewardsRedeemed: customer.totalRewardsRedeemed || 0,
      },
      loyaltyCard: {
        id: loyaltyCard._id || loyaltyCard.id,
        cardToken: loyaltyCard.cardToken,
        currentStamps: loyaltyCard.currentStamps,
        targetStamps: loyaltyCard.targetStamps,
        cycleNumber: loyaltyCard.cycleNumber,
        status: loyaltyCard.status,
        unlockedReward: loyaltyCard.unlockedReward,
        lastStampDate: loyaltyCard.lastStampDate,
      },
      salon: {
        id: salon._id || salon.id,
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

    if (isDbConnected()) {
      const loyaltyCard = await LoyaltyCard.findOne({ cardToken: token })
        .populate('customerId', 'name phone totalVisits')
        .populate('salonId', 'name slug phone brandColor tagline defaultReward services');

      if (!loyaltyCard) {
        return res.status(404).json({
          success: false,
          message: 'Loyalty card not found.',
        });
      }

      const visits = await Visit.find({
        customerId: loyaltyCard.customerId._id,
        salonId: loyaltyCard.salonId._id,
      })
        .sort({ createdAt: -1 })
        .limit(10);

      const redemptions = await Redemption.find({
        customerId: loyaltyCard.customerId._id,
        salonId: loyaltyCard.salonId._id,
      }).sort({ createdAt: -1 });

      return res.json({
        success: true,
        loyaltyCard,
        visits,
        redemptions,
      });
    }

    // Memory store fallback
    const store = await getMemoryStore();
    let card = store.loyaltyCards.find(
      (c) => c.cardToken === token || c._id === token || c.id === token
    );

    if (!card) {
      const cardId = 'crd_' + token.replace(/[^a-zA-Z0-9]/g, '_');
      card = {
        _id: cardId,
        id: cardId,
        customerId: store.customers[0]?._id || 'cst_sophia_001',
        salonId: store.salons[0]?._id || 'sln_glamour_001',
        cardToken: token,
        currentStamps: 0,
        targetStamps: 7,
        cycleNumber: 1,
        status: 'active',
        unlockedReward: { rewardId: null, title: '', description: '', unlockedAt: null, redemptionCode: '' },
        lastStampDate: null,
        createdAt: new Date(),
      };
      store.loyaltyCards.push(card);
    }

    const customer = store.customers.find(
      (c) => c._id === card.customerId || c.id === card.customerId
    );
    const salon = store.salons.find(
      (s) => s._id === card.salonId || s.id === card.salonId
    );

    const visits = store.visits
      .filter((v) => (v.customerId === card.customerId) && (v.salonId === card.salonId))
      .slice(0, 10);

    const redemptions = store.redemptions
      .filter((r) => (r.customerId === card.customerId) && (r.salonId === card.salonId));

    res.json({
      success: true,
      loyaltyCard: {
        ...card,
        customerId: customer ? { _id: customer._id || customer.id, name: customer.name, phone: customer.phone, totalVisits: customer.totalVisits } : null,
        salonId: salon ? { _id: salon._id || salon.id, name: salon.name, slug: salon.slug, phone: salon.phone, brandColor: salon.brandColor, tagline: salon.tagline, defaultReward: salon.defaultReward, services: salon.services } : null,
      },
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

    if (isDbConnected()) {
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

      return res.json({
        success: true,
        count: enrichedCustomers.length,
        customers: enrichedCustomers,
      });
    }

    // Memory store fallback
    const store = await getMemoryStore();
    let customers = store.customers.filter(
      (c) => c.salonId === salonId || c.salonId === req.user.salonId
    );

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      customers = customers.filter(
        (c) => c.name.toLowerCase().includes(q) || c.phone.includes(q)
      );
    }

    if (status) {
      customers = customers.filter((c) => c.status === status);
    }

    const enrichedCustomers = customers.map((c) => {
      const card = store.loyaltyCards.find(
        (cd) =>
          (cd.customerId === c._id || cd.customerId === c.id) &&
          ['active', 'reward_unlocked'].includes(cd.status)
      );
      return {
        ...c,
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

    if (isDbConnected()) {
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

      return res.json({
        success: true,
        customer,
        loyaltyCard,
        visits,
        redemptions,
      });
    }

    const store = await getMemoryStore();
    const customer = store.customers.find(
      (c) => (c._id === customerId || c.id === customerId) && (c.salonId === salonId)
    );

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found.' });
    }

    const loyaltyCard = store.loyaltyCards.find(
      (cd) => (cd.customerId === customer._id || cd.customerId === customer.id) && ['active', 'reward_unlocked'].includes(cd.status)
    );

    const visits = store.visits.filter(
      (v) => (v.customerId === customer._id || v.customerId === customer.id)
    );

    const redemptions = store.redemptions.filter(
      (r) => (r.customerId === customer._id || r.customerId === customer.id)
    );

    res.json({
      success: true,
      customer,
      loyaltyCard: loyaltyCard || null,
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

    if (isDbConnected()) {
      const customer = await Customer.findOne({ _id: customerId, salonId });
      if (!customer) {
        return res.status(404).json({ success: false, message: 'Customer not found.' });
      }

      if (notes !== undefined) customer.notes = notes;
      if (status && ['active', 'inactive', 'vip'].includes(status)) {
        customer.status = status;
      }

      await customer.save();

      return res.json({
        success: true,
        message: 'Customer profile updated.',
        customer,
      });
    }

    const store = await getMemoryStore();
    const customer = store.customers.find(
      (c) => (c._id === customerId || c.id === customerId) && (c.salonId === salonId)
    );

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found.' });
    }

    if (notes !== undefined) customer.notes = notes;
    if (status && ['active', 'inactive', 'vip'].includes(status)) {
      customer.status = status;
    }

    res.json({
      success: true,
      message: 'Customer profile updated.',
      customer,
    });
  } catch (err) {
    next(err);
  }
};
