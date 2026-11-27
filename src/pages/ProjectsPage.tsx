import { Check, MapPin } from 'lucide-react';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { formatPrice } from '../data/seedData.ts';

export function ProjectsPage() {
  const { projects, currency, apiFetch, notify } = useApp();
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('Requesting floor plans and installment schedule.');
  const [submitting, setSubmitting] = useState(false);

  const handleInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch('/api/inquiries', {
        method: 'POST',
        body: JSON.stringify({
          name,
          email,
          phone,
          message: `[Project: ${selectedProject}] ${message}`,
          source: 'contact',
        }),
      });
      notify('Project briefing request submitted.', 'success');
      setSelectedProject(null);
      setName('');
      setEmail('');
      setPhone('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to submit request.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-3xl pb-8 border-b border-slate-200">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#A67F17]">New Developments</p>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#0B192C]">
          Master-Planned Towers &amp; Commercial Projects
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
          Direct developer inventory vetted by EstatePro for construction milestones, NOC approvals, and long-term rental yield.
        </p>
      </div>

      <div className="mt-10 space-y-10">
        {projects.map((proj) => (
          <article
            key={proj.id}
            className="bg-white rounded-xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
          >
            <div className="lg:col-span-5 bg-slate-100 min-h-[260px]">
              <img
                src={proj.image}
                alt={proj.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-[#A67F17]">{proj.status}</span>
                  <span aria-hidden="true">·</span>
                  <span>{proj.developer}</span>
                  <span aria-hidden="true">·</span>
                  <span>Handover {proj.completionYear}</span>
                </div>
                <h2 className="mt-2 font-serif text-2xl font-bold text-[#0B192C]">{proj.name}</h2>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <MapPin className="w-3.5 h-3.5 text-[#C59B27]" />
                  {proj.location}
                </p>
                <p className="mt-4 text-sm text-slate-600 leading-relaxed">{proj.summary}</p>

                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1.5">Available Unit Types</p>
                    <p className="text-xs font-medium text-[#0B192C]">{proj.unitTypes.join(' · ')}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1.5">Key Highlights</p>
                    <ul className="space-y-1">
                      {proj.highlights.map((h) => (
                        <li key={h} className="flex items-center gap-1.5 text-xs text-slate-700">
                          <Check className="w-3.5 h-3.5 text-[#C59B27] shrink-0" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-slate-500 block">Starting Allocation</span>
                  <span className="text-xl font-bold text-[#0B192C] tabular-nums">
                    {formatPrice(proj.startingPricePkr, currency)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(proj.name)}
                  className="px-5 py-2.5 text-xs font-semibold bg-[#0B192C] hover:bg-[#14274E] text-white rounded-md cursor-pointer"
                >
                  Request Payment Plan
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B192C]/65"
        >
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 shadow-2xl">
            <h3 className="font-serif text-xl font-bold text-[#0B192C]">Request Payment Plan</h3>
            <p className="text-xs text-slate-500 mt-1">{selectedProject}</p>
            <form onSubmit={handleInquiry} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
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
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-xs font-semibold bg-[#0B192C] text-white rounded-md cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Sending...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
