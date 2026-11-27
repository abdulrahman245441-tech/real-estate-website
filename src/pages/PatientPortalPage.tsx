import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  LogIn,
  Save,
  User,
  XCircle,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext.tsx';
import { COUNTRY_CODES } from '../data/markets.ts';
import type { AppointmentRecord } from '../types.ts';

export const PatientPortalPage: React.FC = () => {
  const {
    currentUser,
    authLoading,
    authError,
    signInWithGoogle,
    getIdToken,
    refreshPortalUser,
    navigate,
  } = useClinic();

  const [tab, setTab] = useState<'appointments' | 'profile'>('appointments');
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [loadingAppts, setLoadingAppts] = useState(false);

  // Profile fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('+971');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('');
  const [city, setCity] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState('');

  // Cancellation request modal state
  const [cancelTarget, setCancelTarget] = useState<AppointmentRecord | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [submittingCancel, setSubmittingCancel] = useState(false);

  const loadAppointments = useCallback(async () => {
    const token = await getIdToken();
    if (!token) return;
    setLoadingAppts(true);
    try {
      const res = await fetch('/api/portal/appointments', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setAppointments(await res.json());
      }
    } finally {
      setLoadingAppts(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    if (currentUser) {
      setFullName(currentUser.fullName || '');
      setPhone(currentUser.phone || '');
      setCountryCode(currentUser.countryCode || '+971');
      setDateOfBirth(currentUser.dateOfBirth || '');
      setGender(currentUser.gender || '');
      setCity(currentUser.city || '');
      loadAppointments();
    }
  }, [currentUser, loadAppointments]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = await getIdToken();
    if (!token) return;
    setSavingProfile(true);
    setProfileNotice('');
    try {
      const res = await fetch('/api/portal/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName,
          phone,
          countryCode,
          dateOfBirth,
          gender,
          city,
        }),
      });
      if (!res.ok) throw new Error('Failed to update profile.');
      await refreshPortalUser();
      setProfileNotice('Personal profile saved.');
    } catch {
      setProfileNotice('Could not update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleRequestCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelTarget) return;
    const token = await getIdToken();
    if (!token) return;
    setSubmittingCancel(true);
    try {
      const res = await fetch(`/api/portal/appointments/${cancelTarget.id}/cancel-request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ reason: cancelReason }),
      });
      if (res.ok) {
        setCancelTarget(null);
        setCancelReason('');
        await loadAppointments();
      }
    } finally {
      setSubmittingCancel(false);
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center text-sm text-slate-500">
        Verifying patient session...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="bg-slate-50 py-16">
        <div className="mx-auto max-w-lg px-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <User className="h-6 w-6" />
            </div>
            <h1 className="mt-4 font-serif text-2xl font-semibold text-[#0B1F3A]">
              MediCare Pro Patient Portal
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Sign in with your Google account to manage your personal contact details, review
              upcoming and past appointments, and submit cancellation requests.
            </p>
            {authError && (
              <p className="mt-4 rounded-lg bg-rose-50 p-3 text-xs text-rose-700">{authError}</p>
            )}
            <button
              type="button"
              onClick={() => signInWithGoogle()}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#132D4E]"
            >
              <LogIn className="h-4 w-4 text-teal-300" />
              <span>Sign In with Google</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50/60 py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
              Patient Account · {currentUser.email}
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-[#0B1F3A]">
              Welcome, {currentUser.fullName}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => navigate('/appointments')}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-teal-700"
          >
            <CalendarPlus className="h-4 w-4" />
            <span>Book New Appointment</span>
          </button>
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <p>
            <strong>Demo Environment Notice:</strong> This portal demonstrates appointment
            scheduling and contact profiles only. Please do not upload or enter sensitive medical
            records.
          </p>
        </div>

        {/* Tabs */}
        <div className="mt-6 flex gap-2 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setTab('appointments')}
            className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              tab === 'appointments'
                ? 'border-teal-600 text-[#0B1F3A]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            My Appointments ({appointments.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('profile')}
            className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              tab === 'profile'
                ? 'border-teal-600 text-[#0B1F3A]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Personal Information
          </button>
        </div>

        {tab === 'appointments' ? (
          <div className="mt-6 space-y-4">
            {loadingAppts ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                Loading your appointments...
              </div>
            ) : appointments.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                <p className="text-sm text-slate-600">
                  No appointments are linked to your account yet.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/appointments')}
                  className="mt-4 rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white"
                >
                  Schedule Your First Visit
                </button>
              </div>
            ) : (
              appointments.map((appt) => (
                <div
                  key={appt.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5 text-xs">
                      <span className="font-mono font-semibold text-slate-500 tabular-nums">
                        {appt.bookingReference}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 font-semibold ${
                          appt.status === 'Confirmed'
                            ? 'bg-teal-50 text-teal-700'
                            : appt.status === 'Cancelled'
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {appt.status}
                      </span>
                      {appt.cancellationRequested && appt.status !== 'Cancelled' && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                          Cancellation Requested
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-[#0B1F3A]">
                      {appt.serviceTitle || 'Consultation'} with {appt.doctorName}
                    </h3>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-teal-600" />
                        {appt.appointmentDate}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-teal-600" />
                        {appt.timeSlot}
                      </span>
                      <span>{appt.appointmentType}</span>
                    </div>
                  </div>

                  {appt.status !== 'Cancelled' && !appt.cancellationRequested && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(appt)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                    >
                      <XCircle className="h-4 w-4" />
                      <span>Request Cancellation</span>
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        ) : (
          <form
            onSubmit={handleSaveProfile}
            className="mt-6 max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-lg font-bold text-[#0B1F3A]">Personal Contact Profile</h2>
            {profileNotice && (
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-teal-50 p-3 text-xs font-medium text-teal-800">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                <span>{profileNotice}</span>
              </div>
            )}
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g., Dubai"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">Phone Number</label>
                <div className="mt-1 flex gap-2">
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="w-36 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Date of Birth</label>
                <input
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="">Prefer not to say</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div className="mt-6">
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#132D4E]"
              >
                <Save className="h-4 w-4" />
                <span>{savingProfile ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Cancellation Modal */}
        {cancelTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <form
              onSubmit={handleRequestCancel}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            >
              <h3 className="text-lg font-bold text-[#0B1F3A]">Request Cancellation</h3>
              <p className="mt-1 text-xs text-slate-600">
                Booking {cancelTarget.bookingReference} · {cancelTarget.appointmentDate} at{' '}
                {cancelTarget.timeSlot}
              </p>
              <textarea
                rows={3}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Optional reason or preferred reschedule window..."
                className="mt-4 w-full rounded-lg border border-slate-200 p-3 text-sm focus:border-teal-600 focus:outline-none"
              />
              <div className="mt-5 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setCancelTarget(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Keep Appointment
                </button>
                <button
                  type="submit"
                  disabled={submittingCancel}
                  className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  {submittingCancel ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
