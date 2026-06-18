import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Users, FileText, CheckCircle2, Activity, Clock, Terminal, Bot, RefreshCw, AlertTriangle, ShieldAlert, Loader2 } from 'lucide-react';

export default function AdminDashboard() {
  const { token, API_URL } = useContext(AuthContext);

  const [analytics, setAnalytics] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Tickets filter/view
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const fetchAdminData = async () => {
    setRefreshing(true);
    try {
      // 1. Fetch Admin Analytics
      const resAnal = await fetch(`${API_URL}/admin/analytics`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const dataAnal = await resAnal.json();
      if (dataAnal.success) {
        setAnalytics(dataAnal.analytics);
      }

      // 2. Fetch All Tickets for Management list
      const resTix = await fetch(`${API_URL}/tickets`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const dataTix = await resTix.json();
      if (dataTix.success) {
        setTickets(dataTix.tickets);
      }
    } catch (err) {
      console.error('Failed to sync admin console analytics:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
    // Auto pull statistics every 15 seconds
    const interval = setInterval(fetchAdminData, 15000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col h-[60vh] justify-center items-center gap-4 text-muted">
        <Loader2 size={32} className="animate-spin text-accent-cyan" />
        <span className="font-mono text-xs uppercase tracking-wider">Establishing Admin Mainframe Connection...</span>
      </div>
    );
  }

  // Filter logic for tickets list
  const filteredTickets = tickets.filter(t => {
    const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
    const matchesCategory = categoryFilter === 'All' || t.category === categoryFilter;
    return matchesStatus && matchesCategory;
  });

  const priorityColors = {
    Low: 'text-accent-green bg-accent-green/10 border-accent-green/20',
    Medium: 'text-accent-orange bg-accent-orange/10 border-accent-orange/20',
    High: 'text-red-400 bg-red-500/10 border-red-500/20'
  };

  const statusColors = {
    'Open': 'text-accent-cyan bg-accent-cyan/10 border-accent-cyan/20',
    'In Progress': 'text-accent-blue bg-accent-blue/10 border-accent-blue/20',
    'Waiting': 'text-accent-orange bg-accent-orange/10 border-accent-orange/20',
    'Resolved': 'text-accent-green bg-accent-green/10 border-accent-green/20',
    'Closed': 'text-muted bg-white/5 border-white/5'
  };

  return (
    <div className="space-y-8">
      {/* Header bar */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <ShieldAlert size={28} className="text-red-400" />
          <div>
            <h1 className="text-3xl font-extrabold tracking-wide text-white font-mono uppercase">Admin Console</h1>
            <p className="text-red-400/80 text-xs font-mono uppercase tracking-wider mt-1">Superuser Security Operations Center</p>
          </div>
        </div>
        <button 
          onClick={fetchAdminData}
          className="btn-secondary py-2 flex items-center gap-2 text-xs font-mono"
          disabled={refreshing}
        >
          <RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} />
          <span>Refresh Mainframe</span>
        </button>
      </div>

      {/* Overview Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="glass-card p-6 flex justify-between items-center">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-muted">TOTAL USERS</span>
            <div className="text-3xl font-bold font-mono mt-1 text-white">{analytics?.totalUsers}</div>
          </div>
          <div className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center text-muted">
            <Users size={18} />
          </div>
        </div>

        <div className="glass-card p-6 flex justify-between items-center">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-muted">OPEN COMPLAINTS</span>
            <div className="text-3xl font-bold font-mono mt-1 text-accent-cyan">{analytics?.openTickets}</div>
          </div>
          <div className="w-10 h-10 bg-accent-cyan/5 rounded-lg flex items-center justify-center text-accent-cyan">
            <FileText size={18} />
          </div>
        </div>

        <div className="glass-card p-6 flex justify-between items-center">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-muted">RESOLVED TICKETS</span>
            <div className="text-3xl font-bold font-mono mt-1 text-accent-green">{analytics?.resolvedTickets}</div>
          </div>
          <div className="w-10 h-10 bg-accent-green/5 rounded-lg flex items-center justify-center text-accent-green">
            <CheckCircle2 size={18} />
          </div>
        </div>

        <div className="glass-card p-6 flex justify-between items-center">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-muted">WAITING IN QUEUE</span>
            <div className="text-3xl font-bold font-mono mt-1 text-accent-orange">{analytics?.queueSize}</div>
          </div>
          <div className="w-10 h-10 bg-accent-orange/5 rounded-lg flex items-center justify-center text-accent-orange">
            <Activity size={18} />
          </div>
        </div>

        <div className="glass-card p-6 flex justify-between items-center">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-muted">AVG RESOLVE TIME</span>
            <div className="text-3xl font-bold font-mono mt-1 text-accent-blue">{analytics?.averageResolutionMins} Mins</div>
          </div>
          <div className="w-10 h-10 bg-accent-blue/5 rounded-lg flex items-center justify-center text-accent-blue">
            <Clock size={18} />
          </div>
        </div>
      </div>

      {/* Grid: Category distribution & Security audit logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Category distribution graph (CSS Bar visualizer) */}
        <div className="lg:col-span-1">
          <div className="glass-card p-6 h-full">
            <h3 className="font-mono text-xs uppercase tracking-wider text-white mb-6">COMPLAINTS BY CATEGORY</h3>
            
            {(!analytics?.categoryDistribution || Object.keys(analytics.categoryDistribution).length === 0) ? (
              <p className="text-muted text-xs font-mono uppercase text-center py-12">No category records compiled</p>
            ) : (
              <div className="space-y-4">
                {Object.entries(analytics.categoryDistribution).map(([cat, count]) => {
                  const max = Math.max(...Object.values(analytics.categoryDistribution));
                  const percent = max > 0 ? (count / max) * 100 : 0;
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-300 font-medium">{cat}</span>
                        <span className="font-mono text-muted">{count} Tickets</span>
                      </div>
                      <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className="bg-accent-cyan h-full transition-all duration-500"
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Live System Audit logs */}
        <div className="lg:col-span-2">
          <div className="glass-card p-6 h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-6 text-accent-cyan">
                <Terminal size={14} />
                <h3 className="font-mono text-xs uppercase tracking-wider text-white">Live Operations Log Protocol</h3>
              </div>

              {(!analytics?.logs || analytics.logs.length === 0) ? (
                <p className="text-muted text-xs font-mono uppercase text-center py-12">No security event logs</p>
              ) : (
                <div className="space-y-2.5 max-h-[300px] overflow-y-auto font-mono text-[10px] leading-relaxed pr-2 custom-scrollbar">
                  {analytics.logs.map(log => {
                    const isSystem = log.action.includes('RESOLVE') || log.action.includes('SYS');
                    return (
                      <div key={log.id} className="border-b border-white/5 pb-2 flex gap-2">
                        <span className="text-muted">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                        <span className={isSystem ? 'text-accent-cyan' : 'text-accent-blue'}>
                          {log.action}
                        </span>
                        <span className="text-slate-300 flex-1">{log.details}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            
            <div className="text-[9px] text-muted font-mono uppercase mt-4 pt-4 border-t border-white/5">
              * Audit events automatically compiled upon ticket creates, updates, and simulator shifts.
            </div>
          </div>
        </div>

      </div>

      {/* Ticket Management Center */}
      <div className="glass-card p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <h3 className="font-mono text-xs uppercase tracking-wider text-white">Ticket Backlog Management</h3>
          
          <div className="flex gap-4">
            <select 
              className="input-field max-w-[150px]"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Waiting">Waiting</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
            </select>

            <select 
              className="input-field max-w-[150px]"
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              <option value="Technical Issue">Technical Issue</option>
              <option value="Login Problem">Login Problem</option>
              <option value="Payment Issue">Payment Issue</option>
              <option value="Account Problem">Account Problem</option>
              <option value="Service Issue">Service Issue</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        {filteredTickets.length === 0 ? (
          <div className="text-center py-12 text-muted">
            <AlertTriangle size={32} className="mx-auto mb-4" />
            <p className="text-sm">No ticket records match current routing categories.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 font-mono text-[10px] text-muted uppercase">
                  <th className="pb-3 font-semibold">TICKET ID</th>
                  <th className="pb-3 font-semibold">SUBJECT</th>
                  <th className="pb-3 font-semibold">USER</th>
                  <th className="pb-3 font-semibold">CATEGORY</th>
                  <th className="pb-3 font-semibold">PRIORITY</th>
                  <th className="pb-3 font-semibold">ASSIGNEE</th>
                  <th className="pb-3 font-semibold">STATUS</th>
                  <th className="pb-3 font-semibold">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {filteredTickets.map(t => (
                  <tr key={t.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-4 font-mono font-bold text-accent-cyan">
                      <Link to={`/tickets/${t.id}`}>{t.ticket_number}</Link>
                    </td>
                    <td className="py-4 pr-4 text-white max-w-[180px] truncate">{t.subject}</td>
                    <td className="py-4 text-slate-300 font-medium">{t.user_name}</td>
                    <td className="py-4 text-muted">{t.category}</td>
                    <td className="py-4">
                      <span className={`px-2 py-0.5 text-[10px] font-bold font-mono uppercase rounded-full border ${priorityColors[t.priority]}`}>
                        {t.priority}
                      </span>
                    </td>
                    <td className="py-4 text-slate-300 font-mono text-xs">{t.assigned_name || 'Unassigned'}</td>
                    <td className="py-4">
                      <span className={`px-2 py-0.5 text-[10px] font-bold font-mono uppercase rounded-full border ${statusColors[t.status]}`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="py-4">
                      <Link 
                        to={`/tickets/${t.id}`}
                        className="text-xs text-accent-cyan hover:underline font-mono uppercase font-bold"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
