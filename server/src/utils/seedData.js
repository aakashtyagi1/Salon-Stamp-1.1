import dotenv from 'dotenv';
dotenv.config();

import { connectDB, closeDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Salon } from '../models/Salon.js';
import { Customer } from '../models/Customer.js';
import { LoyaltyCard } from '../models/LoyaltyCard.js';
import { Visit } from '../models/Visit.js';
import { Reward } from '../models/Reward.js';
import { Redemption } from '../models/Redemption.js';
import { generateQRCodeDataUrl } from './qrGenerator.js';

export const seedDatabase = async () => {
  try {
    console.log('🌱 Starting SalonPerks database seeding...');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Salon.deleteMany({}),
      Customer.deleteMany({}),
      LoyaltyCard.deleteMany({}),
      Visit.deleteMany({}),
      Reward.deleteMany({}),
      Redemption.deleteMany({}),
    ]);

    console.log('🧹 Cleaned existing collections.');

    // 1. Create Superadmin User
    const adminUser = await User.create({
      name: 'Elena Rostova (Superadmin)',
      email: 'admin@salonperks.com',
      password: 'Password123!',
      phone: '+1 (555) 019-2831',
      role: 'superadmin',
      isActive: true,
    });

    // 2. Create Salon Owner
    const ownerUser = await User.create({
      name: 'Camilla Belle',
      email: 'owner@glamourstudio.com',
      password: 'Password123!',
      phone: '+1 (555) 349-8812',
      role: 'salon_owner',
      isActive: true,
    });

    // 3. Create Demo Salon: "Glamour Haven Beauty Lounge"
    const clientBaseUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const slug = 'glamour-haven';
    const qrDataUrl = await generateQRCodeDataUrl(`${clientBaseUrl}/s/${slug}`);

    const salon = await Salon.create({
      name: 'Glamour Haven Beauty Lounge',
      slug,
      ownerId: ownerUser._id,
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
      brandColor: '#D4AF37', // Champagne Gold
      stampsRequired: 7,
      defaultReward: {
        title: 'Free Luxury Hair Spa & Scalp Massage',
        description: 'Indulge in a 45-minute deep nourishing treatment, botanical hair mask, and relaxing scalp massage.',
        category: 'Hair Care',
      },
      qrCodeDataUrl: qrDataUrl,
      visitCooldownHours: 4,
      staffSecretPin: '1234',
      services: [
        { name: 'Signature Blowout & Style', category: 'Hair Care', price: 45, durationMinutes: 45 },
        { name: 'Deep Botanical Hair Spa', category: 'Hair Care', price: 65, durationMinutes: 60 },
        { name: 'Radiance Golden Facial', category: 'Skin Care', price: 85, durationMinutes: 60 },
        { name: 'Designer Haircut & Gloss', category: 'Hair Care', price: 60, durationMinutes: 50 },
        { name: 'Eyebrow Threading & Tint', category: 'Beauty & Grooming', price: 25, durationMinutes: 20 },
        { name: 'Luxury Gel Spa Manicure', category: 'Nail Care', price: 50, durationMinutes: 45 },
      ],
    });

    ownerUser.salonId = salon._id;
    await ownerUser.save();

    // 4. Create Rewards for Salon
    const defaultReward = await Reward.create({
      salonId: salon._id,
      title: 'Free Luxury Hair Spa & Scalp Massage',
      description: 'Indulge in a 45-minute deep nourishing botanical hair mask and soothing scalp massage.',
      category: 'Hair Care',
      stampsRequired: 7,
      estimatedValue: 65,
      iconName: 'Sparkles',
      isActive: true,
      isDefault: true,
    });

    await Reward.create([
      {
        salonId: salon._id,
        title: 'Free Radiant Glow Facial',
        description: 'Rejuvenating 50-minute deep cleansing and glow treatment with hyaluronic hydration.',
        category: 'Skin & Facial',
        stampsRequired: 7,
        estimatedValue: 85,
        iconName: 'Smile',
        isActive: true,
        isDefault: false,
      },
      {
        salonId: salon._id,
        title: 'Free Eyebrow Threading & Tint',
        description: 'Expert facial threading, brow shaping and organic henna tint.',
        category: 'Beauty & Grooming',
        stampsRequired: 7,
        estimatedValue: 25,
        iconName: 'Eye',
        isActive: true,
        isDefault: false,
      },
      {
        salonId: salon._id,
        title: 'Free Precision Haircut & Styling',
        description: 'Personalized haircut with wash, conditioning and blowout finish.',
        category: 'Hair Care',
        stampsRequired: 7,
        estimatedValue: 60,
        iconName: 'Scissors',
        isActive: true,
        isDefault: false,
      },
    ]);

    // 5. Create Demo Customers
    const customersData = [
      { name: 'Sophia Montgomery', phone: '+15551234567', stamps: 7, unlocked: true },
      { name: 'Aria Chen', phone: '+15552345678', stamps: 5, unlocked: false },
      { name: 'Chloe Dubois', phone: '+15553456789', stamps: 3, unlocked: false },
      { name: 'Zara Patel', phone: '+15554567890', stamps: 6, unlocked: false },
      { name: 'Isabella Rossi', phone: '+15555678901', stamps: 1, unlocked: false },
    ];

    for (const c of customersData) {
      const customer = await Customer.create({
        name: c.name,
        phone: c.phone,
        salonId: salon._id,
        totalVisits: c.stamps,
        totalRewardsEarned: c.unlocked ? 1 : 0,
        totalRewardsRedeemed: 0,
        lastVisitAt: new Date(Date.now() - Math.floor(Math.random() * 5 + 1) * 24 * 60 * 60 * 1000),
        status: c.stamps >= 5 ? 'vip' : 'active',
      });

      const card = await LoyaltyCard.create({
        customerId: customer._id,
        salonId: salon._id,
        currentStamps: c.stamps,
        targetStamps: 7,
        cycleNumber: 1,
        status: c.unlocked ? 'reward_unlocked' : 'active',
        lastStampDate: customer.lastVisitAt,
        unlockedReward: c.unlocked
          ? {
              rewardId: defaultReward._id,
              title: defaultReward.title,
              description: defaultReward.description,
              unlockedAt: new Date(),
              redemptionCode: 'RW-GOLD-7788',
            }
          : undefined,
      });

      if (c.unlocked) {
        await Redemption.create({
          salonId: salon._id,
          customerId: customer._id,
          loyaltyCardId: card._id,
          rewardId: defaultReward._id,
          rewardTitle: defaultReward.title,
          redemptionCode: 'RW-GOLD-7788',
          status: 'unlocked',
          unlockedAt: new Date(),
        });
      }

      // Create past approved visits
      for (let v = 1; v <= c.stamps; v++) {
        await Visit.create({
          salonId: salon._id,
          customerId: customer._id,
          loyaltyCardId: card._id,
          stampNumber: v,
          cycleNumber: 1,
          serviceName: salon.services[v % salon.services.length].name,
          amountSpent: salon.services[v % salon.services.length].price,
          status: 'approved',
          requestedAt: new Date(Date.now() - (c.stamps - v + 1) * 7 * 24 * 60 * 60 * 1000),
          approvedAt: new Date(Date.now() - (c.stamps - v + 1) * 7 * 24 * 60 * 60 * 1000),
          approvedBy: ownerUser._id,
        });
      }
    }

    // 6. Create 1-2 Pending visit requests to test approval flow
    const pendingCustomer = await Customer.findOne({ phone: '+15554567890' }); // Zara Patel (6 stamps)
    const pendingCard = await LoyaltyCard.findOne({ customerId: pendingCustomer._id });

    await Visit.create({
      salonId: salon._id,
      customerId: pendingCustomer._id,
      loyaltyCardId: pendingCard._id,
      stampNumber: 7, // 7th visit!
      cycleNumber: 1,
      serviceName: 'Radiance Golden Facial',
      amountSpent: 85,
      status: 'pending',
      requestedAt: new Date(),
      notes: 'Customer at chair 3 waiting for stamp approval to unlock 7th visit reward!',
    });

    console.log('✅ SalonPerks Database seeded successfully!');
    console.log('----------------------------------------------------');
    console.log('🔑 DEMO ACCOUNTS:');
    console.log('1. Salon Owner:');
    console.log('   Email:    owner@glamourstudio.com');
    console.log('   Password: Password123!');
    console.log('   Salon:    Glamour Haven Beauty Lounge (slug: glamour-haven)');
    console.log('   Scan URL: ' + `${clientBaseUrl}/s/${slug}`);
    console.log('2. Superadmin:');
    console.log('   Email:    admin@salonperks.com');
    console.log('   Password: Password123!');
    console.log('3. Demo Customer (7 stamps unlocked):');
    console.log('   Mobile:   +15551234567 (Sophia Montgomery)');
    console.log('   Code:     RW-GOLD-7788');
    console.log('4. Demo Customer (pending 7th stamp):');
    console.log('   Mobile:   +15554567890 (Zara Patel)');
    console.log('----------------------------------------------------');
  } catch (err) {
    console.error('❌ Database seeding error:', err);
    throw err;
  }
};

// If run directly via node
if (process.argv[1]?.endsWith('seedData.js')) {
  (async () => {
    await connectDB();
    await seedDatabase();
    await closeDB();
    process.exit(0);
  })();
}
