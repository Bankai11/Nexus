import React, { useState, useEffect, useRef, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Send, Bot, User, ShieldAlert, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AIChat() {
  const { user, token, API_URL } = useContext(AuthContext);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  
  const chatEndRef = useRef(null);

  const fetchChatHistory = async () => {
    try {
      const res = await fetch(`${API_URL}/chat`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        // Flatten backend message objects: { message, response, timestamp } into individual flow items
        const flatMsgs = [];
        data.history.forEach(item => {
          flatMsgs.push({
            id: `${item.id}-usr`,
            text: item.message,
            sender: 'user',
            user_name: item.user_name || user.name,
            timestamp: item.timestamp
          });
          flatMsgs.push({
            id: `${item.id}-ai`,
            text: item.response,
            sender: 'ai',
            timestamp: item.timestamp
          });
        });
        setMessages(flatMsgs);
      }
    } catch (err) {
      console.error('Failed to load chat history:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const userMessageText = input;
    setInput('');
    setSending(true);

    // Optimistically add user message to flow
    const tempUserMsg = {
      id: `temp-usr-${Date.now()}`,
      text: userMessageText,
      sender: 'user',
      user_name: user.name,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, tempUserMsg]);

    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: userMessageText })
      });
      const data = await res.json();

      if (data.success) {
        // Add actual AI reply
        const aiMsg = {
          id: `${data.chat.id}-ai`,
          text: data.chat.response,
          sender: 'ai',
          timestamp: data.chat.timestamp
        };
        setMessages(prev => [...prev, aiMsg]);
      } else {
        // Revert or show error
        setMessages(prev => [...prev, {
          id: `err-${Date.now()}`,
          text: 'Error: Failed to obtain response from support mainframe.',
          sender: 'ai',
          timestamp: new Date().toISOString()
        }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, {
        id: `err-${Date.now()}`,
        text: 'Connection error. Mainframe offline.',
        sender: 'ai',
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    fetchChatHistory();
  }, []);

  // Scroll to bottom when messages list updates
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  if (loading) {
    return (
      <div className="flex flex-col h-[60vh] justify-center items-center gap-4 text-muted">
        <Loader2 size={32} className="animate-spin text-accent-cyan" />
        <span className="font-mono text-xs uppercase tracking-wider">Syncing Support Mainframe...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[78vh] max-w-4xl mx-auto glass-card overflow-hidden bg-bg-card/70 border-white/5 relative">
      {/* Absolute faint blue backdrop glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-accent-blue/5 rounded-full blur-[60px] pointer-events-none"></div>

      {/* Chat header */}
      <div className="h-14 border-b border-white/5 flex items-center justify-between px-6 bg-bg-deep/40 z-10">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-accent-cyan rounded-full glow-pulse"></div>
          <span className="font-mono text-xs uppercase tracking-wider text-white">NEXUS AI CUSTOMER ASSISTANT</span>
        </div>
        {user.role === 'admin' && (
          <div className="flex items-center gap-1.5 font-mono text-[9px] text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded uppercase">
            <ShieldAlert size={10} />
            <span>ADMIN MODE // CONVERSATION MONITOR</span>
          </div>
        )}
      </div>

      {/* Message viewport */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 z-10 custom-scrollbar">
        {messages.length === 0 && !sending && (
          <div className="text-center py-16 text-muted space-y-3">
            <Bot size={40} className="mx-auto text-accent-cyan" />
            <h3 className="font-mono text-sm uppercase text-white">Mainframe Online</h3>
            <p className="text-xs max-w-xs mx-auto leading-relaxed">
              Ask anything regarding payments, credentials lockout, server issues, or general support protocols.
            </p>
          </div>
        )}

        {messages.map((msg, idx) => {
          const isAI = msg.sender === 'ai';
          return (
            <div 
              key={msg.id || idx}
              className={`flex items-start gap-3 ${isAI ? 'justify-start' : 'justify-end'}`}
            >
              {isAI && (
                <div className="w-8 h-8 rounded-lg bg-accent-cyan/10 border border-accent-cyan/25 flex items-center justify-center text-accent-cyan flex-shrink-0">
                  <Bot size={16} />
                </div>
              )}

              <div className="flex flex-col space-y-1 max-w-[75%]">
                {user.role === 'admin' && !isAI && (
                  <span className="text-[9px] font-mono text-muted uppercase">User: {msg.user_name}</span>
                )}
                <div className={`p-3.5 rounded-xl text-xs leading-relaxed ${
                  isAI 
                    ? 'bg-white/5 border border-white/5 text-slate-200' 
                    : 'bg-accent-blue/15 border border-accent-blue/30 text-white'
                }`}>
                  {msg.text}
                </div>
                <span className={`text-[8px] font-mono text-muted/60 ${isAI ? 'text-left' : 'text-right'}`}>
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              {!isAI && (
                <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 font-bold flex-shrink-0 text-xs">
                  {msg.user_name ? msg.user_name.charAt(0) : 'U'}
                </div>
              )}
            </div>
          );
        })}

        {sending && (
          <div className="flex items-start gap-3 justify-start">
            <div className="w-8 h-8 rounded-lg bg-accent-cyan/10 border border-accent-cyan/25 flex items-center justify-center text-accent-cyan flex-shrink-0 animate-pulse">
              <Bot size={16} />
            </div>
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 text-xs text-muted flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-muted rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
              <span className="w-1.5 h-1.5 bg-muted rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
              <span className="w-1.5 h-1.5 bg-muted rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input box form */}
      {user.role !== 'admin' && (
        <form onSubmit={handleSend} className="p-4 border-t border-white/5 bg-bg-deep/40 flex gap-3 z-10">
          <input 
            type="text"
            className="input-field flex-1"
            placeholder="Type message, e.g. 'I forgot my password' or 'Server is down'..."
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={sending}
            required
          />
          <button 
            type="submit" 
            className="btn-primary px-4 py-2.5 flex items-center justify-center"
            disabled={sending}
          >
            <Send size={16} />
          </button>
        </form>
      )}

      {user.role === 'admin' && (
        <div className="p-4 border-t border-white/5 bg-bg-deep/40 text-center font-mono text-[9px] text-muted uppercase tracking-wider z-10">
          Audit mode: message submissions disabled.
        </div>
      )}
    </div>
  );
}
