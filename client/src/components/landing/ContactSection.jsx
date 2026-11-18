import React, { useState } from 'react';
import { Send, Phone, Mail, MapPin, Sparkles, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Button } from '../common/Button';

export const ContactSection = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    salonName: '',
    phone: '',
    message: '',
  });

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      showToast('Please fill in your name, email, and message.', 'error');
      return;
    }

    try {
      setLoading(true);
      const res = await api.post('/public/contact', formData);
      if (res.data.success) {
        showToast(res.data.message || 'Thank you! We will contact you shortly.', 'success');
        setSubmitted(true);
        setFormData({ name: '', email: '', salonName: '', phone: '', message: '' });
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit form. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-20 lg:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 max-w-6xl mx-auto items-center">
          
          {/* Left Info */}
          <div className="lg:col-span-5 space-y-6">
            <span className="text-xs font-bold tracking-widest text-champagne-400 uppercase">
              Get In Touch
            </span>
            <h2 className="font-luxury text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Ready to Modernize Your <br />
              <span className="gold-gradient-text">Salon Loyalty?</span>
            </h2>
            <p className="text-base text-gray-300 font-light leading-relaxed">
              Have questions about multi-location studios or want a personalized concierge setup for your ladies’ salon or hair studio? Speak with our team.
            </p>

            <div className="space-y-4 pt-4 text-sm text-gray-300">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-champagne-500/10 border border-champagne-500/30 flex items-center justify-center text-champagne-400">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Concierge Email</p>
                  <p className="font-semibold text-white">hello@salonperks.com</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-champagne-500/10 border border-champagne-500/30 flex items-center justify-center text-champagne-400">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Salon Support Hotline</p>
                  <p className="font-semibold text-white">+1 (800) 849-PERK</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-champagne-500/10 border border-champagne-500/30 flex items-center justify-center text-champagne-400">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Headquarters</p>
                  <p className="font-semibold text-white">5th Avenue Fashion District, New York, NY</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7">
            <div className="p-8 sm:p-10 rounded-3xl glass-panel-gold border border-champagne-500/30 shadow-2xl">
              {submitted ? (
                <div className="py-12 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-champagne-500/20 border border-champagne-400 flex items-center justify-center mx-auto text-champagne-400">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="font-luxury text-2xl font-bold text-white">Message Received!</h3>
                  <p className="text-sm text-gray-300 max-w-md mx-auto">
                    Thank you for reaching out. A SalonPerks beauty-tech specialist will connect with you within 24 hours to schedule your personalized demo.
                  </p>
                  <Button variant="outline" onClick={() => setSubmitted(false)}>
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h3 className="font-luxury text-2xl font-bold text-white mb-2">
                    Request a Demo & Consultation
                  </h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="e.g. Elena Rostova"
                        className="w-full px-4 py-3 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="e.g. owner@mysalon.com"
                        className="w-full px-4 py-3 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                        Salon / Studio Name
                      </label>
                      <input
                        type="text"
                        name="salonName"
                        value={formData.salonName}
                        onChange={handleChange}
                        placeholder="e.g. Bella Beauty Bar"
                        className="w-full px-4 py-3 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                        Mobile Phone Number
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="e.g. +1 (555) 000-0000"
                        className="w-full px-4 py-3 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                      How can we assist your salon? *
                    </label>
                    <textarea
                      name="message"
                      rows={4}
                      required
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Tell us about your salon, current loyalty cards, or questions..."
                      className="w-full px-4 py-3 rounded-xl bg-charcoal-700/80 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-champagne-400 text-sm resize-none"
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    isLoading={loading}
                    icon={Send}
                    className="w-full mt-2"
                  >
                    Submit Inquiry
                  </Button>
                </form>
              )}
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
