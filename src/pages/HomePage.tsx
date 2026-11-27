import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  HeartPulse,
  Mail,
  MessageCircle,
  PhoneCall,
  Shield,
  Sparkles,
  Star,
  Stethoscope,
  Video,
} from 'lucide-react';
import { ClinicImage } from '../components/ClinicImage.tsx';
import { ClinicMap } from '../components/ClinicMap.tsx';
import { buildWhatsAppUrl } from '../components/WhatsAppWidget.tsx';
import { useClinic } from '../context/ClinicContext.tsx';
import { CLINIC_IMAGES, formatFee } from '../data/markets.ts';

interface HomePageProps {
  quotaExceeded: boolean;
}

const FAQS = [
  {
    q: 'How do I book an in-person or online consultation?',
    a: 'Choose Book an Appointment, select your preferred specialist, medical service, date, and an open time slot, and submit your contact details. Slots update in real time to prevent double bookings.',
  },
  {
    q: 'Are online video consultations available across Pakistan, UAE, UK, and USA?',
    a: 'Yes. Every specialist profile supports both In-person clinic visits and Online Consultation sessions, with scheduling configured to your active regional timezone.',
  },
  {
    q: 'Can I contact the clinic desk or a doctor on WhatsApp before booking?',
    a: 'Yes. Click any WhatsApp Consultation button across doctor cards, the contact section, or the floating WhatsApp widget to send a pre-filled inquiry directly.',
  },
  {
    q: 'How do I reschedule or request cancellation for an upcoming booking?',
    a: 'Sign in to the Patient Portal with your Google account to view your upcoming appointments and submit a cancellation request directly to our clinic coordinators.',
  },
];

