import {
  ArrowLeft,
  Bath,
  BedDouble,
  Calendar,
  Car,
  Check,
  Heart,
  MapPin,
  Maximize2,
  MessageSquare,
  Phone,
  Scale,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { PropertyCard } from '../components/PropertyCard.tsx';
import { PropertyMap } from '../components/PropertyMap.tsx';
import { useApp } from '../context/AppContext.tsx';
import { formatPrice } from '../data/seedData.ts';
import type { AgentProfile, Property } from '../types.ts';

interface PropertyDetailsPageProps {
  propertyId: string;
  onBack: () => void;
  onSelectProperty: (p: Property) => void;
}

export function PropertyDetailsPage({ propertyId, onBack, onSelectProperty }: PropertyDetailsPageProps) {
  const { currency, favorites, compareIds, toggleFavorite, toggleCompare, user, apiFetch, notify } = useApp();

  const [property, setProperty] = useState<Property | null>(null);
  const [agent, setAgent] = useState<AgentProfile | null>(null);
  const [similar, setSimilar] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Inquiry form
  const [inqName, setInqName] = useState(user?.name || '');
  const [inqEmail, setInqEmail] = useState(user?.email || '');
  const [inqPhone, setInqPhone] = useState(user?.phone || '');
  const [inqMessage, setInqMessage] = useState('I would like complete floor plans and title details for this property.');
  const [inqSubmitting, setInqSubmitting] = useState(false);

  // Schedule visit form
  const [visitName, setVisitName] = useState(user?.name || '');
  const [visitEmail, setVisitEmail] = useState(user?.email || '');
  const [visitPhone, setVisitPhone] = useState(user?.phone || '');
  const [visitDate, setVisitDate] = useState('2026-12-05');
  const [visitTime, setVisitTime] = useState('15:00');
  const [visitType, setVisitType] = useState<'In-Person' | 'Live Video Tour'>('In-Person');
  const [visitNotes, setVisitNotes] = useState('');
  const [visitSubmitting, setVisitSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setActiveImageIdx(0);
    fetch(`/api/properties/${propertyId}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'Property unavailable');
        return data;
      })
      .then((data) => {
        if (!active) return;
        setProperty(data.property);
        setAgent(data.agent);
        setSimilar(data.similar || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load property.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [propertyId]);

  useEffect(() => {
    if (user) {
      setInqName((v) => v || user.name);
      setInqEmail((v) => v || user.email);
      setInqPhone((v) => v || user.phone);
      setVisitName((v) => v || user.name);
      setVisitEmail((v) => v || user.email);
      setVisitPhone((v) => v || user.phone);
    }
  }, [user]);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!property) return;
    setInqSubmitting(true);
    try {
      await apiFetch('/api/inquiries', {
        method: 'POST',
        body: JSON.stringify({
          propertyId: property.id,
          agentId: agent?.id,
          name: inqName,
          email: inqEmail,
          phone: inqPhone,
          message: inqMessage,
          source: 'property',
        }),
      });
      notify('Inquiry sent to the listing advisor.', 'success');
      setInqMessage('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to send inquiry.', 'error');
    } finally {
      setInqSubmitting(false);
    }
  };

  const handleVisitSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!property) return;
    setVisitSubmitting(true);
    try {
      await apiFetch('/api/visits', {
        method: 'POST',
        body: JSON.stringify({
          propertyId: property.id,
          visitorName: visitName,
          visitorEmail: visitEmail,
          visitorPhone: visitPhone,
          preferredDate: visitDate,
          preferredTime: visitTime,
          visitType,
          notes: visitNotes,
        }),
      });
      notify('Property visit request scheduled. The advisor will confirm shortly.', 'success');
      setVisitNotes('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to schedule visit.', 'error');
    } finally {
      setVisitSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div className="h-8 w-40 bg-slate-200 rounded animate-pulse" />
        <div className="h-[460px] bg-slate-200 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-serif text-2xl font-bold text-[#0B192C]">Property Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">{error || 'This listing may have been removed.'}</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-6 px-5 py-2.5 text-xs font-semibold bg-[#0B192C] text-white rounded-md cursor-pointer"
        >
          Back to Properties
        </button>
      </div>
    );
  }

  const isFav = favorites.includes(property.id);
  const isCompared = compareIds.includes(property.id);
  const currentImg = property.images[activeImageIdx] || property.images[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb / Back */}
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#0B192C] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Listings
      </button>

      {/* Main Split: Gallery + Info Left, Sticky Agent & Lead Forms Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-8 space-y-8">
          {/* Gallery */}
          <div>
            <div className="aspect-[16/10] bg-slate-100 rounded-xl overflow-hidden border border-slate-200">
              <img
                src={currentImg}
                alt={property.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            {property.images.length > 1 && (
              <div className="mt-3 grid grid-cols-4 sm:grid-cols-6 gap-3">
                {property.images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`aspect-[4/3] rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${
                      idx === activeImageIdx ? 'border-[#C59B27]' : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${property.title} view ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title & Price Header */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-[#0B192C]">{property.purpose}</span>
                <span aria-hidden="true">·</span>
                <span>{property.category}</span>
                {property.featured && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#A67F17]">Featured Listing</span>
                  </>
                )}
                {property.isDemo && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Demo Listing (Sample Data)</span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleCompare(property.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                    isCompared
                      ? 'bg-[#C59B27]/15 border-[#C59B27] text-[#0B192C]'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Scale className="w-3.5 h-3.5" />
                  {isCompared ? 'In Comparison' : 'Compare'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavorite(property.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                    isFav
                      ? 'bg-red-50 border-red-200 text-red-700'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                  {isFav ? 'Saved' : 'Save'}
                </button>
              </div>
            </div>

            <h1 className="mt-3 font-serif text-2xl sm:text-3xl font-bold text-[#0B192C] text-balance">
              {property.title}
            </h1>

            <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-slate-600">
              <MapPin className="w-4 h-4 text-[#C59B27]" />
              {property.address}
            </p>

            <div className="mt-5 pt-5 border-t border-slate-100 flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-[#0B192C] tabular-nums">
                  {formatPrice(property.pricePkr, currency, property.purpose)}
                </p>
                {currency !== 'PKR' && (
                  <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    Local listing price: {formatPrice(property.pricePkr, 'PKR', property.purpose)}
                  </p>
                )}
              </div>
              <span className="text-xs font-semibold text-slate-600 capitalize">
                Status: {property.availabilityStatus}
              </span>
            </div>

            {/* Key Specs Grid */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-slate-100">
              <div className="bg-slate-50 rounded-lg p-3.5">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <BedDouble className="w-4 h-4 text-[#C59B27]" />
                  <span>Bedrooms</span>
                </div>
                <p className="mt-1 text-base font-bold text-[#0B192C] tabular-nums">
                  {property.bedrooms || 'N/A'}
                </p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3.5">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Bath className="w-4 h-4 text-[#C59B27]" />
                  <span>Bathrooms</span>
                </div>
                <p className="mt-1 text-base font-bold text-[#0B192C] tabular-nums">
                  {property.bathrooms || 'N/A'}
                </p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3.5">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Maximize2 className="w-4 h-4 text-[#C59B27]" />
                  <span>Area</span>
                </div>
                <p className="mt-1 text-base font-bold text-[#0B192C] tabular-nums">
                  {property.areaValue} {property.areaUnit}
                </p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3.5">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Car className="w-4 h-4 text-[#C59B27]" />
                  <span>Parking</span>
                </div>
                <p className="mt-1 text-base font-bold text-[#0B192C] tabular-nums">
                  {property.parkingSpaces ? `${property.parkingSpaces} Cars` : 'Street'}
                </p>
              </div>
            </div>
          </div>

          {/* Description & Amenities */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-serif text-xl font-bold text-[#0B192C]">Property Overview</h2>
              <p className="mt-3 text-sm sm:text-base text-slate-700 leading-relaxed">{property.description}</p>
            </div>

            <div className="pt-5 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 gap-y-3 gap-x-6 text-sm">
              <div>
                <span className="text-xs text-slate-500 block">Total Area (Sq Ft)</span>
                <span className="font-semibold text-[#0B192C] tabular-nums">
                  {property.areaSqFt.toLocaleString()} Sq Ft
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Furnishing</span>
                <span className="font-semibold text-[#0B192C]">{property.furnishing || 'Standard'}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Year Built</span>
                <span className="font-semibold text-[#0B192C] tabular-nums">{property.yearBuilt || 'Ready'}</span>
              </div>
            </div>

            {property.features.length > 0 && (
              <div className="pt-5 border-t border-slate-100">
                <h3 className="text-sm font-bold text-[#0B192C] mb-3">Features &amp; Amenities</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {property.features.map((feat) => (
                    <div key={feat} className="flex items-center gap-2 text-sm text-slate-700">
                      <Check className="w-4 h-4 text-[#C59B27] shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Interactive Google Map */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8">
            <h2 className="font-serif text-xl font-bold text-[#0B192C] mb-1">Location &amp; Neighborhood</h2>
            <p className="text-xs text-slate-500 mb-4">{property.address}</p>
            <PropertyMap
              properties={[property]}
              center={{ lat: property.lat, lng: property.lng }}
              zoom={14}
              heightClass="h-[360px]"
            />
          </div>
        </div>

        {/* Sidebar: Agent Card + WhatsApp / Call + Inquiry + Schedule Visit */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          {agent && (
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#A67F17]">Listing Advisor</p>
              <div className="mt-3 flex items-center gap-3.5">
                <img
                  src={agent.avatar}
                  alt={agent.name}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-full object-cover border border-slate-200 shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-[#0B192C] truncate">{agent.name}</h3>
                  <p className="text-xs text-slate-500 truncate">{agent.agencyName}</p>
                  <p className="text-xs text-[#A67F17] font-medium mt-0.5">{agent.city} Desk</p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <a
                  href={`https://wa.me/${agent.whatsapp}?text=${encodeURIComponent(
                    `Hello ${agent.name}, I am inquiring about "${property.title}" (${property.areaLocation}, ${property.city}) on EstatePro.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-3 text-center text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-md transition-colors flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
                <a
                  href={`tel:${agent.phone}`}
                  className="py-2.5 px-3 text-center text-xs font-semibold bg-[#0B192C] hover:bg-[#14274E] text-white rounded-md transition-colors flex items-center justify-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5 text-[#C59B27]" />
                  Call Agent
                </a>
              </div>
            </div>
          )}

          {/* Property Inquiry Form */}
          <form onSubmit={handleInquirySubmit} className="bg-white rounded-xl border border-slate-200 p-6 space-y-3.5">
            <h3 className="font-serif text-lg font-bold text-[#0B192C]">Request Brochure &amp; Pricing</h3>
            <input
              type="text"
              required
              value={inqName}
              onChange={(e) => setInqName(e.target.value)}
              placeholder="Your Full Name"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-[#0B192C]"
            />
            <input
              type="email"
              required
              value={inqEmail}
              onChange={(e) => setInqEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-[#0B192C]"
            />
            <input
              type="tel"
              required
              value={inqPhone}
              onChange={(e) => setInqPhone(e.target.value)}
              placeholder="Phone / WhatsApp (+92...)"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-[#0B192C]"
            />
            <textarea
              required
              rows={3}
              value={inqMessage}
              onChange={(e) => setInqMessage(e.target.value)}
              placeholder="Your questions or offer details..."
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-[#0B192C]"
            />
            <button
              type="submit"
              disabled={inqSubmitting}
              className="w-full py-2.5 px-4 text-xs font-semibold bg-[#0B192C] hover:bg-[#14274E] text-white rounded-md cursor-pointer disabled:opacity-60"
            >
              {inqSubmitting ? 'Sending Inquiry...' : 'Send Inquiry'}
            </button>
          </form>

          {/* Schedule Visit Form */}
          <form onSubmit={handleVisitSubmit} className="bg-white rounded-xl border border-slate-200 p-6 space-y-3.5">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#C59B27]" />
              <h3 className="font-serif text-lg font-bold text-[#0B192C]">Schedule a Property Visit</h3>
            </div>
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-md">
              {(['In-Person', 'Live Video Tour'] as const).map((vt) => (
                <button
                  key={vt}
                  type="button"
                  onClick={() => setVisitType(vt)}
                  className={`py-1.5 text-xs font-semibold rounded cursor-pointer ${
                    visitType === vt ? 'bg-white text-[#0B192C] shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {vt}
                </button>
              ))}
            </div>
            <input
              type="text"
              required
              value={visitName}
              onChange={(e) => setVisitName(e.target.value)}
              placeholder="Visitor Name"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-[#0B192C]"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="email"
                required
                value={visitEmail}
                onChange={(e) => setVisitEmail(e.target.value)}
                placeholder="Email"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-[#0B192C]"
              />
              <input
                type="tel"
                required
                value={visitPhone}
                onChange={(e) => setVisitPhone(e.target.value)}
                placeholder="Phone"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-[#0B192C]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                required
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-[#0B192C]"
              />
              <input
                type="time"
                required
                value={visitTime}
                onChange={(e) => setVisitTime(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-[#0B192C]"
              />
            </div>
            <input
              type="text"
              value={visitNotes}
              onChange={(e) => setVisitNotes(e.target.value)}
              placeholder="Optional viewing notes"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-[#0B192C]"
            />
            <button
              type="submit"
              disabled={visitSubmitting}
              className="w-full py-2.5 px-4 text-xs font-semibold bg-[#C59B27] hover:bg-[#b58c1f] text-[#0B192C] rounded-md cursor-pointer disabled:opacity-60"
            >
              {visitSubmitting ? 'Scheduling...' : 'Request Viewing Appointment'}
            </button>
          </form>
        </aside>
      </div>

      {/* Similar Properties */}
      {similar.length > 0 && (
        <section className="mt-16 pt-12 border-t border-slate-200">
          <h2 className="font-serif text-2xl font-bold text-[#0B192C] mb-6">Similar Properties</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {similar.map((p) => (
              <PropertyCard key={p.id} property={p} onSelect={onSelectProperty} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
