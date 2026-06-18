import React, { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Home, FileText, MessageSquare, Activity, ShieldAlert, LogOut, User } from 'lucide-react';

export default function Layout({ children }) {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <Home size={18} /> },
    { name: 'Ticket Center', path: '/tickets', icon: <FileText size={18} /> },
    { name: 'AI Support Chat', path: '/chat', icon: <MessageSquare size={18} /> },
    { name: 'Queue Monitor', path: '/queue', icon: <Activity size={18} /> },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="flex h-screen bg-bg-deep overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 bg-bg-card/90 flex flex-col justify-between z-10">
        <div>
          {/* Logo */}
          <div className="h-16 border-b border-white/5 flex items-center px-6 gap-2">
            <div className="w-2 h-2 bg-accent-cyan rounded-full glow-pulse"></div>
            <span className="font-mono tracking-[3px] font-bold text-white text-sm">
              NEXUS <span className="text-accent-cyan">OS</span>
            </span>
          </div>

          {/* Nav Items */}
          <nav className="p-4 space-y-1">
            {menuItems.map((item, idx) => {
              const active = location.pathname === item.path;
              return (
                <Link
                  key={idx}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                    active 
                      ? 'bg-accent-blue/15 text-accent-cyan font-semibold border-l-2 border-accent-cyan' 
                      : 'text-muted hover:text-white hover:bg-white/5'
                  }`}
                >
                  {item.icon}
                  <span>{item.name}</span>
                </Link>
              );
            })}

            {/* Admin Console Link */}
            {user && user.role === 'admin' && (
              <Link
                to="/admin"
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-all duration-200 mt-6 ${
                  location.pathname === '/admin'
                    ? 'bg-red-500/10 text-red-400 font-semibold border-l-2 border-red-500'
                    : 'text-red-400/70 hover:text-red-400 hover:bg-red-500/5'
                }`}
              >
                <ShieldAlert size={18} />
                <span>Admin Console</span>
              </Link>
            )}
          </nav>
        </div>

        {/* Footer Profile / Logout */}
        <div className="p-4 border-t border-white/5 space-y-4">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-accent-cyan font-bold">
              {user ? user.name.charAt(0) : 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-white truncate">{user ? user.name : 'User Profile'}</div>
              <div className="text-[10px] text-muted font-mono uppercase truncate">{user ? user.role : 'user'}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs font-semibold text-red-400/80 hover:text-red-400 hover:bg-red-500/5 transition-all"
          >
            <LogOut size={14} />
            <span>Terminate Session</span>
          </button>
        </div>
      </aside>

      {/* Main scrolling viewport */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Top bar header */}
        <header className="h-16 border-b border-white/5 bg-bg-card/30 flex items-center justify-between px-8 z-10 backdrop-blur-sm">
          <h2 className="text-sm font-mono uppercase tracking-wider text-white">
            {location.pathname.slice(1).replace('/', ' // ') || 'Console'}
          </h2>
          <div className="flex items-center gap-2 font-mono text-[10px] text-muted uppercase">
            <User size={12} className="text-accent-cyan" />
            <span>SESSION PROTOCOL ENABLED</span>
          </div>
        </header>

        {/* Scrollable contents */}
        <main className="flex-1 overflow-y-auto p-8 bg-bg-deep relative">
          {children}
        </main>
      </div>
    </div>
  );
}
