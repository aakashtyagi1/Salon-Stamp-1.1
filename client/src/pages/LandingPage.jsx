import React from 'react';
import { Navbar } from '../components/common/Navbar';
import { Footer } from '../components/common/Footer';
import { Hero } from '../components/landing/Hero';
import { AboutSection } from '../components/landing/AboutSection';
import { FeaturesSection } from '../components/landing/FeaturesSection';
import { HowItWorks } from '../components/landing/HowItWorks';
import { DigitalCardPreview } from '../components/landing/DigitalCardPreview';
import { QrDemoSection } from '../components/landing/QrDemoSection';
import { RewardsPreview } from '../components/landing/RewardsPreview';
import { FaqSection } from '../components/landing/FaqSection';
import { ContactSection } from '../components/landing/ContactSection';

export const LandingPage = () => {
  return (
    <div className="min-h-screen bg-[#0D0D10] text-[#FAFAF5] flex flex-col selection:bg-champagne-500 selection:text-charcoal-900">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <AboutSection />
        <FeaturesSection />
        <HowItWorks />
        <DigitalCardPreview />
        <QrDemoSection />
        <RewardsPreview />
        <FaqSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};
