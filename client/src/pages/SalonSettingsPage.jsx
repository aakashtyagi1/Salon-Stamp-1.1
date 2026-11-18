import React, { useState, useEffect } from 'react';
import {
  Settings,
  Save,
  Plus,
  Trash2,
  Building,
  Phone,
  Mail,
  MapPin,
  Clock,
  Sparkles,
  Scissors,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { SalonSidebar } from '../components/salon/SalonSidebar';
import { Button } from '../components/common/Button';

export const SalonSettingsPage = () => {
  const { salon, refreshSalon } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'services'

  const [profileData, setProfileData] = useState({
    name: '',
    phone: '',
    email: '',
    street: '',
    city: '',
    state: '',
    tagline: '',
    description: '',
    brandColor: '#D4AF37',
    visitCooldownHours: 4,
    staffSecretPin: '1234',
  });

  const [services, setServices] = useState([]);
  const [newService, setNewService] = useState({
    name: '',
    category: 'Hair Care',
    price: 45,
    durationMinutes: 45,
  });

  useEffect(() => {
    if (salon) {
      setProfileData({
        name: salon.name || '',
        phone: salon.phone || '',
        email: salon.email || '',
        street: salon.address?.street || '',
        city: salon.address?.city || '',
        state: salon.address?.state || '',
        tagline: salon.tagline || '',
        description: salon.description || '',
        brandColor: salon.brandColor || '#D4AF37',
        visitCooldownHours: salon.visitCooldownHours || 4,
        staffSecretPin: salon.staffSecretPin || '1234',
      });
      setServices(salon.services || []);
    }
  }, [salon]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await api.put('/salon/my-salon', profileData);
      if (res.data.success) {
        showToast('Salon profile updated successfully!', 'success');
        refreshSalon();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update profile.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    if (!newService.name.trim()) {
      showToast('Please provide a service name.', 'error');
      return;
    }

    const updated = [...services, { ...newService, price: Number(newService.price) }];
    try {
      setServicesLoading(true);
      const res = await api.post('/salon/my-salon/services', { services: updated });
      if (res.data.success) {
        setServices(res.data.services);
        showToast('Service added to menu.', 'success');
        setNewService({ name: '', category: 'Hair Care', price: 45, durationMinutes: 45 });
        refreshSalon();
      }
    } catch (err) {
      showToast('Failed to add service.', 'error');
    } finally {
      setServicesLoading(false);
    }
  };

  const handleDeleteService = async (index) => {
    const updated = services.filter((_, i) => i !== index);
    try {
      setServicesLoading(true);
      const res = await api.post('/salon/my-salon/services', { services: updated });
      if (res.data.success) {
        setServices(res.data.services);
        showToast('Service removed from menu.', 'info');
        refreshSalon();
      }
    } catch (err) {
      showToast('Failed to delete service.', 'error');
    } finally {
      setServicesLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#0A0A0C]">
      <SalonSidebar />

      <main className="flex-1 overflow-y-auto p-6 sm:p-8 lg:p-10">
        
        {/* Header */}
        <div className="pb-8 border-b border-white/5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-champagne-400 mb-1">
            <Settings className="w-3.5 h-3.5 text-champagne-400" />
            <span>Salon Configuration</span>
          </div>
          <h1 className="font-luxury text-3xl font-bold text-white tracking-tight">
            Settings & Service Menu
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Customize salon branding, visit cooldown protection, and your treatment catalog.
          </p>
        </div>

        {/* Tab switch */}
        <div className="my-6 flex items-center gap-2">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'profile'
                ? 'bg-champagne-500 text-charcoal-900 shadow-luxury'
                : 'bg-charcoal-700 text-gray-300 hover:text-white'
            }`}
          >
            Salon Profile & Security
          </button>
          <button
            onClick={() => setActiveTab('services')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'services'
                ? 'bg-champagne-500 text-charcoal-900 shadow-luxury'
                : 'bg-charcoal-700 text-gray-300 hover:text-white'
            }`}
          >
            Service Menu ({services.length})
          </button>
        </div>

        {activeTab === 'profile' ? (
          <div className="max-w-3xl">
            <form onSubmit={handleProfileSubmit} className="space-y-6">
              
              {/* Basic Details */}
              <div className="p-6 rounded-2xl glass-panel border border-white/5 space-y-4">
                <h3 className="font-luxury text-lg font-bold text-white mb-2">
                  General Salon Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                      Salon Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={profileData.name}
                      onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white focus:outline-none focus:border-champagne-400 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                      Salon Contact Phone *
                    </label>
                    <input
                      type="text"
                      required
                      value={profileData.phone}
                      onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white focus:outline-none focus:border-champagne-400 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={profileData.tagline}
                    onChange={(e) => setProfileData({ ...profileData, tagline: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white focus:outline-none focus:border-champagne-400 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Description / Welcome Note
                  </label>
                  <textarea
                    rows={3}
                    value={profileData.description}
                    onChange={(e) => setProfileData({ ...profileData, description: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white focus:outline-none focus:border-champagne-400 text-sm resize-none"
                  />
                </div>
              </div>

              {/* Physical Location */}
              <div className="p-6 rounded-2xl glass-panel border border-white/5 space-y-4">
                <h3 className="font-luxury text-lg font-bold text-white mb-2">
                  Salon Address
                </h3>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Street Address
                  </label>
                  <input
                    type="text"
                    value={profileData.street}
                    onChange={(e) => setProfileData({ ...profileData, street: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white focus:outline-none focus:border-champagne-400 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                      City
                    </label>
                    <input
                      type="text"
                      value={profileData.city}
                      onChange={(e) => setProfileData({ ...profileData, city: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white focus:outline-none focus:border-champagne-400 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                      State / Postal Code
                    </label>
                    <input
                      type="text"
                      value={profileData.state}
                      onChange={(e) => setProfileData({ ...profileData, state: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white focus:outline-none focus:border-champagne-400 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Anti-Fraud Security Settings */}
              <div className="p-6 rounded-2xl glass-panel border border-white/5 space-y-4">
                <h3 className="font-luxury text-lg font-bold text-white mb-2">
                  Loyalty Security & Fraud Prevention
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                      Visit Cooldown Window (Hours)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="48"
                      value={profileData.visitCooldownHours}
                      onChange={(e) => setProfileData({ ...profileData, visitCooldownHours: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white focus:outline-none focus:border-champagne-400 text-sm"
                    />
                    <p className="text-[11px] text-gray-400 mt-1">
                      Prevents client from claiming a stamp multiple times on the same day.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                      Counter Staff Fast PIN
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={profileData.staffSecretPin}
                      onChange={(e) => setProfileData({ ...profileData, staffSecretPin: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white focus:outline-none focus:border-champagne-400 text-sm font-mono"
                    />
                    <p className="text-[11px] text-gray-400 mt-1">
                      Quick 4-digit PIN for receptionist approval without password re-entry.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={loading}
                  icon={Save}
                >
                  Save Profile Settings
                </Button>
              </div>

            </form>
          </div>
        ) : (
          /* Services Menu Editor */
          <div className="max-w-4xl space-y-8">
            
            {/* Add Service Card */}
            <div className="p-6 rounded-2xl glass-panel border border-champagne-500/20">
              <h3 className="font-luxury text-lg font-bold text-white mb-4">
                Add Service to Menu
              </h3>
              <form onSubmit={handleAddService} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Service Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newService.name}
                    onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                    placeholder="e.g. Keratin Smoothing Treatment"
                    className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white focus:outline-none focus:border-champagne-400 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Price ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={newService.price}
                    onChange={(e) => setNewService({ ...newService, price: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white focus:outline-none focus:border-champagne-400 text-sm"
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  isLoading={servicesLoading}
                  icon={Plus}
                >
                  Add Service
                </Button>
              </form>
            </div>

            {/* Existing Services List */}
            <div className="rounded-2xl glass-panel border border-white/5 divide-y divide-white/5 overflow-hidden">
              <div className="p-4 bg-charcoal-800/80 text-xs font-semibold uppercase tracking-wider text-gray-400 flex justify-between">
                <span>Salon Service Item</span>
                <span>Actions</span>
              </div>
              {services.map((s, idx) => (
                <div key={idx} className="p-4 flex items-center justify-between text-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-champagne-500/10 text-champagne-400 flex items-center justify-center">
                      <Scissors className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-white">{s.name}</p>
                      <p className="text-xs text-gray-400">
                        {s.category || 'General'} • {s.durationMinutes || 30} mins
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-champagne-300 text-base">
                      ${s.price || 0}
                    </span>
                    <button
                      onClick={() => handleDeleteService(idx)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

      </main>
    </div>
  );
};
