import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Crown,
  Sparkles,
  Check,
  Lock,
  Gift,
  Clock,
  ChevronDown,
  Ticket,
  CalendarCheck,
  Share2,
  Bookmark,
  Scissors,
  CheckCircle2,
} from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';

export const CustomerCardPage = () => {
  const { token } = useParams();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [cardData, setCardData] = useState(null);
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [requestLoading, setRequestLoading] = useState(false);
  const [selectedService, setSelectedService] = useState('');
  const [requestNotes, setRequestNotes] = useState('');

  const fetchCard = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/customer/card/${token}`);
      if (res.data.success) {
        setCardData(res.data);

        // If reward is unlocked, fire celebration confetti!
        if (res.data.loyaltyCard.status === 'reward_unlocked') {
          confetti({
            particleCount: 90,
            spread: 75,
            origin: { y: 0.5 },
            colors: ['#D4AF37', '#F3E5AB', '#DD5970', '#FFFFFF'],
          });
        }
      }
    } catch (err) {
      showToast('Could not load loyalty card.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchCard();
  }, [token]);

  const handleRequestStamp = async (e) => {
    e.preventDefault();
    try {
      setRequestLoading(true);
      const res = await api.post('/visit/request', {
        cardToken: token,
        serviceName: selectedService || cardData?.salonId?.services?.[0]?.name || 'Salon Visit',
        notes: requestNotes,
      });

      if (res.data.success) {
        showToast(res.data.message || 'Stamp requested! Awaiting salon approval.', 'success');
        setRequestModalOpen(false);
        fetchCard();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not request stamp.', 'error');
    } finally {
      setRequestLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0E0E12] flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-champagne-500/20 border border-champagne-500/40 flex items-center justify-center mx-auto text-champagne-400 animate-spin">
            <Crown className="w-6 h-6" />
          </div>
          <p className="text-sm font-luxury text-champagne-300">Loading Loyalty Card...</p>
        </div>
      </div>
    );
  }

  if (!cardData || !cardData.loyaltyCard) {
    return (
      <div className="min-h-screen bg-[#0E0E12] flex items-center justify-center p-4 text-center">
        <div className="max-w-md p-8 rounded-3xl glass-panel border border-white/10 space-y-4">
          <Crown className="w-12 h-12 text-champagne-400 mx-auto" />
          <h2 className="font-luxury text-2xl font-bold text-white">Loyalty Pass Not Found</h2>
          <p className="text-sm text-gray-400">
            This digital loyalty pass token could not be verified.
          </p>
          <Link to="/">
            <Button variant="primary">Visit SalonPerks Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const { loyaltyCard, visits = [], redemptions = [] } = cardData;
  const customer = loyaltyCard.customerId;
  const salon = loyaltyCard.salonId;
  const currentStamps = loyaltyCard.currentStamps || 0;
  const targetStamps = loyaltyCard.targetStamps || 7;
  const isRewardUnlocked = loyaltyCard.status === 'reward_unlocked';

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-white py-8 px-4 sm:px-6 flex flex-col justify-between relative overflow-hidden">
      {/* Background illumination */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-xl h-[450px] bg-gradient-to-b from-champagne-500/15 via-blush-500/10 to-transparent blur-3xl pointer-events-none -z-10" />

      {/* Main Container */}
      <div className="max-w-md mx-auto w-full space-y-6">
        
        {/* Top Floating Salon Brand */}
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-champagne-400 to-blush-500 p-0.5 flex items-center justify-center">
              <div className="w-full h-full bg-[#121217] rounded-[6px] flex items-center justify-center">
                <Crown className="w-4 h-4 text-champagne-400" />
              </div>
            </div>
            <span className="font-luxury font-bold text-sm tracking-tight text-white">
              {salon.name}
            </span>
          </div>

          <span className="text-[10px] font-mono uppercase tracking-wider text-champagne-400/80 px-2.5 py-1 rounded-full bg-champagne-500/10 border border-champagne-500/20">
            {loyaltyCard.cardToken}
          </span>
        </div>

        {/* The Digital Stamp Pass (Apple Wallet style aesthetic) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className={`rounded-3xl p-6 sm:p-7 border-2 relative shadow-2xl transition-all duration-300 overflow-hidden ${
            isRewardUnlocked
              ? 'glass-panel-gold border-champagne-400 shadow-luxury-glow'
              : 'glass-panel border-champagne-500/30'
          }`}
        >
          {/* Card Header */}
          <div className="flex items-center justify-between pb-5 border-b border-champagne-500/20">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-champagne-400 font-bold">
                Digital Loyalty Pass
              </p>
              <h2 className="font-luxury text-xl font-bold text-white mt-0.5">
                {customer?.name || 'Valued Client'}
              </h2>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-champagne-500/20 text-champagne-300 border border-champagne-500/30">
                Cycle #{loyaltyCard.cycleNumber || 1}
              </span>
            </div>
          </div>

          {/* Progress Overview Bar */}
          <div className="py-4">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-gray-300 font-medium">Stamps Progress</span>
              <span className="font-luxury font-bold text-champagne-300 text-sm">
                {currentStamps} of {targetStamps} Stamps
              </span>
            </div>
            <div className="w-full h-2.5 bg-charcoal-700 rounded-full overflow-hidden p-0.5 border border-white/5">
              <div
                className="h-full bg-gradient-to-r from-champagne-400 via-champagne-300 to-blush-500 rounded-full transition-all duration-500"
                style={{ width: `${Math.min((currentStamps / targetStamps) * 100, 100)}%` }}
              />
            </div>
          </div>

          {/* 7 Stamp Slots */}
          <div className="grid grid-cols-4 gap-3 my-3">
            {[1, 2, 3, 4, 5, 6].map((slotNum) => {
              const isStamped = slotNum <= currentStamps;
              return (
                <div
                  key={slotNum}
                  className={`aspect-square rounded-2xl p-2 flex flex-col items-center justify-center transition-all duration-300 border relative ${
                    isStamped
                      ? 'bg-gradient-to-br from-champagne-500/20 to-charcoal-700 border-champagne-400 shadow-luxury-glow'
                      : 'bg-charcoal-700/40 border-white/10 opacity-70'
                  }`}
                >
                  {isStamped ? (
                    <div className="w-7 h-7 rounded-full bg-champagne-500 text-charcoal-900 flex items-center justify-center mb-1 shadow-sm">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 mb-1">
                      <Lock className="w-3 h-3" />
                    </div>
                  )}
                  <span className="text-[10px] font-semibold text-gray-200">
                    Visit {slotNum}
                  </span>
                  <span className="text-[8px] font-medium text-champagne-400">
                    {isStamped ? 'Completed' : 'Pending'}
                  </span>
                </div>
              );
            })}

            {/* Slot 7: Golden Reward Unlock Slot */}
            <div
              className={`col-span-2 aspect-[2/1] rounded-2xl p-3 flex items-center justify-center gap-3 border-2 transition-all duration-300 relative ${
                isRewardUnlocked
                  ? 'bg-gradient-to-r from-champagne-500/30 via-blush-500/30 to-champagne-500/40 border-champagne-400 shadow-luxury-glow animate-pulse'
                  : currentStamps === 6
                  ? 'bg-champagne-500/15 border-champagne-500/60'
                  : 'bg-charcoal-700/40 border-dashed border-champagne-500/30'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  isRewardUnlocked
                    ? 'bg-champagne-500 text-charcoal-900 shadow-md'
                    : 'bg-champagne-500/15 text-champagne-400'
                }`}
              >
                <Gift className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-[10px] font-bold uppercase tracking-wider text-champagne-300">
                  {isRewardUnlocked ? '🎉 Treat Ready!' : 'Visit 7 • The Reward'}
                </p>
                <p className="text-xs font-bold text-white truncate max-w-[130px]">
                  {salon.defaultReward?.title || 'Free Hair Spa'}
                </p>
              </div>
            </div>
          </div>

          {/* Reward Unlock Redemption Voucher Card */}
          <AnimatePresence>
            {isRewardUnlocked && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 p-5 rounded-2xl bg-gradient-to-r from-champagne-500/25 via-blush-500/20 to-champagne-500/25 border-2 border-champagne-400 text-center space-y-2 shadow-luxury-glow"
              >
                <div className="flex items-center justify-center gap-1.5 text-champagne-300 font-bold text-xs uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 text-champagne-400" />
                  <span>Complimentary Reward Unlocked!</span>
                </div>
                <h3 className="font-luxury text-lg font-bold text-white">
                  {loyaltyCard.unlockedReward?.title || salon.defaultReward?.title || 'Free Luxury Service'}
                </h3>
                <p className="text-xs text-gray-300">
                  Present this redemption code to the salon counter to claim your treat:
                </p>
                <div className="inline-block px-5 py-2 rounded-xl bg-charcoal-900 border-2 border-champagne-400 font-mono text-xl font-black text-champagne-300 tracking-widest shadow-inner">
                  {loyaltyCard.unlockedReward?.redemptionCode || 'RW-GOLD-7788'}
                </div>
                <p className="text-[11px] text-gray-400 italic pt-1">
                  Once redeemed, a fresh 7-stamp cycle will automatically begin!
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Stamp Request Action Button */}
          {!isRewardUnlocked && (
            <div className="mt-6 pt-4 border-t border-champagne-500/20">
              <Button
                variant="primary"
                size="lg"
                onClick={() => setRequestModalOpen(true)}
                icon={Sparkles}
                className="w-full"
              >
                Request Stamp for Today's Visit
              </Button>
              <p className="text-[11px] text-gray-400 text-center mt-2">
                Ask your stylist or receptionist to approve your visit stamp.
              </p>
            </div>
          )}

        </motion.div>

        {/* Visit History Section */}
        <div className="p-5 rounded-3xl glass-panel border border-white/5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-luxury text-base font-bold text-white flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-champagne-400" />
              <span>Visit History</span>
            </h3>
            <span className="text-xs text-gray-400">{visits.length} recorded</span>
          </div>

          <div className="divide-y divide-white/5 max-h-48 overflow-y-auto">
            {visits.length > 0 ? (
              visits.map((v) => (
                <div key={v._id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-white">
                      Stamp #{v.stampNumber} • {v.serviceName}
                    </p>
                    <p className="text-gray-400 text-[11px]">
                      {new Date(v.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full font-semibold text-[10px] ${
                    v.status === 'approved'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : v.status === 'pending'
                      ? 'bg-blush-500/20 text-blush-300 animate-pulse'
                      : 'bg-red-500/20 text-red-300'
                  }`}>
                    {v.status.toUpperCase()}
                  </span>
                </div>
              ))
            ) : (
              <p className="py-4 text-center text-xs text-gray-400">
                No past visits recorded yet. Request your first stamp above!
              </p>
            )}
          </div>
        </div>

        {/* Salon Contact Details */}
        <div className="p-5 rounded-3xl glass-panel border border-white/5 text-center text-xs text-gray-400 space-y-1">
          <p className="font-luxury font-bold text-white text-sm">{salon.name}</p>
          <p>{salon.phone}</p>
          <p className="text-[11px] text-gray-500">
            Bookmark this page in your mobile browser to easily access your card on your next visit!
          </p>
        </div>

      </div>

      {/* Footer */}
      <footer className="text-center py-6 text-xs text-gray-500">
        SalonPerks Digital Loyalty • VIP Beauty Club
      </footer>

      {/* Stamp Request Modal */}
      <Modal
        isOpen={requestModalOpen}
        onClose={() => setRequestModalOpen(false)}
        title="Check-in for Today's Visit"
        subtitle="Confirm the service you received today"
      >
        <form onSubmit={handleRequestStamp} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">
              Service Received Today
            </label>
            <div className="relative">
              <Scissors className="w-4 h-4 text-champagne-400 absolute left-3.5 top-3.5" />
              <select
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white focus:outline-none focus:border-champagne-400 text-sm appearance-none"
              >
                {salon.services?.length > 0 ? (
                  salon.services.map((s) => (
                    <option key={s._id || s.name} value={s.name}>
                      {s.name}
                    </option>
                  ))
                ) : (
                  <option value="Hair Spa & Wash">Hair Spa & Wash</option>
                )}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">
              Stylist or Chair Notes (Optional)
            </label>
            <input
              type="text"
              value={requestNotes}
              onChange={(e) => setRequestNotes(e.target.value)}
              placeholder="e.g. Chair 2 with stylist Maria"
              className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm"
            />
          </div>

          <div className="p-3 rounded-xl bg-champagne-500/10 border border-champagne-500/20 text-xs text-champagne-300">
            ⏳ Your request will be instantly delivered to the salon owner's screen for confirmation.
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setRequestModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={requestLoading}
              icon={Sparkles}
            >
              Submit Check-In
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
