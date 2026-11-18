import React, { useState } from 'react';
import { Gift, CheckCircle2, Ticket } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const RedeemRewardModal = ({ isOpen, onClose, onSuccess }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!code || !code.trim()) {
      showToast('Please enter the redemption code.', 'error');
      return;
    }

    try {
      setLoading(true);
      const res = await api.post('/reward/redeem', {
        code: code.trim(),
        notes: notes.trim(),
      });

      if (res.data.success) {
        showToast(res.data.message || 'Reward redeemed successfully!', 'success');
        setCode('');
        setNotes('');
        if (onSuccess) onSuccess(res.data);
        onClose();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Invalid or expired redemption code.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Redeem Client Reward Code"
      subtitle="Validate and process a complimentary service voucher presented by a customer"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1.5">
            Redemption Code *
          </label>
          <div className="relative">
            <Ticket className="w-4 h-4 text-champagne-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="e.g. RW-GOLD-7788"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-charcoal-700/80 border border-champagne-500/40 text-champagne-200 font-mono tracking-wider text-base focus:outline-none focus:border-champagne-400 uppercase font-bold"
            />
          </div>
          <p className="text-[11px] text-gray-400 mt-1">
            Displayed on the customer's digital loyalty pass when they complete 7 visits.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1.5">
            Staff Notes (Optional)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Performed by stylist Sarah"
            className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm"
          />
        </div>

        <div className="p-3 rounded-xl bg-champagne-500/10 border border-champagne-500/20 text-xs text-champagne-300 leading-relaxed">
          ✨ Once validated, this code will be marked as redeemed, and a new 7-stamp cycle will automatically start for this client!
        </div>

        <div className="pt-2 flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={loading}
            icon={CheckCircle2}
          >
            Verify & Redeem Reward
          </Button>
        </div>
      </form>
    </Modal>
  );
};
