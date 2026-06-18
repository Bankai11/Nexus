import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Shield, Eye, EyeOff, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Login() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setErrMsg('Please enter email and password.');
      return;
    }

    setLoading(true);
    setErrMsg('');

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      navigate('/dashboard');
    } else {
      setErrMsg(res.message || 'Login failed. Please verify credentials.');
    }
  };

  return (
    <div className="min-h-screen bg-bg-deep flex flex-col justify-center items-center px-6 relative">
      {/* Background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-accent-blue/5 rounded-full blur-[80px] pointer-events-none"></div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="glass-card max-w-md w-full p-8 shadow-[0_0_50px_rgba(0,0,0,0.5)] border-white/5 bg-bg-card/80"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-10 h-10 bg-accent-cyan/10 border border-accent-cyan/20 rounded-xl flex items-center justify-center mb-4">
            <Shield size={20} className="text-accent-cyan" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-wide">Access Console</h2>
          <p className="text-muted text-xs mt-1 tracking-wider font-mono uppercase">NEXUS SUPPORT OS SECURITY GATE</p>
        </div>

        {errMsg && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-lg mb-6">
            {errMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-2">Workspace Email</label>
            <input 
              type="email" 
              className="input-field" 
              placeholder="e.g. name@domain.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-2">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                className="input-field pr-10" 
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                disabled={loading}
                required
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white transition-colors"
                disabled={loading}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            className="w-full btn-primary flex items-center justify-center gap-2 mt-2"
            disabled={loading}
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : 'Authenticate Credentials'}
          </button>
        </form>

        <div className="mt-8 text-center text-xs text-muted">
          <span>Need an account? </span>
          <Link to="/register" className="text-accent-cyan hover:underline font-semibold">Register Workspace</Link>
        </div>
      </motion.div>

      {/* Helper credentials display to ease testing */}
      <div className="glass-card max-w-md w-full p-4 mt-6 border-white/5 bg-bg-card/40 text-center">
        <h4 className="text-[10px] font-mono uppercase tracking-wider text-accent-cyan mb-2">SAMPLED ACCOUNTS FOR TESTING</h4>
        <div className="grid grid-cols-2 gap-4 text-left font-mono text-[10px] text-muted">
          <div>
            <div className="text-white font-bold">Admin Console:</div>
            <div>Email: <span className="text-white">admin@nexus.os</span></div>
            <div>Pass: <span className="text-white">admin123</span></div>
          </div>
          <div>
            <div className="text-white font-bold">User Sandbox:</div>
            <div>Email: <span className="text-white">user@nexus.os</span></div>
            <div>Pass: <span className="text-white">user123</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
