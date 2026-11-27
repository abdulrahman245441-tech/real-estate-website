import { ArrowRight, Building, CheckCircle2, Compass, Globe, Search, ShieldCheck } from 'lucide-react';
import React, { useState } from 'react';
import { PropertyCard } from '../components/PropertyCard.tsx';
import { useApp } from '../context/AppContext.tsx';
import { formatPrice, PROPERTY_IMAGES, TESTIMONIALS } from '../data/seedData.ts';
import type { CurrencyCode, Property } from '../types.ts';

interface HomePageProps {
  onNavigate: (path: string) => void;
  onSelectProperty: (property: Property) => void;
}

export function HomePage({ onNavigate, onSelectProperty }: HomePageProps) {
  const { properties, agents, projects, locations, categories, currency, setCurrency, loadingMarket } = useApp();

  const [purpose, setPurpose] = useState<'For Sale' | 'For Rent'>('For Sale');
  const [city, setCity] = useState('All');
  const [category, setCategory] = useState('All');
  const [maxPrice, setMaxPrice] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [areaQuery, setAreaQuery] = useState('');

  const featuredProperties = properties.filter((p) => p.featured).slice(0, 6);
  const latestProperties = properties.slice(0, 3);
  const luxuryProperties = properties.filter((p) => p.luxury).slice(0, 3);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set('purpose', purpose);
    if (city !== 'All') params.set('city', city);
    if (category !== 'All') params.set('category', category);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (bedrooms) params.set('bedrooms', bedrooms);
    if (areaQuery.trim()) params.set('area', areaQuery.trim());
    onNavigate(`/listings?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-[#0B192C] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={PROPERTY_IMAGES.hero}
            alt="Luxury modern residence at twilight"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B192C]/95 via-[#0B192C]/65 to-[#0B192C]/45" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-20 lg:pt-28 lg:pb-24">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#D8B44C]">
              Pakistan · UAE · United Kingdom · International Advisory
            </p>
            <h1 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-[56px] font-bold leading-[1.1] tracking-tight text-balance">
              Find Your Dream Property With EstatePro
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
              Curated luxury residences, prime commercial plazas, high-yield development projects, and verified investment plots across Pakistan and global corridors.
            </p>
          </div>

          {/* Search Bar & Currency Switcher */}
          <div className="mt-10 bg-white text-slate-900 rounded-xl shadow-2xl border border-slate-200 p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(['For Sale', 'For Rent'] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setPurpose(item)}
                    className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      purpose === item ? 'bg-[#0B192C] text-white' : 'text-slate-600 hover:text-[#0B192C]'
                    }`}
                  >
                    {item === 'For Sale' ? 'Buy Property' : 'Rent Property'}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-500 font-medium">Display Currency:</span>
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-md">
                  {(['PKR', 'AED', 'GBP', 'USD'] as CurrencyCode[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setCurrency(code)}
                      className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer transition-colors ${
                        currency === code ? 'bg-white text-[#0B192C] shadow-xs' : 'text-slate-600 hover:text-[#0B192C]'
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <form onSubmit={handleSearch} className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">City</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-[#0B192C]"
                >
                  <option value="All">All Cities</option>
                  <option value="Lahore">Lahore</option>
                  <option value="Karachi">Karachi</option>
                  <option value="Islamabad">Islamabad</option>
                  <option value="Dubai">Dubai</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Area / Location</label>
                <input
                  type="text"
                  value={areaQuery}
                  onChange={(e) => setAreaQuery(e.target.value)}
                  placeholder="DHA, Gulberg, F-10..."
                  className="w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:border-[#0B192C]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Property Type</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-[#0B192C]"
                >
                  <option value="All">All Types</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Max Price (PKR)</label>
                <select
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-[#0B192C]"
                >
                  <option value="">Any Budget</option>
                  <option value="1500000">Up to 15 Lakh</option>
                  <option value="50000000">Up to 5 Crore</option>
                  <option value="120000000">Up to 12 Crore</option>
                  <option value="200000000">Up to 20 Crore</option>
                  <option value="500000000">Up to 50 Crore</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Bedrooms</label>
                <select
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm bg-white focus:outline-none focus:border-[#0B192C]"
                >
                  <option value="">Any</option>
                  <option value="2">2+ Bedrooms</option>
                  <option value="3">3+ Bedrooms</option>
                  <option value="4">4+ Bedrooms</option>
                  <option value="5">5+ Bedrooms</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 bg-[#0B192C] hover:bg-[#14274E] text-white text-sm font-semibold rounded-md flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[42px]"
                >
                  <Search className="w-4 h-4 text-[#C59B27]" />
                  <span>Search</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Key Metrics Strip */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="font-serif text-2xl sm:text-3xl font-bold text-[#0B192C] tabular-nums">$1.4B+</p>
            <p className="text-xs text-slate-500 mt-1">Residential &amp; commercial advisory volume since 2014</p>
          </div>
          <div>
            <p className="font-serif text-2xl sm:text-3xl font-bold text-[#0B192C] tabular-nums">12–21 Days</p>
            <p className="text-xs text-slate-500 mt-1">Average closing timeline for verified DHA &amp; CDA titles</p>
          </div>
          <div>
            <p className="font-serif text-2xl sm:text-3xl font-bold text-[#0B192C] tabular-nums">4 Corridors</p>
            <p className="text-xs text-slate-500 mt-1">Active desks in Pakistan, UAE, UK, and international hubs</p>
          </div>
          <div>
            <p className="font-serif text-2xl sm:text-3xl font-bold text-[#0B192C] tabular-nums">100%</p>
            <p className="text-xs text-slate-500 mt-1">Physical inspection &amp; allotment verification protocol</p>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A67F17]">Curated Portfolio</p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-[#0B192C]">Featured Properties</h2>
            <p className="mt-2 text-sm text-slate-600 max-w-xl">
              Hand-selected residences, commercial assets, and estates. Sample listings are clearly marked as Demo Listings.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/listings')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B192C] hover:text-[#A67F17] whitespace-nowrap cursor-pointer"
          >
            Browse all listings <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {loadingMarket ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-[400px] rounded-xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {featuredProperties.map((prop) => (
              <PropertyCard key={prop.id} property={prop} onSelect={onSelectProperty} />
            ))}
          </div>
        )}
      </section>

      {/* Popular Locations */}
      <section className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#A67F17]">Prime Markets</p>
              <h2 className="mt-1 font-serif text-3xl font-bold text-[#0B192C]">Popular Locations</h2>
            </div>
            <p className="text-sm text-slate-600">Select a city corridor to filter verified opportunities.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {locations.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => onNavigate(`/listings?city=${encodeURIComponent(loc.city)}`)}
                className="group text-left rounded-xl overflow-hidden border border-slate-200 bg-slate-50 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="aspect-[4/3] overflow-hidden relative bg-slate-200">
                  <img
                    src={loc.image}
                    alt={`${loc.city}, ${loc.country}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <p className="text-xs font-medium text-[#D8B44C]">{loc.country}</p>
                    <h3 className="font-serif text-xl font-bold">{loc.city}</h3>
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-xs font-medium text-[#0B192C]">{loc.areaCountLabel}</p>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{loc.highlights}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Luxury Residences & Latest Properties */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#A67F17]">Private Collection</p>
              <h2 className="mt-1 font-serif text-3xl font-bold text-[#0B192C]">Luxury Estates &amp; Flagship Assets</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/listings?sort=price_desc')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B192C] hover:text-[#A67F17] cursor-pointer"
            >
              View prestige collection <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {luxuryProperties.map((prop) => (
              <PropertyCard key={prop.id} property={prop} onSelect={onSelectProperty} />
            ))}
          </div>
        </div>

        <div className="pt-8 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#A67F17]">Just Listed</p>
              <h2 className="mt-1 font-serif text-3xl font-bold text-[#0B192C]">Latest Additions</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/listings?sort=newest')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B192C] hover:text-[#A67F17] cursor-pointer"
            >
              View newest listings <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {latestProperties.map((prop) => (
              <PropertyCard key={prop.id} property={prop} onSelect={onSelectProperty} />
            ))}
          </div>
        </div>
      </section>

      {/* New Development Projects */}
      <section className="bg-[#0B192C] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#D8B44C]">Developer Partnerships</p>
              <h2 className="mt-1 font-serif text-3xl font-bold">New Development Projects</h2>
              <p className="mt-2 text-sm text-slate-300 max-w-xl">
                Direct developer allocations across waterfront towers, executive business centers, and boutique lifestyle malls.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/projects')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#D8B44C] hover:text-white cursor-pointer"
            >
              Explore all projects <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {projects.map((proj) => (
              <div
                key={proj.id}
                className="bg-[#14274E]/60 border border-white/10 rounded-xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-slate-800 overflow-hidden">
                  <img
                    src={proj.image}
                    alt={proj.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <p className="text-xs text-[#D8B44C] font-medium">
                    {proj.city} · {proj.status} · Handover {proj.completionYear}
                  </p>
                  <h3 className="mt-2 font-serif text-xl font-bold text-white">{proj.name}</h3>
                  <p className="mt-1 text-xs text-slate-300">{proj.location}</p>
                  <p className="mt-3 text-sm text-slate-300 leading-relaxed flex-1">{proj.summary}</p>
                  <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] text-slate-400 block">Starting From</span>
                      <span className="text-sm font-bold text-white tabular-nums">
                        {formatPrice(proj.startingPricePkr, currency)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('/projects')}
                      className="px-4 py-2 text-xs font-semibold bg-[#C59B27] hover:bg-[#b58c1f] text-[#0B192C] rounded-md cursor-pointer"
                    >
                      Project Brief
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Real Estate Agents */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A67F17]">Advisory Leadership</p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-[#0B192C]">Featured Real Estate Advisors</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/agents')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B192C] hover:text-[#A67F17] cursor-pointer"
          >
            Meet all advisors <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {agents.slice(0, 3).map((agent) => (
            <div key={agent.id} className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col">
              <div className="flex items-center gap-4">
                <img
                  src={agent.avatar}
                  alt={agent.name}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover border border-slate-200 shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-[#0B192C] truncate">{agent.name}</h3>
                  <p className="text-xs text-[#A67F17] font-medium truncate">{agent.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {agent.city} · {agent.experienceYears} yrs exp · {agent.dealsClosed} deals
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm text-slate-600 leading-relaxed flex-1">{agent.bio}</p>
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-3">
                <a
                  href={`https://wa.me/${agent.whatsapp}?text=${encodeURIComponent(`Hello ${agent.name}, I would like to discuss a property with EstatePro.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2 px-3 text-center text-xs font-semibold bg-[#0B192C] text-white rounded-md hover:bg-[#14274E] transition-colors"
                >
                  WhatsApp
                </a>
                <a
                  href={`tel:${agent.phone}`}
                  className="flex-1 py-2 px-3 text-center text-xs font-semibold border border-slate-300 text-[#0B192C] rounded-md hover:bg-slate-50 transition-colors"
                >
                  Call Advisor
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose Us & Testimonials */}
      <section className="bg-white border-t border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#A67F17]">Why Choose EstatePro</p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-[#0B192C] text-balance">
                Institutional Rigor for Private &amp; Commercial Real Estate
              </h2>
              <p className="mt-4 text-sm text-slate-600 leading-relaxed">
                Whether acquiring a 1 Kanal residence in DHA Lahore, leasing a headquarters floor in Islamabad, or deploying cross-border capital from Dubai or London, our process protects both title and yield.
              </p>

              <div className="mt-8 space-y-6">
                {[
                  {
                    num: '01.',
                    icon: ShieldCheck,
                    title: 'Verified Title & Allotment Due Diligence',
                    desc: 'Independent verification of DHA, CDA, Bahria Town, and SBCA records prior to token commitment.',
                  },
                  {
                    num: '02.',
                    icon: Globe,
                    title: 'Cross-Border Diaspora Desk',
                    desc: 'Live video tours, multi-currency valuation in PKR, AED, GBP, and USD, and power-of-attorney coordination.',
                  },
                  {
                    num: '03.',
                    icon: Building,
                    title: 'Developer & Commercial Yield Modeling',
                    desc: 'Transparent rental yield projections and lease-schedule audits for offices, shops, and plazas.',
                  },
                  {
                    num: '04.',
                    icon: Compass,
                    title: 'End-to-End Transfer Concierge',
                    desc: 'Dedicated legal, taxation, and transfer-office representation from initial viewing to possession.',
                  },
                ].map((item) => (
                  <div key={item.num} className="flex gap-4">
                    <span className="font-mono text-sm font-semibold text-[#A67F17] pt-0.5 shrink-0">{item.num}</span>
                    <div>
                      <h3 className="text-sm font-bold text-[#0B192C]">{item.title}</h3>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#A67F17]">Client Outcomes</p>
              {TESTIMONIALS.map((t) => (
                <blockquote key={t.id} className="bg-slate-50 border border-slate-200 rounded-xl p-6">
                  <p className="text-sm text-slate-700 leading-relaxed">“{t.quote}”</p>
                  <footer className="mt-4 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-[#0B192C]">{t.name}</span>
                      <span className="text-slate-500"> · {t.role}</span>
                    </div>
                    <span className="text-slate-500 font-medium">{t.organization}</span>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final Call-to-Action */}
      <section className="bg-[#0B192C] text-white py-14 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold">
              List Your Property or Request a Private Portfolio Briefing
            </h2>
            <p className="mt-2 text-sm text-slate-300 max-w-2xl">
              Partner with EstatePro’s licensed advisors in Lahore, Karachi, Islamabad, Dubai, and London.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="px-5 py-3 text-sm font-semibold bg-[#C59B27] hover:bg-[#b58c1f] text-[#0B192C] rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              Speak With an Advisor
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/dashboard/agent')}
              className="px-5 py-3 text-sm font-semibold border border-white/25 hover:bg-white/10 text-white rounded-md transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-[#C59B27]" />
              Agent Portal
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
