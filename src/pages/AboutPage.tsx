import React from 'react';
import {
  Award,
  CheckCircle2,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { ClinicImage } from '../components/ClinicImage.tsx';
import { useClinic } from '../context/ClinicContext.tsx';
import { CLINIC_IMAGES } from '../data/markets.ts';

export const AboutPage: React.FC = () => {
  const { navigate, doctors, settings } = useClinic();

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="border-b border-slate-100 bg-[#0B1F3A] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-wider text-teal-300 uppercase">
            About {settings?.clinicName || 'MediCare Pro'}
          </p>
          <h1 className="mt-2 max-w-3xl font-serif text-3xl font-semibold sm:text-5xl">
            Trusted Clinical Excellence Across Every Visit
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            Designed for private medical practices, dental hospitals, and multi-specialty
            outpatient centers serving communities across Pakistan, UAE, United Kingdom, and the
            United States.
          </p>
        </div>
      </section>

      {/* Clinic Story & Suite */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <h2 className="font-serif text-3xl font-semibold text-[#0B1F3A]">
              Our Healthcare Philosophy
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              MediCare Pro brings together family physicians, restorative and cosmetic dentists,
              cardiologists, dermatologists, pediatricians, and orthopedic specialists under one
              coordinated roof. Every patient journey emphasizes calm communication, transparent
              consultation pricing, and zero-rush appointments.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              Whether visiting our {settings?.city || 'Dubai'} facility in person or connecting from
              home through online consultations, patients benefit from synchronized scheduling and
              attentive clinical follow-up.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <h3 className="text-sm font-bold text-[#0B1F3A]">Our Mission</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Deliver evidence-guided medical and dental care with clear diagnostics, gentle
                  treatment suites, and accessible scheduling.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <h3 className="text-sm font-bold text-[#0B1F3A]">Our Vision</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Set the benchmark for private international clinics where preventive health and
                  modern dentistry feel reassuring and effortless.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
              <div className="aspect-[4/3]">
                <ClinicImage
                  src={CLINIC_IMAGES.aboutSuite}
                  alt="MediCare Pro modern dental and medical examination suite"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <div className="aspect-[4/3]">
                  <ClinicImage
                    src={CLINIC_IMAGES.services.heartCheckup}
                    alt="Cardiology consultation suite"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <div className="aspect-[4/3]">
                  <ClinicImage
                    src={CLINIC_IMAGES.services.labTesting}
                    alt="Automated diagnostic lab"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Grid */}
      <section className="border-y border-slate-100 bg-slate-50/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl font-semibold text-[#0B1F3A]">
            Why Patients &amp; Families Trust Us
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: 'Hospital-Grade Sterilization',
                desc: 'Dedicated infection-control and autoclave protocols across all dental and clinical treatment rooms.',
              },
              {
                icon: HeartHandshake,
                title: 'Patient-First Communication',
                desc: 'Plain-language explanations of every diagnosis, procedure option, and estimated fee upfront.',
              },
              {
                icon: Sparkles,
                title: 'Digital Precision',
                desc: 'Digital intraoral scanning, 12-lead ECG workstations, and streamlined diagnostic lab turnarounds.',
              },
              {
                icon: Users,
                title: 'Coordinated Specialists',
                desc: `${doctors.length || 6} complementary specialties collaborating so families avoid fragmented referrals.`,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#0B1F3A]">{item.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Team Highlights & CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#0B1F3A] p-8 text-white md:flex-row md:items-center md:p-12">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-teal-300 uppercase">
              <Award className="h-4 w-4" />
              <span>Multi-Market Ready</span>
            </div>
            <h2 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
              Ready to Schedule Your Consultation?
            </h2>
            <p className="mt-2 max-w-xl text-sm text-slate-300">
              Meet our illustrative demo specialists or reserve an in-person or video appointment in
              minutes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/doctors')}
              className="rounded-lg border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              View Doctors
            </button>
            <button
              type="button"
              onClick={() => navigate('/appointments')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-500"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Book Appointment</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
