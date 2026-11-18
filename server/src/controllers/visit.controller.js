import crypto from 'crypto';
import { Visit } from '../models/Visit.js';
import { Customer } from '../models/Customer.js';
import { LoyaltyCard } from '../models/LoyaltyCard.js';
import { Salon } from '../models/Salon.js';
import { Reward } from '../models/Reward.js';
import { Redemption } from '../models/Redemption.js';

/**
 * Customer requests a visit stamp
 * POST /api/visit/request
 */
export const requestVisitStamp = async (req, res, next) => {
  try {
    const { cardToken, serviceName, notes } = req.body;

    if (!cardToken) {
      return res.status(400).json({ success: false, message: 'Card token is required.' });
    }

    const card = await LoyaltyCard.findOne({ cardToken });
    if (!card) {
      return res.status(404).json({ success: false, message: 'Loyalty card not found.' });
    }

    const salon = await Salon.findById(card.salonId);
    if (!salon || !salon.isActive) {
      return res.status(400).json({ success: false, message: 'Salon is currently not accepting stamps.' });
    }

    // Check if card is currently waiting for reward redemption
    if (card.status === 'reward_unlocked') {
      return res.status(400).json({
        success: false,
        message: 'Congratulations! You have unlocked your reward. Please redeem it at the salon before starting your next card.',
      });
    }

    // Cooldown protection against fraudulent/accidental multiple clicks
    const cooldownHours = salon.visitCooldownHours || 4;
    const cooldownTime = new Date(Date.now() - cooldownHours * 60 * 60 * 1000);

    const recentPendingOrApproved = await Visit.findOne({
      customerId: card.customerId,
      salonId: card.salonId,
      status: { $in: ['pending', 'approved'] },
      requestedAt: { $gte: cooldownTime },
    }).sort({ requestedAt: -1 });

    if (recentPendingOrApproved) {
      if (recentPendingOrApproved.status === 'pending') {
        return res.status(400).json({
          success: false,
          message: 'You already have a visit stamp request pending salon approval.',
        });
      }
      return res.status(400).json({
        success: false,
        message: `A visit stamp was already recorded recently. Stamps can be collected every ${cooldownHours} hours.`,
      });
    }

    const nextStampNumber = card.currentStamps + 1;

    const visit = await Visit.create({
      salonId: card.salonId,
      customerId: card.customerId,
      loyaltyCardId: card._id,
      stampNumber: nextStampNumber,
      cycleNumber: card.cycleNumber,
      serviceName: serviceName || 'Salon Visit',
      notes: notes || '',
      status: 'pending',
      requestedAt: new Date(),
    });

    res.status(201).json({
      success: true,
      message: 'Visit stamp requested successfully! Please ask your salon specialist or cashier to approve it.',
      visit,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Salon Owner / Staff approves a visit stamp
 * POST /api/visit/:visitId/approve
 */
export const approveVisit = async (req, res, next) => {
  try {
    const salonId = req.user.salonId;
    const { visitId } = req.params;
    const { amountSpent, serviceName } = req.body;

    const visit = await Visit.findOne({ _id: visitId, salonId, status: 'pending' });
    if (!visit) {
      return res.status(404).json({
        success: false,
        message: 'Pending visit request not found or already processed.',
      });
    }

    const [card, customer, salon] = await Promise.all([
      LoyaltyCard.findById(visit.loyaltyCardId),
      Customer.findById(visit.customerId),
      Salon.findById(salonId),
    ]);

    if (!card || !customer || !salon) {
      return res.status(404).json({ success: false, message: 'Associated loyalty data not found.' });
    }

    // Increment stamps
    const targetStamps = card.targetStamps || salon.stampsRequired || 7;
    const newStampCount = card.currentStamps + 1;

    visit.status = 'approved';
    visit.approvedAt = new Date();
    visit.approvedBy = req.user._id;
    if (amountSpent !== undefined && amountSpent !== '') visit.amountSpent = Number(amountSpent);
    if (serviceName) visit.serviceName = serviceName;
    await visit.save();

    card.currentStamps = newStampCount;
    card.lastStampDate = new Date();

    customer.totalVisits += 1;
    customer.lastVisitAt = new Date();

    let rewardUnlocked = false;
    let redemption = null;

    // Check if 7th visit (target) reached!
    if (newStampCount >= targetStamps) {
      card.status = 'reward_unlocked';

      // Pick default or active reward
      let activeReward = await Reward.findOne({ salonId, isActive: true, isDefault: true });
      if (!activeReward) {
        activeReward = await Reward.findOne({ salonId, isActive: true });
      }

      const rewardTitle = activeReward
        ? activeReward.title
        : salon.defaultReward?.title || 'Free Luxury Hair Spa or Facial';
      const rewardDesc = activeReward
        ? activeReward.description
        : salon.defaultReward?.description || '7 visits completed complimentary reward.';

      const redemptionCode =
        'RW-' + crypto.randomBytes(3).toString('hex').toUpperCase();

      redemption = await Redemption.create({
        salonId,
        customerId: customer._id,
        loyaltyCardId: card._id,
        rewardId: activeReward?._id || null,
        rewardTitle,
        redemptionCode,
        status: 'unlocked',
        unlockedAt: new Date(),
        notes: `Unlocked on visit #${customer.totalVisits}`,
      });

      card.unlockedReward = {
        rewardId: activeReward?._id || null,
        title: rewardTitle,
        description: rewardDesc,
        unlockedAt: new Date(),
        redemptionCode,
      };

      customer.totalRewardsEarned += 1;
      rewardUnlocked = true;
    }

    await card.save();
    await customer.save();

    res.json({
      success: true,
      message: rewardUnlocked
        ? `Visit approved! 🎉 7th visit reached! Customer unlocked: "${card.unlockedReward.title}".`
        : `Visit approved! Stamp ${newStampCount}/${targetStamps} recorded.`,
      visit,
      card: {
        id: card._id,
        currentStamps: card.currentStamps,
        targetStamps: card.targetStamps,
        status: card.status,
        unlockedReward: card.unlockedReward,
      },
      rewardUnlocked,
      redemption,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Salon Owner / Staff rejects a visit stamp
 * POST /api/visit/:visitId/reject
 */
export const rejectVisit = async (req, res, next) => {
  try {
    const salonId = req.user.salonId;
    const { visitId } = req.params;
    const { rejectionReason } = req.body;

    const visit = await Visit.findOne({ _id: visitId, salonId, status: 'pending' });
    if (!visit) {
      return res.status(404).json({
        success: false,
        message: 'Pending visit request not found or already processed.',
      });
    }

    visit.status = 'rejected';
    visit.rejectionReason = rejectionReason || 'Salon declined visit confirmation';
    visit.approvedBy = req.user._id;
    await visit.save();

    res.json({
      success: true,
      message: 'Visit request rejected.',
      visit,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Salon Owner: Direct Quick Stamp by mobile number or cardToken
 * Used at checkout / counter
 * POST /api/visit/quick-stamp
 */
export const quickIssueStamp = async (req, res, next) => {
  try {
    const salonId = req.user.salonId;
    const { phone, cardToken, serviceName, amountSpent, customerName } = req.body;

    if (!phone && !cardToken) {
      return res.status(400).json({
        success: false,
        message: 'Please provide either customer mobile number or loyalty card token.',
      });
    }

    const salon = await Salon.findById(salonId);
    if (!salon) {
      return res.status(404).json({ success: false, message: 'Salon not found.' });
    }

    let customer;
    let card;

    if (cardToken) {
      card = await LoyaltyCard.findOne({ cardToken, salonId });
      if (card) {
        customer = await Customer.findById(card.customerId);
      }
    }

    if (!card && phone) {
      const cleanPhone = phone.trim().replace(/[^\d+]/g, '');
      customer = await Customer.findOne({ phone: cleanPhone, salonId });

      if (!customer) {
        // Register customer on the fly if needed
        customer = await Customer.create({
          name: customerName ? customerName.trim() : `Customer ${cleanPhone.slice(-4)}`,
          phone: cleanPhone,
          salonId,
        });
      }

      card = await LoyaltyCard.findOne({
        customerId: customer._id,
        salonId,
        status: { $in: ['active', 'reward_unlocked'] },
      }).sort({ createdAt: -1 });

      if (!card) {
        card = await LoyaltyCard.create({
          customerId: customer._id,
          salonId,
          currentStamps: 0,
          targetStamps: salon.stampsRequired || 7,
          cycleNumber: 1,
          status: 'active',
        });
      }
    }

    if (!card || !customer) {
      return res.status(404).json({
        success: false,
        message: 'Could not find or create customer loyalty card.',
      });
    }

    if (card.status === 'reward_unlocked') {
      return res.status(400).json({
        success: false,
        message: 'Customer already has a reward unlocked! Please redeem their existing reward before adding stamps for the next card.',
      });
    }

    const targetStamps = card.targetStamps || salon.stampsRequired || 7;
    const newStampCount = card.currentStamps + 1;

    // Create approved visit
    const visit = await Visit.create({
      salonId,
      customerId: customer._id,
      loyaltyCardId: card._id,
      stampNumber: newStampCount,
      cycleNumber: card.cycleNumber,
      serviceName: serviceName || 'Direct Counter Visit',
      amountSpent: amountSpent ? Number(amountSpent) : 0,
      status: 'approved',
      requestedAt: new Date(),
      approvedAt: new Date(),
      approvedBy: req.user._id,
    });

    card.currentStamps = newStampCount;
    card.lastStampDate = new Date();
    customer.totalVisits += 1;
    customer.lastVisitAt = new Date();

    let rewardUnlocked = false;
    let redemption = null;

    if (newStampCount >= targetStamps) {
      card.status = 'reward_unlocked';

      let activeReward = await Reward.findOne({ salonId, isActive: true, isDefault: true });
      if (!activeReward) {
        activeReward = await Reward.findOne({ salonId, isActive: true });
      }

      const rewardTitle = activeReward
        ? activeReward.title
        : salon.defaultReward?.title || 'Free Luxury Hair Spa or Facial';
      const rewardDesc = activeReward
        ? activeReward.description
        : salon.defaultReward?.description || '7 visits completed complimentary reward.';

      const redemptionCode =
        'RW-' + crypto.randomBytes(3).toString('hex').toUpperCase();

      redemption = await Redemption.create({
        salonId,
        customerId: customer._id,
        loyaltyCardId: card._id,
        rewardId: activeReward?._id || null,
        rewardTitle,
        redemptionCode,
        status: 'unlocked',
        unlockedAt: new Date(),
      });

      card.unlockedReward = {
        rewardId: activeReward?._id || null,
        title: rewardTitle,
        description: rewardDesc,
        unlockedAt: new Date(),
        redemptionCode,
      };

      customer.totalRewardsEarned += 1;
      rewardUnlocked = true;
    }

    await card.save();
    await customer.save();

    res.json({
      success: true,
      message: rewardUnlocked
        ? `Stamp issued! 🌟 Reward unlocked for ${customer.name}: ${card.unlockedReward.title}`
        : `Stamp ${newStampCount}/${targetStamps} recorded for ${customer.name}.`,
      customer: {
        id: customer._id,
        name: customer.name,
        phone: customer.phone,
      },
      card: {
        id: card._id,
        cardToken: card.cardToken,
        currentStamps: card.currentStamps,
        targetStamps: card.targetStamps,
        status: card.status,
        unlockedReward: card.unlockedReward,
      },
      rewardUnlocked,
      redemption,
      visit,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Salon Owner: List all visits with status filter
 * GET /api/visit/salon-visits
 */
export const getSalonVisits = async (req, res, next) => {
  try {
    const salonId = req.user.salonId;
    const { status, limit = 50, page = 1 } = req.query;

    const query = { salonId };
    if (status && ['pending', 'approved', 'rejected'].includes(status)) {
      query.status = status;
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [visits, total] = await Promise.all([
      Visit.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .populate('customerId', 'name phone')
        .populate('approvedBy', 'name'),
      Visit.countDocuments(query),
    ]);

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      visits,
    });
  } catch (err) {
    next(err);
  }
};
