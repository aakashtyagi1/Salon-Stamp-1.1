import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Crown,
  Sparkles,
  Building,
  User,
  Mail,
  Lock,
  Phone,
  Gift,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/common/Button';

export const RegisterSalonPage = () => {
  const { registerSalon } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    salonName: '',
    address: '',
    city: '',
    tagline: 'Where Beauty Meets Luxury & Care',
    defaultRewardTitle: 'Free Luxury Hair Spa & Scalp Massage',
  });

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password || !formData.salonName || !formData.phone) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }

    try {
      setLoading(true);
      await registerSalon(formData);
      showToast('Salon registered successfully! Welcome to SalonPerks.', 'success');
      navigate('/dashboard');
    } catch (err) {
      showToast(err.response?.data?.message || err.message || 'Registration failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-white flex flex-col justify-between p-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[500px] bg-gradient-to-tr from-champagne-500/15 via-blush-500/10 to-transparent blur-3xl pointer-events-none -z-10" />

      {/* Top Navbar Brand */}
      <div className="max-w-7xl mx-auto w-full pt-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-champagne-400 to-blush-500 p-0.5">
            <div className="w-full h-full bg-[#121217] rounded-[10px] flex items-center justify-center">
              <Crown className="w-5 h-5 text-champagne-400" />
            </div>
          </div>
          <span className="font-luxury text-xl font-bold text-white tracking-tight">
            Salon<span className="gold-gradient-text">Perks</span>
          </span>
        </Link>

        <Link to="/login" className="text-xs font-semibold text-champagne-300 hover:text-white">
          Already registered? Sign in
        </Link>
      </div>

      {/* Registration Form Card */}
      <div className="max-w-2xl mx-auto w-full my-auto py-8">
        <div className="p-8 sm:p-10 rounded-3xl glass-panel-gold border-2 border-champagne-500/30 shadow-2xl space-y-6">
          
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-champagne-400">
              Transform Your Client Loyalty
            </span>
            <h2 className="font-luxury text-3xl font-bold text-white tracking-tight">
              Register Your Salon or Studio
            </h2>
            <p className="text-xs text-gray-300 font-light max-w-md mx-auto">
              Get an instant high-resolution QR code, digital 7-stamp cards for your clients, and automated visit tracking in under 2 minutes.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Owner Section */}
            <div className="pt-2">
              <h3 className="text-xs uppercase tracking-wider font-bold text-champagne-300 mb-3 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                <span>Owner & Account Details</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Camilla Belle"
                    className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Account Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="owner@mysalon.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Create Password (min 6 chars) *
                  </label>
                  <input
                    type="password"
                    name="password"
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Contact Mobile Number *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Salon Section */}
            <div className="pt-4 border-t border-white/10">
              <h3 className="text-xs uppercase tracking-wider font-bold text-champagne-300 mb-3 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5" />
                <span>Salon & Rewards Configuration</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Salon / Studio Name *
                  </label>
                  <input
                    type="text"
                    name="salonName"
                    required
                    value={formData.salonName}
                    onChange={handleChange}
                    placeholder="e.g. Glamour Haven Beauty"
                    className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    City / Neighborhood
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="e.g. New York, NY"
                    className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm"
                  />
                </div>
              </div>

              <div className="mt-3">
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                  Complimentary 7th Visit Reward Offer *
                </label>
                <div className="relative">
                  <Gift className="w-4 h-4 text-champagne-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    name="defaultRewardTitle"
                    required
                    value={formData.defaultRewardTitle}
                    onChange={handleChange}
                    placeholder="e.g. Free Luxury Hair Spa & Scalp Massage"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm"
                  />
                </div>
                <p className="text-[11px] text-gray-400 mt-1">
                  You can add multiple custom rewards and change this anytime in your dashboard.
                </p>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={loading}
              icon={ArrowRight}
              className="w-full mt-4"
            >
              Launch My Salon Loyalty Platform
            </Button>
          </form>

          <div className="pt-4 border-t border-white/10 text-center text-xs text-gray-400">
            <span>Already registered? </span>
            <Link to="/login" className="text-champagne-300 font-semibold hover:underline">
              Log in to your salon
            </Link>
          </div>

        </div>
      </div>

      <footer className="text-center py-4 text-xs text-gray-500">
        © {new Date().getFullYear()} SalonPerks • Luxury Digital Loyalty
      </footer>
    </div>
  );
};
