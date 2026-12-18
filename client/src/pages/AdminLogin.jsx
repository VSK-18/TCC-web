import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, AlertTriangle, Cpu } from 'lucide-react';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/admin');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide all credentials.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await login(email, password);
      navigate('/admin');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FCFCFA] blueprint-grid relative">
      <div className="absolute inset-0 blueprint-grid-sub pointer-events-none" />
      
      <div className="glass-panel p-8 md:p-10 rounded-premium border border-brand-primary/15 shadow-premium max-w-md w-full relative z-10 flex flex-col gap-6">
        <div className="text-center flex flex-col items-center gap-3">
          <div className="p-3 bg-brand-primary/5 rounded-2xl w-fit">
            <Cpu className="w-8 h-8 text-brand-primary animate-pulse" />
          </div>
          <h2 className="font-heading font-extrabold text-2xl text-brand-dark">Command Deck</h2>
          <p className="text-brand-dark/50 text-xs font-sans">Authorized STEM administrators only.</p>
        </div>

        {error && (
          <div className="p-4 rounded-premium bg-red-500/10 border border-red-500/20 text-red-700 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label className="font-heading text-xs font-semibold text-brand-dark/70 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@thecuriouscreators.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-brand-primary/10 focus:outline-none focus:border-brand-primary/30 text-sm font-sans text-brand-dark"
                required
              />
              <Mail className="w-4.5 h-4.5 text-brand-dark/30 absolute left-3.5 top-3.5" />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-heading text-xs font-semibold text-brand-dark/70 uppercase tracking-wider">Pass Key</label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-brand-primary/10 focus:outline-none focus:border-brand-primary/30 text-sm font-sans text-brand-dark"
                required
              />
              <Lock className="w-4.5 h-4.5 text-brand-dark/30 absolute left-3.5 top-3.5" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-full bg-brand-primary text-white font-heading font-semibold hover:bg-brand-primary/95 hover:shadow-premium-hover transition-all duration-300 flex items-center justify-center cursor-pointer disabled:opacity-50 mt-2"
          >
            {loading ? 'Validating...' : 'Access Console'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
