import React from 'react';
import { Link } from 'react-router-dom';
import { Crown, Heart, Sparkles, Shield, QrCode } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-[#0A0A0C] border-t border-champagne-500/15 text-gray-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          
          {/* Brand info */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-champagne-400 to-blush-600 flex items-center justify-center p-0.5">
                <div className="w-full h-full bg-[#121217] rounded-[10px] flex items-center justify-center">
                  <Crown className="w-4 h-4 text-champagne-400" />
                </div>
              </div>
              <span className="font-luxury text-xl font-bold text-white tracking-tight">
                Salon<span className="gold-gradient-text">Perks</span>
              </span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              The digital loyalty and rewards infrastructure crafted exclusively for modern ladies' salons, hair studios, and luxury beauty sanctuaries.
            </p>
            <div className="flex items-center gap-2 text-xs text-champagne-400/90 font-medium pt-2">
              <Sparkles className="w-3.5 h-3.5 text-champagne-400" />
              <span>Replace Paper Cards with Digital Elegance</span>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">Platform</h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="/#features" className="hover:text-champagne-300 transition-colors">Features & Benefits</a></li>
              <li><a href="/#how-it-works" className="hover:text-champagne-300 transition-colors">7-Visit Stamp Cycle</a></li>
              <li><a href="/#card-preview" className="hover:text-champagne-300 transition-colors">Digital Loyalty Card</a></li>
              <li><a href="/#rewards" className="hover:text-champagne-300 transition-colors">Beauty Rewards Preview</a></li>
              <li><a href="/#faq" className="hover:text-champagne-300 transition-colors">Frequently Asked Questions</a></li>
            </ul>
          </div>

          {/* Salon Owners */}
          <div>
            <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">For Salon Owners</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/register-salon" className="hover:text-champagne-300 transition-colors">Register Your Salon</Link></li>
              <li><Link to="/login" className="hover:text-champagne-300 transition-colors">Salon Portal Login</Link></li>
              <li><Link to="/s/glamour-haven" className="hover:text-champagne-300 transition-colors">Customer QR Demo</Link></li>
              <li><a href="/#qr-poster" className="hover:text-champagne-300 transition-colors">Printable Counter Poster</a></li>
              <li><a href="/#contact" className="hover:text-champagne-300 transition-colors">Request Concierge Setup</a></li>
            </ul>
          </div>

          {/* Tech & Compliance */}
          <div>
            <h4 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">Security & Tech</h4>
            <div className="space-y-3 text-xs leading-relaxed">
              <div className="flex items-center gap-2 text-gray-300">
                <Shield className="w-4 h-4 text-champagne-400 flex-shrink-0" />
                <span>Anti-Fraud Cooldown & Server Validation</span>
              </div>
              <div className="flex items-center gap-2 text-gray-300">
                <QrCode className="w-4 h-4 text-blush-400 flex-shrink-0" />
                <span>High-Resolution Dynamic QR Engine</span>
              </div>
              <div className="p-3 rounded-lg bg-charcoal-600/50 border border-white/5 text-[11px] text-gray-400">
                Built with React, Vite, Node.js, Express, MongoDB Atlas & JWT Security.
              </div>
            </div>
          </div>

        </div>

        {/* Bottom copyright */}
        <div className="mt-12 pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>© {new Date().getFullYear()} SalonPerks. All rights reserved. Designed for premier beauty parlours & salons.</p>
          <div className="flex items-center gap-1 text-gray-400">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-blush-500 fill-blush-500 inline mx-0.5" />
            <span>for ladies' hair & beauty studios</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
