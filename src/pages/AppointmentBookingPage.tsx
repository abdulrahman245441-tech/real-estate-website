import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Stethoscope,
  Video,
} from 'lucide-react';
import { ClinicImage } from '../components/ClinicImage.tsx';
import { buildWhatsAppUrl } from '../components/WhatsAppWidget.tsx';
import { useClinic } from '../context/ClinicContext.tsx';
import { COUNTRY_CODES, formatFee } from '../data/markets.ts';
import type {
  AppointmentRecord,
  AppointmentType,
  SlotAvailabilityItem,
} from '../types.ts';

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

function getDefaultDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export const AppointmentBookingPage: React.FC = () => {
  const {
    doctors,
    services,
    settings,
    currentUser,
    bookingPrefill,
    clearBookingPrefill,
    getIdToken,
    navigate,
  } = useClinic();

  const [patientName, setPatientName] = useState('');
  const [patientEmail, setPatientEmail] = useState('');
  const [countryCode, setCountryCode] = useState(settings?.defaultPhoneCode || '+971');
  const [patientPhone, setPatientPhone] = useState('');
  const [doctorId, setDoctorId] = useState<number | ''>('');
  const [serviceId, setServiceId] = useState<number | ''>('');
  const [appointmentDate, setAppointmentDate] = useState(getDefaultDateString);
  const [timeSlot, setTimeSlot] = useState('');
  const [appointmentType, setAppointmentType] = useState<AppointmentType>('In-person');
  const [notes, setNotes] = useState('');

  const [slots, setSlots] = useState<SlotAvailabilityItem[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<AppointmentRecord | null>(null);

  // Sync defaults from currentUser, clinic settings, or prefill
  useEffect(() => {
    if (currentUser) {
      setPatientName((prev) => prev || currentUser.fullName);
      setPatientEmail((prev) => prev || currentUser.email);
      setPatientPhone((prev) => prev || currentUser.phone);
      if (currentUser.countryCode) setCountryCode(currentUser.countryCode);
    }
  }, [currentUser]);

  useEffect(() => {
    if (settings?.defaultPhoneCode && !currentUser?.countryCode) {
      setCountryCode(settings.defaultPhoneCode);
    }
  }, [settings, currentUser]);

  useEffect(() => {
    if (doctors.length > 0 && !doctorId) {
      if (bookingPrefill.doctorId) {
        setDoctorId(bookingPrefill.doctorId);
      } else {
        setDoctorId(doctors[0].id);
      }
    }
    if (services.length > 0 && bookingPrefill.serviceId && !serviceId) {
      setServiceId(bookingPrefill.serviceId);
      const matchedSvc = services.find((s) => s.id === bookingPrefill.serviceId);
      if (matchedSvc?.doctorId && !bookingPrefill.doctorId) {
        setDoctorId(matchedSvc.doctorId);
      }
    }
    if (bookingPrefill.doctorId || bookingPrefill.serviceId) {
      clearBookingPrefill();
    }
  }, [doctors, services, bookingPrefill, doctorId, serviceId, clearBookingPrefill]);

  const fetchSlots = useCallback(async (docId: number, dateStr: string) => {
    setLoadingSlots(true);
    try {
      const res = await fetch(
        `/api/appointments/slots?doctorId=${docId}&date=${encodeURIComponent(dateStr)}`
      );
      if (!res.ok) throw new Error('Could not load available slots.');
      const data = await res.json();
      const loaded: SlotAvailabilityItem[] = data.slots || [];
      setSlots(loaded);
      setTimeSlot((prev) => {
        const stillFree = loaded.find((s) => s.slot === prev && s.available);
        if (stillFree) return prev;
        const firstOpen = loaded.find((s) => s.available);
        return firstOpen ? firstOpen.slot : '';
      });
    } catch {
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }, []);

  useEffect(() => {
    if (typeof doctorId === 'number' && appointmentDate) {
      fetchSlots(doctorId, appointmentDate);
    }
  }, [doctorId, appointmentDate, fetchSlots]);

  const selectedDoctor = useMemo(
    () => doctors.find((d) => d.id === doctorId) || null,
    [doctors, doctorId]
  );

  const selectedService = useMemo(
    () => services.find((s) => s.id === serviceId) || null,
    [services, serviceId]
  );

  const currencySymbol = settings?.currencySymbol || '$';
  const exchangeRate = settings?.exchangeRateFromUsd || '1';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!doctorId || !timeSlot) {
      setErrorMsg('Please select a doctor and an available appointment slot.');
      return;
    }

    setSubmitting(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          patientName,
          patientEmail,
          countryCode,
          patientPhone,
          doctorId,
          serviceId: serviceId || null,
          appointmentDate,
          timeSlot,
          appointmentType,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 409 && typeof doctorId === 'number') {
          await fetchSlots(doctorId, appointmentDate);
        }
        throw new Error(data.error || 'Failed to schedule appointment.');
      }
      setConfirmedBooking(data);
      if (typeof doctorId === 'number') {
        await fetchSlots(doctorId, appointmentDate);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not complete appointment booking.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    const waConfirmHref = buildWhatsAppUrl(
      settings?.whatsappNumber || '+971505550190',
      `Hello ${settings?.clinicName || 'MediCare Pro'}, I just booked appointment ${confirmedBooking.bookingReference} with ${confirmedBooking.doctorName} on ${confirmedBooking.appointmentDate} at ${confirmedBooking.timeSlot} (${confirmedBooking.appointmentType}).`
    );

    return (
      <div className="bg-slate-50 py-14">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <div className="rounded-2xl border border-teal-200 bg-white p-8 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-teal-600">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <div>
                <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                  Appointment Saved · Status: {confirmedBooking.status}
                </p>
                <h1 className="text-2xl font-bold text-[#0B1F3A]">
                  Booking Request Received
                </h1>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <span className="text-xs text-slate-500">Booking Reference</span>
                  <p className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                    {confirmedBooking.bookingReference}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-slate-500">Patient Name</span>
                  <p className="font-semibold text-[#0B1F3A]">{confirmedBooking.patientName}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-500">Specialist</span>
                  <p className="font-semibold text-[#0B1F3A]">{confirmedBooking.doctorName}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-500">Service</span>
                  <p className="font-semibold text-[#0B1F3A]">
                    {confirmedBooking.serviceTitle || 'General Consultation'}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-slate-500">Date &amp; Time</span>
                  <p className="font-mono font-semibold text-teal-700 tabular-nums">
                    {confirmedBooking.appointmentDate} · {confirmedBooking.timeSlot}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-slate-500">Consultation Type</span>
                  <p className="font-semibold text-[#0B1F3A]">{confirmedBooking.appointmentType}</p>
                </div>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-slate-600">
              Your slot has been reserved in our clinic schedule with status{' '}
              <strong>{confirmedBooking.status}</strong>. Our coordinator will confirm your visit
              shortly. Sign in to the Patient Portal with{' '}
              <strong>{confirmedBooking.patientEmail}</strong> to track or manage this appointment.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={waConfirmHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-teal-700"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Send via WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => navigate('/portal')}
                className="rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#132D4E]"
              >
                Open Patient Portal
              </button>
              <button
                type="button"
                onClick={() => setConfirmedBooking(null)}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Book Another Slot
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50/60 py-12 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
            Live Clinic Scheduling
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#0B1F3A] sm:text-4xl">
            Book an Appointment
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Select a specialist, treatment, and real-time open slot. Booked slots are automatically
            blocked to prevent double scheduling.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Booking Form */}
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-8"
          >
            {errorMsg && (
              <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Patient Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="Enter full name"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={patientEmail}
                  onChange={(e) => setPatientEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Phone Number with Country Code *
                </label>
                <div className="mt-1.5 flex gap-2.5">
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    aria-label="Country code"
                    className="w-40 shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    required
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder="50 555 0190"
                    className="flex-1 rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm tabular-nums focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Select Doctor *
                </label>
                <select
                  required
                  value={doctorId}
                  onChange={(e) => setDoctorId(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                >
                  {doctors.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.fullName} — {doc.specialization}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Select Medical Service
                </label>
                <select
                  value={serviceId}
                  onChange={(e) =>
                    setServiceId(e.target.value ? Number(e.target.value) : '')
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                >
                  <option value="">General Consultation / Assessment</option>
                  {services.map((svc) => (
                    <option key={svc.id} value={svc.id}>
                      {svc.title} ({formatFee(svc.startingFeeUsd, currencySymbol, exchangeRate)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Appointment Date *
                </label>
                <div className="relative mt-1.5">
                  <Calendar className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="date"
                    required
                    min={getTodayDateString()}
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 py-2.5 pr-3 pl-9 font-mono text-sm tabular-nums focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Appointment Type *
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {(['In-person', 'Online Consultation'] as AppointmentType[]).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setAppointmentType(type)}
                      className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-xs font-semibold transition ${
                        appointmentType === type
                          ? 'border-teal-600 bg-teal-50 text-teal-800'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {type === 'Online Consultation' ? (
                        <Video className="h-3.5 w-3.5" />
                      ) : (
                        <MapPin className="h-3.5 w-3.5" />
                      )}
                      <span>{type}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Real-time Available Slots */}
              <div className="sm:col-span-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-700">
                    Available Time Slots ({settings?.timezone || 'Local Clinic Time'}) *
                  </label>
                  {loadingSlots && (
                    <span className="text-xs text-teal-600">Checking live availability...</span>
                  )}
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                  {slots.map((item) => {
                    const selected = timeSlot === item.slot && item.available;
                    return (
                      <button
                        key={item.slot}
                        type="button"
                        disabled={!item.available}
                        onClick={() => setTimeSlot(item.slot)}
                        className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 font-mono text-xs font-medium transition tabular-nums ${
                          !item.available
                            ? 'cursor-not-allowed border-slate-100 bg-slate-100 text-slate-400 line-through'
                            : selected
                              ? 'border-[#0D9488] bg-[#0D9488] text-white shadow-sm'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-teal-400 hover:bg-teal-50'
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5" />
                        <span>{item.available ? item.slot : `${item.slot} (Booked)`}</span>
                      </button>
                    );
                  })}
                </div>
                {!loadingSlots && slots.length > 0 && slots.every((s) => !s.available) && (
                  <p className="mt-2 text-xs text-amber-700">
                    All slots for this date are booked. Please choose another date or doctor.
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Optional Notes / Symptoms
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Briefly describe the reason for your visit (avoid entering sensitive records in demo mode)."
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
              <p className="text-xs text-slate-500">
                Appointments start with <strong>Pending</strong> status until confirmed by the
                clinic coordinator.
              </p>
              <button
                type="submit"
                disabled={submitting || !timeSlot}
                className="rounded-lg bg-[#0D9488] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Submitting Booking...' : 'Submit Appointment'}
              </button>
            </div>
          </form>

          {/* Doctor Summary Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            {selectedDoctor && (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center gap-4 border-b border-slate-100 p-5">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    <ClinicImage
                      src={selectedDoctor.imageUrl}
                      alt={selectedDoctor.fullName}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-teal-700">
                      {selectedDoctor.specialization}
                    </p>
                    <h2 className="text-base font-bold text-[#0B1F3A]">
                      {selectedDoctor.fullName}
                    </h2>
                    <p className="text-xs text-slate-500">{selectedDoctor.qualifications}</p>
                  </div>
                </div>
                <div className="space-y-3 p-5 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Consultation Fee</span>
                    <span className="font-mono font-bold text-[#0B1F3A] tabular-nums">
                      {formatFee(selectedDoctor.consultationFeeUsd, currencySymbol, exchangeRate)}
                    </span>
                  </div>
                  {selectedService && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Selected Treatment</span>
                      <span className="font-semibold text-teal-700">{selectedService.title}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Schedule</span>
                    <span className="text-xs font-medium text-slate-700">
                      {selectedDoctor.availabilityDays}
                    </span>
                  </div>
                  <div className="pt-2">
                    <a
                      href={buildWhatsAppUrl(
                        selectedDoctor.whatsappNumber || settings?.whatsappNumber || '+971505550190',
                        `Hello, I have a question before booking with ${selectedDoctor.fullName} (${selectedDoctor.specialization}).`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-[#0B1F3A] transition hover:border-teal-400 hover:bg-teal-50"
                    >
                      <MessageCircle className="h-4 w-4 text-teal-600" />
                      <span>Ask Doctor Desk on WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-2xl bg-[#0B1F3A] p-6 text-white">
              <div className="flex items-center gap-2.5 text-teal-300">
                <Stethoscope className="h-5 w-5" />
                <h3 className="text-sm font-bold">Need Urgent Assistance?</h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                For acute dental pain, urgent pediatric symptoms, or immediate scheduling assistance,
                reach our clinic desk directly.
              </p>
              <p className="mt-4 font-mono text-sm font-semibold text-teal-300 tabular-nums">
                {settings?.emergencyPhone || '+971 4 555 0911'}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
