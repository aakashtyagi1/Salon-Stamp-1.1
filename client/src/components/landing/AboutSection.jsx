import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, XCircle, CheckCircle2, Smartphone, HeartHandshake, Zap } from 'lucide-react';

export const AboutSection = () => {
  return (
    <section id="about" className="py-20 lg:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-bold tracking-widest text-champagne-400 uppercase">
            Designed for Beauty Sanctuaries
          </span>
          <h2 className="font-luxury text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
            Elevate Client Loyalty from <br />
            <span className="blush-gradient-text">Lost Paper to Digital Prestige.</span>
          </h2>
          <p className="text-base sm:text-lg text-gray-300 font-light leading-relaxed">
            Paper stamp cards end up crumpled in handbags or forgotten at home. SalonPerks replaces outdated loyalty methods with an elegant, digital touchpoint on your client’s smartphone.
          </p>
        </div>

        {/* Comparison Cards: Old vs SalonPerks */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
          
          {/* Old Method */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="p-8 rounded-2xl glass-panel-subtle border border-red-500/20 relative"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
                <XCircle className="w-5 h-5 text-red-400" />
              </div>
              <h3 className="font-luxury text-xl font-bold text-white">Outdated Paper Punch Cards</h3>
            </div>
            <ul className="space-y-4 text-sm text-gray-300">
              <li className="flex items-start gap-3">
                <span className="text-red-400 font-bold">•</span>
                <span>Clients lose cards in their purses and demand lost stamps.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-red-400 font-bold">•</span>
                <span>Zero customer data collected — no phone numbers or visit logs.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-red-400 font-bold">•</span>
                <span>Vulnerable to manual fraud, counterfeit stamps, and staff confusion.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-red-400 font-bold">•</span>
                <span>Cheap appearance that undermines luxury salon aesthetics.</span>
              </li>
            </ul>
          </motion.div>

          {/* SalonPerks Smart Platform */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="p-8 rounded-2xl glass-panel-gold border border-champagne-500/40 relative shadow-luxury"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-champagne-500/20 border border-champagne-400/50 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-champagne-400" />
              </div>
              <h3 className="font-luxury text-xl font-bold text-white">The SalonPerks Experience</h3>
            </div>
            <ul className="space-y-4 text-sm text-gray-200">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-champagne-400 flex-shrink-0 mt-0.5" />
                <span>Instant QR scan — digital card lives right inside mobile browser without heavy app downloads.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-champagne-400 flex-shrink-0 mt-0.5" />
                <span>Automatic client phone number & name capture for a valuable salon marketing database.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-champagne-400 flex-shrink-0 mt-0.5" />
                <span>Two-way verification: only salon-approved visits add stamps, protected by cooldown limits.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-champagne-400 flex-shrink-0 mt-0.5" />
                <span>Premium champagne & blush pink branding that matches top-tier beauty parlours.</span>
              </li>
            </ul>
          </motion.div>

        </div>

      </div>
    </section>
  );
};
