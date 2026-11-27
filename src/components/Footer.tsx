import { Mail, MapPin, Phone } from 'lucide-react';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';

export function Footer({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { notify } = useApp();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Subscription failed');
      notify('Subscribed to EstatePro Private Market Briefings.', 'success');
      setEmail('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to subscribe.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#0B192C] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="font-serif text-2xl font-bold text-white tracking-tight cursor-pointer"
            >
              EstatePro
            </button>
            <p className="mt-4 text-sm leading-relaxed text-slate-400 max-w-xs">
              International luxury real estate advisory and curated property marketplace serving Pakistan, UAE, and the United Kingdom.
            </p>
            <div className="mt-5 space-y-2 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#C59B27] shrink-0" />
                <span>Main Boulevard Gulberg III, Lahore · DIFC Dubai · Mayfair London</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#C59B27] shrink-0" />
                <a href="tel:+924235781900" className="hover:text-white transition-colors">
                  +92 42 3578 1900
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#C59B27] shrink-0" />
                <a href="mailto:advisory@estatepro.pk" className="hover:text-white transition-colors">
                  advisory@estatepro.pk
                </a>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white tracking-wide">Marketplace</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => onNavigate('/listings?purpose=For+Sale')} className="hover:text-white transition-colors cursor-pointer">
                  Properties For Sale
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/listings?purpose=For+Rent')} className="hover:text-white transition-colors cursor-pointer">
                  Properties For Rent
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/projects')} className="hover:text-white transition-colors cursor-pointer">
                  New Developments
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/listings?category=Commercial+Properties')} className="hover:text-white transition-colors cursor-pointer">
                  Commercial &amp; Offices
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/listings?category=Plots')} className="hover:text-white transition-colors cursor-pointer">
                  Residential Plots
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white tracking-wide">Advisory</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => onNavigate('/agents')} className="hover:text-white transition-colors cursor-pointer">
                  Our Real Estate Advisors
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/about')} className="hover:text-white transition-colors cursor-pointer">
                  About EstatePro
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/contact')} className="hover:text-white transition-colors cursor-pointer">
                  Contact &amp; Offices
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/dashboard/agent')} className="hover:text-white transition-colors cursor-pointer">
                  Agent &amp; Dealer Portal
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/dashboard/admin')} className="hover:text-white transition-colors cursor-pointer">
                  Admin Governance Console
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white tracking-wide">Private Market Briefings</h3>
            <p className="mt-4 text-sm text-slate-400 leading-relaxed">
              Receive quarterly yield reports, DHA &amp; Bahria Town price indices, and off-market launches.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex flex-col sm:flex-row gap-2">
              <label htmlFor="footer-newsletter" className="sr-only">
                Email address
              </label>
              <input
                id="footer-newsletter"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full rounded-md bg-white/10 border border-white/15 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#C59B27]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 text-xs font-semibold bg-[#C59B27] hover:bg-[#b58c1f] text-[#0B192C] rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Joining...' : 'Subscribe'}
              </button>
            </form>
            <div className="mt-5 flex items-center gap-4 text-xs text-slate-400">
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                LinkedIn
              </a>
              <span aria-hidden="true">·</span>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                Instagram
              </a>
              <span aria-hidden="true">·</span>
              <a href="https://wa.me/923008451920" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                WhatsApp Desk
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} EstatePro International Real Estate Agency. All rights reserved.</p>
          <p>Sample listings marked Demo Listing are illustrative demonstrations.</p>
        </div>
      </div>
    </footer>
  );
}
