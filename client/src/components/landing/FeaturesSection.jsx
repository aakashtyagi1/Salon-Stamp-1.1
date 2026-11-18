import React from 'react';
import { motion } from 'framer-motion';
import { QrCode, Sparkles, ShieldCheck, Printer, Gift, Users, HeartHandshake, Award } from 'lucide-react';

export const FeaturesSection = () => {
  const features = [
    {
      icon: QrCode,
      title: 'Unique Salon QR Code & URL',
      description: 'Every beauty studio receives a dedicated high-resolution QR code and vanity URL. Place it at reception, styling stations, and mirrors.',
      tag: 'Touchless & Instant',
      gradient: 'from-champagne-400 to-champagne-600',
    },
    {
      icon: Sparkles,
      title: '7-Visit Smart Loyalty Pass',
      description: 'Visually stunning 7-slot digital stamp pass designed with champagne foil and blush accents. Interactive animations motivate repeat bookings.',
      tag: 'High Retention',
      gradient: 'from-blush-400 to-blush-600',
    },
    {
      icon: ShieldCheck,
      title: 'Two-Way Fraud Protection',
      description: 'Stamps can only be approved by the salon owner or staff. Built-in cooldown timers prevent duplicate scans or unauthorized visits.',
      tag: '100% Secure',
      gradient: 'from-champagne-400 to-blush-500',
    },
    {
      icon: Printer,
      title: 'Printable QR Poster Studio',
      description: 'Download or print branded table-top tent cards and acrylic counter posters with your salon name, logo, and scanning instructions in 1 click.',
      tag: 'Print Ready',
      gradient: 'from-champagne-500 to-champagne-700',
    },
    {
      icon: Gift,
      title: 'Bespoke Beauty Rewards',
      description: 'Reward your clients with services they love: Free Hair Wash, Hair Spa, Deep Facial, Eyebrow Threading, or Precision Haircut upon 7 visits.',
      tag: 'Customizable',
      gradient: 'from-blush-400 to-champagne-500',
    },
    {
      icon: Users,
      title: 'Customer Directory & CRM',
      description: 'Build an organized client list with phone numbers, visit frequency, VIP indicators, and service preferences for targeted promotions.',
      tag: 'Data Ownership',
      gradient: 'from-champagne-400 to-blush-600',
    },
  ];

  return (
    <section id="features" className="py-20 lg:py-28 bg-[#0F0F13]/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-bold tracking-widest text-champagne-400 uppercase">
            Luxury Features for Salon Growth
          </span>
          <h2 className="font-luxury text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
            Everything Your Salon Needs to <br />
            <span className="gold-gradient-text">Inspire Lifelong Client Loyalty.</span>
          </h2>
          <p className="text-base sm:text-lg text-gray-300 font-light">
            Engineered to boost customer frequency, increase average spend, and make every appointment feel like an exclusive luxury experience.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="group p-8 rounded-2xl glass-panel hover:glass-panel-gold border border-white/5 hover:border-champagne-500/40 transition-all duration-300 relative flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} p-0.5 shadow-luxury flex items-center justify-center`}>
                      <div className="w-full h-full bg-[#141418] rounded-[10px] flex items-center justify-center">
                        <Icon className="w-5 h-5 text-champagne-300 group-hover:scale-110 transition-transform duration-300" />
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-champagne-400/90 bg-champagne-500/10 px-2.5 py-1 rounded-full border border-champagne-500/20">
                      {feature.tag}
                    </span>
                  </div>

                  <h3 className="font-luxury text-xl font-bold text-white mb-2 group-hover:text-champagne-200 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-gray-300 leading-relaxed font-light">
                    {feature.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/5 flex items-center text-xs text-champagne-400/80 font-medium">
                  <span>Included with all salon memberships</span>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
