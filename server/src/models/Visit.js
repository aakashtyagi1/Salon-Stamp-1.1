import mongoose from 'mongoose';

const visitSchema = new mongoose.Schema(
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
    stampNumber: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    cycleNumber: {
      type: Number,
      default: 1,
    },
    serviceName: {
      type: String,
      default: 'Salon Service',
      trim: true,
    },
    amountSpent: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    notes: {
      type: String,
      default: '',
    },
    requestedAt: {
      type: Date,
      default: Date.now,
    },
    approvedAt: {
      type: Date,
      default: null,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    rejectionReason: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

visitSchema.index({ salonId: 1, status: 1 });
visitSchema.index({ customerId: 1, salonId: 1, requestedAt: -1 });

export const Visit = mongoose.model('Visit', visitSchema);
