import crypto from 'crypto';
import { Reward } from '../models/Reward.js';
import { Redemption } from '../models/Redemption.js';
import { LoyaltyCard } from '../models/LoyaltyCard.js';
import { Customer } from '../models/Customer.js';
import { Salon } from '../models/Salon.js';
import { isDbConnected, getMemoryStore } from '../utils/memoryStore.js';

/**
 * List rewards for salon
 * GET /api/reward/salon-rewards
 */
export const getSalonRewards = async (req, res, next) => {
  try {
    const salonId = req.user.salonId;

    if (isDbConnected()) {
      const rewards = await Reward.find({ salonId }).sort({ isDefault: -1, createdAt: 1 });
      return res.json({
        success: true,
        count: rewards.length,
        rewards,
      });
    }

    const store = await getMemoryStore();
    const rewards = store.rewards.filter(
      (r) => r.salonId === salonId || r.salonId === req.user.salonId
    );

    res.json({
      success: true,
      count: rewards.length,
      rewards,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Create custom salon reward
 * POST /api/reward
 */
export const createReward = async (req, res, next) => {
  try {
    const salonId = req.user.salonId;
    const { title, description, category, stampsRequired, estimatedValue, iconName, isDefault } =
      req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Reward title is required.' });
    }

    if (isDbConnected()) {
      if (isDefault) {
        await Reward.updateMany({ salonId }, { isDefault: false });
      }

      const reward = await Reward.create({
        salonId,
        title: title.trim(),
        description: description || '',
        category: category || 'Hair Care',
        stampsRequired: stampsRequired ? Number(stampsRequired) : 7,
        estimatedValue: estimatedValue ? Number(estimatedValue) : 35,
        iconName: iconName || 'Sparkles',
        isDefault: Boolean(isDefault),
      });

      return res.status(201).json({
        success: true,
        message: 'Reward created successfully.',
        reward,
      });
    }

    const store = await getMemoryStore();
    if (isDefault) {
      store.rewards.forEach((r) => {
        if (r.salonId === salonId) r.isDefault = false;
      });
    }

    const rwdId = 'rwd_' + crypto.randomBytes(4).toString('hex');
    const reward = {
      _id: rwdId,
      id: rwdId,
      salonId,
      title: title.trim(),
      description: description || '',
      category: category || 'Hair Care',
      stampsRequired: stampsRequired ? Number(stampsRequired) : 7,
      estimatedValue: estimatedValue ? Number(estimatedValue) : 35,
      iconName: iconName || 'Sparkles',
      isActive: true,
      isDefault: Boolean(isDefault),
      createdAt: new Date(),
    };

    store.rewards.push(reward);

    res.status(201).json({
      success: true,
      message: 'Reward created successfully.',
      reward,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Update salon reward
 * PUT /api/reward/:rewardId
 */
export const updateReward = async (req, res, next) => {
  try {
    const salonId = req.user.salonId;
    const { rewardId } = req.params;
    const { title, description, category, stampsRequired, estimatedValue, iconName, isActive, isDefault } =
      req.body;

    if (isDbConnected()) {
      const reward = await Reward.findOne({ _id: rewardId, salonId });
      if (!reward) {
        return res.status(404).json({ success: false, message: 'Reward not found.' });
      }

      if (isDefault) {
        await Reward.updateMany({ salonId, _id: { $ne: reward._id } }, { isDefault: false });
      }

      if (title) reward.title = title.trim();
      if (description !== undefined) reward.description = description;
      if (category) reward.category = category;
      if (stampsRequired !== undefined) reward.stampsRequired = Number(stampsRequired);
      if (estimatedValue !== undefined) reward.estimatedValue = Number(estimatedValue);
      if (iconName) reward.iconName = iconName;
      if (isActive !== undefined) reward.isActive = Boolean(isActive);
      if (isDefault !== undefined) reward.isDefault = Boolean(isDefault);

      await reward.save();

      return res.json({
        success: true,
        message: 'Reward updated successfully.',
        reward,
      });
    }

    const store = await getMemoryStore();
    const reward = store.rewards.find(
      (r) => (r._id === rewardId || r.id === rewardId) && r.salonId === salonId
    );

    if (!reward) {
      return res.status(404).json({ success: false, message: 'Reward not found.' });
    }

    if (isDefault) {
      store.rewards.forEach((r) => {
        if (r.salonId === salonId && r._id !== reward._id && r.id !== reward.id) {
          r.isDefault = false;
        }
      });
    }

    if (title) reward.title = title.trim();
    if (description !== undefined) reward.description = description;
    if (category) reward.category = category;
    if (stampsRequired !== undefined) reward.stampsRequired = Number(stampsRequired);
    if (estimatedValue !== undefined) reward.estimatedValue = Number(estimatedValue);
    if (iconName) reward.iconName = iconName;
    if (isActive !== undefined) reward.isActive = Boolean(isActive);
    if (isDefault !== undefined) reward.isDefault = Boolean(isDefault);

    res.json({
      success: true,
      message: 'Reward updated successfully.',
      reward,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Delete salon reward
 * DELETE /api/reward/:rewardId
 */
export const deleteReward = async (req, res, next) => {
  try {
    const salonId = req.user.salonId;
    const { rewardId } = req.params;

    if (isDbConnected()) {
      const reward = await Reward.findOneAndDelete({ _id: rewardId, salonId });
      if (!reward) {
        return res.status(404).json({ success: false, message: 'Reward not found.' });
      }

      return res.json({
        success: true,
        message: 'Reward removed successfully.',
      });
    }

    const store = await getMemoryStore();
    const index = store.rewards.findIndex(
      (r) => (r._id === rewardId || r.id === rewardId) && r.salonId === salonId
    );

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Reward not found.' });
    }

    store.rewards.splice(index, 1);

    res.json({
      success: true,
      message: 'Reward removed successfully.',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Verify and Redeem customer reward code
 * POST /api/reward/redeem
 */
export const redeemRewardCode = async (req, res, next) => {
  try {
    const salonId = req.user.salonId;
    const { code, notes } = req.body;

    if (!code || !code.trim()) {
      return res.status(400).json({ success: false, message: 'Please enter a redemption code.' });
    }

    const cleanCode = code.trim().toUpperCase();

    if (isDbConnected()) {
      const redemption = await Redemption.findOne({
        redemptionCode: cleanCode,
        salonId,
      }).populate('customerId', 'name phone');

      if (!redemption) {
        return res.status(404).json({
          success: false,
          message: 'Invalid redemption code for this salon.',
        });
      }

      if (redemption.status === 'redeemed') {
        return res.status(400).json({
          success: false,
          message: `This reward code was already redeemed on ${new Date(redemption.redeemedAt).toLocaleDateString()}.`,
          redemption,
        });
      }

      redemption.status = 'redeemed';
      redemption.redeemedAt = new Date();
      redemption.redeemedBy = req.user._id;
      if (notes) redemption.notes = notes;
      await redemption.save();

      const customer = await Customer.findById(redemption.customerId._id);
      if (customer) {
        customer.totalRewardsRedeemed += 1;
        await customer.save();
      }

      const loyaltyCard = await LoyaltyCard.findById(redemption.loyaltyCardId);
      if (loyaltyCard) {
        loyaltyCard.currentStamps = 0;
        loyaltyCard.cycleNumber += 1;
        loyaltyCard.status = 'active';
        loyaltyCard.unlockedReward = {
          rewardId: null,
          title: '',
          description: '',
          unlockedAt: null,
          redemptionCode: '',
        };
        await loyaltyCard.save();
      }

      return res.json({
        success: true,
        message: `Reward successfully redeemed! 🎉 Enjoy your complimentary "${redemption.rewardTitle}". A fresh loyalty stamp card has been opened for ${customer?.name || 'the customer'}.`,
        redemption,
        customer: customer
          ? {
              name: customer.name,
              phone: customer.phone,
              totalRewardsRedeemed: customer.totalRewardsRedeemed,
            }
          : null,
      });
    }

    // Memory store fallback
    const store = await getMemoryStore();
    const redemption = store.redemptions.find(
      (r) => r.redemptionCode === cleanCode && (r.salonId === salonId || r.salonId === req.user.salonId)
    );

    if (!redemption) {
      return res.status(404).json({
        success: false,
        message: 'Invalid redemption code for this salon.',
      });
    }

    if (redemption.status === 'redeemed') {
      return res.status(400).json({
        success: false,
        message: `This reward code was already redeemed on ${new Date(redemption.redeemedAt).toLocaleDateString()}.`,
        redemption,
      });
    }

    redemption.status = 'redeemed';
    redemption.redeemedAt = new Date();
    redemption.redeemedBy = req.user.id || req.user._id;
    if (notes) redemption.notes = notes;

    const customer = store.customers.find(
      (c) => c._id === redemption.customerId || c.id === redemption.customerId
    );
    if (customer) {
      customer.totalRewardsRedeemed = (customer.totalRewardsRedeemed || 0) + 1;
    }

    const card = store.loyaltyCards.find(
      (cd) => cd._id === redemption.loyaltyCardId || cd.id === redemption.loyaltyCardId
    );
    if (card) {
      card.currentStamps = 0;
      card.cycleNumber = (card.cycleNumber || 1) + 1;
      card.status = 'active';
      card.unlockedReward = {
        rewardId: null,
        title: '',
        description: '',
        unlockedAt: null,
        redemptionCode: '',
      };
    }

    res.json({
      success: true,
      message: `Reward successfully redeemed! 🎉 Enjoy your complimentary "${redemption.rewardTitle}". A fresh loyalty stamp card has been opened for ${customer?.name || 'the customer'}.`,
      redemption: {
        ...redemption,
        customerId: customer ? { name: customer.name, phone: customer.phone } : null,
      },
      customer: customer
        ? {
            name: customer.name,
            phone: customer.phone,
            totalRewardsRedeemed: customer.totalRewardsRedeemed,
          }
        : null,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * List Redemptions for salon
 * GET /api/reward/redemptions
 */
export const getSalonRedemptions = async (req, res, next) => {
  try {
    const salonId = req.user.salonId;
    const { status } = req.query;

    if (isDbConnected()) {
      const query = { salonId };
      if (status && ['unlocked', 'redeemed', 'expired'].includes(status)) {
        query.status = status;
      }

      const redemptions = await Redemption.find(query)
        .sort({ createdAt: -1 })
        .populate('customerId', 'name phone')
        .populate('redeemedBy', 'name');

      return res.json({
        success: true,
        count: redemptions.length,
        redemptions,
      });
    }

    const store = await getMemoryStore();
    let redemptions = store.redemptions.filter(
      (r) => r.salonId === salonId || r.salonId === req.user.salonId
    );

    if (status && ['unlocked', 'redeemed', 'expired'].includes(status)) {
      redemptions = redemptions.filter((r) => r.status === status);
    }

    const populatedRedemptions = redemptions.map((r) => {
      const cust = store.customers.find((c) => c._id === r.customerId || c.id === r.customerId);
      return {
        ...r,
        customerId: cust ? { name: cust.name, phone: cust.phone } : null,
      };
    });

    res.json({
      success: true,
      count: populatedRedemptions.length,
      redemptions: populatedRedemptions,
    });
  } catch (err) {
    next(err);
  }
};
