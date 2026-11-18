import React, { useState, useEffect } from 'react';
import {
  Gift,
  Plus,
  Sparkles,
  Ticket,
  CheckCircle2,
  Trash2,
  Edit,
  Star,
  Check,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { SalonSidebar } from '../components/salon/SalonSidebar';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { RedeemRewardModal } from '../components/salon/RedeemRewardModal';

export const SalonRewardsPage = () => {
  const { salon } = useAuth();
  const { showToast } = useToast();
  const [rewards, setRewards] = useState([]);
  const [redemptions, setRedemptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('rewards'); // 'rewards' | 'redemptions'
  const [redeemModalOpen, setRedeemModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editingReward, setEditingReward] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Hair Care',
    stampsRequired: 7,
    estimatedValue: 45,
    isDefault: false,
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [rewardsRes, redemptionsRes] = await Promise.all([
        api.get('/reward/salon-rewards'),
        api.get('/reward/redemptions'),
      ]);

      if (rewardsRes.data.success) {
        setRewards(rewardsRes.data.rewards);
      }
      if (redemptionsRes.data.success) {
        setRedemptions(redemptionsRes.data.redemptions);
      }
    } catch (err) {
      showToast('Error loading rewards data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateOrUpdateReward = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      showToast('Please provide a reward title.', 'error');
      return;
    }

    try {
      if (editingReward) {
        const res = await api.put(`/reward/${editingReward._id}`, formData);
        if (res.data.success) {
          showToast('Reward updated successfully!', 'success');
        }
      } else {
        const res = await api.post('/reward', formData);
        if (res.data.success) {
          showToast('Reward created successfully!', 'success');
        }
      }
      setCreateModalOpen(false);
      setEditingReward(null);
      setFormData({
        title: '',
        description: '',
        category: 'Hair Care',
        stampsRequired: 7,
        estimatedValue: 45,
        isDefault: false,
      });
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save reward.', 'error');
    }
  };

  const handleDeleteReward = async (rewardId) => {
    if (!window.confirm('Are you sure you want to remove this reward?')) return;
    try {
      const res = await api.delete(`/reward/${rewardId}`);
      if (res.data.success) {
        showToast('Reward removed.', 'info');
        fetchData();
      }
    } catch (err) {
      showToast('Failed to delete reward.', 'error');
    }
  };

  const openEditModal = (reward) => {
    setEditingReward(reward);
    setFormData({
      title: reward.title,
      description: reward.description || '',
      category: reward.category || 'Hair Care',
      stampsRequired: reward.stampsRequired || 7,
      estimatedValue: reward.estimatedValue || 45,
      isDefault: Boolean(reward.isDefault),
    });
    setCreateModalOpen(true);
  };

  return (
    <div className="flex min-h-screen bg-[#0A0A0C]">
      <SalonSidebar />

      <main className="flex-1 overflow-y-auto p-6 sm:p-8 lg:p-10">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-white/5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-champagne-400 mb-1">
              <Gift className="w-3.5 h-3.5 text-champagne-400" />
              <span>Complimentary Treat Configuration</span>
            </div>
            <h1 className="font-luxury text-3xl font-bold text-white tracking-tight">
              Rewards & Redemptions
            </h1>
            <p className="text-sm text-gray-400 mt-1">
              Configure beauty treatments clients unlock on completing their 7-visit loyalty cycle.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              onClick={() => setRedeemModalOpen(true)}
              icon={Ticket}
            >
              Redeem Voucher Code
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setEditingReward(null);
                setFormData({
                  title: '',
                  description: '',
                  category: 'Hair Care',
                  stampsRequired: 7,
                  estimatedValue: 45,
                  isDefault: false,
                });
                setCreateModalOpen(true);
              }}
              icon={Plus}
            >
              Add Custom Reward
            </Button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="my-6 flex items-center gap-2">
          <button
            onClick={() => setActiveTab('rewards')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'rewards'
                ? 'bg-champagne-500 text-charcoal-900 shadow-luxury'
                : 'bg-charcoal-700 text-gray-300 hover:text-white'
            }`}
          >
            Configured Rewards ({rewards.length})
          </button>
          <button
            onClick={() => setActiveTab('redemptions')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'redemptions'
                ? 'bg-champagne-500 text-charcoal-900 shadow-luxury'
                : 'bg-charcoal-700 text-gray-300 hover:text-white'
            }`}
          >
            Redemption History ({redemptions.length})
          </button>
        </div>

        {/* Rewards Cards */}
        {activeTab === 'rewards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rewards.map((r) => (
              <div
                key={r._id}
                className={`p-6 rounded-2xl border transition-all flex flex-col justify-between ${
                  r.isDefault
                    ? 'glass-panel-gold border-champagne-500/50 shadow-luxury'
                    : 'glass-panel border-white/5'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold text-champagne-400 bg-champagne-500/10 px-2.5 py-1 rounded-full border border-champagne-500/20">
                      {r.category}
                    </span>
                    {r.isDefault && (
                      <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-champagne-500 text-charcoal-900 flex items-center gap-1">
                        <Star className="w-3 h-3 fill-charcoal-900" />
                        Default Reward
                      </span>
                    )}
                  </div>

                  <h3 className="font-luxury text-xl font-bold text-white mb-2">
                    {r.title}
                  </h3>
                  <p className="text-xs text-gray-300 leading-relaxed font-light mb-4">
                    {r.description || 'Complimentary service for 7-visit loyalty completion.'}
                  </p>
                </div>

                <div>
                  <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-gray-400 mb-4">
                    <span>Stamps Required: <strong className="text-white">{r.stampsRequired} Visits</strong></span>
                    <span>Est. Value: <strong className="text-champagne-300">${r.estimatedValue}</strong></span>
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => openEditModal(r)}
                      className="p-2 rounded-lg bg-charcoal-700 hover:bg-charcoal-600 text-gray-300 hover:text-white transition-colors"
                      title="Edit Reward"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    {!r.isDefault && (
                      <button
                        onClick={() => handleDeleteReward(r._id)}
                        className="p-2 rounded-lg bg-charcoal-700 hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors"
                        title="Delete Reward"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Redemptions Table */
          <div className="rounded-2xl glass-panel border border-white/5 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-300">
                <thead className="bg-charcoal-800/80 text-xs uppercase tracking-wider text-gray-400 border-b border-white/5">
                  <tr>
                    <th className="py-4 px-6">Voucher Code</th>
                    <th className="py-4 px-6">Client</th>
                    <th className="py-4 px-6">Reward Title</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6">Unlocked At</th>
                    <th className="py-4 px-6">Redeemed At</th>
                    <th className="py-4 px-6">Staff</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {redemptions.length > 0 ? (
                    redemptions.map((red) => (
                      <tr key={red._id} className="hover:bg-white/[0.02]">
                        <td className="py-4 px-6 font-mono font-bold text-champagne-300 text-xs">
                          {red.redemptionCode}
                        </td>
                        <td className="py-4 px-6 font-medium text-white">
                          <p>{red.customerId?.name || 'Client'}</p>
                          <p className="text-xs text-gray-400 font-mono">{red.customerId?.phone}</p>
                        </td>
                        <td className="py-4 px-6 text-white text-xs font-semibold">
                          {red.rewardTitle}
                        </td>
                        <td className="py-4 px-6">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            red.status === 'redeemed'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-purple-500/20 text-purple-300 animate-pulse'
                          }`}>
                            {red.status === 'redeemed' ? 'REDEEMED' : 'UNLOCKED / PENDING'}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-xs text-gray-400">
                          {new Date(red.unlockedAt).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-6 text-xs text-gray-300">
                          {red.redeemedAt ? new Date(red.redeemedAt).toLocaleDateString() : 'Awaiting counter visit'}
                        </td>
                        <td className="py-4 px-6 text-xs text-gray-400">
                          {red.redeemedBy?.name || '—'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-gray-400">
                        No redemptions recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>

      {/* Add / Edit Reward Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title={editingReward ? 'Edit Reward' : 'Create Custom Beauty Reward'}
        subtitle="Specify the treatment clients unlock after completing 7 visits"
      >
        <form onSubmit={handleCreateOrUpdateReward} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">
              Reward Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Free Deluxe Hair Spa & Scalp Massage"
              className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white focus:outline-none focus:border-champagne-400 text-sm"
            >
              <option value="Hair Care">Hair Care</option>
              <option value="Skin & Facial">Skin & Facial</option>
              <option value="Beauty & Grooming">Beauty & Grooming</option>
              <option value="Nail Care">Nail Care</option>
              <option value="Massage & Spa">Massage & Spa</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Stamps Required
              </label>
              <input
                type="number"
                min="1"
                max="12"
                value={formData.stampsRequired}
                onChange={(e) => setFormData({ ...formData, stampsRequired: Number(e.target.value) })}
                className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white focus:outline-none focus:border-champagne-400 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Estimated Value ($)
              </label>
              <input
                type="number"
                min="0"
                value={formData.estimatedValue}
                onChange={(e) => setFormData({ ...formData, estimatedValue: Number(e.target.value) })}
                className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white focus:outline-none focus:border-champagne-400 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">
              Description / Inclusions
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="e.g. Includes warm steam infusion, deep scalp massage, and organic botanical conditioning..."
              className="w-full px-4 py-2 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm resize-none"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="isDefaultReward"
              checked={formData.isDefault}
              onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
              className="w-4 h-4 rounded text-champagne-500 focus:ring-champagne-400 bg-charcoal-700 border-white/20"
            />
            <label htmlFor="isDefaultReward" className="text-xs text-gray-300 font-medium">
              Set as primary default reward on customer loyalty passes
            </label>
          </div>

          <div className="pt-3 flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingReward ? 'Save Changes' : 'Create Reward'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Redeem Voucher Modal */}
      <RedeemRewardModal
        isOpen={redeemModalOpen}
        onClose={() => setRedeemModalOpen(false)}
        onSuccess={fetchData}
      />
    </div>
  );
};
