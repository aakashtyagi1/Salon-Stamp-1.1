import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

export const FaqSection = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      q: 'Do customers need to download an app from the App Store or Google Play?',
      a: 'No app download is needed! When clients scan your salon QR code with their phone camera, the loyalty pass opens instantly in their mobile browser. They can save it to their home screen with a single tap.',
    },
    {
      q: 'How does SalonPerks prevent clients from cheating or claiming fake stamps?',
      a: 'Every stamp request requires direct approval from the salon owner or staff member at reception. Additionally, our server enforces an automated cooldown period (default 4 hours) between visit requests to stop repeated attempts.',
    },
    {
      q: 'Can I customize the rewards and services offered?',
      a: 'Yes, absolutely. Salon owners have complete freedom to configure their rewards (e.g. Free Hair Wash, Hair Spa, Deep Facial, Eyebrow Threading, or Haircut) and set estimated value or special instructions.',
    },
    {
      q: 'How does my salon get the QR code counter poster?',
      a: 'Your salon dashboard includes a dedicated Printable QR Poster Studio. You can download crisp, high-resolution PNGs or click "Print Counter Poster" to print acrylic stand posters with your salon name, logo, and scan steps ready for display.',
    },
    {
      q: 'What happens after a client redeems their 7th visit reward?',
      a: 'Once staff verifies and marks the reward code as redeemed in your dashboard, the client’s digital loyalty card automatically opens a fresh stamp cycle starting at 0/7 stamps so they can eagerly start earning their next reward.',
    },
    {
      q: 'Can salon staff add stamps directly from the counter without the client scanning?',
      a: 'Yes! Inside the Salon Owner Dashboard, there is a Quick Stamp Console where staff can simply type in the client’s mobile number and immediately grant an approved stamp upon billing.',
    },
  ];

  return (
    <section id="faq" className="py-20 lg:py-28 bg-[#0F0F13]/70 relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center space-y-4 mb-16">
          <span className="text-xs font-bold tracking-widest text-champagne-400 uppercase">
            Got Questions?
          </span>
          <h2 className="font-luxury text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
            Frequently Asked <span className="gold-gradient-text">Questions.</span>
          </h2>
          <p className="text-base text-gray-300 font-light">
            Everything you need to know about setting up and running digital loyalty in your salon.
          </p>
        </div>

        {/* Accordions */}
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={faq.q}
                className="rounded-2xl glass-panel border border-white/5 overflow-hidden transition-colors"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  className="w-full py-5 px-6 flex items-center justify-between text-left hover:text-champagne-300 transition-colors"
                >
                  <span className="font-luxury text-base sm:text-lg font-bold text-white">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-champagne-400 flex-shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <div className="px-6 pb-6 text-sm text-gray-300 leading-relaxed font-light border-t border-white/5 pt-4">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
