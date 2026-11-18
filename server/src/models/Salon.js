import mongoose from 'mongoose';

const serviceItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, default: 'General' },
  price: { type: Number, default: 0 },
  durationMinutes: { type: Number, default: 30 },
  description: { type: String, default: '' },
});

const salonSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide salon name'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    phone: {
      type: String,
      required: [true, 'Salon phone number is required'],
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    address: {
      street: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      postalCode: { type: String, default: '' },
    },
    tagline: {
      type: String,
      default: 'Where Beauty Meets Luxury & Care',
    },
    description: {
      type: String,
      default: 'Indulge in premium salon services crafted to pamper your hair, skin, and beauty.',
    },
    logo: {
      type: String,
      default: '',
    },
    banner: {
      type: String,
      default: '',
    },
    brandColor: {
      type: String,
      default: '#D4AF37', // Champagne Gold
    },
    stampsRequired: {
      type: Number,
      default: 7,
      min: 3,
      max: 12,
    },
    defaultReward: {
      title: {
        type: String,
        default: 'Free Luxury Hair Spa & Wash',
      },
      description: {
        type: String,
        default: 'Enjoy a rejuvenating deep conditioning hair spa and relaxing scalp massage.',
      },
      category: {
        type: String,
        default: 'Hair Care',
      },
    },
    services: [serviceItemSchema],
    qrCodeDataUrl: {
      type: String,
      default: '',
    },
    visitCooldownHours: {
      type: Number,
      default: 4, // Prevents duplicate check-in within 4 hours
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    staffSecretPin: {
      type: String,
      default: '1234', // Quick PIN for staff on-counter visit approval
    },
  },
  {
    timestamps: true,
  }
);

// Virtual for formatted address
salonSchema.virtual('fullAddress').get(function () {
  const parts = [this.address.street, this.address.city, this.address.state]
    .filter(Boolean);
  return parts.join(', ') || 'Address on file';
});

export const Salon = mongoose.model('Salon', salonSchema);
