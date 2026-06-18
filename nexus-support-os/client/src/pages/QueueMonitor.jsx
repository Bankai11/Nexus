import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Activity, Clock, Users, ArrowUpRight, CheckCircle2, RefreshCw, AlertTriangle, Loader2, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function QueueMonitor() {
  const { user, token, API_URL } = useContext(AuthContext);

  const [queueData, setQueueData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchQueue = async () => {
    setRefreshing(true);
    try {
      const res = await fetch(`${API_URL}/queue`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setQueueData(data);
      }
    } catch (err) {
      console.error('Failed to load queue details:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchQueue();
    // Auto polling every 8 seconds
    const interval = setInterval(fetchQueue, 8000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col h-[60vh] justify-center items-center gap-4 text-muted">
        <Loader2 size={32} className="animate-spin text-accent-cyan" />
        <span className="font-mono text-xs uppercase tracking-wider">Syncing Queue Coordinates...</span>
      </div>
    );
  }

  const priorityColors = {
    Low: 'text-accent-green bg-accent-green/10 border-accent-green/20',
    Medium: 'text-accent-orange bg-accent-orange/10 border-accent-orange/20',
    High: 'text-red-400 bg-red-500/10 border-red-500/20'
  };

  return (
    <div className="space-y-8">
      {/* Welcome & Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-wide text-white font-mono uppercase">Queue Monitor</h1>
          <p className="text-muted text-xs font-mono uppercase mt-1 tracking-wider">Live System Support Pipeline</p>
        </div>
        <button 
          onClick={fetchQueue}
          className="btn-secondary py-2 flex items-center gap-2 text-xs font-mono"
          disabled={refreshing}
        >
          <RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} />
          <span>Sync Now</span>
        </button>
      </div>

      {user.role === 'admin' ? (
        // Admin view: complete queue list
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6 flex justify-between items-center">
              <div>
                <span className="text-[10px] uppercase font-mono tracking-wider text-muted">ACTIVE QUEUE SIZE</span>
                <div className="text-3xl font-bold font-mono mt-1 text-white">{queueData?.queue?.length || 0} Tickets</div>
              </div>
              <div className="w-10 h-10 bg-accent-cyan/5 rounded-lg flex items-center justify-center text-accent-cyan">
                <Users size={18} />
              </div>
            </div>

            <div className="glass-card p-6 flex justify-between items-center">
              <div>
                <span className="text-[10px] uppercase font-mono tracking-wider text-muted">MAX ESTIMATED WAIT</span>
                <div className="text-3xl font-bold font-mono mt-1 text-white">
                  {(queueData?.queue?.length || 0) * 3} Mins
                </div>
              </div>
              <div className="w-10 h-10 bg-accent-orange/5 rounded-lg flex items-center justify-center text-accent-orange">
                <Clock size={18} />
              </div>
            </div>

            <div className="glass-card p-6 flex justify-between items-center">
              <div>
                <span className="text-[10px] uppercase font-mono tracking-wider text-muted">SIMULATOR FREQUENCY</span>
                <div className="text-3xl font-bold font-mono mt-1 text-white">45s / 40%</div>
              </div>
              <div className="w-10 h-10 bg-accent-blue/5 rounded-lg flex items-center justify-center text-accent-blue">
                <Activity size={18} />
              </div>
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="font-mono text-xs uppercase tracking-wider text-white mb-6">Orchestration Backlog Queue</h3>
            
            {(!queueData?.queue || queueData.queue.length === 0) ? (
              <div className="text-center py-12 text-muted">
                <CheckCircle2 size={44} className="mx-auto mb-4 text-accent-green/30" />
                <p className="text-sm">Service pipeline is completely clear. No users waiting in queue.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 font-mono text-[10px] text-muted uppercase">
                      <th className="pb-3 font-semibold">POSITION</th>
                      <th className="pb-3 font-semibold">TICKET REF</th>
                      <th className="pb-3 font-semibold">USER</th>
                      <th className="pb-3 font-semibold">SUBJECT</th>
                      <th className="pb-3 font-semibold">CATEGORY</th>
                      <th className="pb-3 font-semibold">PRIORITY</th>
                      <th className="pb-3 font-semibold">EST. WAIT</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-sm">
                    {queueData.queue.map(q => (
                      <tr key={q.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-4 font-mono font-bold text-accent-cyan">#{q.position}</td>
                        <td className="py-4 font-mono text-white">{q.ticket_number}</td>
                        <td className="py-4 text-white font-medium">{q.user_name}</td>
                        <td className="py-4 pr-4 text-slate-300 max-w-[200px] truncate">{q.subject}</td>
                        <td className="py-4 text-muted">{q.category}</td>
                        <td className="py-4">
                          <span className={`px-2 py-0.5 text-[10px] font-bold font-mono uppercase rounded-full border ${priorityColors[q.priority]}`}>
                            {q.priority}
                          </span>
                        </td>
                        <td className="py-4 text-accent-orange font-mono font-semibold">{q.estimated_wait_mins}m</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        // User view
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Status Card */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card p-8 bg-gradient-to-br from-bg-card to-bg-overlay border-accent-cyan/15 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-accent-cyan/5 rounded-full blur-[60px] pointer-events-none"></div>

              {queueData?.inQueue ? (
                <div className="space-y-8">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-accent-cyan rounded-full glow-pulse"></div>
                    <h3 className="font-mono text-xs uppercase tracking-wider text-accent-cyan">Active Connection Established</h3>
                  </div>

                  <div>
                    <span className="text-xs text-muted font-mono uppercase tracking-wider">Your Position in Queue</span>
                    <div className="text-7xl font-mono font-extrabold text-white mt-2 tracking-tighter">
                      POS <span className="text-accent-cyan">#{queueData.position}</span>
                    </div>
                    <p className="text-xs text-muted font-mono mt-2 uppercase">
                      Associated ticket: <span className="text-white font-bold">{queueData.ticket_number}</span>
                    </p>
                  </div>

                  {/* Flow pipeline visual */}
                  <div className="border-t border-white/5 pt-6">
                    <span className="text-[10px] text-muted font-mono uppercase tracking-wider block mb-4">Pipeline Visual Stream</span>
                    <div className="flex items-center gap-2">
                      {[...Array(6)].map((_, i) => {
                        const stepPos = i + 1;
                        const active = queueData.position === stepPos;
                        const passed = queueData.position > stepPos;
                        return (
                          <React.Fragment key={i}>
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono text-xs font-bold border transition-all ${
                              active 
                                ? 'bg-accent-cyan border-accent-cyan text-bg-deep shadow-[0_0_15px_rgba(0,229,255,0.4)]'
                                : passed
                                ? 'bg-accent-blue/15 border-accent-blue/30 text-accent-cyan/50'
                                : 'bg-white/5 border-white/5 text-muted/30'
                            }`}>
                              {stepPos}
                            </div>
                            {i < 5 && (
                              <ChevronRight size={14} className={passed ? 'text-accent-blue/30' : 'text-white/5'} />
                            )}
                          </React.Fragment>
                        );
                      })}
                      {queueData.position > 6 && (
                        <>
                          <ChevronRight size={14} className="text-white/5" />
                          <div className="px-2 font-mono text-xs text-muted">+{queueData.position - 6} more</div>
                        </>
                      )}
                    </div>
                    <span className="block text-[9px] text-muted font-mono uppercase mt-3">
                      * Position decreases automatically as support specialists resolve tickets.
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-16">
                  <CheckCircle2 size={48} className="text-accent-cyan mx-auto mb-4 glow-cyan rounded-full bg-accent-cyan/10" />
                  <h2 className="text-xl font-bold text-white mb-2">Workspace Standby</h2>
                  <p className="text-muted text-sm max-w-md mx-auto leading-relaxed">
                    You do not have any active complaints in the support queue right now. Submit a complaint via the Dashboard to enter the queue.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Stats Details Side Panel */}
          <div className="space-y-6">
            <div className="glass-card p-6">
              <h3 className="font-mono text-xs uppercase tracking-wider text-white mb-6">Queue Diagnostics</h3>
              
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-accent-orange/10 border border-accent-orange/20 text-accent-orange rounded-lg flex items-center justify-center">
                    <Clock size={18} />
                  </div>
                  <div>
                    <span className="text-[10px] text-muted font-mono uppercase">ESTIMATED WAIT</span>
                    <div className="text-lg font-mono font-bold text-white mt-0.5">
                      {queueData?.inQueue ? `${queueData.estimated_wait_mins} Minutes` : '0 Minutes'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-accent-cyan/10 border border-accent-cyan/20 text-accent-cyan rounded-lg flex items-center justify-center">
                    <Users size={18} />
                  </div>
                  <div>
                    <span className="text-[10px] text-muted font-mono uppercase">USERS AHEAD</span>
                    <div className="text-lg font-mono font-bold text-white mt-0.5">
                      {queueData?.inQueue ? `${queueData.position - 1} Users` : '0 Users'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white/5 border border-white/10 text-muted rounded-lg flex items-center justify-center">
                    <Activity size={18} />
                  </div>
                  <div>
                    <span className="text-[10px] text-muted font-mono uppercase">TOTAL WAITING</span>
                    <div className="text-lg font-mono font-bold text-white mt-0.5">
                      {queueData?.totalWaiting || 0} Tickets
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="glass-card p-6 border-white/5 bg-gradient-to-b from-bg-card/30 to-bg-deep">
              <div className="flex items-center gap-2 text-white font-bold text-xs mb-2">
                <AlertTriangle size={14} className="text-accent-cyan" />
                <span>Smart Auto-Classified System</span>
              </div>
              <p className="text-[11px] text-muted leading-relaxed">
                Tickets are dynamically prioritized by our Smart Routing Engine based on severity keyword classification. Low (Low Wait), Medium (Regular Wait), High (Priority Agent Allocation).
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
