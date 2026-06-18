import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Shield, Eye, EyeOff, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Register() {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setErrMsg('Please enter all required fields.');
      return;
    }

    // Password validation
    if (password.length < 6) {
      setErrMsg('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    setErrMsg('');
    setSuccessMsg('');

    const res = await register(name, email, password);
    setLoading(false);

    if (res.success) {
      setSuccessMsg('Account registered successfully! Redirecting...');
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } else {
      setErrMsg(res.message || 'Registration failed. Check details.');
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
          <h2 className="text-2xl font-bold text-white tracking-wide">Register Account</h2>
          <p className="text-muted text-xs mt-1 tracking-wider font-mono uppercase">NEXUS SUPPORT OS WORKSPACE SIGNUP</p>
        </div>

        {errMsg && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-lg mb-6">
            {errMsg}
          </div>
        )}

        {successMsg && (
          <div className="bg-green-500/10 border border-green-500/20 text-green-400 text-xs px-4 py-3 rounded-lg mb-6">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-2">Full Name</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. John Doe"
              value={name}
              onChange={e => setName(e.target.value)}
              disabled={loading}
              required
            />
          </div>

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
                placeholder="Minimum 6 characters"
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
            {loading ? <Loader2 size={16} className="animate-spin" /> : 'Register Account'}
          </button>
        </form>

        <div className="mt-8 text-center text-xs text-muted">
          <span>Already registered? </span>
          <Link to="/login" className="text-accent-cyan hover:underline font-semibold">Login Workspace</Link>
        </div>
      </motion.div>
    </div>
  );
}
