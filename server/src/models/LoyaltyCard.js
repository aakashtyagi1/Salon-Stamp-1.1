import mongoose from 'mongoose';
import crypto from 'crypto';

const loyaltyCardSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
    },
    salonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Salon',
      required: true,
    },
    currentStamps: {
      type: Number,
      default: 0,
      min: 0,
      max: 12,
    },
    targetStamps: {
      type: Number,
      default: 7,
    },
    cycleNumber: {
      type: Number,
      default: 1,
    },
    status: {
      type: String,
      enum: ['active', 'reward_unlocked', 'redeemed', 'expired'],
      default: 'active',
    },
    cardToken: {
      type: String,
      unique: true,
      default: () => 'SP-' + crypto.randomBytes(4).toString('hex').toUpperCase(),
    },
    unlockedReward: {
      rewardId: { type: mongoose.Schema.Types.ObjectId, ref: 'Reward', default: null },
      title: { type: String, default: '' },
      description: { type: String, default: '' },
      unlockedAt: { type: Date, default: null },
      redemptionCode: { type: String, default: '' },
    },
    lastStampDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to look up active card quickly
loyaltyCardSchema.index({ customerId: 1, salonId: 1, cycleNumber: 1 });
loyaltyCardSchema.index({ cardToken: 1 });

export const LoyaltyCard = mongoose.model('LoyaltyCard', loyaltyCardSchema);
