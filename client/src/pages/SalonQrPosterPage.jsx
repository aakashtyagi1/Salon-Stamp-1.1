import React, { useState, useEffect, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Printer,
  Download,
  Copy,
  Check,
  Crown,
  Sparkles,
  Smartphone,
  ExternalLink,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { SalonSidebar } from '../components/salon/SalonSidebar';
import { Button } from '../components/common/Button';

export const SalonQrPosterPage = () => {
  const { salon } = useAuth();
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  const [posterStyle, setPosterStyle] = useState('gold'); // 'gold' | 'charcoal' | 'minimal'
  const posterRef = useRef(null);

  const clientBaseUrl = window.location.origin;
  const nameParam = salon?.name ? `?n=${encodeURIComponent(salon.name)}` : '';
  const scanUrl = `${clientBaseUrl}/s/${salon?.slug || 'glamour-haven'}${nameParam}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(scanUrl);
    setCopied(true);
    showToast('Salon registration URL copied to clipboard!', 'success');
    setTimeout(() => setCopied(false), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPng = () => {
    // Generate canvas from SVG
    const svgElement = document.getElementById('salon-qr-svg');
    if (!svgElement) return;

    const svgData = new XMLSerializer().serializeToString(svgElement);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = 1200;
      canvas.height = 1200;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 100, 100, 1000, 1000);
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `${salon?.slug || 'salon'}-qr-code.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
      showToast('High-resolution QR code downloaded!', 'success');
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <div className="flex min-h-screen bg-[#0A0A0C]">
      <div className="no-print">
        <SalonSidebar />
      </div>

      <main className="flex-1 overflow-y-auto p-6 sm:p-8 lg:p-10">
        
        {/* Header (Hidden on print) */}
        <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-white/5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-champagne-400 mb-1">
              <Printer className="w-3.5 h-3.5 text-champagne-400" />
              <span>Tabletop Display & Acrylic Stand Studio</span>
            </div>
            <h1 className="font-luxury text-3xl font-bold text-white tracking-tight">
              Printable Salon Counter Poster
            </h1>
            <p className="text-sm text-gray-400 mt-1">
              Print and display this luxury QR sign at your reception desk, cash register, and styling mirrors.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              onClick={handleCopyLink}
              icon={copied ? Check : Copy}
            >
              {copied ? 'Link Copied!' : 'Copy Scan Link'}
            </Button>
            <Button
              variant="outline"
              onClick={handleDownloadPng}
              icon={Download}
            >
              Download QR PNG
            </Button>
            <Button
              variant="primary"
              onClick={handlePrint}
              icon={Printer}
            >
              Print Counter Poster
            </Button>
          </div>
        </div>

        {/* Poster Design Container */}
        <div className="my-8 flex justify-center printable-area">
          <div
            ref={posterRef}
            className={`w-full max-w-md p-8 sm:p-12 rounded-3xl text-center border-4 relative shadow-2xl transition-all duration-300 ${
              posterStyle === 'gold'
                ? 'bg-[#121217] text-white border-champagne-500 shadow-luxury-glow'
                : posterStyle === 'charcoal'
                ? 'bg-[#0E0E12] text-white border-charcoal-300'
                : 'bg-white text-charcoal-900 border-champagne-500'
            }`}
          >
            {/* Corner Luxury Flourishes */}
            <div className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-champagne-400/80 rounded-tl-lg" />
            <div className="absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2 border-champagne-400/80 rounded-tr-lg" />
            <div className="absolute bottom-3 left-3 w-6 h-6 border-b-2 border-l-2 border-champagne-400/80 rounded-bl-lg" />
            <div className="absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2 border-champagne-400/80 rounded-br-lg" />

            {/* Salon Icon */}
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-champagne-400 via-champagne-500 to-blush-500 p-0.5 mx-auto mb-4 shadow-luxury">
              <div className="w-full h-full bg-[#141418] rounded-[14px] flex items-center justify-center">
                <Crown className="w-7 h-7 text-champagne-400" />
              </div>
            </div>

            {/* Salon Name & Tagline */}
            <h2 className="font-luxury text-2xl sm:text-3xl font-extrabold tracking-tight">
              {salon?.name || 'Glamour Haven Lounge'}
            </h2>
            <p className="text-xs uppercase tracking-widest text-champagne-400 font-semibold mt-1">
              VIP Loyalty & Rewards Club
            </p>

            {/* Decorative divider */}
            <div className="flex items-center justify-center gap-2 my-5">
              <div className="h-px w-12 bg-champagne-400/40" />
              <Sparkles className="w-4 h-4 text-champagne-400" />
              <div className="h-px w-12 bg-champagne-400/40" />
            </div>

            {/* QR Code Container */}
            <div className="inline-block p-5 bg-white rounded-2xl shadow-xl border-2 border-champagne-400 my-2">
              <QRCodeSVG
                id="salon-qr-svg"
                value={scanUrl}
                size={220}
                level="H"
                fgColor="#141416"
                bgColor="#FFFFFF"
              />
            </div>

            {/* Instructions */}
            <div className="mt-6 space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-champagne-500/20 text-champagne-300 text-xs font-bold">
                <Smartphone className="w-3.5 h-3.5" />
                <span>Scan With Your Smartphone Camera</span>
              </div>
              <h3 className="font-luxury text-lg font-bold text-white mt-2">
                Collect Digital Stamps Every Visit
              </h3>
              <p className="text-xs text-gray-300 font-light max-w-xs mx-auto leading-relaxed">
                Complete 7 visits to unlock your complimentary <br />
                <strong className="text-champagne-300 font-semibold">
                  {salon?.defaultReward?.title || 'Free Luxury Hair Spa or Facial'}
                </strong>.
              </p>
            </div>

            {/* Footer verification note */}
            <div className="mt-8 pt-4 border-t border-white/10 text-[10px] text-gray-400 flex items-center justify-between">
              <span>Touchless Digital Pass</span>
              <span className="font-semibold text-champagne-400">Powered by SalonPerks</span>
            </div>

          </div>
        </div>

      </main>
    </div>
  );
};
