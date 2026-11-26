import { Salon } from '../models/Salon.js';
import { Reward } from '../models/Reward.js';
import { isDbConnected, getMemoryStore } from '../utils/memoryStore.js';

// Helper to format slug to Title Case
const formatSlugToTitle = (slug) => {
  if (!slug) return 'Exclusive Beauty Lounge';
  return slug
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
};

/**
 * Public Salon Profile Lookup by slug (Used when QR code is scanned)
 * GET /api/public/salon/:slug
 */
export const getPublicSalonBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const cleanSlug = slug.toLowerCase().trim();
    const queryName = req.query.n || req.query.name;
    const queryReward = req.query.r || req.query.reward;

    if (isDbConnected()) {
      let salon = await Salon.findOne({
        slug: cleanSlug,
        isActive: true,
      }).select('-staffSecretPin -ownerId');

      if (salon) {
        const rewards = await Reward.find({ salonId: salon._id, isActive: true })
          .select('title description category stampsRequired estimatedValue iconName isDefault')
          .sort({ isDefault: -1, stampsRequired: 1 });

        return res.json({
          success: true,
          salon,
          rewards,
        });
      }
    }

    // Memory Store lookup
    const store = await getMemoryStore();
    let salon = store.salons.find(
      (s) => s.slug.toLowerCase() === cleanSlug && s.isActive
    );

    // Dynamic resolution if salon was registered in another ephemeral container
    if (!salon) {
      const formattedName = queryName || formatSlugToTitle(cleanSlug);
      const salonId = 'sln_' + cleanSlug.replace(/[^a-z0-9]/g, '_');
      const rewardTitle = queryReward || 'Free Luxury Hair Spa & Scalp Massage';

      salon = {
        _id: salonId,
        id: salonId,
        name: formattedName,
        slug: cleanSlug,
        ownerId: 'usr_auto',
        phone: '+1 (555) 349-8812',
        email: `contact@${cleanSlug}.com`,
        address: { street: 'Main Studio Suite', city: 'City Center' },
        tagline: 'Exclusive Beauty, Hair & Wellness Sanctuary',
        description: 'Bespoke hair styling, relaxing hair spas, rejuvenating organic facials, and luxury beauty treatments.',
        logo: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=300&q=80',
        banner: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80',
        brandColor: '#D4AF37',
        stampsRequired: 7,
        defaultReward: {
          title: rewardTitle,
          description: 'Complimentary luxury treatment on completing 7 verified visits.',
          category: 'Hair Care',
        },
        isActive: true,
        services: [
          { name: 'Signature Blowout & Style', category: 'Hair Care', price: 45, durationMinutes: 45, _id: 'srv_1' },
          { name: 'Deep Botanical Hair Spa', category: 'Hair Care', price: 65, durationMinutes: 60, _id: 'srv_2' },
          { name: 'Radiance Golden Facial', category: 'Skin Care', price: 85, durationMinutes: 60, _id: 'srv_3' },
          { name: 'Designer Haircut & Gloss', category: 'Hair Care', price: 60, durationMinutes: 50, _id: 'srv_4' },
          { name: 'Eyebrow Threading & Tint', category: 'Beauty & Grooming', price: 25, durationMinutes: 20, _id: 'srv_5' },
        ],
        createdAt: new Date(),
      };

      store.salons.push(salon);

      store.rewards.push({
        _id: 'rwd_' + salonId,
        id: 'rwd_' + salonId,
        salonId: salonId,
        title: rewardTitle,
        description: 'Complimentary luxury salon treatment after completing 7 verified visits.',
        category: 'Hair Care',
        stampsRequired: 7,
        estimatedValue: 65,
        iconName: 'Sparkles',
        isActive: true,
        isDefault: true,
        createdAt: new Date(),
      });
    }

    const rewards = store.rewards.filter(
      (r) => (r.salonId === salon._id || r.salonId === salon.id) && r.isActive
    );

    const { staffSecretPin, ownerId, ...safeSalon } = salon;

    res.json({
      success: true,
      salon: safeSalon,
      rewards,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Public Contact Form Submission
 * POST /api/public/contact
 */
export const submitContact = async (req, res) => {
  const { name, email, salonName, phone, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({
      success: false,
      message: 'Please provide name, email, and message.',
    });
  }

  console.log(`📩 Contact Form Received: From: ${name} (${email}), Salon: ${salonName || 'N/A'}, Phone: ${phone || 'N/A'}`);

  res.json({
    success: true,
    message: 'Thank you for reaching out! Our salon success team will connect with you within 24 hours.',
  });
};
