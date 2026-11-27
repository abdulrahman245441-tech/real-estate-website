import { Mail, MessageSquare, Phone } from 'lucide-react';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import type { AgentProfile } from '../types.ts';

export function AgentsPage() {
  const { agents, apiFetch, notify } = useApp();
  const [cityFilter, setCityFilter] = useState('All');
  const [activeAgent, setActiveAgent] = useState<AgentProfile | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const cities = Array.from(new Set(['All', ...agents.map((a) => a.city)]));
  const filtered = cityFilter === 'All' ? agents : agents.filter((a) => a.city === cityFilter);

  const handleContactAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAgent) return;
    setSubmitting(true);
    try {
      await apiFetch('/api/inquiries', {
        method: 'POST',
        body: JSON.stringify({
          agentId: activeAgent.id,
          name,
          email,
          phone,
          message,
          source: 'agent',
        }),
      });
      notify(`Message sent to ${activeAgent.name}.`, 'success');
      setActiveAgent(null);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to send message.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A67F17]">Licensed Specialists</p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#0B192C]">
            Real Estate Advisors &amp; Brokers
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-2xl">
            Connect directly with senior specialists across residential estates, commercial towers, and international investment desks.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {cities.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCityFilter(c)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                cityFilter === c ? 'bg-white text-[#0B192C] shadow-xs' : 'text-slate-600 hover:text-[#0B192C]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {filtered.map((agent) => (
          <div key={agent.id} className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col">
            <div className="flex items-center gap-4">
              <img
                src={agent.avatar}
                alt={agent.name}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full object-cover border border-slate-200 shrink-0"
              />
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-[#0B192C] truncate">{agent.name}</h2>
                <p className="text-xs font-semibold text-[#A67F17] truncate">{agent.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">{agent.agencyName}</p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 py-3 border-y border-slate-100 text-center">
              <div>
                <p className="text-sm font-bold text-[#0B192C] tabular-nums">{agent.experienceYears} yrs</p>
                <p className="text-[11px] text-slate-500">Experience</p>
              </div>
              <div>
                <p className="text-sm font-bold text-[#0B192C] tabular-nums">{agent.dealsClosed}</p>
                <p className="text-[11px] text-slate-500">Closed Deals</p>
              </div>
              <div>
                <p className="text-sm font-bold text-[#0B192C] truncate">{agent.markets.join(', ')}</p>
                <p className="text-[11px] text-slate-500">Markets</p>
              </div>
            </div>

            <p className="mt-4 text-sm text-slate-600 leading-relaxed flex-1">{agent.bio}</p>

            <div className="mt-6 grid grid-cols-3 gap-2">
              <a
                href={`https://wa.me/${agent.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2 px-2 text-center text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-md flex items-center justify-center gap-1"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                WhatsApp
              </a>
              <a
                href={`tel:${agent.phone}`}
                className="py-2 px-2 text-center text-xs font-semibold border border-slate-300 text-[#0B192C] hover:bg-slate-50 rounded-md flex items-center justify-center gap-1"
              >
                <Phone className="w-3.5 h-3.5" />
                Call
              </a>
              <button
                type="button"
                onClick={() => setActiveAgent(agent)}
                className="py-2 px-2 text-center text-xs font-semibold bg-[#0B192C] hover:bg-[#14274E] text-white rounded-md flex items-center justify-center gap-1 cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5 text-[#C59B27]" />
                Email
              </button>
            </div>
          </div>
        ))}
      </div>

      {activeAgent && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B192C]/65"
        >
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 shadow-2xl">
            <h3 className="font-serif text-xl font-bold text-[#0B192C]">Contact {activeAgent.name}</h3>
            <p className="text-xs text-slate-500 mt-1">{activeAgent.title}</p>
            <form onSubmit={handleContactAgent} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Full Name"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone / WhatsApp"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                required
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your requirements, budget, or preferred city..."
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveAgent(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-xs font-semibold bg-[#0B192C] text-white rounded-md cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
