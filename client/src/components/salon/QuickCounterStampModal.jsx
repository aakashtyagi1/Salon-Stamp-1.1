import React, { useState } from 'react';
import { Sparkles, Phone, User, DollarSign, Scissors } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const QuickCounterStampModal = ({ isOpen, onClose, onSuccess, salonServices = [] }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    phone: '',
    customerName: '',
    serviceName: salonServices[0]?.name || 'Salon Visit',
    amountSpent: '',
  });

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.phone) {
      showToast('Please enter customer mobile number.', 'error');
      return;
    }

    try {
      setLoading(true);
      const res = await api.post('/visit/quick-stamp', formData);
      if (res.data.success) {
        showToast(res.data.message || 'Stamp recorded successfully!', 'success');
        setFormData({ phone: '', customerName: '', serviceName: salonServices[0]?.name || 'Salon Visit', amountSpent: '' });
        if (onSuccess) onSuccess(res.data);
        onClose();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to issue stamp.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Counter Quick Stamp"
      subtitle="Instantly credit a verified visit stamp to a client at billing"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1.5">
            Client Mobile Number *
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-champagne-400 absolute left-3.5 top-3.5" />
            <input
              type="tel"
              name="phone"
              required
              value={formData.phone}
              onChange={handleChange}
              placeholder="e.g. +1 555 123 4567"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1.5">
            Client Name (Optional for first-time clients)
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              name="customerName"
              value={formData.customerName}
              onChange={handleChange}
              placeholder="e.g. Chloe Dubois"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">
              Service Provided
            </label>
            <div className="relative">
              <Scissors className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <select
                name="serviceName"
                value={formData.serviceName}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white focus:outline-none focus:border-champagne-400 text-sm appearance-none"
              >
                {salonServices.length > 0 ? (
                  salonServices.map((s) => (
                    <option key={s._id || s.name} value={s.name}>
                      {s.name} (${s.price || 0})
                    </option>
                  ))
                ) : (
                  <>
                    <option value="Hair Spa & Wash">Hair Spa & Wash</option>
                    <option value="Precision Haircut">Precision Haircut</option>
                    <option value="Radiance Facial">Radiance Facial</option>
                    <option value="Eyebrow Threading">Eyebrow Threading</option>
                  </>
                )}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">
              Amount Spent ($)
            </label>
            <div className="relative">
              <DollarSign className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <input
                type="number"
                name="amountSpent"
                value={formData.amountSpent}
                onChange={handleChange}
                placeholder="e.g. 55"
                min="0"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-champagne-500/10 border border-champagne-500/20 text-xs text-champagne-300 leading-relaxed">
          💡 If this is the client's 7th visit, the system will automatically unlock their complimentary reward with an instant celebration!
        </div>

        <div className="pt-2 flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={loading}
            icon={Sparkles}
          >
            Credit Stamp Now
          </Button>
        </div>
      </form>
    </Modal>
  );
};
