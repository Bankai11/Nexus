import React from 'react';
import { Link } from 'react-router-dom';
import { Terminal, Shield, Cpu, Activity, ArrowRight, Zap, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Landing() {
  return (
    <div className="min-height-screen bg-bg-deep overflow-hidden">
      {/* Header */}
      <nav className="border-b border-white/5 bg-bg-deep/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-accent-cyan rounded-full glow-pulse"></div>
            <span className="font-mono tracking-[3px] font-bold text-white text-md">NEXUS <span className="text-accent-cyan">SUPPORT</span></span>
          </div>
          <div className="flex gap-4">
            <Link to="/login" className="text-white/70 hover:text-white text-sm font-semibold transition-all">Login</Link>
            <Link to="/register" className="bg-white/5 border border-white/10 hover:bg-white/10 text-white text-sm px-4 py-1.5 rounded-lg transition-all">Register</Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 px-6 max-w-7xl mx-auto flex flex-col items-center text-center">
        {/* Glow behind hero */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-accent-blue/10 rounded-full blur-[120px] pointer-events-none"></div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 bg-white/5 border border-white/5 rounded-full px-4 py-1.5 mb-6 text-xs text-white/60 tracking-wider font-semibold uppercase font-mono"
        >
          <Zap size={12} className="text-accent-cyan" /> Version 2026.4.1 Active
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 max-w-4xl leading-tight"
        >
          The Autonomous Support <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-cyan to-accent-blue">
            Operating System
          </span> for Enterprise.
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-muted text-base md:text-lg mb-10 max-w-2xl leading-relaxed"
        >
          Automate routing decisions, orchestrate incident response, simulate customer care agent flows, and check system performance statistics from a high-fidelity operating panel.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4"
        >
          <Link to="/register" className="btn-primary flex items-center justify-center gap-2 group">
            Launch Console <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link to="/login" className="btn-secondary">
            User Workspace
          </Link>
        </motion.div>
      </section>

      {/* Feature cards Grid */}
      <section className="max-w-7xl mx-auto px-6 py-12 relative">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card p-6"
          >
            <Shield className="text-accent-cyan mb-4" size={28} />
            <h3 className="font-mono text-sm uppercase tracking-wider text-white mb-2">JWT Protocol Auth</h3>
            <p className="text-xs text-muted leading-relaxed">Secure role-based profile session tracking verified with token signatures.</p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6"
          >
            <Cpu className="text-accent-cyan mb-4" size={28} />
            <h3 className="font-mono text-sm uppercase tracking-wider text-white mb-2">Smart Ticket Routing</h3>
            <p className="text-xs text-muted leading-relaxed">Automatic classification categorizes and sets priority logs dynamically on submission.</p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6"
          >
            <RefreshCw className="text-accent-cyan mb-4" size={28} />
            <h3 className="font-mono text-sm uppercase tracking-wider text-white mb-2">Live Queue Simulation</h3>
            <p className="text-xs text-muted leading-relaxed">Simulated support desks resolve open queues, updating estimated wait times autonomously.</p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="glass-card p-6"
          >
            <Activity className="text-accent-cyan mb-4" size={28} />
            <h3 className="font-mono text-sm uppercase tracking-wider text-white mb-2">Metrics &amp; Observability</h3>
            <p className="text-xs text-muted leading-relaxed">Live dashboards tracking average latency, success rates, and distribution graphs.</p>
          </motion.div>
        </div>
      </section>

      {/* Interactive Mock Dashboard Section */}
      <section className="max-w-6xl mx-auto px-6 py-12">
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="glass-card p-4 md:p-6 rounded-2xl border-white/5 bg-bg-card/90 shadow-[0_0_50px_rgba(0,229,255,0.05)] overflow-hidden"
        >
          <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-red-500/80"></span>
              <span className="w-3 h-3 rounded-full bg-yellow-500/80"></span>
              <span className="w-3 h-3 rounded-full bg-green-500/80"></span>
              <span className="text-xs text-muted font-mono ml-4">nexus://support-os/dashboard</span>
            </div>
            <div className="w-2 h-2 bg-accent-green rounded-full glow-pulse"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-4">
              <div className="h-10 bg-white/5 rounded-lg flex items-center px-4 justify-between border border-white/5">
                <span className="w-36 h-2 bg-white/10 rounded"></span>
                <span className="w-16 h-4 bg-accent-cyan/10 border border-accent-cyan/20 text-accent-cyan rounded text-[10px] font-mono flex items-center justify-center uppercase font-bold">OPERATIONAL</span>
              </div>
              <div className="h-32 bg-white/5 rounded-lg flex items-end justify-between p-4 border border-white/5">
                <div className="w-10 h-8 bg-accent-blue/20 rounded"></div>
                <div className="w-10 h-16 bg-accent-blue/30 rounded"></div>
                <div className="w-10 h-24 bg-accent-blue/40 rounded"></div>
                <div className="w-10 h-12 bg-accent-blue/30 rounded"></div>
                <div className="w-10 h-20 bg-accent-cyan/50 rounded"></div>
                <div className="w-10 h-28 bg-accent-cyan/60 rounded"></div>
              </div>
            </div>
            <div className="bg-white/5 rounded-lg p-4 border border-white/5 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="h-3 bg-white/10 rounded w-2/3"></div>
                <div className="h-2 bg-white/5 rounded w-1/2"></div>
              </div>
              <div className="space-y-2">
                <div className="h-1.5 bg-accent-cyan/30 rounded-full w-full"></div>
                <div className="h-1.5 bg-accent-blue/30 rounded-full w-4/5"></div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 text-center text-xs text-muted font-mono tracking-wider">
        NEXUS SUPPORT OS &copy; 2026 // SECURITY OPERATIONS DIVISION
      </footer>
    </div>
  );
}
