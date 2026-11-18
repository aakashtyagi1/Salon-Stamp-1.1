import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Filter,
  Star,
  Plus,
  Eye,
  CalendarCheck,
  Gift,
  Phone,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { SalonSidebar } from '../components/salon/SalonSidebar';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { QuickCounterStampModal } from '../components/salon/QuickCounterStampModal';

export const SalonCustomersPage = () => {
  const { salon } = useAuth();
  const { showToast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [customerDetailsLoading, setCustomerDetailsLoading] = useState(false);
  const [customerFullData, setCustomerFullData] = useState(null);
  const [quickStampOpen, setQuickStampOpen] = useState(false);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;

      const res = await api.get('/customer/salon-customers', { params });
      if (res.data.success) {
        setCustomers(res.data.customers);
      }
    } catch (err) {
      showToast('Error loading customer list.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchCustomers();
    }, 300);
    return () => clearTimeout(delayDebounce);
  }, [search, statusFilter]);

  const viewCustomerDetails = async (customerId) => {
    try {
      setCustomerDetailsLoading(true);
      setCustomerModalOpen(true);
      const res = await api.get(`/customer/${customerId}`);
      if (res.data.success) {
        setCustomerFullData(res.data);
      }
    } catch (err) {
      showToast('Could not load client profile details.', 'error');
    } finally {
      setCustomerDetailsLoading(false);
    }
  };

  const handleToggleVip = async (customer) => {
    const newStatus = customer.status === 'vip' ? 'active' : 'vip';
    try {
      const res = await api.put(`/customer/${customer._id}`, { status: newStatus });
      if (res.data.success) {
        showToast(`Client marked as ${newStatus.toUpperCase()}`, 'success');
        fetchCustomers();
      }
    } catch (err) {
      showToast('Failed to update status.', 'error');
    }
  };

  return (
    <div className="flex min-h-screen bg-[#0A0A0C]">
      <SalonSidebar />

      <main className="flex-1 overflow-y-auto p-6 sm:p-8 lg:p-10">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-white/5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-champagne-400 mb-1">
              <Users className="w-3.5 h-3.5 text-champagne-400" />
              <span>Client Loyalty Roster</span>
            </div>
            <h1 className="font-luxury text-3xl font-bold text-white tracking-tight">
              Customer Directory
            </h1>
            <p className="text-sm text-gray-400 mt-1">
              All clients registered with your salon's digital loyalty pass.
            </p>
          </div>

          <Button
            variant="primary"
            onClick={() => setQuickStampOpen(true)}
            icon={Plus}
          >
            Credit Stamp to Client
          </Button>
        </div>

        {/* Search & Filters */}
        <div className="my-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by client name or phone..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => setStatusFilter('')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                statusFilter === ''
                  ? 'bg-champagne-500 text-charcoal-900 shadow-sm'
                  : 'bg-charcoal-700 text-gray-300 hover:text-white'
              }`}
            >
              All Clients ({customers.length})
            </button>
            <button
              onClick={() => setStatusFilter('vip')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                statusFilter === 'vip'
                  ? 'bg-champagne-500 text-charcoal-900 shadow-sm'
                  : 'bg-charcoal-700 text-gray-300 hover:text-white'
              }`}
            >
              VIP Tier
            </button>
            <button
              onClick={() => setStatusFilter('active')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                statusFilter === 'active'
                  ? 'bg-champagne-500 text-charcoal-900 shadow-sm'
                  : 'bg-charcoal-700 text-gray-300 hover:text-white'
              }`}
            >
              Active
            </button>
          </div>
        </div>

        {/* Customer Table */}
        <div className="rounded-2xl glass-panel border border-white/5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-300">
              <thead className="bg-charcoal-800/80 text-xs uppercase tracking-wider text-gray-400 border-b border-white/5">
                <tr>
                  <th className="py-4 px-6">Client Name</th>
                  <th className="py-4 px-6">Mobile Phone</th>
                  <th className="py-4 px-6">Current Card Stamps</th>
                  <th className="py-4 px-6">Lifetime Visits</th>
                  <th className="py-4 px-6">Rewards Won</th>
                  <th className="py-4 px-6">Last Visit</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {customers.length > 0 ? (
                  customers.map((c) => (
                    <tr key={c._id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-4 px-6 font-medium text-white flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-champagne-500/20 to-blush-500/20 border border-champagne-500/30 flex items-center justify-center text-xs font-bold text-champagne-300">
                          {c.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <span>{c.name}</span>
                          {c.status === 'vip' && (
                            <span className="ml-2 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[9px] font-bold bg-champagne-500/20 text-champagne-300 border border-champagne-500/40">
                              <Star className="w-2.5 h-2.5 fill-champagne-400 text-champagne-400" />
                              VIP
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6 font-mono text-xs text-gray-300">
                        {c.phone}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-champagne-300 text-xs">
                            {c.currentStamps || 0} / 7
                          </span>
                          <div className="w-20 h-2 bg-charcoal-700 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-champagne-400 to-blush-500 rounded-full"
                              style={{ width: `${((c.currentStamps || 0) / 7) * 100}%` }}
                            />
                          </div>
                          {c.cardStatus === 'reward_unlocked' && (
                            <span className="text-[10px] text-purple-300 font-bold bg-purple-950/60 border border-purple-500/40 px-2 py-0.5 rounded-full">
                              Reward Ready!
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6 font-semibold text-white">
                        {c.totalVisits || 0}
                      </td>
                      <td className="py-4 px-6 text-champagne-400 font-semibold">
                        {c.totalRewardsEarned || 0}
                      </td>
                      <td className="py-4 px-6 text-xs text-gray-400">
                        {c.lastVisitAt ? new Date(c.lastVisitAt).toLocaleDateString() : 'Never'}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => viewCustomerDetails(c._id)}
                            title="View Profile & Visits"
                            className="p-1.5 rounded-lg bg-charcoal-700 hover:bg-charcoal-600 text-gray-300 hover:text-white transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleToggleVip(c)}
                            title={c.status === 'vip' ? 'Remove VIP' : 'Mark VIP'}
                            className={`p-1.5 rounded-lg transition-colors ${
                              c.status === 'vip'
                                ? 'bg-champagne-500/20 text-champagne-300 border border-champagne-500/40'
                                : 'bg-charcoal-700 text-gray-400 hover:text-champagne-400'
                            }`}
                          >
                            <Star className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-gray-400">
                      {loading ? 'Loading clients...' : 'No clients found matching the search criteria.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </main>

      {/* Customer Detail Profile Modal */}
      <Modal
        isOpen={customerModalOpen}
        onClose={() => setCustomerModalOpen(false)}
        title={customerFullData?.customer?.name || 'Client Loyalty Profile'}
        subtitle={`Registered Phone: ${customerFullData?.customer?.phone || ''}`}
        maxWidth="max-w-2xl"
      >
        {customerDetailsLoading ? (
          <div className="py-12 text-center text-gray-400">Loading client history...</div>
        ) : customerFullData ? (
          <div className="space-y-6">
            
            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-charcoal-700/60 border border-white/5">
                <p className="text-xs text-gray-400">Current Stamps</p>
                <p className="font-luxury text-xl font-bold text-champagne-300">
                  {customerFullData.loyaltyCard?.currentStamps || 0} / 7
                </p>
              </div>
              <div className="p-3 rounded-xl bg-charcoal-700/60 border border-white/5">
                <p className="text-xs text-gray-400">Lifetime Visits</p>
                <p className="font-luxury text-xl font-bold text-white">
                  {customerFullData.customer?.totalVisits || 0}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-charcoal-700/60 border border-white/5">
                <p className="text-xs text-gray-400">Rewards Unlocked</p>
                <p className="font-luxury text-xl font-bold text-blush-300">
                  {customerFullData.customer?.totalRewardsEarned || 0}
                </p>
              </div>
            </div>

            {/* Unlocked Reward Banner if available */}
            {customerFullData.loyaltyCard?.status === 'reward_unlocked' && (
              <div className="p-4 rounded-xl bg-gradient-to-r from-champagne-500/20 via-blush-500/20 to-champagne-500/20 border border-champagne-400 text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-champagne-300">
                  🌟 Active Complimentary Reward Voucher Ready
                </p>
                <h4 className="font-luxury text-lg font-bold text-white mt-0.5">
                  {customerFullData.loyaltyCard?.unlockedReward?.title || 'Complimentary Reward'}
                </h4>
                <div className="mt-2 inline-block px-3 py-1 rounded bg-charcoal-900 font-mono text-sm font-extrabold text-champagne-300 tracking-wider">
                  {customerFullData.loyaltyCard?.unlockedReward?.redemptionCode || 'N/A'}
                </div>
              </div>
            )}

            {/* Past Visits Log */}
            <div>
              <h4 className="font-luxury text-base font-bold text-white mb-3">
                Visit History ({customerFullData.visits?.length || 0})
              </h4>
              <div className="max-h-60 overflow-y-auto rounded-xl bg-charcoal-700/50 border border-white/5 divide-y divide-white/5">
                {customerFullData.visits?.length > 0 ? (
                  customerFullData.visits.map((v) => (
                    <div key={v._id} className="p-3 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-semibold text-white">
                          Visit #{v.stampNumber} • {v.serviceName}
                        </p>
                        <p className="text-gray-400">
                          {new Date(v.createdAt).toLocaleDateString()} at{' '}
                          {new Date(v.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-0.5 rounded-full font-semibold ${
                          v.status === 'approved' ? 'text-emerald-300 bg-emerald-500/20' : 'text-blush-300 bg-blush-500/20'
                        }`}>
                          {v.status.toUpperCase()}
                        </span>
                        {v.amountSpent > 0 && <p className="text-gray-400 mt-1">${v.amountSpent}</p>}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-gray-400 text-xs">
                    No visit history recorded yet.
                  </div>
                )}
              </div>
            </div>

          </div>
        ) : null}
      </Modal>

      {/* Quick stamp modal */}
      <QuickCounterStampModal
        isOpen={quickStampOpen}
        onClose={() => setQuickStampOpen(false)}
        onSuccess={fetchCustomers}
        salonServices={salon?.services || []}
      />
    </div>
  );
};
