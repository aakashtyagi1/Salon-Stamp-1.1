import React from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { QrCode, Smartphone, ArrowRight, ExternalLink, CheckCircle } from 'lucide-react';
import { Button } from '../common/Button';

export const QrDemoSection = () => {
  const demoUrl = `${window.location.origin}/s/glamour-haven`;

  return (
    <section id="qr-demo" className="py-20 lg:py-28 bg-[#121217]/50 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center max-w-6xl mx-auto">
          
          {/* Left Text */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <span className="text-xs font-bold tracking-widest text-champagne-400 uppercase">
              Instant Phone Camera Check-In
            </span>
            <h2 className="font-luxury text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight">
              Scan with Any Smartphone. <br />
              <span className="gold-gradient-text">Zero App Installs Required.</span>
            </h2>
            <p className="text-base sm:text-lg text-gray-300 font-light leading-relaxed">
              Your clients just open their iPhone or Android camera, point it at your SalonPerks poster, and instantly land on your branded digital loyalty page.
            </p>

            <div className="space-y-3 pt-2 text-sm text-gray-300">
              <div className="flex items-center gap-3 justify-center lg:justify-start">
                <CheckCircle className="w-5 h-5 text-champagne-400 flex-shrink-0" />
                <span>Works on all modern iOS & Android cameras natively</span>
              </div>
              <div className="flex items-center gap-3 justify-center lg:justify-start">
                <CheckCircle className="w-5 h-5 text-champagne-400 flex-shrink-0" />
                <span>Captures name & mobile in under 10 seconds</span>
              </div>
              <div className="flex items-center gap-3 justify-center lg:justify-start">
                <CheckCircle className="w-5 h-5 text-champagne-400 flex-shrink-0" />
                <span>Client card is saved to their browser & mobile bookmarks</span>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Link
                to="/s/glamour-haven"
                className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gradient-to-r from-champagne-500 to-blush-500 text-charcoal-900 font-bold text-sm shadow-luxury hover:scale-105 transition-all flex items-center justify-center gap-2"
              >
                <span>Launch Client QR Demo</span>
                <ExternalLink className="w-4 h-4" />
              </Link>
              <Link
                to="/register-salon"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-champagne-500/40 text-champagne-300 hover:bg-champagne-500/10 font-semibold text-sm transition-all flex items-center justify-center gap-2"
              >
                <span>Get Your Salon QR Code</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right: Realistic QR Stand Showcase */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative p-8 rounded-3xl glass-panel-gold border-2 border-champagne-500/40 shadow-2xl text-center max-w-xs w-full">
              
              {/* Stand Header */}
              <div className="mb-4">
                <h4 className="font-luxury font-bold text-lg text-white">Glamour Haven Beauty</h4>
                <p className="text-[11px] text-champagne-300 uppercase tracking-widest font-semibold mt-0.5">
                  Scan To Collect Stamps
                </p>
              </div>

              {/* QR Code Container */}
              <div className="p-4 bg-white rounded-2xl shadow-inner inline-block border-2 border-champagne-400/60">
                <QRCodeSVG
                  value={demoUrl}
                  size={190}
                  level="H"
                  fgColor="#141416"
                  bgColor="#FFFFFF"
                />
              </div>

              {/* Sub Instructions */}
              <div className="mt-5 space-y-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-champagne-500/20 text-champagne-300 text-xs font-semibold">
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Scan with Phone Camera</span>
                </div>
                <p className="text-[11px] text-gray-400 pt-1">
                  Or test on your desktop by clicking Launch Demo
                </p>
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
