import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Filter,
  Check,
  Plus,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { SalonSidebar } from '../components/salon/SalonSidebar';
import { Button } from '../components/common/Button';
import { QuickCounterStampModal } from '../components/salon/QuickCounterStampModal';

export const SalonVisitsPage = () => {
  const { salon } = useAuth();
  const { showToast } = useToast();
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [quickStampOpen, setQuickStampOpen] = useState(false);

  const fetchVisits = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter) params.status = statusFilter;

      const res = await api.get('/visit/salon-visits', { params });
      if (res.data.success) {
        setVisits(res.data.visits);
      }
    } catch (err) {
      showToast('Could not load visits list.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVisits();
  }, [statusFilter]);

  const handleApprove = async (visitId) => {
    try {
      setActionLoading(true);
      const res = await api.post(`/visit/${visitId}/approve`, {});
      if (res.data.success) {
        showToast(res.data.message || 'Visit approved!', 'success');
        fetchVisits();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Approval failed.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (visitId) => {
    const reason = window.prompt('Optional rejection reason:');
    try {
      setActionLoading(true);
      const res = await api.post(`/visit/${visitId}/reject`, { rejectionReason: reason });
      if (res.data.success) {
        showToast('Visit rejected.', 'info');
        fetchVisits();
      }
    } catch (err) {
      showToast('Failed to reject visit.', 'error');
    } finally {
      setActionLoading(false);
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
              <CalendarCheck className="w-3.5 h-3.5 text-champagne-400" />
              <span>Audit Trail</span>
            </div>
            <h1 className="font-luxury text-3xl font-bold text-white tracking-tight">
              Visits & Stamp Verification
            </h1>
            <p className="text-sm text-gray-400 mt-1">
              Full record of customer check-ins, staff approvals, and rewards triggered.
            </p>
          </div>

          <Button
            variant="primary"
            onClick={() => setQuickStampOpen(true)}
            icon={Plus}
          >
            Credit Stamp
          </Button>
        </div>

        {/* Filter Pills */}
        <div className="my-6 flex items-center gap-2">
          <button
            onClick={() => setStatusFilter('')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              statusFilter === ''
                ? 'bg-champagne-500 text-charcoal-900 shadow-luxury'
                : 'bg-charcoal-700 text-gray-300 hover:text-white'
            }`}
          >
            All Visits
          </button>
          <button
            onClick={() => setStatusFilter('pending')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              statusFilter === 'pending'
                ? 'bg-blush-500 text-white shadow-rose-glow'
                : 'bg-charcoal-700 text-gray-300 hover:text-white'
            }`}
          >
            Pending Verification
          </button>
          <button
            onClick={() => setStatusFilter('approved')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              statusFilter === 'approved'
                ? 'bg-emerald-500 text-charcoal-900'
                : 'bg-charcoal-700 text-gray-300 hover:text-white'
            }`}
          >
            Approved Stamps
          </button>
          <button
            onClick={() => setStatusFilter('rejected')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              statusFilter === 'rejected'
                ? 'bg-red-500 text-white'
                : 'bg-charcoal-700 text-gray-300 hover:text-white'
            }`}
          >
            Rejected
          </button>
        </div>

        {/* Visits Table */}
        <div className="rounded-2xl glass-panel border border-white/5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-300">
              <thead className="bg-charcoal-800/80 text-xs uppercase tracking-wider text-gray-400 border-b border-white/5">
                <tr>
                  <th className="py-4 px-6">Timestamp</th>
                  <th className="py-4 px-6">Client</th>
                  <th className="py-4 px-6">Stamp #</th>
                  <th className="py-4 px-6">Service</th>
                  <th className="py-4 px-6">Amount</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6">Approved By</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {visits.length > 0 ? (
                  visits.map((v) => (
                    <tr key={v._id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-4 px-6 text-xs text-gray-400 whitespace-nowrap">
                        {new Date(v.createdAt).toLocaleDateString()} •{' '}
                        {new Date(v.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="py-4 px-6 font-medium text-white">
                        <p>{v.customerId?.name || 'Client'}</p>
                        <p className="text-xs text-gray-400 font-mono">{v.customerId?.phone}</p>
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-luxury font-bold text-champagne-300 text-sm">
                          #{v.stampNumber} / 7
                        </span>
                        {v.stampNumber === 7 && (
                          <span className="block text-[10px] text-blush-400 font-bold uppercase">
                            Reward Target
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-white text-xs">
                        {v.serviceName}
                      </td>
                      <td className="py-4 px-6 text-xs text-gray-300">
                        {v.amountSpent > 0 ? `$${v.amountSpent}` : '—'}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          v.status === 'approved'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : v.status === 'pending'
                            ? 'bg-blush-500/20 text-blush-300 border border-blush-500/30 animate-pulse'
                            : 'bg-red-500/20 text-red-300 border border-red-500/30'
                        }`}>
                          {v.status === 'approved' && <Check className="w-3 h-3" />}
                          {v.status === 'pending' && <Clock className="w-3 h-3" />}
                          {v.status === 'rejected' && <XCircle className="w-3 h-3" />}
                          {v.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-xs text-gray-400">
                        {v.approvedBy?.name || 'System / Pending'}
                      </td>
                      <td className="py-4 px-6 text-right">
                        {v.status === 'pending' ? (
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="primary"
                              size="sm"
                              isLoading={actionLoading}
                              onClick={() => handleApprove(v._id)}
                            >
                              Approve
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              isLoading={actionLoading}
                              onClick={() => handleReject(v._id)}
                            >
                              Reject
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-500">Processed</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-gray-400">
                      {loading ? 'Loading visits...' : 'No visits match the selected filter.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </main>

      <QuickCounterStampModal
        isOpen={quickStampOpen}
        onClose={() => setQuickStampOpen(false)}
        onSuccess={fetchVisits}
        salonServices={salon?.services || []}
      />
    </div>
  );
};
