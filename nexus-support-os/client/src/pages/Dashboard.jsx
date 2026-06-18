import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FileText, PlusCircle, Clock, CheckCircle2, AlertTriangle, HelpCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Dashboard() {
  const { token, API_URL } = useContext(AuthContext);

  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [category, setCategory] = useState('Technical Issue');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  
  const [submitLoading, setSubmitLoading] = useState(false);
  const [formMsg, setFormMsg] = useState({ type: '', text: '' });
  const [showFormModal, setShowFormModal] = useState(false);

  const fetchData = async () => {
    try {
      // 1. Fetch dashboard stats
      const statsRes = await fetch(`${API_URL}/dashboard`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const statsData = await statsRes.json();
      if (statsData.success) {
        setStats(statsData.stats);
      }

      // 2. Fetch user's tickets
      const ticketsRes = await fetch(`${API_URL}/tickets`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const ticketsData = await ticketsRes.json();
      if (ticketsData.success) {
        setTickets(ticketsData.tickets);
      }

    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Auto-refresh stats every 8 seconds to capture simulator updates
    const interval = setInterval(fetchData, 8000);
    return () => clearInterval(interval);
  }, []);

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!subject || !description) {
      setFormMsg({ type: 'error', text: 'Please fill in all fields.' });
      return;
    }

    setSubmitLoading(true);
    setFormMsg({ type: '', text: '' });

    try {
      const res = await fetch(`${API_URL}/tickets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ category, subject, description, priority })
      });
      const data = await res.json();

      if (data.success) {
        setFormMsg({ type: 'success', text: `Ticket ${data.ticket.ticket_number} created successfully!` });
        setSubject('');
        setDescription('');
        
        // Refresh data
        fetchData();
        
        setTimeout(() => {
          setShowFormModal(false);
          setFormMsg({ type: '', text: '' });
        }, 1500);
      } else {
        setFormMsg({ type: 'error', text: data.message || 'Failed to submit ticket.' });
      }
    } catch (err) {
      setFormMsg({ type: 'error', text: 'Connection refused by the backend.' });
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col h-[60vh] justify-center items-center gap-4 text-muted">
        <Loader2 size={32} className="animate-spin text-accent-cyan" />
        <span className="font-mono text-xs uppercase tracking-wider">Loading system analytics...</span>
      </div>
    );
  }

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
      {/* Welcome banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-wide text-white">Welcome, {stats?.name}</h1>
          <p className="text-muted text-xs font-mono uppercase mt-1 tracking-wider">NEXUS SUPPORT OS WORKSPACE MONITOR</p>
        </div>
        <button 
          onClick={() => setShowFormModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <PlusCircle size={16} />
          <span>Raise Complaint</span>
        </button>
      </div>

      {/* Overview Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-card p-6 flex justify-between items-center card-cyan">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-muted">ACTIVE COMPLAINTS</span>
            <div className="text-3xl font-bold font-mono mt-1 text-white">{stats?.openTickets}</div>
          </div>
          <div className="w-10 h-10 bg-accent-cyan/5 rounded-lg flex items-center justify-center text-accent-cyan">
            <FileText size={18} />
          </div>
        </div>

        <div className="glass-card p-6 flex justify-between items-center card-green">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-muted">RESOLVED COMPLAINTS</span>
            <div className="text-3xl font-bold font-mono mt-1 text-white">{stats?.resolvedTickets}</div>
          </div>
          <div className="w-10 h-10 bg-accent-green/5 rounded-lg flex items-center justify-center text-accent-green">
            <CheckCircle2 size={18} />
          </div>
        </div>

        <div className="glass-card p-6 flex justify-between items-center card-orange">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-muted">ESTIMATED WAIT</span>
            <div className="text-3xl font-bold font-mono mt-1 text-white">
              {stats?.inQueue ? `${stats.queue.position * 3} Mins` : '0 Mins'}
            </div>
          </div>
          <div className="w-10 h-10 bg-accent-orange/5 rounded-lg flex items-center justify-center text-accent-orange">
            <Clock size={18} />
          </div>
        </div>

        <div className="glass-card p-6 flex justify-between items-center card-blue">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-muted">AVG QUEUE WAIT</span>
            <div className="text-3xl font-bold font-mono mt-1 text-white">{stats?.averageWait || 15} Mins</div>
          </div>
          <div className="w-10 h-10 bg-accent-blue/5 rounded-lg flex items-center justify-center text-accent-blue">
            <HelpCircle size={18} />
          </div>
        </div>
      </div>

      {/* Main layout contents */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Ticket Queues Card */}
        <div className="lg:col-span-1">
          <div className="glass-card p-6 bg-gradient-to-br from-bg-card to-bg-deep relative overflow-hidden h-full flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent-cyan/5 rounded-full blur-[40px] pointer-events-none"></div>
            
            <div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-accent-cyan mb-6">LIVE QUEUE STATUS</h3>
              
              {stats?.inQueue ? (
                <div className="space-y-6">
                  <div>
                    <span className="text-[10px] text-muted font-mono uppercase tracking-wider">Currently In Queue</span>
                    <div className="text-5xl font-mono font-extrabold text-white mt-1">POS #{stats.queue.position}</div>
                    <div className="text-xs text-muted mt-1 font-mono uppercase">Ticket Ref: <span className="text-accent-cyan">{stats.queue.ticket_number}</span></div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4">
                    <div>
                      <span className="text-[10px] text-muted font-mono uppercase">Wait Time</span>
                      <div className="text-lg font-mono font-bold text-accent-orange mt-0.5">{stats.queue.estimated_wait_mins} Mins</div>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted font-mono uppercase">Ahead of You</span>
                      <div className="text-lg font-mono font-bold text-white mt-0.5">{stats.queue.position - 1} Users</div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <AlertTriangle size={32} className="text-muted mx-auto mb-4" />
                  <p className="text-muted text-sm leading-relaxed">You do not have any active complaints in the support queue.</p>
                  <button 
                    onClick={() => setShowFormModal(true)}
                    className="mt-4 text-xs font-bold text-accent-cyan hover:underline"
                  >
                    Raise complaint to join queue
                  </button>
                </div>
              )}
            </div>

            <div className="border-t border-white/5 pt-6 mt-6">
              <Link to="/queue" className="w-full btn-secondary text-center block text-xs py-2">
                Launch Live Queue Monitor
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Tickets list */}
        <div className="lg:col-span-2">
          <div className="glass-card p-6 h-full flex flex-col">
            <h3 className="font-mono text-xs uppercase tracking-wider text-white mb-6">RECENTLY REGISTERED COMPLAINTS</h3>

            {tickets.length === 0 ? (
              <div className="flex-1 flex flex-col justify-center items-center text-center py-12 text-muted">
                <FileText size={44} className="mb-4 text-white/10" />
                <p className="text-sm">No ticket records found for your workspace.</p>
              </div>
            ) : (
              <div className="flex-1 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 font-mono text-[10px] text-muted uppercase">
                      <th className="pb-3 font-semibold">TICKET ID</th>
                      <th className="pb-3 font-semibold">SUBJECT</th>
                      <th className="pb-3 font-semibold">CATEGORY</th>
                      <th className="pb-3 font-semibold">PRIORITY</th>
                      <th className="pb-3 font-semibold">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-sm">
                    {tickets.slice(0, 5).map(t => (
                      <tr key={t.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-3.5 pr-4 font-mono font-bold text-accent-cyan">
                          <Link to={`/tickets/${t.id}`}>{t.ticket_number}</Link>
                        </td>
                        <td className="py-3.5 pr-4 text-white max-w-[200px] truncate">{t.subject}</td>
                        <td className="py-3.5 pr-4 text-muted">{t.category}</td>
                        <td className="py-3.5 pr-4">
                          <span className={`px-2 py-0.5 text-[10px] font-bold font-mono uppercase rounded-full border ${priorityColors[t.priority]}`}>
                            {t.priority}
                          </span>
                        </td>
                        <td className="py-3.5">
                          <span className={`px-2 py-0.5 text-[10px] font-bold font-mono uppercase rounded-full border ${statusColors[t.status]}`}>
                            {t.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            
            <div className="mt-4 border-t border-white/5 pt-4">
              <Link to="/tickets" className="text-xs text-accent-cyan hover:underline font-bold">
                View all tickets in center &rarr;
              </Link>
            </div>
          </div>
        </div>

      </div>

      {/* Ticket Creation Modal Form */}
      <AnimatePresence>
        {showFormModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card max-w-lg w-full p-6 bg-bg-card border-white/5 shadow-2xl relative"
            >
              <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-4">
                <h3 className="font-mono text-sm uppercase tracking-wider text-white">SUBMIT COMPLAINT DATA</h3>
                <button 
                  onClick={() => { setShowFormModal(false); setFormMsg({ type: '', text: '' }); }}
                  className="text-muted hover:text-white transition-colors"
                >
                  &#10005;
                </button>
              </div>

              {formMsg.text && (
                <div className={`border px-4 py-3 rounded-lg mb-4 text-xs ${
                  formMsg.type === 'success' 
                    ? 'bg-green-500/10 border-green-500/20 text-green-400' 
                    : 'bg-red-500/10 border-red-500/20 text-red-400'
                }`}>
                  {formMsg.text}
                </div>
              )}

              <form onSubmit={handleCreateTicket} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-muted mb-1.5">Category</label>
                    <select 
                      className="input-field" 
                      value={category}
                      onChange={e => setCategory(e.target.value)}
                    >
                      <option value="Technical Issue">Technical Issue</option>
                      <option value="Login Problem">Login Problem</option>
                      <option value="Payment Issue">Payment Issue</option>
                      <option value="Account Problem">Account Problem</option>
                      <option value="Service Issue">Service Issue</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-muted mb-1.5">Priority Level</label>
                    <select 
                      className="input-field" 
                      value={priority}
                      onChange={e => setPriority(e.target.value)}
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-muted mb-1.5">Subject Heading</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="Short summary of the problem"
                    value={subject}
                    onChange={e => setSubject(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-muted mb-1.5">Description details</label>
                  <textarea 
                    rows="4" 
                    className="input-field resize-none" 
                    placeholder="Detailed explanation of the problem. Keywords inside description will help our Smart Router categorize the ticket..."
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    required
                  ></textarea>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button 
                    type="button" 
                    onClick={() => { setShowFormModal(false); setFormMsg({ type: '', text: '' }); }}
                    className="btn-secondary py-2"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn-primary py-2 flex items-center justify-center gap-2"
                    disabled={submitLoading}
                  >
                    {submitLoading ? <Loader2 size={14} className="animate-spin" /> : 'File Complaint'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
