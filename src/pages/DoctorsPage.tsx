import React, { useMemo, useState } from 'react';
import {
  CalendarCheck,
  Clock,
  Globe2,
  Info,
  MessageCircle,
  Search,
} from 'lucide-react';
import { ClinicImage } from '../components/ClinicImage.tsx';
import { buildWhatsAppUrl } from '../components/WhatsAppWidget.tsx';
import { useClinic } from '../context/ClinicContext.tsx';
import { formatFee } from '../data/markets.ts';

export const DoctorsPage: React.FC = () => {
  const { doctors, settings, navigate } = useClinic();
  const [search, setSearch] = useState('');
  const [selectedSpec, setSelectedSpec] = useState('All');

  const specializations = useMemo(() => {
    const unique = Array.from(new Set(doctors.map((d) => d.specialization)));
    return ['All', ...unique];
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doc) => {
      const matchesSpec =
        selectedSpec === 'All' || doc.specialization === selectedSpec;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        doc.fullName.toLowerCase().includes(q) ||
        doc.specialization.toLowerCase().includes(q) ||
        doc.languages.some((l) => l.toLowerCase().includes(q));
      return matchesSpec && matchesQuery;
    });
  }, [doctors, selectedSpec, search]);

  const currencySymbol = settings?.currencySymbol || '$';
  const exchangeRate = settings?.exchangeRateFromUsd || '1';

  return (
    <div className="bg-slate-50/50 py-12 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
            Medical &amp; Dental Directory
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0B1F3A] sm:text-4xl">
            Our Doctors &amp; Specialists
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Browse specialist profiles, spoken languages, consultation availability, and standard
            clinic fees. Click any available slot to begin booking immediately.
          </p>
        </div>

        {/* Honest Demo Credentials Notice */}
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-teal-200 bg-teal-50/70 p-4 text-xs text-teal-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
          <p>
            <strong>Fictional Demo Profiles:</strong> All clinicians, qualifications, and biographies
            shown below are illustrative demo examples created for clinic platform demonstration and
            do not represent real medical practitioners or licensed credentials.
          </p>
        </div>

        {/* Search & Specialization Filters */}
        <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {specializations.map((spec) => (
              <button
                key={spec}
                type="button"
                onClick={() => setSelectedSpec(spec)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  selectedSpec === spec
                    ? 'bg-[#0B1F3A] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {spec}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or language..."
              className="w-full rounded-lg border border-slate-200 py-2 pr-3 pl-9 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Doctors Grid */}
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {filteredDoctors.map((doc) => (
            <article
              key={doc.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:flex-row"
            >
              <div className="aspect-square shrink-0 bg-slate-100 sm:w-56">
                <ClinicImage
                  src={doc.imageUrl}
                  alt={doc.fullName}
                  className="h-full w-full object-cover object-top"
                />
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-teal-700">
                      {doc.specialization} · Demo Profile
                    </p>
                    <h2 className="mt-0.5 text-xl font-bold text-[#0B1F3A]">{doc.fullName}</h2>
                    <p className="text-xs text-slate-500">{doc.qualifications}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-lg font-bold text-[#0B1F3A] tabular-nums">
                      {formatFee(doc.consultationFeeUsd, currencySymbol, exchangeRate)}
                    </p>
                    <p className="text-[11px] text-slate-500">Consultation Fee</p>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-600">{doc.bio}</p>

                <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-teal-600" />
                    <span>
                      {doc.availabilityDays} ·{' '}
                      <strong className="tabular-nums">{doc.experienceYears} yrs experience</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Globe2 className="h-3.5 w-3.5 text-teal-600" />
                    <span>Speaks: {doc.languages.join(', ')}</span>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    Typical Daily Slots
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {doc.availableSlots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => navigate('/appointments', { doctorId: doc.id })}
                        className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] text-slate-700 transition hover:border-teal-500 hover:bg-teal-50 hover:text-teal-800 tabular-nums"
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => navigate('/appointments', { doctorId: doc.id })}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-teal-700"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    <span>Book Appointment</span>
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      doc.whatsappNumber || settings?.whatsappNumber || '+971505550190',
                      `Hello ${settings?.clinicName || 'MediCare Pro'}, I would like to schedule an appointment with ${doc.fullName} (${doc.specialization}).`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-[#0B1F3A] transition hover:border-teal-400 hover:bg-teal-50"
                  >
                    <MessageCircle className="h-4 w-4 text-teal-600" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        {filteredDoctors.length === 0 && (
          <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No doctors match your current filter. Try resetting your search or selecting All
            specializations.
          </div>
        )}
      </div>
    </div>
  );
};
