import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Sparkles, Crown, Menu, X, ArrowRight, UserCheck, LogOut, LayoutDashboard, QrCode } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, salon, logout, isAuthenticated, isSuperAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { name: 'Features', href: '/#features' },
    { name: 'How It Works', href: '/#how-it-works' },
    { name: 'Loyalty Card', href: '/#card-preview' },
    { name: 'Rewards', href: '/#rewards' },
    { name: 'FAQ', href: '/#faq' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#0E0E12]/85 backdrop-blur-xl border-b border-champagne-500/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-champagne-400 via-champagne-500 to-blush-600 flex items-center justify-center shadow-luxury p-0.5 transition-transform duration-300 group-hover:scale-105">
              <div className="w-full h-full bg-[#121217] rounded-[10px] flex items-center justify-center">
                <Crown className="w-5 h-5 text-champagne-400 group-hover:rotate-12 transition-transform duration-300" />
              </div>
            </div>
            <div>
              <span className="font-luxury text-2xl font-bold tracking-tight text-white flex items-center gap-1.5">
                Salon<span className="gold-gradient-text">Perks</span>
              </span>
              <span className="text-[10px] uppercase tracking-widest text-champagne-400/80 block -mt-1 font-medium">
                Luxury Loyalty Tech
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-sm font-medium text-gray-300 hover:text-champagne-300 transition-colors duration-200"
              >
                {link.name}
              </a>
            ))}
            <Link
              to="/s/glamour-haven"
              className="text-xs uppercase tracking-wider font-semibold px-3 py-1.5 rounded-full bg-champagne-500/10 border border-champagne-500/30 text-champagne-300 hover:bg-champagne-500/20 transition-all flex items-center gap-1.5"
            >
              <QrCode className="w-3.5 h-3.5 text-champagne-400" />
              Customer Scan Demo
            </Link>
          </nav>

          {/* User / Action Buttons */}
          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {isSuperAdmin ? (
                  <Link
                    to="/admin"
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-950/60 border border-purple-500/40 text-purple-200 hover:bg-purple-900/60 transition-all text-sm font-semibold"
                  >
                    <Crown className="w-4 h-4 text-purple-400" />
                    Super Admin
                  </Link>
                ) : (
                  <Link
                    to="/dashboard"
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-charcoal-500/70 border border-champagne-500/30 text-champagne-200 hover:bg-charcoal-400/70 transition-all text-sm font-semibold"
                  >
                    <LayoutDashboard className="w-4 h-4 text-champagne-400" />
                    Salon Dashboard
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  title="Log out"
                  className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-charcoal-500/50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-sm font-medium text-gray-200 hover:text-white px-4 py-2 rounded-xl hover:bg-white/5 transition-all"
                >
                  Salon Login
                </Link>
                <Link
                  to="/register-salon"
                  className="group relative inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-champagne-500 via-champagne-400 to-blush-500 text-charcoal-900 font-semibold text-sm shadow-luxury hover:shadow-luxury-glow transition-all duration-300 hover:scale-[1.02]"
                >
                  <span>Register Salon</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/5"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#121217] border-b border-champagne-500/20 px-4 pt-3 pb-6 space-y-3">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 text-base font-medium text-gray-200 hover:text-champagne-400"
            >
              {link.name}
            </a>
          ))}
          <Link
            to="/s/glamour-haven"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-sm font-semibold text-champagne-300 bg-champagne-500/10 rounded-lg"
          >
            📱 Try Customer QR Scan Demo
          </Link>
          <div className="pt-4 border-t border-white/10 flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to={isSuperAdmin ? '/admin' : '/dashboard'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-champagne-500 text-charcoal-900 font-semibold text-sm"
                >
                  Go to Dashboard
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-center py-2 text-sm text-gray-400 hover:text-white"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl border border-white/20 text-white font-medium text-sm"
                >
                  Salon Login
                </Link>
                <Link
                  to="/register-salon"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-gradient-to-r from-champagne-500 to-blush-500 text-charcoal-900 font-semibold text-sm"
                >
                  Register Salon
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
