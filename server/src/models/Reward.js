import mongoose from 'mongoose';

const rewardSchema = new mongoose.Schema(
  {
    salonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Salon',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Please provide reward title'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      enum: ['Hair Care', 'Skin & Facial', 'Beauty & Grooming', 'Nail Care', 'Massage & Spa', 'Special'],
      default: 'Hair Care',
    },
    stampsRequired: {
      type: Number,
      default: 7,
      min: 1,
    },
    estimatedValue: {
      type: Number,
      default: 35,
    },
    iconName: {
      type: String,
      default: 'Sparkles',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

rewardSchema.index({ salonId: 1, isActive: 1 });

export const Reward = mongoose.model('Reward', rewardSchema);
