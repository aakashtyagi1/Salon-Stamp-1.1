import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Crown, Sparkles, Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/common/Button';

export const LoginPage = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Please enter both email and password.', 'error');
      return;
    }

    try {
      setLoading(true);
      const data = await login(email, password);
      showToast('Welcome back to SalonPerks!', 'success');
      if (data.user?.role === 'superadmin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message || 'Login failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fillOwnerDemo = () => {
    setEmail('owner@glamourstudio.com');
    setPassword('Password123!');
  };

  const fillAdminDemo = () => {
    setEmail('admin@salonperks.com');
    setPassword('Password123!');
  };

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-white flex flex-col justify-between p-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[400px] bg-gradient-to-tr from-champagne-500/15 via-blush-500/10 to-transparent blur-3xl pointer-events-none -z-10" />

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

        <Link
          to="/register-salon"
          className="text-xs font-semibold text-champagne-300 hover:text-white"
        >
          New salon? Register here
        </Link>
      </div>

      {/* Login Card */}
      <div className="max-w-md mx-auto w-full my-auto py-8">
        <div className="p-8 sm:p-10 rounded-3xl glass-panel-gold border-2 border-champagne-500/30 shadow-2xl space-y-6">
          
          <div className="text-center space-y-2">
            <h2 className="font-luxury text-3xl font-bold text-white tracking-tight">
              Salon Owner Portal
            </h2>
            <p className="text-xs text-gray-300 font-light">
              Access your visits queue, manage custom rewards, and view customer stamps.
            </p>
          </div>

          {/* Quick Demo Autofill Badges */}
          <div className="p-3.5 rounded-2xl bg-charcoal-700/60 border border-white/10 space-y-2 text-xs">
            <p className="text-champagne-300 font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-champagne-400" />
              <span>Instant One-Click Demo Logins:</span>
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fillOwnerDemo}
                className="flex-1 py-1.5 px-2.5 rounded-lg bg-champagne-500/20 hover:bg-champagne-500/30 text-champagne-200 border border-champagne-500/30 font-medium text-[11px] transition-colors"
              >
                Salon Owner (Glamour Haven)
              </button>
              <button
                type="button"
                onClick={fillAdminDemo}
                className="flex-1 py-1.5 px-2.5 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 border border-purple-500/30 font-medium text-[11px] transition-colors"
              >
                Superadmin Panel
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-champagne-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@mysalon.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-champagne-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={loading}
              icon={ArrowRight}
              className="w-full mt-2"
            >
              Sign In to Salon Portal
            </Button>
          </form>

          <div className="pt-4 border-t border-white/10 text-center text-xs text-gray-400">
            <span>Don't have an account yet? </span>
            <Link to="/register-salon" className="text-champagne-300 font-semibold hover:underline">
              Register your salon now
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
