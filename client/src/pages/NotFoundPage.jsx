import React from 'react';
import { Link } from 'react-router-dom';
import { Crown, ArrowLeft } from 'lucide-react';
import { Button } from '../components/common/Button';

export const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-[#0E0E12] flex items-center justify-center p-4 text-center">
      <div className="max-w-md p-8 sm:p-10 rounded-3xl glass-panel-gold border border-champagne-500/30 space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-champagne-500/10 border border-champagne-500/30 flex items-center justify-center mx-auto text-champagne-400">
          <Crown className="w-8 h-8" />
        </div>
        <h1 className="font-luxury text-4xl font-bold text-white">404</h1>
        <h2 className="font-luxury text-xl font-bold text-champagne-300">Page Not Found</h2>
        <p className="text-sm text-gray-400 font-light">
          The requested page does not exist or has been relocated.
        </p>
        <div className="pt-2">
          <Link to="/">
            <Button variant="primary" icon={ArrowLeft}>
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
