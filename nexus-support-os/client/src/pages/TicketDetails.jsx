import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FileText, ArrowLeft, Clock, User, Shield, AlertTriangle, RefreshCw, CheckCircle2, ChevronRight, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function TicketDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token, API_URL } = useContext(AuthContext);

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Form states
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  
  // Admins state
  const [admins, setAdmins] = useState([]);

  const fetchTicketDetails = async () => {
    try {
      const res = await fetch(`${API_URL}/tickets/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (data.success) {
        setTicket(data.ticket);
        setStatus(data.ticket.status);
        setPriority(data.ticket.priority);
        setAssignedTo(data.ticket.assigned_to || '');
        setError(null);
      } else {
        setError(data.message || 'Ticket not found.');
      }
    } catch (err) {
      setError('Connection failure while loading ticket details.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAdmins = async () => {
    if (user && user.role === 'admin') {
      try {
        const res = await fetch(`${API_URL}/users`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) {
          // Filter only admins/agents for assignments
          const adminUsers = data.users.filter(u => u.role === 'admin');
          setAdmins(adminUsers);
        }
      } catch (err) {
        console.error('Failed to load admins for ticket assignment:', err);
      }
    }
  };

  useEffect(() => {
    fetchTicketDetails();
    fetchAdmins();
  }, [id, user]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const updateData = { status, priority };
      if (user.role === 'admin') {
        updateData.assigned_to = assignedTo === '' ? null : assignedTo;
      }

      const res = await fetch(`${API_URL}/tickets/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updateData)
      });
      const data = await res.json();

      if (data.success) {
        setTicket(data.ticket);
        fetchTicketDetails(); // Refresh to catch changes
      } else {
        alert(data.message || 'Failed to update ticket.');
      }
    } catch (err) {
      alert('Network error updating ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col h-[60vh] justify-center items-center gap-4 text-muted">
        <Loader2 size={32} className="animate-spin text-accent-cyan" />
        <span className="font-mono text-xs uppercase tracking-wider">Retrieving Ticket Data Stream...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Link to="/tickets" className="inline-flex items-center gap-2 text-muted hover:text-white transition-colors font-mono text-xs uppercase">
          <ArrowLeft size={14} /> Back to center
        </Link>
        <div className="glass-card p-6 border-red-500/20 bg-red-500/5 text-center">
          <AlertTriangle size={36} className="text-red-400 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-white mb-2">Access Alert</h2>
          <p className="text-muted text-sm">{error}</p>
        </div>
      </div>
    );
  }

  const statusColors = {
    'Open': 'text-accent-cyan bg-accent-cyan/10 border-accent-cyan/20',
    'In Progress': 'text-accent-blue bg-accent-blue/10 border-accent-blue/20',
    'Waiting': 'text-accent-orange bg-accent-orange/10 border-accent-orange/20',
    'Resolved': 'text-accent-green bg-accent-green/10 border-accent-green/20',
    'Closed': 'text-muted bg-white/5 border-white/5'
  };

  const priorityColors = {
    Low: 'text-accent-green bg-accent-green/10 border-accent-green/20',
    Medium: 'text-accent-orange bg-accent-orange/10 border-accent-orange/20',
    High: 'text-red-400 bg-red-500/10 border-red-500/20'
  };

  return (
    <div className="space-y-6">
      {/* Header Back navigation */}
      <div className="flex justify-between items-center">
        <Link to="/tickets" className="inline-flex items-center gap-2 text-muted hover:text-white transition-colors font-mono text-xs uppercase">
          <ArrowLeft size={14} /> Back to center
        </Link>
        <span className="text-xs font-mono text-muted uppercase">PROTOCOL REF // {ticket.ticket_number}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Core Ticket Info & Description */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className={`px-2.5 py-0.5 text-xs font-bold font-mono uppercase rounded-full border ${statusColors[ticket.status]}`}>
                {ticket.status}
              </span>
              <span className={`px-2.5 py-0.5 text-xs font-bold font-mono uppercase rounded-full border ${priorityColors[ticket.priority]}`}>
                {ticket.priority}
              </span>
              <span className="text-xs font-mono text-muted uppercase">
                Category: <span className="text-white">{ticket.category}</span>
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-wide text-white mb-6 leading-tight">{ticket.subject}</h1>
            
            <div className="border-t border-white/5 pt-6">
              <h3 className="text-[10px] font-mono uppercase tracking-wider text-muted mb-3">Complaint Description</h3>
              <div className="bg-bg-deep/50 border border-white/5 rounded-lg p-5 text-sm leading-relaxed text-slate-300 font-sans whitespace-pre-wrap">
                {ticket.description}
              </div>
            </div>

            <div className="border-t border-white/5 pt-6 mt-6 flex flex-wrap justify-between items-center text-xs text-muted font-mono uppercase gap-4">
              <div className="flex items-center gap-2">
                <User size={12} className="text-accent-cyan" />
                <span>Opened By: <span className="text-white">{ticket.user_name} ({ticket.user_email})</span></span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={12} />
                <span>Submitted: <span className="text-white">{new Date(ticket.created_at).toLocaleString()}</span></span>
              </div>
            </div>
          </div>

          {/* Smart Classification Engine Results Card */}
          <div className="glass-card p-6 bg-gradient-to-br from-bg-card to-bg-overlay border-accent-cyan/15 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-accent-cyan/5 rounded-full blur-[50px] pointer-events-none"></div>
            
            <div className="flex items-center gap-2 mb-4">
              <Shield size={16} className="text-accent-cyan" />
              <h3 className="font-mono text-xs uppercase tracking-wider text-accent-cyan">Nexus Smart Routing Diagnostics</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-muted uppercase">Classification Engine</span>
                <div className="text-lg font-bold font-mono text-white">{ticket.routing_decision || ticket.category || 'General'}</div>
              </div>
              
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-muted uppercase">Confidence Level</span>
                <div className="text-lg font-bold font-mono text-accent-cyan">
                  {ticket.confidence_score ? `${Math.round(parseFloat(ticket.confidence_score) * 100)}%` : '60%'}
                </div>
              </div>

              <div className="md:col-span-3 border-t border-white/5 pt-4">
                <span className="text-[10px] font-mono text-muted uppercase">Routing Rationale</span>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  {ticket.explanation || 'No classification keywords were triggered. Reverted to default routing protocol.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Controls & Assignments Side Panel */}
        <div className="space-y-6">
          
          {/* Live Queue tracking within details */}
          {ticket.position && (
            <div className="glass-card p-6 border-accent-orange/15 bg-gradient-to-b from-bg-card to-bg-deep">
              <div className="flex items-center gap-2 mb-4 text-accent-orange">
                <RefreshCw size={14} className="animate-spin" />
                <h3 className="font-mono text-xs uppercase tracking-wider">Queue Tracking</h3>
              </div>
              <div className="text-3xl font-mono font-bold text-white">POS #{ticket.position}</div>
              <p className="text-xs text-muted mt-2 leading-relaxed">
                Currently waiting in the service queue. Estimated time until agent review: <span className="text-accent-orange font-bold font-mono">{ticket.estimated_wait_mins} Mins</span>.
              </p>
            </div>
          )}

          {ticket.status === 'Resolved' && (
            <div className="glass-card p-6 border-accent-green/20 bg-accent-green/5 flex items-center gap-4">
              <CheckCircle2 size={32} className="text-accent-green flex-shrink-0" />
              <div>
                <h4 className="font-mono text-xs uppercase font-bold text-white">Ticket Resolved</h4>
                <p className="text-[11px] text-muted leading-snug mt-1">This complaint has been reviewed and successfully resolved by Nexus Support.</p>
              </div>
            </div>
          )}

          {/* Ticket Update Panel */}
          <div className="glass-card p-6">
            <h3 className="font-mono text-xs uppercase tracking-wider text-white mb-6">Orchestration Controls</h3>
            
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-muted mb-1.5">Ticket Status</label>
                {user.role === 'admin' ? (
                  <select 
                    className="input-field" 
                    value={status}
                    onChange={e => setStatus(e.target.value)}
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Waiting">Waiting</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                  </select>
                ) : (
                  <select 
                    className="input-field" 
                    value={status}
                    onChange={e => setStatus(e.target.value)}
                  >
                    <option value={ticket.status} disabled>{ticket.status}</option>
                    {ticket.status !== 'Resolved' && ticket.status !== 'Closed' && (
                      <option value="Closed">Close Complaint</option>
                    )}
                  </select>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-muted mb-1.5">Priority</label>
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

              {user.role === 'admin' && (
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-muted mb-1.5">Assign Specialist</label>
                  <select 
                    className="input-field" 
                    value={assignedTo}
                    onChange={e => setAssignedTo(e.target.value)}
                  >
                    <option value="">Unassigned</option>
                    {admins.map(adm => (
                      <option key={adm.id} value={adm.id}>{adm.name} ({adm.email})</option>
                    ))}
                  </select>
                </div>
              )}

              {ticket.assigned_name && (
                <div className="text-xs text-muted font-mono uppercase bg-white/5 border border-white/5 rounded p-3">
                  <span className="block text-[9px] text-muted">Assigned Specialist</span>
                  <span className="text-white font-semibold">{ticket.assigned_name}</span>
                </div>
              )}

              <button 
                type="submit" 
                className="w-full btn-primary py-2.5 flex items-center justify-center gap-2 mt-4"
                disabled={submitting}
              >
                {submitting ? <Loader2 size={14} className="animate-spin" /> : 'Commit Changes'}
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