export const HomePage: React.FC<HomePageProps> = ({ quotaExceeded }) => {
  const { navigate, settings, doctors, services, reviews } = useClinic();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterState, setNewsletterState] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  // Review submission modal/panel
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [revName, setRevName] = useState('');
  const [revLocation, setRevLocation] = useState('');
  const [revService, setRevService] = useState('General Consultation');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revStatus, setRevStatus] = useState<'idle' | 'submitting' | 'submitted' | 'error'>('idle');
  const [revError, setRevError] = useState('');

  const featuredDoctors = doctors.filter((d) => d.featured).slice(0, 4);
  const featuredServices = services.filter((s) => s.featured).slice(0, 6);

  const currencySymbol = settings?.currencySymbol || '$';
  const exchangeRate = settings?.exchangeRateFromUsd || '1';

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterState('submitting');
    setNewsletterMsg('');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Subscription failed.');
      setNewsletterState('done');
      setNewsletterMsg(
        data.alreadyExists
          ? 'You are already subscribed to MediCare Pro health updates.'
          : 'Subscribed! Thank you for joining MediCare Pro clinic updates.'
      );
      setNewsletterEmail('');
    } catch (err: any) {
      setNewsletterState('error');
      setNewsletterMsg(err?.message || 'Could not subscribe at this moment.');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevStatus('submitting');
    setRevError('');
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientName: revName,
          patientLocation: revLocation,
          serviceName: revService,
          rating: revRating,
          comment: revComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit feedback.');
      setRevStatus('submitted');
      setRevName('');
      setRevLocation('');
      setRevComment('');
    } catch (err: any) {
      setRevStatus('error');
      setRevError(err?.message || 'Submission failed.');
    }
  };

  return (
    <div className="bg-white">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-[#0B1F3A] text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-[0.2em] text-teal-300 uppercase">
              International Medical &amp; Dental Center · {settings?.city || 'Dubai'}
            </p>
            <h1 className="mt-4 font-serif text-4xl leading-tight font-semibold tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
              Your Health, <span className="text-teal-300 italic">Our Priority</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-200">
              Professional Healthcare Services You Can Trust. Experience personalized outpatient
              medicine, modern cosmetic and restorative dentistry, and same-day diagnostics in a
              calm clinical environment.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('/appointments')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-teal-950/30 transition hover:bg-teal-500"
              >
                <CalendarCheck className="h-4 w-4" />
                <span>Book an Appointment</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/services')}
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/15"
              >
                <span>Explore Our Services</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-white/15 pt-7">
              <div>
                <p className="font-mono text-2xl font-semibold text-teal-300 tabular-nums">
                  {doctors.length || 6}
                </p>
                <p className="mt-1 text-xs text-slate-300">Specialist Departments</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-teal-300 tabular-nums">
                  {services.length || 10}
                </p>
                <p className="mt-1 text-xs text-slate-300">Medical &amp; Dental Care</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-teal-300 tabular-nums">
                  4 Markets
                </p>
                <p className="mt-1 text-xs text-slate-300">PK · UAE · UK · USA</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-slate-900 shadow-2xl">
              <div className="aspect-[16/10] w-full">
                <ClinicImage
                  src={CLINIC_IMAGES.hero}
                  alt="MediCare Pro international private clinic and dental lobby"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0B1F3A]/90 px-5 py-3.5 text-xs text-slate-200 backdrop-blur">
                <span className="inline-flex items-center gap-2">
                  <Video className="h-4 w-4 text-teal-400" />
                  <span>In-Person Suites &amp; Online Telehealth Available</span>
                </span>
                <span className="font-mono text-teal-300 tabular-nums">
                  {settings?.timezone || 'Asia/Dubai (GMT+4)'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Emergency Contact Strip */}
      <section className="border-b border-slate-200 bg-teal-50/70">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-5 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0B1F3A] text-teal-300">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#0B1F3A]">
                Urgent Medical &amp; Dental Triage Desk
              </h2>
              <p className="text-xs text-slate-600">
                {settings?.emergencyHours || '24/7 Urgent Medical & Dental Triage Desk'} ·{' '}
                {settings?.openingHours || 'Mon – Sat · 08:30 AM – 09:00 PM'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`tel:${(settings?.emergencyPhone || '+97145550911').replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#132D4E] tabular-nums"
            >
              <PhoneCall className="h-4 w-4 text-teal-300" />
              <span>Call {settings?.emergencyPhone || '+971 4 555 0911'}</span>
            </a>
            <a
              href={buildWhatsAppUrl(
                settings?.whatsappNumber || '+971505550190',
                `Urgent inquiry for ${settings?.clinicName || 'MediCare Pro'} triage desk.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-teal-700/25 bg-white px-4 py-2.5 text-xs font-semibold text-teal-800 transition hover:bg-teal-50"
            >
              <MessageCircle className="h-4 w-4 text-teal-600" />
              <span>WhatsApp Urgent Help</span>
            </a>
          </div>
        </div>
      </section>

      {/* 3. Featured Doctors */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
              Medical &amp; Dental Specialists · Illustrative Demo Profiles
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#0B1F3A] sm:text-4xl">
              Meet Our Specialist Team
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Clearly identified fictional demo practitioner profiles showcasing consultation hours,
              spoken languages, and real-time slot booking.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/doctors')}
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-teal-700 transition hover:text-teal-800"
          >
            <span>View All Doctors</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredDoctors.map((doc) => (
            <article
              key={doc.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-lg"
            >
              <div className="aspect-square overflow-hidden bg-slate-100">
                <ClinicImage
                  src={doc.imageUrl}
                  alt={doc.fullName}
                  className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs font-semibold text-teal-700">{doc.specialization}</p>
                <h3 className="mt-1 text-lg font-bold text-[#0B1F3A]">{doc.fullName}</h3>
                <p className="mt-0.5 text-xs text-slate-500">{doc.qualifications}</p>

                <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 tabular-nums">
                  <span>{doc.experienceYears} yrs experience</span>
                  <span className="text-slate-300">·</span>
                  <span className="font-semibold text-[#0B1F3A]">
                    {formatFee(doc.consultationFeeUsd, currencySymbol, exchangeRate)}
                  </span>
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Languages: {doc.languages.join(' · ')}
                </p>

                <div className="mt-auto flex items-center gap-2 pt-5">
                  <button
                    type="button"
                    onClick={() => navigate('/appointments', { doctorId: doc.id })}
                    className="flex-1 rounded-lg bg-[#0B1F3A] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#132D4E]"
                  >
                    Book Appointment
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      doc.whatsappNumber || settings?.whatsappNumber || '+971505550190',
                      `Hello, I would like to book an appointment with ${doc.fullName} (${doc.specialization}).`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Message via WhatsApp"
                    className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2.5 text-teal-700 transition hover:border-teal-300 hover:bg-teal-50"
                  >
                    <MessageCircle className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. Popular Medical Services */}
      <section className="border-y border-slate-100 bg-slate-50/80 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                Integrated Outpatient Departments
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-[#0B1F3A] sm:text-4xl">
                Popular Medical &amp; Dental Services
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/services')}
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-teal-700 transition hover:text-teal-800"
            >
              <span>Explore All {services.length || 10} Services</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((svc) => (
              <article
                key={svc.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-teal-300 hover:shadow-md"
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                  <ClinicImage
                    src={svc.imageUrl}
                    alt={svc.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-teal-700">{svc.category}</span>
                    <span className="font-mono tabular-nums">
                      {svc.durationMinutes} min · From{' '}
                      {formatFee(svc.startingFeeUsd, currencySymbol, exchangeRate)}
                    </span>
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-[#0B1F3A]">{svc.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {svc.shortDescription}
                  </p>
                  {svc.doctorName && (
                    <p className="mt-3 text-xs text-slate-500">
                      Lead Clinician: <span className="font-medium text-slate-700">{svc.doctorName}</span>
                    </p>
                  )}
                  <div className="mt-auto pt-5">
                    <button
                      type="button"
                      onClick={() =>
                        navigate('/appointments', {
                          serviceId: svc.id,
                          doctorId: svc.doctorId ?? undefined,
                        })
                      }
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-[#0B1F3A] transition hover:border-teal-600 hover:bg-[#0D9488] hover:text-white"
                    >
                      <span>Book This Service</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Why Choose Us + Clinic Statistics */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
              Why Patients Choose MediCare Pro
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#0B1F3A] sm:text-4xl">
              Clinical Precision With Attentive Care
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              Built for modern private clinics and multi-specialty dental centers serving patients
              locally and internationally with clear communication, honest fee transparency, and
              calm treatment spaces.
            </p>
            <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
              <div className="aspect-[4/3]">
                <ClinicImage
                  src={CLINIC_IMAGES.aboutSuite}
                  alt="MediCare Pro private dental and diagnostic examination room"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
            {[
              {
                icon: Shield,
                title: 'Transparent Care & Fee Clarity',
                desc: 'Upfront consultation fees displayed in your regional clinic currency with clear treatment plans.',
              },
              {
                icon: CalendarCheck,
                title: 'Zero-Overlap Slot Booking',
                desc: 'Live database slot availability prevents double bookings across all in-person and video schedules.',
              },
              {
                icon: Sparkles,
                title: 'Modern Dental & Diagnostic Tech',
                desc: 'Digital intraoral scanning, LED whitening suites, 12-lead ECG, and automated lab panels.',
              },
              {
                icon: Award,
                title: 'Multilingual Patient Support',
                desc: 'Clinicians and reception coordinators ready to support patients across PK, UAE, UK, and USA.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-teal-200"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#0B1F3A]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Clinic Statistics Bar */}
        <div className="mt-14 grid gap-6 rounded-2xl bg-[#0B1F3A] p-8 text-white sm:grid-cols-2 lg:grid-cols-4">
          {[
            { num: '10+', label: 'Medical & Dental Services' },
            { num: '15 min', label: 'Average Check-in Wait (Demo Target)' },
            { num: '4 Regions', label: 'Pakistan · UAE · UK · USA' },
            { num: '98%', label: 'Illustrative Satisfaction Benchmark' },
          ].map((stat) => (
            <div key={stat.label} className="border-white/10 sm:border-r sm:last:border-r-0 sm:pr-4">
              <p className="font-mono text-3xl font-semibold text-teal-300 tabular-nums">
                {stat.num}
              </p>
              <p className="mt-1 text-xs text-slate-300">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Patient Testimonials */}
      <section id="testimonials" className="border-y border-slate-100 bg-slate-50/80 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                Patient Feedback · Sample &amp; Admin-Approved Reviews
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-[#0B1F3A] sm:text-4xl">
                Patient Testimonials
              </h2>
              <p className="mt-2 text-xs text-slate-500">
                Sample reviews displayed below are illustrative demo entries; newly submitted reviews
                require clinic admin approval before appearing here.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowReviewForm((prev) => !prev);
                setRevStatus('idle');
              }}
              className="shrink-0 rounded-lg border border-[#0B1F3A] px-4 py-2.5 text-xs font-semibold text-[#0B1F3A] transition hover:bg-[#0B1F3A] hover:text-white"
            >
              {showReviewForm ? 'Close Review Form' : 'Write a Patient Review'}
            </button>
          </div>

          {showReviewForm && (
            <form
              onSubmit={handleReviewSubmit}
              className="mt-8 rounded-2xl border border-teal-200 bg-white p-6 shadow-sm"
            >
              <h3 className="text-base font-bold text-[#0B1F3A]">Submit Patient Feedback</h3>
              <p className="mt-1 text-xs text-slate-500">
                Reviews are moderated by our clinic coordinator before public display.
              </p>
              {revStatus === 'submitted' ? (
                <div className="mt-4 flex items-center gap-2 rounded-lg bg-teal-50 p-4 text-sm text-teal-800">
                  <CheckCircle2 className="h-5 w-5 text-teal-600" />
                  <span>Thank you! Your review has been saved and queued for admin approval.</span>
                </div>
              ) : (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Your Name</label>
                    <input
                      type="text"
                      required
                      value={revName}
                      onChange={(e) => setRevName(e.target.value)}
                      placeholder="e.g., Ayesha M."
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">City / Country</label>
                    <input
                      type="text"
                      value={revLocation}
                      onChange={(e) => setRevLocation(e.target.value)}
                      placeholder="e.g., Dubai, UAE"
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Service Visited</label>
                    <select
                      value={revService}
                      onChange={(e) => setRevService(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.title}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Rating</label>
                    <select
                      value={revRating}
                      onChange={(e) => setRevRating(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n} Stars
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700">Your Experience</label>
                    <textarea
                      required
                      rows={3}
                      value={revComment}
                      onChange={(e) => setRevComment(e.target.value)}
                      placeholder="Share how your visit or consultation went..."
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  {revStatus === 'error' && (
                    <p className="text-xs font-medium text-rose-600 sm:col-span-2">{revError}</p>
                  )}
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      disabled={revStatus === 'submitting'}
                      className="rounded-lg bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:opacity-60"
                    >
                      {revStatus === 'submitting' ? 'Submitting...' : 'Submit for Approval'}
                    </button>
                  </div>
                </div>
              )}
            </form>
          )}

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {reviews.slice(0, 4).map((rev) => (
              <article
                key={rev.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                      {rev.reviewDate}
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-slate-600">“{rev.comment}”</p>
                </div>
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="text-sm font-bold text-[#0B1F3A]">{rev.patientName}</p>
                  <p className="text-xs text-slate-500">
                    {rev.serviceName} · {rev.patientLocation}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Frequently Asked Questions */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
            Patient Guidance
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#0B1F3A]">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-10 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} className="p-5 sm:px-6">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="text-sm font-semibold text-[#0B1F3A] sm:text-base">{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                      isOpen ? 'rotate-180 text-teal-600' : ''
                    }`}
                  />
                </button>
                {isOpen && <p className="mt-3 text-sm leading-relaxed text-slate-600">{faq.a}</p>}
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. Contact & Location + Newsletter */}
      <section className="border-t border-slate-100 bg-slate-50/70 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                Visit Our Clinic
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-[#0B1F3A]">
                {settings?.city || 'Dubai'} Medical &amp; Dental Center
              </h2>
              <p className="mt-3 text-sm text-slate-600">
                {settings?.address || 'Building 42, Al Razi Street, Dubai Healthcare City'},{' '}
                {settings?.country || 'United Arab Emirates'}
              </p>
              <div className="mt-6 space-y-3 text-sm text-slate-700">
                <div className="flex items-center gap-2.5">
                  <PhoneCall className="h-4 w-4 text-teal-600" />
                  <span className="tabular-nums">
                    Reception: {settings?.primaryPhone || '+971 4 555 0190'}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-teal-600" />
                  <span>{settings?.openingHours || 'Mon – Sat · 08:30 AM – 09:00 PM'}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Stethoscope className="h-4 w-4 text-teal-600" />
                  <span>{settings?.email || 'care@medicarepro-clinic.example'}</span>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/appointments')}
                  className="rounded-lg bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
                >
                  Book Visit
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] transition hover:bg-slate-50"
                >
                  Full Contact Details
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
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

          {/* Newsletter Banner */}
          <div className="mt-14 rounded-2xl bg-[#0B1F3A] p-8 text-white sm:p-10">
            <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <h3 className="font-serif text-2xl font-semibold">
                  Preventive Health Guides &amp; Clinic Announcements
                </h3>
                <p className="mt-1.5 text-sm text-slate-300">
                  Receive seasonal dental checkup reminders, screening tips, and specialist updates.
                </p>
              </div>
              <form
                onSubmit={handleNewsletter}
                className="flex flex-col gap-2.5 sm:flex-row lg:col-span-5"
              >
                <div className="relative flex-1">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="w-full rounded-lg border border-white/15 bg-white/10 py-3 pr-4 pl-10 text-sm text-white placeholder:text-slate-400 focus:border-teal-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={newsletterState === 'submitting'}
                  className="shrink-0 rounded-lg bg-[#0D9488] px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-500 disabled:opacity-60"
                >
                  {newsletterState === 'submitting' ? 'Subscribing...' : 'Subscribe'}
                </button>
              </form>
              {newsletterMsg && (
                <p
                  className={`text-xs lg:col-span-12 ${
                    newsletterState === 'error' ? 'text-rose-300' : 'text-teal-300'
                  }`}
                >
                  {newsletterMsg}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
