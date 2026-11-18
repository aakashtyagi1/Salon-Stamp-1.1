import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Crown,
  Building,
  Users,
  CalendarCheck,
  Gift,
  Search,
  ExternalLink,
  Power,
  TrendingUp,
  LogOut,
  ArrowLeft,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/common/Button';

export const AdminDashboardPage = () => {
  const { user, logout, isSuperAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [salons, setSalons] = useState([]);
  const [recentVisits, setRecentVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (!isSuperAdmin) {
      showToast('Superadmin access required.', 'error');
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        const [statsRes, salonsRes, visitsRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/salons'),
          api.get('/admin/visits'),
        ]);

        if (statsRes.data.success) setStats(statsRes.data.stats);
        if (salonsRes.data.success) setSalons(salonsRes.data.salons);
        if (visitsRes.data.success) setRecentVisits(visitsRes.data.visits);
      } catch (err) {
        showToast('Error loading admin platform data.', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isSuperAdmin, navigate]);

  const handleToggleStatus = async (salonId) => {
    try {
      setActionLoading(true);
      const res = await api.patch(`/admin/salons/${salonId}/toggle-status`);
      if (res.data.success) {
        showToast(res.data.message || 'Salon status updated.', 'success');
        // Refresh salons list
        const salonsRes = await api.get('/admin/salons');
        if (salonsRes.data.success) setSalons(salonsRes.data.salons);
      }
    } catch (err) {
      showToast('Failed to toggle salon status.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const filteredSalons = salons.filter((s) => {
    const matchesSearch =
      !search ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.slug.toLowerCase().includes(search.toLowerCase()) ||
      s.ownerId?.email?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === ''
        ? true
        : statusFilter === 'active'
        ? s.isActive
        : !s.isActive;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-[#09090C] text-white">
      {/* Top Navbar */}
      <header className="bg-[#101015] border-b border-purple-500/20 px-6 py-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-300">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-luxury font-bold text-lg text-white flex items-center gap-2">
                SalonPerks <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40">Superadmin Panel</span>
              </h1>
              <p className="text-xs text-gray-400">Platform-wide management & analytics</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/dashboard"
              className="text-xs font-semibold text-champagne-300 hover:text-white flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-charcoal-700/60"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Salon View</span>
            </Link>
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        
        {/* Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="p-5 rounded-2xl glass-panel border border-purple-500/20">
            <span className="text-xs text-gray-400">Total Salons</span>
            <p className="font-luxury text-2xl font-bold text-white mt-1">
              {stats?.totalSalons || 0}
            </p>
            <span className="text-[10px] text-purple-400 font-medium">Platform studios</span>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-white/5">
            <span className="text-xs text-gray-400">Active Studios</span>
            <p className="font-luxury text-2xl font-bold text-emerald-400 mt-1">
              {stats?.activeSalons || 0}
            </p>
            <span className="text-[10px] text-gray-400">Running loyalty</span>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-white/5">
            <span className="text-xs text-gray-400">Total Clients</span>
            <p className="font-luxury text-2xl font-bold text-champagne-300 mt-1">
              {stats?.totalCustomers || 0}
            </p>
            <span className="text-[10px] text-gray-400">Passholders</span>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-white/5">
            <span className="text-xs text-gray-400">Verified Visits</span>
            <p className="font-luxury text-2xl font-bold text-white mt-1">
              {stats?.totalVisits || 0}
            </p>
            <span className="text-[10px] text-gray-400">Stamps issued</span>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-white/5">
            <span className="text-xs text-gray-400">Redemptions</span>
            <p className="font-luxury text-2xl font-bold text-blush-300 mt-1">
              {stats?.totalRedemptions || 0}
            </p>
            <span className="text-[10px] text-gray-400">Complimentary treats</span>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-white/5">
            <span className="text-xs text-gray-400">Registered Users</span>
            <p className="font-luxury text-2xl font-bold text-white mt-1">
              {stats?.totalUsers || 0}
            </p>
            <span className="text-[10px] text-gray-400">Owners & staff</span>
          </div>
        </div>

        {/* Salons Management Table */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-luxury text-2xl font-bold text-white">
                Registered Salons & Studios
              </h2>
              <p className="text-xs text-gray-400">
                Activate, monitor, or deactivate salon partner accounts
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative w-64">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search salons..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-charcoal-700/80 border border-white/10 text-xs text-white focus:outline-none focus:border-purple-400"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-charcoal-700/80 border border-white/10 text-xs text-white focus:outline-none"
              >
                <option value="">All Statuses</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>
            </div>
          </div>

          <div className="rounded-2xl glass-panel border border-white/5 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-300">
                <thead className="bg-charcoal-800/80 text-xs uppercase tracking-wider text-gray-400 border-b border-white/5">
                  <tr>
                    <th className="py-4 px-6">Salon Name & Slug</th>
                    <th className="py-4 px-6">Owner Account</th>
                    <th className="py-4 px-6">Clients</th>
                    <th className="py-4 px-6">Visits</th>
                    <th className="py-4 px-6">Redemptions</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredSalons.length > 0 ? (
                    filteredSalons.map((s) => (
                      <tr key={s._id} className="hover:bg-white/[0.02]">
                        <td className="py-4 px-6">
                          <p className="font-semibold text-white">{s.name}</p>
                          <Link
                            to={`/s/${s.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-purple-400 hover:text-purple-300 font-mono inline-flex items-center gap-1"
                          >
                            <span>/s/{s.slug}</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </Link>
                        </td>
                        <td className="py-4 px-6 text-xs">
                          <p className="font-medium text-white">{s.ownerId?.name || 'Owner'}</p>
                          <p className="text-gray-400">{s.ownerId?.email}</p>
                          <p className="text-gray-500 font-mono">{s.phone}</p>
                        </td>
                        <td className="py-4 px-6 font-bold text-white">
                          {s.totalCustomers || 0}
                        </td>
                        <td className="py-4 px-6 font-bold text-emerald-400">
                          {s.totalVisits || 0}
                        </td>
                        <td className="py-4 px-6 font-bold text-blush-400">
                          {s.totalRedemptions || 0}
                        </td>
                        <td className="py-4 px-6">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            s.isActive
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-red-500/20 text-red-300 border border-red-500/30'
                          }`}>
                            {s.isActive ? 'ACTIVE' : 'DEACTIVATED'}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <Button
                            variant={s.isActive ? 'danger' : 'primary'}
                            size="sm"
                            isLoading={actionLoading}
                            onClick={() => handleToggleStatus(s._id)}
                            icon={Power}
                          >
                            {s.isActive ? 'Deactivate' : 'Activate'}
                          </Button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-gray-400">
                        {loading ? 'Loading salons...' : 'No salons found.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
};
