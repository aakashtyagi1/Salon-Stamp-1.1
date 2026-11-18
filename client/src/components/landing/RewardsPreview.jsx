import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Scissors, Smile, Eye, Waves, Gift, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const RewardsPreview = () => {
  const rewards = [
    {
      title: 'Free Hair Spa & Scalp Massage',
      category: 'Hair Care',
      desc: 'Nourishing botanical hair mask, hot towel steam, and tension-melting scalp massage.',
      icon: Sparkles,
      tag: 'Most Popular',
      gradient: 'from-champagne-400 to-champagne-600',
    },
    {
      title: 'Free Radiance Glow Facial',
      category: 'Skin Care',
      desc: 'Gentle exfoliation, botanical serum infusion, and luminous facial hydration.',
      icon: Smile,
      tag: 'Client Favorite',
      gradient: 'from-blush-400 to-blush-600',
    },
    {
      title: 'Free Hair Wash & Blowdry',
      category: 'Hair Care',
      desc: 'Invigorating shampoo wash with volume blowout and red-carpet styling.',
      icon: Waves,
      tag: 'Everyday Luxury',
      gradient: 'from-champagne-500 to-blush-500',
    },
    {
      title: 'Free Eyebrow Threading & Tint',
      category: 'Beauty & Grooming',
      desc: 'Precise shape contouring, threading, and natural organic tint accent.',
      icon: Eye,
      tag: 'Express Service',
      gradient: 'from-blush-500 to-champagne-500',
    },
    {
      title: 'Free Precision Haircut',
      category: 'Hair Care',
      desc: 'Custom designer trim or style transformation with personalized consultation.',
      icon: Scissors,
      tag: 'High Value',
      gradient: 'from-champagne-400 to-champagne-700',
    },
  ];

  return (
    <section id="rewards" className="py-20 lg:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-bold tracking-widest text-champagne-400 uppercase">
            Irresistible Client Rewards
          </span>
          <h2 className="font-luxury text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
            Unlock High-Value Beauty Treats <br />
            <span className="blush-gradient-text">That Keep Clients Coming Back.</span>
          </h2>
          <p className="text-base sm:text-lg text-gray-300 font-light">
            Salon owners can customize rewards to match their menu. Here are the top treats salons choose to delight clients upon completing 7 visits.
          </p>
        </div>

        {/* Rewards Carousel / Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {rewards.map((reward, idx) => {
            const Icon = reward.icon;
            return (
              <motion.div
                key={reward.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="p-6 rounded-2xl glass-panel hover:glass-panel-gold border border-white/5 hover:border-champagne-500/40 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-champagne-500/10 border border-champagne-500/30 flex items-center justify-center text-champagne-400 group-hover:scale-110 transition-transform">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-champagne-500/20 text-champagne-300">
                      {reward.tag}
                    </span>
                  </div>

                  <span className="text-xs font-semibold text-blush-300 uppercase tracking-wider block mb-1">
                    {reward.category}
                  </span>
                  <h3 className="font-luxury text-lg font-bold text-white mb-2 leading-snug">
                    {reward.title}
                  </h3>
                  <p className="text-xs text-gray-400 leading-relaxed font-light">
                    {reward.desc}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-white/5 flex items-center gap-1.5 text-[11px] font-semibold text-champagne-400">
                  <Gift className="w-3.5 h-3.5" />
                  <span>Unlocked on Visit #7</span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* CTA banner */}
        <div className="mt-14 text-center">
          <Link
            to="/register-salon"
            className="inline-flex items-center gap-2 text-sm font-semibold text-champagne-300 hover:text-champagne-200 transition-colors"
          >
            <span>Have custom treatments in mind? Configure any service as a reward</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </section>
  );
};
