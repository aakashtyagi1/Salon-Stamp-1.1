import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Sparkles, Crown, CheckCircle2, RotateCcw, Plus, Gift, Check, Lock } from 'lucide-react';
import { Button } from '../common/Button';

export const DigitalCardPreview = () => {
  const [stamps, setStamps] = useState(4); // Default at 4 for immediate visual appeal
  const maxStamps = 7;

  const triggerConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#D4AF37', '#F3E5AB', '#DD5970', '#FFFFFF'],
    });
  };

  const handleAddStamp = () => {
    if (stamps < maxStamps) {
      const next = stamps + 1;
      setStamps(next);
      if (next === maxStamps) {
        triggerConfetti();
      }
    }
  };

  const handleReset = () => {
    setStamps(0);
  };

  return (
    <section id="card-preview" className="py-20 lg:py-28 bg-[#0D0D10] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-bold tracking-widest text-champagne-400 uppercase">
            Interactive Loyalty Simulator
          </span>
          <h2 className="font-luxury text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
            Experience the <span className="gold-gradient-text">7-Stamp Digital Card.</span>
          </h2>
          <p className="text-base sm:text-lg text-gray-300 font-light">
            Try stamping the card below to see the luxury animations and reward unlock moment exactly as your clients will experience it.
          </p>
        </div>

        {/* Card Simulator Container */}
        <div className="max-w-xl mx-auto">
          <div className="relative rounded-3xl p-6 sm:p-8 glass-panel-gold border-2 border-champagne-500/40 shadow-2xl">
            
            {/* Salon Header Branding */}
            <div className="flex items-center justify-between pb-6 border-b border-champagne-500/20">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#141418] border border-champagne-500/50 flex items-center justify-center p-1">
                  <Crown className="w-6 h-6 text-champagne-400" />
                </div>
                <div>
                  <h3 className="font-luxury font-bold text-lg text-white">Glamour Haven Lounge</h3>
                  <p className="text-xs text-champagne-300">New York • Exclusive Beauty Club</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-champagne-500/20 border border-champagne-500/40 text-champagne-300">
                  Card #{stamps === 7 ? 'Unlocked' : 'In Progress'}
                </span>
              </div>
            </div>

            {/* Client Info Bar */}
            <div className="py-5 flex items-center justify-between text-sm">
              <div>
                <p className="text-xs text-gray-400">Cardholder</p>
                <p className="font-semibold text-white">Sophia Montgomery</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400">Visits Completed</p>
                <p className="font-bold text-champagne-300 text-base">
                  {stamps} / {maxStamps} Stamps
                </p>
              </div>
            </div>

            {/* 7 Stamp Slots */}
            <div className="grid grid-cols-4 gap-3 my-4">
              {[1, 2, 3, 4, 5, 6].map((num) => {
                const isStamped = num <= stamps;
                return (
                  <motion.div
                    key={num}
                    animate={isStamped ? { scale: [1, 1.08, 1] } : {}}
                    transition={{ duration: 0.3 }}
                    className={`aspect-square rounded-2xl p-2 flex flex-col items-center justify-center transition-all duration-300 relative border ${
                      isStamped
                        ? 'bg-gradient-to-br from-champagne-500/20 to-charcoal-700 border-champagne-400/80 shadow-luxury-glow'
                        : 'bg-charcoal-700/50 border-white/10 opacity-70'
                    }`}
                  >
                    {isStamped ? (
                      <div className="w-7 h-7 rounded-full bg-champagne-500 flex items-center justify-center text-charcoal-900 shadow-sm mb-1">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </div>
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 mb-1">
                        <Lock className="w-3.5 h-3.5" />
                      </div>
                    )}
                    <span className="text-[10px] font-semibold text-gray-300">Visit {num}</span>
                    <span className="text-[8px] font-medium text-champagne-400">
                      {isStamped ? 'Completed' : 'Pending'}
                    </span>
                  </motion.div>
                );
              })}

              {/* Slot 7 - Reward Slot (Spans 2 columns) */}
              <motion.div
                animate={stamps === 7 ? { scale: [1, 1.05, 1] } : {}}
                transition={{ duration: 0.4 }}
                className={`col-span-2 aspect-[2/1] rounded-2xl p-3 flex items-center justify-center gap-3 border-2 transition-all duration-300 ${
                  stamps === 7
                    ? 'bg-gradient-to-r from-champagne-500/30 via-blush-500/30 to-champagne-500/40 border-champagne-400 shadow-luxury-glow'
                    : 'bg-charcoal-700/50 border-dashed border-champagne-500/30'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    stamps === 7 ? 'bg-champagne-500 text-charcoal-900' : 'bg-champagne-500/10 text-champagne-400'
                  }`}
                >
                  <Gift className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-champagne-300">
                    Visit 7 • The Reward
                  </p>
                  <p className="text-xs font-bold text-white">
                    {stamps === 7 ? '🎉 REWARD UNLOCKED!' : 'Free Luxury Hair Spa'}
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Unlocked Reward Banner */}
            <AnimatePresence>
              {stamps === 7 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-5 p-4 rounded-xl bg-gradient-to-r from-champagne-500/20 via-blush-500/20 to-champagne-500/20 border border-champagne-400 text-center space-y-2"
                >
                  <div className="flex items-center justify-center gap-2 text-champagne-300 font-bold text-sm">
                    <Sparkles className="w-4 h-4 text-champagne-400" />
                    <span>Complimentary Hair Spa & Scalp Massage Ready!</span>
                  </div>
                  <p className="text-xs text-gray-300">
                    Present this one-time redemption code to salon cashier:
                  </p>
                  <div className="inline-block px-4 py-1.5 rounded-lg bg-charcoal-900 border border-champagne-400/80 font-mono text-base font-extrabold text-champagne-300 tracking-wider">
                    RW-GOLD-7788
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Interactive Control Buttons */}
            <div className="mt-8 pt-6 border-t border-champagne-500/20 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                variant="primary"
                onClick={handleAddStamp}
                disabled={stamps >= maxStamps}
                icon={Plus}
                className="w-full sm:w-auto"
              >
                {stamps >= maxStamps ? 'All 7 Stamps Collected!' : `Simulate Visit Stamp (${stamps + 1}/7)`}
              </Button>
              
              <Button
                variant="ghost"
                onClick={handleReset}
                icon={RotateCcw}
                className="w-full sm:w-auto"
              >
                Reset Simulator
              </Button>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};
