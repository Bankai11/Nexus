import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FileText, Search, Loader2 } from 'lucide-react';

export default function TicketCenter() {
  const { token, API_URL } = useContext(AuthContext);

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const fetchTickets = async () => {
    try {
      const res = await fetch(`${API_URL}/tickets`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setTickets(data.tickets);
      }
    } catch (err) {
      console.error('Failed to fetch tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col h-[60vh] justify-center items-center gap-4 text-muted">
        <Loader2 size={32} className="animate-spin text-accent-cyan" />
        <span className="font-mono text-xs uppercase tracking-wider">Syncing ticket records...</span>
      </div>
    );
  }

  // Filter Logic
  const filteredTickets = tickets.filter(t => {
    const matchesSearch = t.ticket_number.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
    const matchesPriority = priorityFilter === 'All' || t.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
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
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-wide text-white font-mono uppercase">Ticket Center</h1>
        <p className="text-muted text-xs font-mono uppercase mt-1 tracking-wider">WORKSPACE COMPLAINTS &amp; RESOLUTIONS LIST</p>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-card p-4 flex flex-col md:flex-row gap-4 items-center bg-bg-card/40 border-white/5">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={16} />
          <input 
            type="text" 
            className="input-field pl-10" 
            placeholder="Search by ticket ID, subject, keyword..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-4 w-full md:w-auto">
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
            value={priorityFilter}
            onChange={e => setPriorityFilter(e.target.value)}
          >
            <option value="All">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>
      </div>

      {/* Tickets List */}
      <div className="glass-card p-6 border-white/5">
        {filteredTickets.length === 0 ? (
          <div className="text-center py-12 text-muted">
            <FileText size={48} className="mx-auto mb-4 text-white/5" />
            <p className="text-sm">No ticket records match your filter criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 font-mono text-[10px] text-muted uppercase">
                  <th className="pb-3 font-semibold">TICKET ID</th>
                  <th className="pb-3 font-semibold">SUBJECT</th>
                  <th className="pb-3 font-semibold">CATEGORY</th>
                  <th className="pb-3 font-semibold">PRIORITY</th>
                  <th className="pb-3 font-semibold">STATUS</th>
                  <th className="pb-3 font-semibold">DATE SUBMITTED</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {filteredTickets.map(t => (
                  <tr key={t.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-4 font-mono font-bold text-accent-cyan">
                      <Link to={`/tickets/${t.id}`}>{t.ticket_number}</Link>
                    </td>
                    <td className="py-4 pr-4 text-white max-w-[250px] truncate">{t.subject}</td>
                    <td className="py-4 text-muted">{t.category}</td>
                    <td className="py-4">
                      <span className={`px-2.5 py-0.5 text-[10px] font-bold font-mono uppercase rounded-full border ${priorityColors[t.priority]}`}>
                        {t.priority}
                      </span>
                    </td>
                    <td className="py-4">
                      <span className={`px-2.5 py-0.5 text-[10px] font-bold font-mono uppercase rounded-full border ${statusColors[t.status]}`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="py-4 text-muted font-mono text-xs">
                      {new Date(t.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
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
