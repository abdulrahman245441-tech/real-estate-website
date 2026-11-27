import { LogOut, Scale } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { PropertyCard } from '../components/PropertyCard.tsx';
import { useApp } from '../context/AppContext.tsx';
import type { Inquiry, Property, VisitRequest } from '../types.ts';

interface UserDashboardProps {
  onSelectProperty: (p: Property) => void;
  onNavigate: (path: string) => void;
}

export function UserDashboard({ onSelectProperty, onNavigate }: UserDashboardProps) {
  const {
    user,
    token,
    properties,
    favorites,
    compareIds,
    setCompareModalOpen,
    openAuthModal,
    logout,
    apiFetch,
    refreshUser,
    notify,
  } = useApp();

  const [tab, setTab] = useState<'wishlist' | 'inquiries' | 'visits' | 'profile'>('wishlist');
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [visits, setVisits] = useState<VisitRequest[]>([]);
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState(user?.city || 'Lahore');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone);
      setCity(user.city);
    }
  }, [user]);

  useEffect(() => {
    if (!token || !user) return;
    apiFetch<{ inquiries: Inquiry[] }>('/api/user/inquiries')
      .then((res) => setInquiries(res.inquiries))
      .catch(() => {});
    apiFetch<{ visits: VisitRequest[] }>('/api/user/visits')
      .then((res) => setVisits(res.visits))
      .catch(() => {});
  }, [apiFetch, token, user]);

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-serif text-3xl font-bold text-[#0B192C]">Buyer &amp; Investor Portal</h1>
        <p className="mt-3 text-sm text-slate-600">
          Sign in or register to view your saved properties, track inquiry responses, and manage scheduled tours.
        </p>
        <button
          type="button"
          onClick={() => openAuthModal('login')}
          className="mt-6 px-6 py-3 text-sm font-semibold bg-[#0B192C] text-white rounded-md cursor-pointer"
        >
          Sign In / Create Account
        </button>
      </div>
    );
  }

  const savedProperties = properties.filter((p) => favorites.includes(p.id));

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name, phone, city }),
      });
      await refreshUser();
      notify('Profile updated.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A67F17]">Client Account</p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-[#0B192C]">Welcome, {user.name}</h1>
          <p className="text-xs text-slate-500 mt-1">
            {user.email} · {user.city}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {compareIds.length > 0 && (
            <button
              type="button"
              onClick={() => setCompareModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#C59B27] text-[#0B192C] rounded-md cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5" />
              Compare ({compareIds.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              logout();
              onNavigate('/');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-md cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {[
          { id: 'wishlist', label: `Saved Wishlist (${savedProperties.length})` },
          { id: 'inquiries', label: `Inquiry History (${inquiries.length})` },
          { id: 'visits', label: `Scheduled Visits (${visits.length})` },
          { id: 'profile', label: 'Profile Settings' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-4 py-2 text-xs font-semibold rounded-md cursor-pointer ${
              tab === item.id ? 'bg-white text-[#0B192C] shadow-xs' : 'text-slate-600 hover:text-[#0B192C]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {tab === 'wishlist' && (
          <>
            {savedProperties.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
                <h2 className="font-serif text-xl font-bold text-[#0B192C]">No Saved Properties Yet</h2>
                <p className="mt-2 text-sm text-slate-500">
                  Save listings while browsing to track prices and compare options.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('/listings')}
                  className="mt-5 px-5 py-2.5 text-xs font-semibold bg-[#0B192C] text-white rounded-md cursor-pointer"
                >
                  Browse Properties
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedProperties.map((p) => (
                  <PropertyCard key={p.id} property={p} onSelect={onSelectProperty} />
                ))}
              </div>
            )}
          </>
        )}

        {tab === 'inquiries' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
            {inquiries.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                You have not submitted any property inquiries yet.
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-3 px-4 font-semibold">Subject / Property</th>
                    <th className="py-3 px-4 font-semibold">Message</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {inquiries.map((inq) => (
                    <tr key={inq.id}>
                      <td className="py-3 px-4 font-semibold text-[#0B192C]">
                        {inq.propertyTitle || 'General Advisory Inquiry'}
                      </td>
                      <td className="py-3 px-4 text-slate-600 max-w-md">{inq.message}</td>
                      <td className="py-3 px-4 capitalize font-medium text-[#A67F17]">{inq.status}</td>
                      <td className="py-3 px-4 text-right text-xs text-slate-500 tabular-nums">
                        {new Date(inq.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'visits' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
            {visits.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                No scheduled property tours found. Open any listing to book an in-person or live video tour.
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-3 px-4 font-semibold">Property</th>
                    <th className="py-3 px-4 font-semibold">Tour Type</th>
                    <th className="py-3 px-4 font-semibold">Date &amp; Time</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visits.map((v) => (
                    <tr key={v.id}>
                      <td className="py-3 px-4 font-semibold text-[#0B192C]">{v.propertyTitle}</td>
                      <td className="py-3 px-4 text-slate-600">{v.visitType}</td>
                      <td className="py-3 px-4 text-slate-700 tabular-nums">
                        {v.preferredDate} at {v.preferredTime}
                      </td>
                      <td className="py-3 px-4 capitalize font-semibold text-[#A67F17]">{v.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="bg-white rounded-xl border border-slate-200 p-6 max-w-lg space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#0B192C]">Account Profile</h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone / WhatsApp</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Primary City</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 text-xs font-semibold bg-[#0B192C] text-white rounded-md cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Update Profile'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
