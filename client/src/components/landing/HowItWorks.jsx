import React from 'react';
import { motion } from 'framer-motion';
import { QrCode, Smartphone, Gift, ArrowRight } from 'lucide-react';

export const HowItWorks = () => {
  const steps = [
    {
      step: '01',
      icon: QrCode,
      title: 'Scan Salon QR Code',
      desc: 'Client points their smartphone camera at the custom poster or tabletop card at your reception desk or vanity mirror.',
    },
    {
      step: '02',
      icon: Smartphone,
      title: 'Collect Verified Stamps',
      desc: 'With their name & mobile, clients open their digital loyalty pass. Each verified salon appointment adds one gleaming stamp.',
    },
    {
      step: '03',
      icon: Gift,
      title: 'Unlock 7th Visit Treat',
      desc: 'On completing 7 visits, the system automatically unlocks their complimentary beauty reward with a secure one-time redemption code.',
    },
  ];

  return (
    <section id="how-it-works" className="py-20 lg:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-20">
          <span className="text-xs font-bold tracking-widest text-champagne-400 uppercase">
            Frictionless Client Flow
          </span>
          <h2 className="font-luxury text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
            How SalonPerks Works in <br />
            <span className="gold-gradient-text">Three Effortless Steps.</span>
          </h2>
          <p className="text-base sm:text-lg text-gray-300 font-light">
            No app store download required. Zero password friction for your clients. Just instant scans and happy repeat visits.
          </p>
        </div>

        {/* 3 Step Process */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {steps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.15 }}
                className="relative p-8 rounded-2xl glass-panel border border-champagne-500/20 text-center flex flex-col items-center"
              >
                {/* Step badge */}
                <div className="text-xs font-mono font-bold tracking-widest text-champagne-400/90 mb-4 px-3 py-1 rounded-full bg-champagne-500/10 border border-champagne-500/30">
                  STEP {item.step}
                </div>

                {/* Icon */}
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-champagne-400/20 via-blush-500/20 to-champagne-500/10 border border-champagne-500/40 flex items-center justify-center mb-6 shadow-luxury">
                  <Icon className="w-8 h-8 text-champagne-300" />
                </div>

                {/* Title & Desc */}
                <h3 className="font-luxury text-xl font-bold text-white mb-3">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-300 leading-relaxed font-light">
                  {item.desc}
                </p>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
