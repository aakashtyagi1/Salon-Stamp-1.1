import { Salon } from '../models/Salon.js';
import { Reward } from '../models/Reward.js';

/**
 * Public Salon Profile Lookup by slug (Used when QR code is scanned)
 * GET /api/public/salon/:slug
 */
export const getPublicSalonBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;

    const salon = await Salon.findOne({
      slug: slug.toLowerCase().trim(),
      isActive: true,
    }).select('-staffSecretPin -ownerId');

    if (!salon) {
      return res.status(404).json({
        success: false,
        message: 'Salon not found or currently unavailable.',
      });
    }

    // Get active rewards for this salon to showcase
    const rewards = await Reward.find({ salonId: salon._id, isActive: true })
      .select('title description category stampsRequired estimatedValue iconName isDefault')
      .sort({ isDefault: -1, stampsRequired: 1 });

    res.json({
      success: true,
      salon,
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

  // In production, can dispatch email via SendGrid/Resend
  console.log(`📩 Contact Form Received: From: ${name} (${email}), Salon: ${salonName || 'N/A'}, Phone: ${phone || 'N/A'}`);

  res.json({
    success: true,
    message: 'Thank you for reaching out! Our salon success team will connect with you within 24 hours.',
  });
};
