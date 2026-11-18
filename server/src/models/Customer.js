import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide customer name'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Please provide customer mobile number'],
      trim: true,
    },
    salonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Salon',
      required: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    notes: {
      type: String,
      default: '',
    },
    totalVisits: {
      type: Number,
      default: 0,
    },
    totalRewardsEarned: {
      type: Number,
      default: 0,
    },
    totalRewardsRedeemed: {
      type: Number,
      default: 0,
    },
    lastVisitAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'vip'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index so a phone number is unique within a specific salon
customerSchema.index({ phone: 1, salonId: 1 }, { unique: true });

export const Customer = mongoose.model('Customer', customerSchema);
