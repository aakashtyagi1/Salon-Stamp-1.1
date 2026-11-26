import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Crown,
  Sparkles,
  Phone,
  User,
  CheckCircle2,
  Gift,
  ArrowRight,
  ShieldCheck,
  Star,
  Clock,
} from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/common/Button';

// Helper to format slug to Title Case
const formatSlugToTitle = (slug) => {
  if (!slug) return 'Exclusive Beauty Lounge';
  return slug
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
};

export const CustomerSalonScanPage = () => {
  const { salonSlug } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [salon, setSalon] = useState(null);
  const [rewards, setRewards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
  });

  const queryName = searchParams.get('n') || searchParams.get('name') || '';
  const queryReward = searchParams.get('r') || searchParams.get('reward') || '';

  useEffect(() => {
    const fetchSalon = async () => {
      try {
        setLoading(true);
        const queryParams = new URLSearchParams();
        if (queryName) queryParams.set('n', queryName);
        if (queryReward) queryParams.set('r', queryReward);
        const queryStr = queryParams.toString() ? `?${queryParams.toString()}` : '';

        const res = await api.get(`/public/salon/${salonSlug}${queryStr}`);
        if (res.data.success && res.data.salon) {
          setSalon(res.data.salon);
          setRewards(res.data.rewards || []);
        } else {
          // Graceful fallback from slug
          initFallbackSalon();
        }
      } catch (err) {
        console.warn('Backend salon lookup fallback:', err.message);
        initFallbackSalon();
      } finally {
        setLoading(false);
      }
    };

    const initFallbackSalon = () => {
      const formattedName = queryName || formatSlugToTitle(salonSlug);
      const defaultRewardTitle = queryReward || 'Free Luxury Hair Spa & Scalp Massage';
      setSalon({
        name: formattedName,
        slug: salonSlug,
        brandColor: '#D4AF37',
        tagline: 'VIP Digital Loyalty & Beauty Rewards',
        address: { street: 'Main Studio Suite', city: 'City Center' },
        defaultReward: {
          title: defaultRewardTitle,
          description: 'Complimentary luxury treatment on completing 7 verified visits.',
          category: 'Hair Care',
        },
        services: [
          { name: 'Signature Blowout & Style', category: 'Hair Care', price: 45 },
          { name: 'Deep Botanical Hair Spa', category: 'Hair Care', price: 65 },
          { name: 'Radiance Golden Facial', category: 'Skin Care', price: 85 },
        ],
      });
      setRewards([
        {
          title: defaultRewardTitle,
          description: 'Complimentary luxury salon treatment after completing 7 verified visits.',
          category: 'Hair Care',
          stampsRequired: 7,
          estimatedValue: 65,
          iconName: 'Sparkles',
          isDefault: true,
        },
      ]);
    };

    if (salonSlug) fetchSalon();
  }, [salonSlug, queryName, queryReward]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.phone.trim()) {
      showToast('Please provide your mobile phone number.', 'error');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.post('/customer/register-or-login', {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        salonSlug,
        salonName: salon?.name,
      });

      if (res.data.success) {
        showToast(
          res.data.isNewCustomer
            ? `Welcome to ${salon?.name || 'the salon'}! Your loyalty pass is ready.`
            : 'Welcome back! Loaded your active loyalty pass.',
          'success'
        );
        // Navigate to the digital card pass
        navigate(`/card/${res.data.loyaltyCard.cardToken}`);
      }
    } catch (err) {
      if (err.response?.data?.isNewCustomer) {
        showToast('Welcome! Please provide your name to register your pass.', 'info');
      } else {
        showToast(err.response?.data?.message || 'Could not access loyalty card.', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0E0E12] flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-champagne-500/20 border border-champagne-500/40 flex items-center justify-center mx-auto text-champagne-400 animate-spin">
            <Crown className="w-6 h-6" />
          </div>
          <p className="text-sm font-luxury text-champagne-300">Loading Salon Pass...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-white flex flex-col justify-between relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-lg h-96 bg-gradient-to-b from-champagne-500/20 via-blush-500/10 to-transparent blur-3xl pointer-events-none -z-10" />

      {/* Main Content */}
      <div className="max-w-md mx-auto w-full p-4 sm:p-6 my-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl glass-panel-gold border-2 border-champagne-500/40 shadow-2xl p-6 sm:p-8 relative overflow-hidden"
        >
          {/* Salon Banner & Header */}
          <div className="text-center pb-6 border-b border-champagne-500/20">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-champagne-400 via-champagne-500 to-blush-500 p-0.5 mx-auto mb-3 shadow-luxury">
              <div className="w-full h-full bg-[#141418] rounded-[14px] flex items-center justify-center">
                <Crown className="w-8 h-8 text-champagne-400" />
              </div>
            </div>

            <h1 className="font-luxury text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {salon?.name || 'Luxury Beauty Salon'}
            </h1>
            <p className="text-xs text-champagne-300 font-medium mt-1">
              {salon?.tagline || 'VIP Digital Loyalty & Rewards'}
            </p>
            {salon?.address?.city && (
              <p className="text-[11px] text-gray-400 mt-0.5">
                {salon.address.street ? `${salon.address.street}, ` : ''}{salon.address.city}
              </p>
            )}
          </div>

          {/* Reward Offer Preview */}
          <div className="my-5 p-3.5 rounded-2xl bg-gradient-to-r from-champagne-500/15 via-blush-500/15 to-champagne-500/15 border border-champagne-500/30 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-champagne-500/20 text-champagne-400 flex items-center justify-center flex-shrink-0">
              <Gift className="w-5 h-5" />
            </div>
            <div className="text-left">
              <p className="text-[10px] font-bold uppercase tracking-wider text-champagne-300">
                Exclusive 7th Visit Treat
              </p>
              <p className="text-xs font-bold text-white">
                {salon?.defaultReward?.title || 'Free Luxury Hair Spa or Facial'}
              </p>
            </div>
          </div>

          {/* Registration / Lookup Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Mobile Number *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-champagne-400 absolute left-3.5 top-3.5" />
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="e.g. +1 555 123 4567"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm font-medium"
                />
              </div>
              <p className="text-[11px] text-gray-400 mt-1">
                Your mobile number links to your digital pass and verified stamps.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Your Full Name (If new client)
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Sophia Montgomery"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={submitting}
              icon={ArrowRight}
              className="w-full mt-2"
            >
              Open My Digital Stamp Pass
            </Button>
          </form>

          {/* Trust reassurance */}
          <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-center gap-2 text-xs text-gray-400">
            <ShieldCheck className="w-4 h-4 text-champagne-400" />
            <span>No passwords or app downloads needed</span>
          </div>

        </motion.div>
      </div>

      {/* Footer info */}
      <footer className="text-center py-4 text-xs text-gray-500 border-t border-white/5">
        Powered by <strong className="text-champagne-400">SalonPerks</strong> • Luxury Beauty Loyalty
      </footer>
    </div>
  );
};
