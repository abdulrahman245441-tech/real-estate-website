import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Clock, Search, Stethoscope } from 'lucide-react';
import { ClinicImage } from '../components/ClinicImage.tsx';
import { useClinic } from '../context/ClinicContext.tsx';
import { formatFee } from '../data/markets.ts';

export const ServicesPage: React.FC = () => {
  const { services, settings, navigate } = useClinic();
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(services.map((s) => s.category)));
    return ['All', ...unique];
  }, [services]);

  const filteredServices = useMemo(() => {
    return services.filter((svc) => {
      const catOk = category === 'All' || svc.category === category;
      const q = search.trim().toLowerCase();
      const queryOk =
        !q ||
        svc.title.toLowerCase().includes(q) ||
        svc.description.toLowerCase().includes(q) ||
        svc.benefits.some((b) => b.toLowerCase().includes(q));
      return catOk && queryOk;
    });
  }, [services, category, search]);

  const currencySymbol = settings?.currencySymbol || '$';
  const exchangeRate = settings?.exchangeRateFromUsd || '1';

  return (
    <div className="bg-white py-12 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
            Medical, Dental &amp; Diagnostic Treatments
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0B1F3A] sm:text-4xl">
            Comprehensive Healthcare Services
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Explore our outpatient medical, cosmetic dentistry, pediatric, cardiac, dermatology,
            and laboratory diagnostic programs. Each service links directly to a specialist booking
            flow.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  category === cat
                    ? 'bg-[#0B1F3A] text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search treatments..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Services List */}
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          {filteredServices.map((svc) => (
            <article
              key={svc.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-teal-300"
            >
              <div className="aspect-[16/9] overflow-hidden bg-slate-100">
                <ClinicImage
                  src={svc.imageUrl}
                  alt={svc.title}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-teal-700">{svc.category}</span>
                  <div className="flex items-center gap-3 font-mono text-slate-600 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-teal-600" />
                      {svc.durationMinutes} min
                    </span>
                    <span className="font-semibold text-[#0B1F3A]">
                      From {formatFee(svc.startingFeeUsd, currencySymbol, exchangeRate)}
                    </span>
                  </div>
                </div>

                <h2 className="mt-2 text-xl font-bold text-[#0B1F3A]">{svc.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{svc.description}</p>

                <div className="mt-4">
                  <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    Key Benefits
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {svc.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2 text-xs text-slate-700">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <Stethoscope className="h-4 w-4 text-teal-600" />
                    <span>
                      Lead Doctor:{' '}
                      <strong className="text-[#0B1F3A]">
                        {svc.doctorName || 'Assigned Specialist'}
                      </strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      navigate('/appointments', {
                        serviceId: svc.id,
                        doctorId: svc.doctorId ?? undefined,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-teal-700"
                  >
                    <span>Book Appointment</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
