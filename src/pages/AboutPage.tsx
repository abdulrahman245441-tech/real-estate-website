import { Building2, Globe, ShieldCheck } from 'lucide-react';
import { PROPERTY_IMAGES } from '../data/seedData.ts';

export function AboutPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <div>
      <section className="bg-[#0B192C] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#D8B44C]">About EstatePro</p>
            <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-bold leading-tight text-balance">
              Bridging Local Real Estate Mastery With International Standards
            </h1>
            <p className="mt-5 text-base text-slate-300 leading-relaxed max-w-2xl">
              Founded to modernize property brokerage across Pakistan, the UAE, and the United Kingdom, EstatePro serves private families, corporate tenants, builders, and institutional developers with verified listings and transparent advisory.
            </p>
          </div>
          <div className="lg:col-span-5">
            <img
              src={PROPERTY_IMAGES.dhaLahoreHouse}
              alt="EstatePro signature architecture"
              referrerPolicy="no-referrer"
              className="w-full aspect-[4/3] object-cover rounded-xl border border-white/10"
            />
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white rounded-xl border border-slate-200 p-7">
          <ShieldCheck className="w-6 h-6 text-[#C59B27]" />
          <h2 className="mt-4 font-serif text-xl font-bold text-[#0B192C]">Title &amp; NOC Governance</h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Every active property undergoes administrative review and authority allotment verification across DHA, CDA, Bahria Town, and RERA/UK Land Registry standards.
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-7">
          <Building2 className="w-6 h-6 text-[#C59B27]" />
          <h2 className="mt-4 font-serif text-xl font-bold text-[#0B192C]">Builder &amp; Dealer Ecosystem</h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Partner agencies and developers utilize our unified Agent Portal to publish multi-image listings, manage scheduled visits, and convert qualified buyer inquiries.
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-7">
          <Globe className="w-6 h-6 text-[#C59B27]" />
          <h2 className="mt-4 font-serif text-xl font-bold text-[#0B192C]">Global Capital Corridors</h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Dedicated diaspora desks in Dubai and London enable overseas buyers to evaluate PKR, AED, and GBP yields and complete remote video inspections seamlessly.
          </p>
        </div>
      </section>

      <section className="bg-white border-t border-slate-200 py-14">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0B192C]">
            Ready to Partner or Acquire With EstatePro?
          </h2>
          <p className="mt-3 text-sm text-slate-600">
            Explore our live marketplace or schedule a private advisory consultation with our regional directors.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/listings')}
              className="px-5 py-2.5 text-sm font-semibold bg-[#0B192C] text-white rounded-md cursor-pointer"
            >
              Explore Properties
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="px-5 py-2.5 text-sm font-semibold border border-slate-300 text-[#0B192C] rounded-md cursor-pointer"
            >
              Contact Advisory Desk
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
