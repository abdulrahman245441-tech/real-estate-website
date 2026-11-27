import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Calendar,
  Check,
  Globe,
  LogIn,
  Plus,
  Save,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext.tsx';
import { CLINIC_IMAGES, MARKET_PRESETS } from '../data/markets.ts';
import type {
  AdminOverviewStats,
  AppointmentRecord,
  AppointmentStatus,
  ClinicSettings,
  ContactMessageRecord,
  DoctorProfile,
  MarketCode,
  MedicalService,
  PatientReview,
  UserAccount,
} from '../types.ts';

type AdminTab =
  | 'overview'
  | 'appointments'
  | 'doctors'
  | 'services'
  | 'reviews'
  | 'patients'
  | 'settings';

export const AdminDashboardPage: React.FC = () => {
  const { currentUser, authLoading, signInWithGoogle, getIdToken, refreshBootstrap } =
    useClinic();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [services, setServices] = useState<MedicalService[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [reviews, setReviews] = useState<PatientReview[]>([]);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [settingsForm, setSettingsForm] = useState<ClinicSettings | null>(null);

  const [apptFilter, setApptFilter] = useState<string>('All');

  // New Doctor Form
  const [showDocForm, setShowDocForm] = useState(false);
  const [docForm, setDocForm] = useState({
    fullName: '',
    specialization: 'General Physician',
    qualifications: 'MBBS (Demo Profile)',
    experienceYears: 8,
    bio: 'Fictional demo clinician profile.',
    languages: 'English, Arabic',
    availabilityDays: 'Mon – Fri · 09:00 AM – 05:00 PM',
    consultationFeeUsd: 90,
    whatsappNumber: '+971505550190',
    imageUrl: CLINIC_IMAGES.doctors.physician,
    featured: true,
  });

  // New Service Form
  const [showSvcForm, setShowSvcForm] = useState(false);
  const [svcForm, setSvcForm] = useState({
    title: '',
    category: 'Medical',
    shortDescription: '',
    description: '',
    benefits: 'Clinician evaluation\nTransparent consultation pricing',
    durationMinutes: 30,
    startingFeeUsd: 85,
    doctorId: '',
    imageUrl: CLINIC_IMAGES.aboutSuite,
    featured: true,
  });

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadOverview = useCallback(async () => {
    const token = await getIdToken();
    if (!token) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to load admin overview.');
      }
      const data = await res.json();
      setStats(data.stats);
      setDoctors(data.doctors || []);
      setServices(data.services || []);
      setAppointments(data.appointments || []);
      setUsers(data.users || []);
      setReviews(data.reviews || []);
      setMessages(data.messages || []);
      setSettingsForm(data.settings || null);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    if (currentUser?.role === 'admin') {
      loadOverview();
    }
  }, [currentUser, loadOverview]);

  const handleImageUpload = async (
    file: File,
    onDone: (uploadedUrl: string) => void
  ) => {
    const token = await getIdToken();
    if (!token) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      const res = await fetch('/api/uploads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ dataUrl }),
      });
      if (res.ok) {
        const data = await res.json();
        onDone(data.url);
        notify('Image uploaded successfully.');
      } else {
        const err = await res.json().catch(() => ({}));
        setErrorMsg(err.error || 'Image upload failed.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAppointmentStatus = async (id: number, status: AppointmentStatus) => {
    const token = await getIdToken();
    if (!token) return;
    const res = await fetch(`/api/admin/appointments/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify(`Appointment updated to ${status}.`);
      await loadOverview();
    }
  };

  const handleCreateDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = await getIdToken();
    if (!token) return;
    const res = await fetch('/api/admin/doctors', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        ...docForm,
        languages: docForm.languages
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    });
    if (res.ok) {
      setShowDocForm(false);
      setDocForm({ ...docForm, fullName: '' });
      notify('Doctor profile added.');
      await Promise.all([loadOverview(), refreshBootstrap()]);
    }
  };

  const handleDeleteDoctor = async (id: number) => {
    const token = await getIdToken();
    if (!token) return;
    const res = await fetch(`/api/admin/doctors/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      notify('Doctor profile deleted.');
      await Promise.all([loadOverview(), refreshBootstrap()]);
    }
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = await getIdToken();
    if (!token) return;
    const res = await fetch('/api/admin/services', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        ...svcForm,
        doctorId: svcForm.doctorId ? Number(svcForm.doctorId) : null,
        benefits: svcForm.benefits
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    });
    if (res.ok) {
      setShowSvcForm(false);
      setSvcForm({ ...svcForm, title: '', shortDescription: '', description: '' });
      notify('Medical service added.');
      await Promise.all([loadOverview(), refreshBootstrap()]);
    }
  };

  const handleDeleteService = async (id: number) => {
    const token = await getIdToken();
    if (!token) return;
    const res = await fetch(`/api/admin/services/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      notify('Medical service deleted.');
      await Promise.all([loadOverview(), refreshBootstrap()]);
    }
  };

  const handleReviewModerate = async (
    id: number,
    status: 'approved' | 'rejected'
  ) => {
    const token = await getIdToken();
    if (!token) return;
    const res = await fetch(`/api/admin/reviews/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify(`Review ${status}.`);
      await Promise.all([loadOverview(), refreshBootstrap()]);
    }
  };

  const handleRoleChange = async (id: number, role: 'patient' | 'admin') => {
    const token = await getIdToken();
    if (!token) return;
    const res = await fetch(`/api/admin/users/${id}/role`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ role }),
    });
    if (res.ok) {
      notify(`User role updated to ${role}.`);
      await loadOverview();
    }
  };

  const handleApplyPreset = async (market: MarketCode) => {
    const token = await getIdToken();
    if (!token) return;
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ applyMarketPreset: market }),
    });
    if (res.ok) {
      notify(`Switched clinic region preset to ${MARKET_PRESETS[market].label}.`);
      await Promise.all([loadOverview(), refreshBootstrap()]);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;
    const token = await getIdToken();
    if (!token) return;
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(settingsForm),
    });
    if (res.ok) {
      notify('Clinic settings saved.');
      await Promise.all([loadOverview(), refreshBootstrap()]);
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center text-sm text-slate-500">
        Checking administrator permissions...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="bg-slate-50 py-16">
        <div className="mx-auto max-w-md px-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <ShieldCheck className="mx-auto h-10 w-10 text-[#0B1F3A]" />
            <h1 className="mt-4 font-serif text-2xl font-semibold text-[#0B1F3A]">
              Clinic Admin Dashboard
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Sign in with an authorized clinic administrator Google account to manage doctors,
              services, appointments, reviews, and regional clinic settings.
            </p>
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

  if (currentUser.role !== 'admin') {
    return (
      <div className="bg-slate-50 py-16">
        <div className="mx-auto max-w-lg px-4">
          <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
            <ShieldAlert className="mx-auto h-10 w-10 text-rose-600" />
            <h1 className="mt-4 text-xl font-bold text-[#0B1F3A]">Administrator Access Required</h1>
            <p className="mt-2 text-sm text-slate-600">
              Signed in as <strong>{currentUser.email}</strong> (role: patient). Only clinic
              administrators can access management controls.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const filteredAppointments = appointments.filter((a) => {
    if (apptFilter === 'All') return true;
    if (apptFilter === 'CancellationRequested') return a.cancellationRequested;
    return a.status === apptFilter;
  });

  const maxSvcCount = Math.max(
    1,
    ...(stats?.serviceBreakdown.map((s) => s.count) || [1])
  );
  const maxTrendTotal = Math.max(
    1,
    ...(stats?.monthlyTrend.map((m) => m.total) || [1])
  );

  return (
    <div className="bg-slate-50/70 py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
              Clinic Operations · Admin Role Verified
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-[#0B1F3A]">
              MediCare Pro Admin Dashboard
            </h1>
          </div>
          {toast && (
            <div className="rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-medium text-teal-300 shadow">
              {toast}
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {errorMsg}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-1.5 border-b border-slate-200 pb-2">
          {(
            [
              ['overview', 'Overview & Analytics'],
              ['appointments', `Appointments (${appointments.length})`],
              ['doctors', `Doctors (${doctors.length})`],
              ['services', `Services (${services.length})`],
              ['reviews', `Reviews (${reviews.length})`],
              ['patients', `Patients (${users.length})`],
              ['settings', 'Clinic & Region Settings'],
            ] as [AdminTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                tab === id
                  ? 'bg-[#0B1F3A] text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {loading && !stats ? (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            Loading clinic operations data...
          </div>
        ) : null}

        {/* 1. OVERVIEW */}
        {tab === 'overview' && stats && (
          <div className="mt-6 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Total Appointments', value: stats.totalAppointments, tone: 'text-[#0B1F3A]' },
                { label: 'Pending Approvals', value: stats.pendingAppointments, tone: 'text-amber-600' },
                { label: 'Confirmed Bookings', value: stats.confirmedAppointments, tone: 'text-teal-700' },
                { label: 'Cancelled Bookings', value: stats.cancelledAppointments, tone: 'text-rose-600' },
                { label: 'Active Doctors', value: stats.totalDoctors, tone: 'text-[#0B1F3A]' },
                { label: 'Medical Services', value: stats.totalServices, tone: 'text-[#0B1F3A]' },
                { label: 'Registered Patients', value: stats.totalPatients, tone: 'text-teal-700' },
                { label: 'Pending Reviews', value: stats.pendingReviews, tone: 'text-amber-600' },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                  <p className={`mt-2 font-mono text-3xl font-bold tabular-nums ${kpi.tone}`}>
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Analytics Charts */}
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0B1F3A]">
                  <BarChart3 className="h-4 w-4 text-teal-600" />
                  <span>Appointment Volume by Date</span>
                </div>
                <div className="mt-6 flex h-44 items-end gap-4">
                  {stats.monthlyTrend.map((m) => (
                    <div key={m.label} className="flex flex-1 flex-col items-center gap-2">
                      <div className="flex h-32 w-full max-w-[44px] items-end gap-1">
                        <div
                          className="flex-1 rounded-t bg-[#0B1F3A]/25"
                          style={{ height: `${Math.max(12, (m.total / maxTrendTotal) * 100)}%` }}
                          title={`Total: ${m.total}`}
                        />
                        <div
                          className="flex-1 rounded-t bg-[#0D9488]"
                          style={{
                            height: `${Math.max(8, (m.confirmed / maxTrendTotal) * 100)}%`,
                          }}
                          title={`Confirmed: ${m.confirmed}`}
                        />
                      </div>
                      <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                        {m.label.slice(5)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-5 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded bg-[#0B1F3A]/25" /> Total
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded bg-[#0D9488]" /> Confirmed
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0B1F3A]">
                  <Stethoscope className="h-4 w-4 text-teal-600" />
                  <span>Top Booked Services</span>
                </div>
                <div className="mt-5 space-y-3.5">
                  {stats.serviceBreakdown.map((item) => (
                    <div key={item.label}>
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-slate-700">{item.label}</span>
                        <span className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                          {item.count}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[#0D9488]"
                          style={{ width: `${(item.count / maxSvcCount) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Contact Inquiries */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-sm font-bold text-[#0B1F3A]">
                Recent Contact Desk Messages ({messages.length})
              </h2>
              {messages.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500">No contact messages submitted yet.</p>
              ) : (
                <div className="mt-4 divide-y divide-slate-100">
                  {messages.slice(0, 5).map((m) => (
                    <div key={m.id} className="py-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#0B1F3A]">
                          {m.fullName} · {m.subject}
                        </span>
                        <span className="font-mono text-slate-400">
                          {m.createdAt.slice(0, 10)}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-600">{m.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. APPOINTMENTS */}
        {tab === 'appointments' && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap gap-2">
              {['All', 'Pending', 'Confirmed', 'Cancelled', 'CancellationRequested'].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setApptFilter(f)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    apptFilter === f
                      ? 'bg-[#0D9488] text-white'
                      : 'border border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {f === 'CancellationRequested' ? 'Cancellation Requests' : f}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Ref</th>
                    <th className="px-4 py-3">Patient</th>
                    <th className="px-4 py-3">Doctor &amp; Service</th>
                    <th className="px-4 py-3">Schedule</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAppointments.map((a) => (
                    <tr key={a.id}>
                      <td className="px-4 py-3.5 font-mono font-semibold text-[#0B1F3A] tabular-nums">
                        {a.bookingReference}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#0B1F3A]">{a.patientName}</p>
                        <p className="text-slate-500">
                          {a.patientEmail} · {a.countryCode} {a.patientPhone}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-800">{a.doctorName}</p>
                        <p className="text-slate-500">
                          {a.serviceTitle} ({a.appointmentType})
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-mono tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-teal-600" />
                          {a.appointmentDate} · {a.timeSlot}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`rounded-md px-2 py-0.5 font-semibold ${
                            a.status === 'Confirmed'
                              ? 'bg-teal-50 text-teal-700'
                              : a.status === 'Cancelled'
                                ? 'bg-rose-50 text-rose-700'
                                : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {a.status}
                        </span>
                        {a.cancellationRequested && (
                          <p className="mt-1 text-[11px] font-medium text-rose-600">
                            Cancel req: {a.cancellationReason}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          {a.status !== 'Confirmed' && (
                            <button
                              type="button"
                              onClick={() => handleAppointmentStatus(a.id, 'Confirmed')}
                              className="inline-flex items-center gap-1 rounded bg-teal-600 px-2.5 py-1 font-semibold text-white hover:bg-teal-700"
                            >
                              <Check className="h-3 w-3" /> Confirm
                            </button>
                          )}
                          {a.status !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() => handleAppointmentStatus(a.id, 'Cancelled')}
                              className="inline-flex items-center gap-1 rounded border border-rose-200 px-2.5 py-1 font-semibold text-rose-700 hover:bg-rose-50"
                            >
                              <X className="h-3 w-3" /> Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. DOCTORS */}
        {tab === 'doctors' && (
          <div className="mt-6 space-y-5">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowDocForm((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4" />
                <span>{showDocForm ? 'Close Form' : 'Add Doctor Profile'}</span>
              </button>
            </div>

            {showDocForm && (
              <form
                onSubmit={handleCreateDoctor}
                className="grid gap-4 rounded-2xl border border-teal-200 bg-white p-6 sm:grid-cols-2"
              >
                <input
                  type="text"
                  required
                  placeholder="Full Name (e.g., Dr. Samiya Khan)"
                  value={docForm.fullName}
                  onChange={(e) => setDocForm({ ...docForm, fullName: e.target.value })}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Specialization"
                  value={docForm.specialization}
                  onChange={(e) => setDocForm({ ...docForm, specialization: e.target.value })}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Qualifications (Demo)"
                  value={docForm.qualifications}
                  onChange={(e) => setDocForm({ ...docForm, qualifications: e.target.value })}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  min={1}
                  placeholder="Consultation Fee (USD)"
                  value={docForm.consultationFeeUsd}
                  onChange={(e) =>
                    setDocForm({ ...docForm, consultationFeeUsd: Number(e.target.value) })
                  }
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Languages (comma-separated)"
                  value={docForm.languages}
                  onChange={(e) => setDocForm({ ...docForm, languages: e.target.value })}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-xs text-slate-600">
                  <Upload className="h-4 w-4 text-teal-600" />
                  <span>Upload Doctor Photo (Optional)</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleImageUpload(f, (url) => setDocForm({ ...docForm, imageUrl: url }));
                    }}
                  />
                </label>
                <textarea
                  rows={2}
                  placeholder="Short Bio"
                  value={docForm.bio}
                  onChange={(e) => setDocForm({ ...docForm, bio: e.target.value })}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm sm:col-span-2"
                />
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-xs font-semibold text-white"
                  >
                    Save Doctor Profile
                  </button>
                </div>
              </form>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              {doctors.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div>
                    <p className="text-xs font-semibold text-teal-700">{d.specialization}</p>
                    <h3 className="text-base font-bold text-[#0B1F3A]">{d.fullName}</h3>
                    <p className="text-xs text-slate-500">
                      {d.qualifications} · ${d.consultationFeeUsd} USD
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteDoctor(d.id)}
                    className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                    title="Delete Doctor"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. SERVICES */}
        {tab === 'services' && (
          <div className="mt-6 space-y-5">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowSvcForm((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4" />
                <span>{showSvcForm ? 'Close Form' : 'Add Medical Service'}</span>
              </button>
            </div>

            {showSvcForm && (
              <form
                onSubmit={handleCreateService}
                className="grid gap-4 rounded-2xl border border-teal-200 bg-white p-6 sm:grid-cols-2"
              >
                <input
                  type="text"
                  required
                  placeholder="Service Title"
                  value={svcForm.title}
                  onChange={(e) => setSvcForm({ ...svcForm, title: e.target.value })}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
                <select
                  value={svcForm.category}
                  onChange={(e) => setSvcForm({ ...svcForm, category: e.target.value })}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="Medical">Medical</option>
                  <option value="Dental">Dental</option>
                  <option value="Diagnostics">Diagnostics</option>
                  <option value="Preventive">Preventive</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Short Summary"
                  value={svcForm.shortDescription}
                  onChange={(e) => setSvcForm({ ...svcForm, shortDescription: e.target.value })}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm sm:col-span-2"
                />
                <input
                  type="number"
                  min={10}
                  placeholder="Starting Fee (USD)"
                  value={svcForm.startingFeeUsd}
                  onChange={(e) =>
                    setSvcForm({ ...svcForm, startingFeeUsd: Number(e.target.value) })
                  }
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
                <select
                  value={svcForm.doctorId}
                  onChange={(e) => setSvcForm({ ...svcForm, doctorId: e.target.value })}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="">Assign Lead Doctor (Optional)</option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.fullName}
                    </option>
                  ))}
                </select>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-xs font-semibold text-white"
                  >
                    Save Service
                  </button>
                </div>
              </form>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              {services.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div>
                    <p className="text-xs font-semibold text-teal-700">{s.category}</p>
                    <h3 className="text-base font-bold text-[#0B1F3A]">{s.title}</h3>
                    <p className="text-xs text-slate-500">
                      ${s.startingFeeUsd} USD · {s.durationMinutes} min · {s.doctorName || 'Unassigned'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteService(s.id)}
                    className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                    title="Delete Service"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. REVIEWS */}
        {tab === 'reviews' && (
          <div className="mt-6 space-y-4">
            {reviews.map((r) => (
              <div
                key={r.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-[#0B1F3A]">{r.patientName}</span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-600">{r.serviceName}</span>
                    <span
                      className={`rounded px-2 py-0.5 font-semibold uppercase ${
                        r.status === 'approved'
                          ? 'bg-teal-50 text-teal-700'
                          : r.status === 'rejected'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-700">“{r.comment}”</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {r.status !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => handleReviewModerate(r.id, 'approved')}
                      className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Approve
                    </button>
                  )}
                  {r.status !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => handleReviewModerate(r.id, 'rejected')}
                      className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700"
                    >
                      Reject
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 6. PATIENTS */}
        {tab === 'patients' && (
          <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Manage Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-semibold text-[#0B1F3A]">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-teal-600" />
                        <span>{u.fullName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{u.email}</td>
                    <td className="px-4 py-3 font-mono text-slate-600 tabular-nums">
                      {u.phone ? `${u.countryCode} ${u.phone}` : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-0.5 font-semibold uppercase ${
                          u.role === 'admin'
                            ? 'bg-[#0B1F3A] text-teal-300'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() =>
                          handleRoleChange(u.id, u.role === 'admin' ? 'patient' : 'admin')
                        }
                        className="rounded border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Switch to {u.role === 'admin' ? 'patient' : 'admin'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 7. SETTINGS */}
        {tab === 'settings' && settingsForm && (
          <div className="mt-6 space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0B1F3A]">
                <Globe className="h-4 w-4 text-teal-600" />
                <span>Quick International Market Presets</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Instantly configure clinic currency, phone country code, timezone, address, and map
                coordinates for your target country.
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {Object.values(MARKET_PRESETS).map((m) => (
                  <button
                    key={m.code}
                    type="button"
                    onClick={() => handleApplyPreset(m.code)}
                    className={`rounded-lg border px-4 py-2 text-xs font-semibold transition ${
                      settingsForm.activeMarket === m.code
                        ? 'border-teal-600 bg-teal-50 text-teal-800'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {m.label} ({m.currencyCode})
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleSaveSettings}
              className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:grid-cols-2"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700">Clinic Name</label>
                <input
                  type="text"
                  value={settingsForm.clinicName}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, clinicName: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  WhatsApp Number (Global Widget &amp; Inquiries)
                </label>
                <input
                  type="text"
                  value={settingsForm.whatsappNumber}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Primary Phone</label>
                <input
                  type="text"
                  value={settingsForm.primaryPhone}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, primaryPhone: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Emergency Phone
                </label>
                <input
                  type="text"
                  value={settingsForm.emergencyPhone}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, emergencyPhone: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Currency Symbol &amp; Code
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    value={settingsForm.currencySymbol}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, currencySymbol: e.target.value })
                    }
                    className="w-24 rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={settingsForm.currencyCode}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, currencyCode: e.target.value })
                    }
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Timezone</label>
                <input
                  type="text"
                  value={settingsForm.timezone}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, timezone: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Clinic Street Address
                </label>
                <input
                  type="text"
                  value={settingsForm.address}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, address: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">Opening Hours</label>
                <input
                  type="text"
                  value={settingsForm.openingHours}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, openingHours: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#132D4E]"
                >
                  <Save className="h-4 w-4" />
                  <span>Save Clinic Settings</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
