import { Mail, MapPin, MessageSquare, Phone } from 'lucide-react';
import React, { useState } from 'react';
import { PropertyMap } from '../components/PropertyMap.tsx';
import { useApp } from '../context/AppContext.tsx';

const OFFICES = [
  {
    id: 'lahore',
    name: 'Lahore Flagship HQ',
    address: 'Suite 402, Pavilion Towers, Main Boulevard Gulberg III, Lahore',
    phone: '+92 42 3578 1900',
    whatsapp: '923008451920',
    email: 'lahore@estatepro.pk',
    lat: 31.5122,
    lng: 74.3516,
  },
  {
    id: 'islamabad',
    name: 'Islamabad Capital Desk',
    address: '8th Floor, Meridian Business Centre, Jinnah Avenue, Blue Area, Islamabad',
    phone: '+92 51 2804410',
    whatsapp: '923215190844',
    email: 'islamabad@estatepro.pk',
    lat: 33.7116,
    lng: 73.0631,
  },
  {
    id: 'karachi',
    name: 'Karachi Coastal Desk',
    address: 'Plot 22-C, Commercial Broadway, DHA Phase 8, Karachi',
    phone: '+92 21 35349811',
    whatsapp: '923332194408',
    email: 'karachi@estatepro.pk',
    lat: 24.7815,
    lng: 67.0725,
  },
  {
    id: 'dubai',
    name: 'Dubai International Desk',
    address: 'Level 14, Gate Village 08, DIFC, Dubai, UAE',
    phone: '+971 4 512 8890',
    whatsapp: '971508823104',
    email: 'dubai@estatepro.pk',
    lat: 25.2116,
    lng: 55.2816,
  },
];

export function ContactPage() {
  const { apiFetch, notify } = useApp();
  const [selectedOffice, setSelectedOffice] = useState(OFFICES[0]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch('/api/inquiries', {
        method: 'POST',
        body: JSON.stringify({
          name,
          email,
          phone,
          message: `[Office: ${selectedOffice.name}] ${message}`,
          source: 'contact',
        }),
      });
      notify('Thank you. Your inquiry has been logged with our advisory desk.', 'success');
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to send inquiry.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-3xl pb-8 border-b border-slate-200">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#A67F17]">Contact &amp; Lead Desk</p>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#0B192C]">
          Connect With EstatePro Advisory
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600">
          Speak directly with our residential, commercial, or cross-border investment teams in Pakistan and the UAE.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Contact Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-4"
        >
          <h2 className="font-serif text-2xl font-bold text-[#0B192C]">Send an Inquiry</h2>
          <p className="text-xs text-slate-500">
            All inquiries are stored in our CRM and routed immediately to the regional desk director.
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:border-[#0B192C]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:border-[#0B192C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone / WhatsApp</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 300 0000000"
                className="w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:border-[#0B192C]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">How Can We Help?</label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us whether you are buying, selling, leasing commercial space, or listing a project..."
              className="w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:border-[#0B192C]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-5 bg-[#0B192C] hover:bg-[#14274E] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer disabled:opacity-60"
          >
            {submitting ? 'Submitting...' : 'Submit Inquiry'}
          </button>
        </form>

        {/* Office Selector + Map */}
        <div className="lg:col-span-6 space-y-6">
          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg">
            {OFFICES.map((office) => (
              <button
                key={office.id}
                type="button"
                onClick={() => setSelectedOffice(office)}
                className={`px-3 py-2 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                  selectedOffice.id === office.id
                    ? 'bg-white text-[#0B192C] shadow-xs'
                    : 'text-slate-600 hover:text-[#0B192C]'
                }`}
              >
                {office.name.replace(' Flagship HQ', '').replace(' Desk', '')}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
            <h3 className="font-serif text-xl font-bold text-[#0B192C]">{selectedOffice.name}</h3>
            <p className="text-sm text-slate-600 flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#C59B27] mt-0.5 shrink-0" />
              <span>{selectedOffice.address}</span>
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href={`https://wa.me/${selectedOffice.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-md"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                WhatsApp Office
              </a>
              <a
                href={`tel:${selectedOffice.phone}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-slate-300 text-[#0B192C] hover:bg-slate-50 rounded-md"
              >
                <Phone className="w-3.5 h-3.5" />
                {selectedOffice.phone}
              </a>
              <a
                href={`mailto:${selectedOffice.email}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-slate-300 text-[#0B192C] hover:bg-slate-50 rounded-md"
              >
                <Mail className="w-3.5 h-3.5" />
                {selectedOffice.email}
              </a>
            </div>
          </div>

          <PropertyMap
            properties={[]}
            center={{ lat: selectedOffice.lat, lng: selectedOffice.lng }}
            zoom={15}
            heightClass="h-[320px]"
            officeLabel={`${selectedOffice.name} — ${selectedOffice.address}`}
          />
        </div>
      </div>
    </div>
  );
}
