import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import mongoose from 'mongoose';

export const isDbConnected = () => {
  return mongoose.connection && mongoose.connection.readyState === 1;
};

// Global memory state for serverless or fallback environments
let memoryData = null;

export const getMemoryStore = async () => {
  if (memoryData) return memoryData;

  const hashedPassword = await bcrypt.hash('Password123!', 10);

  const ownerId = 'usr_owner_001';
  const adminId = 'usr_admin_001';
  const salonId = 'sln_glamour_001';
  const defaultRewardId = 'rwd_hairspa_001';
  const customer1Id = 'cst_sophia_001';
  const customer2Id = 'cst_zara_002';
  const card1Id = 'crd_sophia_001';
  const card2Id = 'crd_zara_002';

  memoryData = {
    users: [
      {
        _id: ownerId,
        id: ownerId,
        name: 'Camilla Belle',
        email: 'owner@glamourstudio.com',
        password: hashedPassword,
        phone: '+1 (555) 349-8812',
        role: 'salon_owner',
        salonId: salonId,
        isActive: true,
      },
      {
        _id: adminId,
        id: adminId,
        name: 'Elena Rostova (Superadmin)',
        email: 'admin@salonperks.com',
        password: hashedPassword,
        phone: '+1 (555) 019-2831',
        role: 'superadmin',
        salonId: null,
        isActive: true,
      },
    ],
    salons: [
      {
        _id: salonId,
        id: salonId,
        name: 'Glamour Haven Beauty Lounge',
        slug: 'glamour-haven',
        ownerId: ownerId,
        phone: '+1 (555) 349-8812',
        email: 'hello@glamourhaven.com',
        address: {
          street: '450 Fashion Avenue, Suite 12',
          city: 'New York',
          state: 'NY',
          postalCode: '10018',
        },
        tagline: 'Luxury Hair, Skin & Wellness Sanctuary',
        description: 'An exclusive boutique salon offering bespoke hair styling, relaxing hair spas, rejuvenating organic facials, and luxury beauty treatments.',
        logo: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=300&q=80',
        banner: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80',
        brandColor: '#D4AF37',
        stampsRequired: 7,
        defaultReward: {
          title: 'Free Luxury Hair Spa & Scalp Massage',
          description: 'Indulge in a 45-minute deep nourishing treatment, botanical hair mask, and relaxing scalp massage.',
          category: 'Hair Care',
        },
        qrCodeDataUrl: '',
        visitCooldownHours: 4,
        isActive: true,
        staffSecretPin: '1234',
        createdAt: new Date('2026-01-01'),
        services: [
          { name: 'Signature Blowout & Style', category: 'Hair Care', price: 45, durationMinutes: 45, _id: 'srv_1' },
          { name: 'Deep Botanical Hair Spa', category: 'Hair Care', price: 65, durationMinutes: 60, _id: 'srv_2' },
          { name: 'Radiance Golden Facial', category: 'Skin Care', price: 85, durationMinutes: 60, _id: 'srv_3' },
          { name: 'Designer Haircut & Gloss', category: 'Hair Care', price: 60, durationMinutes: 50, _id: 'srv_4' },
          { name: 'Eyebrow Threading & Tint', category: 'Beauty & Grooming', price: 25, durationMinutes: 20, _id: 'srv_5' },
          { name: 'Luxury Gel Spa Manicure', category: 'Nail Care', price: 50, durationMinutes: 45, _id: 'srv_6' },
        ],
      },
    ],
    rewards: [
      {
        _id: defaultRewardId,
        id: defaultRewardId,
        salonId: salonId,
        title: 'Free Luxury Hair Spa & Scalp Massage',
        description: 'Indulge in a 45-minute deep nourishing botanical hair mask and soothing scalp massage.',
        category: 'Hair Care',
        stampsRequired: 7,
        estimatedValue: 65,
        iconName: 'Sparkles',
        isActive: true,
        isDefault: true,
        createdAt: new Date('2026-01-01'),
      },
      {
        _id: 'rwd_facial_002',
        id: 'rwd_facial_002',
        salonId: salonId,
        title: 'Free Radiant Glow Facial',
        description: 'Rejuvenating 50-minute deep cleansing and glow treatment with hyaluronic hydration.',
        category: 'Skin & Facial',
        stampsRequired: 7,
        estimatedValue: 85,
        iconName: 'Smile',
        isActive: true,
        isDefault: false,
        createdAt: new Date('2026-01-01'),
      },
      {
        _id: 'rwd_threading_003',
        id: 'rwd_threading_003',
        salonId: salonId,
        title: 'Free Eyebrow Threading & Tint',
        description: 'Expert facial threading, brow shaping and organic henna tint.',
        category: 'Beauty & Grooming',
        stampsRequired: 7,
        estimatedValue: 25,
        iconName: 'Eye',
        isActive: true,
        isDefault: false,
        createdAt: new Date('2026-01-01'),
      },
      {
        _id: 'rwd_haircut_004',
        id: 'rwd_haircut_004',
        salonId: salonId,
        title: 'Free Precision Haircut & Styling',
        description: 'Personalized haircut with wash, conditioning and blowout finish.',
        category: 'Hair Care',
        stampsRequired: 7,
        estimatedValue: 60,
        iconName: 'Scissors',
        isActive: true,
        isDefault: false,
        createdAt: new Date('2026-01-01'),
      },
    ],
    customers: [
      {
        _id: customer1Id,
        id: customer1Id,
        name: 'Sophia Montgomery',
        phone: '+15551234567',
        salonId: salonId,
        totalVisits: 7,
        totalRewardsEarned: 1,
        totalRewardsRedeemed: 0,
        lastVisitAt: new Date(),
        status: 'vip',
        createdAt: new Date('2026-02-01'),
      },
      {
        _id: customer2Id,
        id: customer2Id,
        name: 'Zara Patel',
        phone: '+15554567890',
        salonId: salonId,
        totalVisits: 6,
        totalRewardsEarned: 0,
        totalRewardsRedeemed: 0,
        lastVisitAt: new Date(Date.now() - 3600000),
        status: 'active',
        createdAt: new Date('2026-02-10'),
      },
    ],
    loyaltyCards: [
      {
        _id: card1Id,
        id: card1Id,
        customerId: customer1Id,
        salonId: salonId,
        currentStamps: 7,
        targetStamps: 7,
        cycleNumber: 1,
        status: 'reward_unlocked',
        cardToken: 'SP-GOLD-7788',
        unlockedReward: {
          rewardId: defaultRewardId,
          title: 'Free Luxury Hair Spa & Scalp Massage',
          description: 'Indulge in a 45-minute deep nourishing botanical hair mask and soothing scalp massage.',
          unlockedAt: new Date(),
          redemptionCode: 'RW-GOLD-7788',
        },
        lastStampDate: new Date(),
        createdAt: new Date('2026-02-01'),
      },
      {
        _id: card2Id,
        id: card2Id,
        customerId: customer2Id,
        salonId: salonId,
        currentStamps: 6,
        targetStamps: 7,
        cycleNumber: 1,
        status: 'active',
        cardToken: 'SP-ZARA-4567',
        unlockedReward: { rewardId: null, title: '', description: '', unlockedAt: null, redemptionCode: '' },
        lastStampDate: new Date(Date.now() - 3600000),
        createdAt: new Date('2026-02-10'),
      },
    ],
    visits: [
      {
        _id: 'vst_pending_001',
        id: 'vst_pending_001',
        salonId: salonId,
        customerId: customer2Id,
        loyaltyCardId: card2Id,
        stampNumber: 7,
        cycleNumber: 1,
        serviceName: 'Radiance Golden Facial',
        amountSpent: 85,
        status: 'pending',
        notes: 'Customer at chair 3 waiting for stamp approval to unlock 7th visit reward!',
        requestedAt: new Date(),
        createdAt: new Date(),
      },
    ],
    redemptions: [
      {
        _id: 'rdm_001',
        id: 'rdm_001',
        salonId: salonId,
        customerId: customer1Id,
        loyaltyCardId: card1Id,
        rewardId: defaultRewardId,
        rewardTitle: 'Free Luxury Hair Spa & Scalp Massage',
        redemptionCode: 'RW-GOLD-7788',
        status: 'unlocked',
        unlockedAt: new Date(),
        redeemedAt: null,
        redeemedBy: null,
        notes: 'Unlocked upon 7th verified salon appointment',
        createdAt: new Date(),
      },
    ],
  };

  return memoryData;
};
