import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  CalendarCheck,
  Gift,
  Clock,
  Sparkles,
  CheckCircle2,
  XCircle,
  Plus,
  Ticket,
  Printer,
  ArrowUpRight,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { SalonSidebar } from '../components/salon/SalonSidebar';
import { Button } from '../components/common/Button';
import { QuickCounterStampModal } from '../components/salon/QuickCounterStampModal';
import { RedeemRewardModal } from '../components/salon/RedeemRewardModal';

export const SalonDashboardPage = () => {
  const { salon, user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [statsData, setStatsData] = useState(null);
  const [quickStampOpen, setQuickStampOpen] = useState(false);
  const [redeemOpen, setRedeemOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await api.get('/salon/my-salon/stats');
      if (res.data.success) {
        setStatsData(res.data);
      }
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
      showToast('Could not load dashboard statistics.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleApproveVisit = async (visitId) => {
    try {
      setActionLoading(true);
      const res = await api.post(`/visit/${visitId}/approve`, {});
      if (res.data.success) {
        showToast(res.data.message || 'Visit approved!', 'success');
        fetchStats();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to approve visit.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectVisit = async (visitId) => {
    const reason = window.prompt('Please enter a rejection reason (optional):');
    try {
      setActionLoading(true);
      const res = await api.post(`/visit/${visitId}/reject`, { rejectionReason: reason });
      if (res.data.success) {
        showToast('Visit request rejected.', 'info');
        fetchStats();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to reject visit.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const pendingVisits = statsData?.recentVisits?.filter((v) => v.status === 'pending') || [];

  return (
    <div className="flex min-h-screen bg-[#0A0A0C]">
      {/* Sidebar */}
      <SalonSidebar />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-6 sm:p-8 lg:p-10">
        
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-white/5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-champagne-400 mb-1">
              <Sparkles className="w-3.5 h-3.5 text-champagne-400" />
              <span>Salon Control Center</span>
            </div>
            <h1 className="font-luxury text-3xl sm:text-4xl font-bold text-white tracking-tight">
              {salon?.name || 'My Salon'}
            </h1>
            <p className="text-sm text-gray-400 mt-1">
              Welcome back, {user?.name}. Here is your live loyalty activity and customer queue.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              onClick={() => setQuickStampOpen(true)}
              icon={Plus}
            >
              Counter Quick Stamp
            </Button>
            <Button
              variant="secondary"
              onClick={() => setRedeemOpen(true)}
              icon={Ticket}
            >
              Redeem Reward
            </Button>
            <Link to="/dashboard/qr-poster">
              <Button variant="outline" icon={Printer}>
                Print Poster
              </Button>
            </Link>
          </div>
        </div>

        {/* 6 Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 my-8">
          
          <div className="p-5 rounded-2xl glass-panel border border-white/5">
            <div className="flex items-center justify-between text-gray-400 mb-2">
              <span className="text-xs font-medium">Total Clients</span>
              <Users className="w-4 h-4 text-champagne-400" />
            </div>
            <p className="font-luxury text-2xl font-bold text-white">
              {statsData?.stats?.totalCustomers || 0}
            </p>
            <span className="text-[10px] text-gray-400">Registered passholders</span>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-white/5">
            <div className="flex items-center justify-between text-gray-400 mb-2">
              <span className="text-xs font-medium">Approved Visits</span>
              <CalendarCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="font-luxury text-2xl font-bold text-white">
              {statsData?.stats?.totalVisits || 0}
            </p>
            <span className="text-[10px] text-emerald-400/90 font-medium flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> Verified stamps
            </span>
          </div>

          <div className={`p-5 rounded-2xl border transition-all ${
            statsData?.stats?.pendingVisits > 0
              ? 'bg-blush-500/10 border-blush-500/50 shadow-rose-glow animate-pulse'
              : 'glass-panel border-white/5'
          }`}>
            <div className="flex items-center justify-between text-gray-400 mb-2">
              <span className="text-xs font-medium">Pending Approval</span>
              <Clock className="w-4 h-4 text-blush-400" />
            </div>
            <p className={`font-luxury text-2xl font-bold ${
              statsData?.stats?.pendingVisits > 0 ? 'text-blush-300' : 'text-white'
            }`}>
              {statsData?.stats?.pendingVisits || 0}
            </p>
            <span className="text-[10px] text-blush-400">Waiting for stamp</span>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-white/5">
            <div className="flex items-center justify-between text-gray-400 mb-2">
              <span className="text-xs font-medium">Active Cards</span>
              <Sparkles className="w-4 h-4 text-champagne-400" />
            </div>
            <p className="font-luxury text-2xl font-bold text-champagne-300">
              {statsData?.stats?.activeCards || 0}
            </p>
            <span className="text-[10px] text-gray-400">Currently collecting</span>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-white/5">
            <div className="flex items-center justify-between text-gray-400 mb-2">
              <span className="text-xs font-medium">Rewards Unlocked</span>
              <Gift className="w-4 h-4 text-purple-400" />
            </div>
            <p className="font-luxury text-2xl font-bold text-purple-300">
              {statsData?.stats?.rewardsUnlocked || 0}
            </p>
            <span className="text-[10px] text-gray-400">7 visits reached</span>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-white/5">
            <div className="flex items-center justify-between text-gray-400 mb-2">
              <span className="text-xs font-medium">Rewards Redeemed</span>
              <CheckCircle2 className="w-4 h-4 text-champagne-400" />
            </div>
            <p className="font-luxury text-2xl font-bold text-white">
              {statsData?.stats?.rewardsRedeemed || 0}
            </p>
            <span className="text-[10px] text-champagne-400">Complimentary treats</span>
          </div>

        </div>

        {/* Pending Stamp Approvals Queue */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-luxury text-xl font-bold text-white flex items-center gap-2">
                <span>Pending Stamp Approval Queue</span>
                {pendingVisits.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blush-500 text-white">
                    {pendingVisits.length}
                  </span>
                )}
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Clients who scanned the QR code and are waiting for your staff confirmation
              </p>
            </div>
            <Link
              to="/dashboard/visits"
              className="text-xs font-semibold text-champagne-400 hover:text-champagne-300 flex items-center gap-1"
            >
              <span>View All Visits</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {pendingVisits.length === 0 ? (
            <div className="p-8 rounded-2xl glass-panel-subtle border border-white/5 text-center">
              <CheckCircle2 className="w-10 h-10 text-champagne-400/50 mx-auto mb-2" />
              <p className="text-sm font-semibold text-white">Queue Is All Clear!</p>
              <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
                No clients waiting for approval right now. Use the "Counter Quick Stamp" button above to credit stamps at checkout.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingVisits.map((visit) => (
                <div
                  key={visit._id}
                  className="p-5 rounded-2xl glass-panel-gold border border-champagne-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-champagne-500/20 border border-champagne-500/40 flex items-center justify-center text-champagne-400 flex-shrink-0 font-luxury font-bold">
                      #{visit.stampNumber}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-white text-base">
                          {visit.customerId?.name || 'Valued Client'}
                        </h4>
                        <span className="text-xs text-gray-400">
                          ({visit.customerId?.phone || 'No phone'})
                        </span>
                      </div>
                      <p className="text-xs text-champagne-300 font-medium mt-0.5">
                        Service: {visit.serviceName} • Stamp #{visit.stampNumber} of 7
                        {visit.stampNumber === 7 && (
                          <span className="ml-2 px-2 py-0.5 rounded-full bg-blush-500/30 text-blush-200 font-bold text-[10px]">
                            🎉 UNLOCKS REWARD!
                          </span>
                        )}
                      </p>
                      {visit.notes && (
                        <p className="text-xs text-gray-400 italic mt-1">"{visit.notes}"</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Button
                      variant="primary"
                      size="sm"
                      isLoading={actionLoading}
                      onClick={() => handleApproveVisit(visit._id)}
                      icon={CheckCircle2}
                    >
                      Approve (+1 Stamp)
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      isLoading={actionLoading}
                      onClick={() => handleRejectVisit(visit._id)}
                      icon={XCircle}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Two Column Layout: Recent Visits & Recent Clients */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Recent Approved Visits */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-luxury text-xl font-bold text-white">Recent Activity</h3>
              <Link to="/dashboard/visits" className="text-xs text-champagne-400 hover:underline">
                See history
              </Link>
            </div>

            <div className="rounded-2xl glass-panel border border-white/5 divide-y divide-white/5 overflow-hidden">
              {statsData?.recentVisits?.length > 0 ? (
                statsData.recentVisits.slice(0, 6).map((visit) => (
                  <div key={visit._id} className="p-4 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                        visit.status === 'approved'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : visit.status === 'pending'
                          ? 'bg-blush-500/10 text-blush-400 border border-blush-500/20'
                          : 'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}>
                        #{visit.stampNumber}
                      </div>
                      <div>
                        <p className="font-medium text-white">
                          {visit.customerId?.name || 'Walk-in Client'}
                        </p>
                        <p className="text-xs text-gray-400">
                          {visit.serviceName} • {new Date(visit.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        visit.status === 'approved'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : visit.status === 'pending'
                          ? 'bg-blush-500/20 text-blush-300'
                          : 'bg-red-500/20 text-red-300'
                      }`}>
                        {visit.status.toUpperCase()}
                      </span>
                      {visit.amountSpent > 0 && (
                        <p className="text-xs text-gray-400 mt-1">${visit.amountSpent}</p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-6 text-center text-gray-400 text-sm">
                  No visits recorded yet.
                </div>
              )}
            </div>
          </div>

          {/* Quick Client List */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-luxury text-xl font-bold text-white">Active Clients</h3>
              <Link to="/dashboard/customers" className="text-xs text-champagne-400 hover:underline">
                View all ({statsData?.stats?.totalCustomers || 0})
              </Link>
            </div>

            <div className="rounded-2xl glass-panel border border-white/5 divide-y divide-white/5 overflow-hidden">
              {statsData?.recentCustomers?.length > 0 ? (
                statsData.recentCustomers.slice(0, 5).map((customer) => (
                  <div key={customer._id} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-white text-sm">{customer.name}</p>
                      <p className="text-xs text-gray-400">{customer.phone}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-champagne-300">
                        {customer.totalVisits} Visits
                      </span>
                      <p className="text-[10px] text-gray-400">
                        {customer.totalRewardsEarned} Rewards Won
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-6 text-center text-gray-400 text-sm">
                  No customers registered yet.
                </div>
              )}
            </div>
          </div>

        </div>

      </main>

      {/* Modals */}
      <QuickCounterStampModal
        isOpen={quickStampOpen}
        onClose={() => setQuickStampOpen(false)}
        onSuccess={fetchStats}
        salonServices={salon?.services || []}
      />

      <RedeemRewardModal
        isOpen={redeemOpen}
        onClose={() => setRedeemOpen(false)}
        onSuccess={fetchStats}
      />
    </div>
  );
};
