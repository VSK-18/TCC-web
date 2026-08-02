import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { Mail, Phone, MapPin, CheckCircle, AlertTriangle, Send, Sparkles } from 'lucide-react';
import PremiumCard from '../components/PremiumCard';

const Contact = () => {
  const query = new URLSearchParams(useLocation().search);
  const prefillProgram = query.get('program') || '';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    school: '',
    message: prefillProgram ? `Interested in enrolling our team in the ${prefillProgram} program.` : ''
  });

  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (prefillProgram) {
      setFormData(prev => ({
        ...prev,
        message: `Interested in enrolling our team in the ${prefillProgram} program.`
      }));
    }
  }, [prefillProgram]);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone || !formData.message) {
      setStatus({ type: 'error', message: 'Please complete all required fields.' });
      return;
    }

    try {
      setLoading(true);
      setStatus({ type: '', message: '' });
      await axios.post('/api/enquiries', formData);
      setStatus({ type: 'success', message: 'Thank you! Your enquiry has been received. Our team will contact you shortly.' });
      setFormData({ name: '', email: '', phone: '', school: '', message: '' });
    } catch (error) {
      console.error(error);
      setStatus({ type: 'error', message: 'Failed to submit enquiry. Please try again later.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative overflow-x-hidden pt-20">
      {/* Header */}
      <section className="relative py-20 bg-[#FCFCFA] blueprint-grid border-b border-brand-primary/5">
        <div className="absolute inset-0 blueprint-grid-sub pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 text-center relative z-10 flex flex-col items-center gap-4">
          <span className="text-xs uppercase tracking-widest text-brand-primary font-bold font-heading px-3 py-1 rounded-full bg-brand-primary/10 border border-brand-primary/20">
            Connect
          </span>
          <h1 className="font-heading font-extrabold text-4xl md:text-6xl text-brand-dark tracking-tight">
            Start the <span className="text-brand-primary">Conversation</span>
          </h1>
          <p className="text-brand-dark/70 text-sm md:text-base max-w-2xl leading-relaxed">
            Interested in booking a school consultation, registering a student, or sponsoring lab setups? Send us a coordinate path.
          </p>
        </div>
      </section>

      {/* Main Grid */}
      <section className="py-16 bg-[#FCFCFA]">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Info Side */}
          <div className="lg:col-span-5 flex flex-col gap-8">
            <PremiumCard className="flex flex-col gap-6">
              <h3 className="font-heading font-bold text-2xl text-brand-dark flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brand-gold animate-pulse" /> Innovation Labs HQ
              </h3>
              
              <ul className="flex flex-col gap-6 text-sm text-brand-dark/80 font-sans">
                <li className="flex items-start gap-4">
                  <div className="p-3 bg-brand-primary/5 text-brand-primary rounded-xl shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-heading font-semibold text-base mb-1">Corporate Address</h4>
                    <p className="text-brand-dark/60 leading-relaxed">
                      302, Innovation Towers, Technology District, Bangalore, 560001, India
                    </p>
                  </div>
                </li>
                
                <li className="flex items-start gap-4">
                  <div className="p-3 bg-brand-primary/5 text-brand-primary rounded-xl shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-heading font-semibold text-base mb-1">Electronic Enquiries</h4>
                    <p className="text-brand-dark/60">info@thecuriouscreators.com</p>
                  </div>
                </li>

                <li className="flex items-start gap-4">
                  <div className="p-3 bg-brand-primary/5 text-brand-primary rounded-xl shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-heading font-semibold text-base mb-1">Call Telemetry</h4>
                    <p className="text-brand-dark/60">+91 98765 43210</p>
                  </div>
                </li>
              </ul>
            </PremiumCard>

            {/* Google Map Mock Card */}
            <div className="glass-panel rounded-premium overflow-hidden border border-brand-primary/10 shadow-premium h-[250px] relative">
              <iframe 
                title="Office Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3887.9260195325515!2d77.59254397576559!3d12.976593987339179!2m3!1f0!2f0!3f0!3m2!1i1025!2i778!4f13.1!3m3!1m2!1s0x3bae1672c3b65555%3A0x7d6f55bfcb1b55c2!2sBengaluru%2C%20Karnataka!5e0!3m2!1sen!2sin!4v1713432098042!5m2!1sen!2sin" 
                className="w-full h-full border-0 grayscale opacity-80"
                allowFullScreen="" 
                loading="lazy"
              />
            </div>
          </div>

          {/* Form Side */}
          <div className="lg:col-span-7">
            <div className="glass-panel p-8 md:p-10 rounded-premium border border-brand-primary/10 shadow-premium">
              <h3 className="font-heading font-bold text-2xl text-brand-dark mb-6">Transmit Inquiry</h3>

              {status.message && (
                <div className={`p-4 rounded-premium mb-6 flex items-start gap-3 border text-sm ${
                  status.type === 'success' 
                    ? 'bg-green-500/10 border-green-500/20 text-green-700' 
                    : 'bg-red-500/10 border-red-500/20 text-red-700'
                }`}>
                  {status.type === 'success' ? <CheckCircle className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
                  <span>{status.message}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="font-heading text-xs font-semibold text-brand-dark/70 uppercase tracking-wider">Your Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. Vikram S."
                      className="px-4 py-3 rounded-xl border border-brand-primary/10 focus:outline-none focus:border-brand-primary/30 text-sm font-sans text-brand-dark"
                      required
                    />
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <label className="font-heading text-xs font-semibold text-brand-dark/70 uppercase tracking-wider">Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="e.g. vikram@mail.com"
                      className="px-4 py-3 rounded-xl border border-brand-primary/10 focus:outline-none focus:border-brand-primary/30 text-sm font-sans text-brand-dark"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="font-heading text-xs font-semibold text-brand-dark/70 uppercase tracking-wider">Phone Number *</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="e.g. +91 98765 43210"
                      className="px-4 py-3 rounded-xl border border-brand-primary/10 focus:outline-none focus:border-brand-primary/30 text-sm font-sans text-brand-dark"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="font-heading text-xs font-semibold text-brand-dark/70 uppercase tracking-wider">School / Institute (Optional)</label>
                    <input
                      type="text"
                      name="school"
                      value={formData.school}
                      onChange={handleChange}
                      placeholder="e.g. National Public School"
                      className="px-4 py-3 rounded-xl border border-brand-primary/10 focus:outline-none focus:border-brand-primary/30 text-sm font-sans text-brand-dark"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="font-heading text-xs font-semibold text-brand-dark/70 uppercase tracking-wider">Your Message *</label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    rows="5"
                    placeholder="Detail your requirements, student age brackets, or lab configuration details..."
                    className="px-4 py-3 rounded-xl border border-brand-primary/10 focus:outline-none focus:border-brand-primary/30 text-sm font-sans text-brand-dark"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 rounded-full bg-brand-primary text-white font-heading font-semibold hover:bg-brand-primary/95 hover:shadow-premium-hover transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Transmitting...' : (
                    <>
                      Transmit Enquiry <Send className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
