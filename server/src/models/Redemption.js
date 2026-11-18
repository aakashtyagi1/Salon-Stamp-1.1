import mongoose from 'mongoose';
import crypto from 'crypto';

const redemptionSchema = new mongoose.Schema(
  {
    salonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Salon',
      required: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
    },
    loyaltyCardId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LoyaltyCard',
      required: true,
    },
    rewardId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Reward',
      default: null,
    },
    rewardTitle: {
      type: String,
      required: true,
    },
    redemptionCode: {
      type: String,
      unique: true,
      default: () => 'RW-' + crypto.randomBytes(3).toString('hex').toUpperCase(),
    },
    status: {
      type: String,
      enum: ['unlocked', 'redeemed', 'expired'],
      default: 'unlocked',
    },
    unlockedAt: {
      type: Date,
      default: Date.now,
    },
    redeemedAt: {
      type: Date,
      default: null,
    },
    redeemedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

redemptionSchema.index({ salonId: 1, status: 1 });
redemptionSchema.index({ redemptionCode: 1 });
redemptionSchema.index({ customerId: 1, salonId: 1 });

export const Redemption = mongoose.model('Redemption', redemptionSchema);
