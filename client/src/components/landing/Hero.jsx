import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Crown, ArrowRight, QrCode, CheckCircle2, Star, ShieldCheck } from 'lucide-react';

export const Hero = () => {
  return (
    <section className="relative overflow-hidden pt-12 pb-24 lg:pt-20 lg:pb-32">
      {/* Background ambient luxury lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[450px] bg-gradient-to-tr from-champagne-500/15 via-blush-500/10 to-transparent blur-[120px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Copy & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-6 text-center lg:text-left"
          >
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-champagne-500/10 border border-champagne-500/30 text-champagne-300 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-champagne-400" />
              <span>Smart Digital Loyalty for Ladies’ Salons & Hair Studios</span>
            </div>

            {/* Main Headline */}
            <h1 className="font-luxury text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.15]">
              Every Visit Brings You <br />
              <span className="gold-gradient-text">Closer to a Reward.</span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg sm:text-xl text-gray-300 leading-relaxed max-w-2xl mx-auto lg:mx-0 font-light">
              Discover a smarter way to reward salon loyalty with digital stamps and exclusive beauty rewards. No paper cards to lose. Just effortless scans and glowing client retention.
            </p>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Link
                to="/register-salon"
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-champagne-500 via-champagne-400 to-blush-500 text-charcoal-900 font-bold text-base shadow-luxury hover:shadow-luxury-glow transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2 group"
              >
                <span>Register Your Salon</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              
              <Link
                to="/s/glamour-haven"
                className="w-full sm:w-auto px-7 py-4 rounded-xl bg-charcoal-500/80 hover:bg-charcoal-400 text-champagne-200 border border-champagne-500/30 hover:border-champagne-400/60 font-semibold text-base transition-all flex items-center justify-center gap-2.5 backdrop-blur-md"
              >
                <QrCode className="w-4 h-4 text-champagne-400" />
                <span>Try Live Customer Scan</span>
              </Link>
            </div>

            {/* Trust Highlights */}
            <div className="pt-6 border-t border-white/10 grid grid-cols-3 gap-4 max-w-lg mx-auto lg:mx-0 text-left">
              <div>
                <p className="font-luxury text-2xl font-bold gold-gradient-text">7 Visits</p>
                <p className="text-xs text-gray-400">Reward Unlock Cycle</p>
              </div>
              <div>
                <p className="font-luxury text-2xl font-bold text-white">100%</p>
                <p className="text-xs text-gray-400">Fraud-Proof Stamps</p>
              </div>
              <div>
                <p className="font-luxury text-2xl font-bold blush-gradient-text">3x</p>
                <p className="text-xs text-gray-400">Repeat Client Visits</p>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Hero Visual - High-Fidelity Digital Stamp Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="lg:col-span-5 relative"
          >
            {/* Glow backing */}
            <div className="absolute -inset-2 bg-gradient-to-r from-champagne-500/30 via-blush-500/20 to-champagne-500/10 rounded-3xl blur-2xl -z-10" />

            {/* Luxury Card Mockup */}
            <div className="relative rounded-3xl p-6 sm:p-7 glass-panel-gold shadow-2xl border border-champagne-500/40 overflow-hidden">
              {/* Foil Shimmer effect */}
              <div className="absolute top-0 right-0 -mr-16 -mt-16 w-44 h-44 rounded-full bg-champagne-400/10 blur-xl pointer-events-none" />

              {/* Card Header */}
              <div className="flex items-center justify-between pb-5 border-b border-champagne-500/20">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#141418] border border-champagne-500/40 flex items-center justify-center p-1 shadow-inner">
                    <Crown className="w-6 h-6 text-champagne-400" />
                  </div>
                  <div>
                    <h3 className="font-luxury font-bold text-base text-white">Glamour Haven Lounge</h3>
                    <p className="text-xs text-champagne-300 font-medium">VIP Beauty Pass</p>
                  </div>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-champagne-500/20 border border-champagne-500/40 text-champagne-300">
                  Active Card
                </span>
              </div>

              {/* Customer Info */}
              <div className="py-4 flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400">Client Name</p>
                  <p className="text-sm font-semibold text-white">Sophia Montgomery</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400">Card Progress</p>
                  <p className="text-sm font-bold text-champagne-300">6 / 7 Stamps</p>
                </div>
              </div>

              {/* 7 Stamp Slots Representation */}
              <div className="grid grid-cols-4 gap-2.5 my-3">
                {[1, 2, 3, 4, 5, 6].map((num) => (
                  <div
                    key={num}
                    className="aspect-square rounded-2xl bg-gradient-to-br from-[#262422] to-[#17161A] border border-champagne-500/40 p-2 flex flex-col items-center justify-center relative group shadow-inner"
                  >
                    <div className="w-6 h-6 rounded-full bg-champagne-500/20 border border-champagne-400/60 flex items-center justify-center mb-1">
                      <CheckCircle2 className="w-4 h-4 text-champagne-400" />
                    </div>
                    <span className="text-[9px] font-semibold text-gray-300">Visit {num}</span>
                    <span className="text-[8px] text-champagne-400/80 font-mono">Stamped</span>
                  </div>
                ))}

                {/* 7th Golden Unlock Slot */}
                <div className="col-span-2 aspect-[2/1] rounded-2xl bg-gradient-to-r from-champagne-500/20 via-blush-500/20 to-champagne-500/30 border-2 border-champagne-400 p-2 flex items-center justify-center gap-3 relative shadow-luxury-glow animate-pulse">
                  <div className="w-9 h-9 rounded-full bg-champagne-500 flex items-center justify-center flex-shrink-0 text-charcoal-900 shadow-md">
                    <Crown className="w-5 h-5 fill-charcoal-900" />
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] font-bold text-white uppercase tracking-wider">Visit 7 • Next Visit</p>
                    <p className="text-xs font-extrabold gold-gradient-text">Free Hair Spa Unlocked!</p>
                  </div>
                </div>
              </div>

              {/* Reward preview banner */}
              <div className="mt-4 p-3 rounded-xl bg-charcoal-700/60 border border-champagne-500/20 flex items-center gap-3 text-xs">
                <Star className="w-4 h-4 text-champagne-400 flex-shrink-0 fill-champagne-400/30" />
                <span className="text-gray-300">
                  <strong className="text-white">Next Stamp:</strong> Unlocks Complimentary Luxury Hair Spa & Scalp Massage ($65 value).
                </span>
              </div>

            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};
