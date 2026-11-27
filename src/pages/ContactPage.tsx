import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  PhoneCall,
  Send,
} from 'lucide-react';
import { ClinicMap } from '../components/ClinicMap.tsx';
import { buildWhatsAppUrl } from '../components/WhatsAppWidget.tsx';
import { useClinic } from '../context/ClinicContext.tsx';
import { MARKET_PRESETS } from '../data/markets.ts';

interface ContactPageProps {
  quotaExceeded: boolean;
}

export const ContactPage: React.FC<ContactPageProps> = ({ quotaExceeded }) => {
  const { settings } = useClinic();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setErrorMsg('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not send message.');
      setStatus('sent');
      setFullName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err: any) {
      setStatus('error');
      setErrorMsg(err?.message || 'Failed to submit inquiry.');
    }
  };

  const whatsappHref = buildWhatsAppUrl(
    settings?.whatsappNumber || '+971505550190',
    `Hello ${settings?.clinicName || 'MediCare Pro'}, I have a general clinic inquiry.`
  );

  return (
    <div className="bg-slate-50/50 py-12 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
            Contact &amp; Directions
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0B1F3A] sm:text-4xl">
            Get in Touch With MediCare Pro
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Reach our reception desk for scheduling questions, international patient coordination,
            or urgent clinic guidance.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Contact Details + Map */}
          <div className="space-y-6 lg:col-span-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <Phone className="h-5 w-5 text-teal-600" />
                <h2 className="mt-3 text-xs font-bold tracking-wider text-slate-500 uppercase">
                  Reception Phone
                </h2>
                <p className="mt-1 font-mono text-sm font-semibold text-[#0B1F3A] tabular-nums">
                  {settings?.primaryPhone || '+971 4 555 0190'}
                </p>
              </div>
              <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5">
                <PhoneCall className="h-5 w-5 text-rose-600" />
                <h2 className="mt-3 text-xs font-bold tracking-wider text-rose-700 uppercase">
                  Urgent Triage Line
                </h2>
                <p className="mt-1 font-mono text-sm font-semibold text-[#0B1F3A] tabular-nums">
                  {settings?.emergencyPhone || '+971 4 555 0911'}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {settings?.emergencyHours || '24/7 Urgent Triage'}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <Mail className="h-5 w-5 text-teal-600" />
                <h2 className="mt-3 text-xs font-bold tracking-wider text-slate-500 uppercase">
                  Email Desk
                </h2>
                <p className="mt-1 text-sm font-semibold break-all text-[#0B1F3A]">
                  {settings?.email || 'care@medicarepro-clinic.example'}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <Clock className="h-5 w-5 text-teal-600" />
                <h2 className="mt-3 text-xs font-bold tracking-wider text-slate-500 uppercase">
                  Opening Hours
                </h2>
                <p className="mt-1 text-xs leading-relaxed font-medium text-[#0B1F3A]">
                  {settings?.openingHours || 'Mon – Sat · 08:30 AM – 09:00 PM'}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
                  <div>
                    <h2 className="text-sm font-bold text-[#0B1F3A]">Primary Clinic Address</h2>
                    <p className="text-xs text-slate-600">
                      {settings?.address || 'Building 42, Al Razi Street, Dubai Healthcare City'},{' '}
                      {settings?.city || 'Dubai'}, {settings?.country || 'United Arab Emirates'}
                    </p>
                  </div>
                </div>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp Chat</span>
                </a>
              </div>
              <div className="mt-4">
                <ClinicMap
                  clinicName={settings?.clinicName || 'MediCare Pro'}
                  address={settings?.address || 'Building 42, Al Razi Street, Dubai Healthcare City'}
                  city={settings?.city || 'Dubai'}
                  country={settings?.country || 'United Arab Emirates'}
                  latitude={settings?.latitude || '25.2314'}
                  longitude={settings?.longitude || '55.3186'}
                  phone={settings?.primaryPhone || '+971 4 555 0190'}
                  quotaExceeded={quotaExceeded}
                />
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-6">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#0B1F3A]">Send a Clinic Inquiry</h2>
              <p className="mt-1 text-xs text-slate-500">
                Have a question about dental treatments, preventive checkups, or fees? Send us a
                message below.
              </p>

              {status === 'sent' && (
                <div className="mt-5 flex items-center gap-2.5 rounded-xl bg-teal-50 p-4 text-sm text-teal-800">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-600" />
                  <span>Thank you! Your inquiry has been recorded for our clinic desk.</span>
                </div>
              )}
              {status === 'error' && (
                <div className="mt-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
                  {errorMsg}
                </div>
              )}

              <div className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={`${settings?.defaultPhoneCode || '+971'} ...`}
                      className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g., Teeth whitening inquiry or insurance billing"
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Message *</label>
                  <textarea
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can our clinic team assist you?"
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#132D4E] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  <span>{status === 'sending' ? 'Sending...' : 'Send Message'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Regional Clinic Presets Showcase */}
        <div className="mt-14">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-teal-700 uppercase">
            <Globe className="h-4 w-4" />
            <span>International Clinic Regions</span>
          </div>
          <h2 className="mt-2 font-serif text-2xl font-semibold text-[#0B1F3A]">
            Multi-Market Deployment Locations
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Object.values(MARKET_PRESETS).map((m) => (
              <div
                key={m.code}
                className={`rounded-2xl border p-5 ${
                  settings?.activeMarket === m.code
                    ? 'border-teal-500 bg-teal-50/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-teal-700">{m.country}</span>
                  {settings?.activeMarket === m.code && (
                    <span className="text-[11px] font-semibold text-[#0B1F3A]">Active</span>
                  )}
                </div>
                <p className="mt-1 text-sm font-bold text-[#0B1F3A]">{m.city}</p>
                <p className="mt-1 text-xs text-slate-600">{m.address}</p>
                <p className="mt-2 font-mono text-xs text-slate-500 tabular-nums">
                  {m.primaryPhone} · {m.currencyCode}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
