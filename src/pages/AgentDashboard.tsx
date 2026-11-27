import { Edit3, LogOut, Plus, Trash2 } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { PropertyFormModal } from '../components/PropertyFormModal.tsx';
import { useApp } from '../context/AppContext.tsx';
import { formatPrice } from '../data/seedData.ts';
import type { Inquiry, Property, VisitRequest } from '../types.ts';

interface AgentDashboardProps {
  onNavigate: (path: string) => void;
  onSelectProperty: (p: Property) => void;
}

export function AgentDashboard({ onNavigate, onSelectProperty }: AgentDashboardProps) {
  const { user, agentProfile, currency, openAuthModal, demoLogin, logout, apiFetch, refreshMarketData, refreshUser, notify } =
    useApp();

  const [tab, setTab] = useState<'listings' | 'inquiries' | 'visits' | 'profile'>('listings');
  const [myProperties, setMyProperties] = useState<Property[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [visits, setVisits] = useState<VisitRequest[]>([]);
  const [loading, setLoading] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);

  // Agent profile form
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [title, setTitle] = useState('');
  const [agencyName, setAgencyName] = useState('');
  const [bio, setBio] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone);
      setCity(user.city);
    }
    if (agentProfile) {
      setTitle(agentProfile.title);
      setAgencyName(agentProfile.agencyName);
      setBio(agentProfile.bio);
    }
  }, [user, agentProfile]);

  const loadDashboard = useCallback(async () => {
    if (!user || (user.role !== 'agent' && user.role !== 'admin')) return;
    setLoading(true);
    try {
      const [pRes, iRes, vRes] = await Promise.all([
        apiFetch<{ properties: Property[] }>('/api/agent/properties'),
        apiFetch<{ inquiries: Inquiry[] }>('/api/agent/inquiries'),
        apiFetch<{ visits: VisitRequest[] }>('/api/agent/visits'),
      ]);
      setMyProperties(pRes.properties);
      setInquiries(iRes.inquiries);
      setVisits(vRes.visits);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to load agent workspace.', 'error');
    } finally {
      setLoading(false);
    }
  }, [apiFetch, notify, user]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (!user || (user.role !== 'agent' && user.role !== 'admin')) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#A67F17]">Agent &amp; Dealer Workspace</p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#0B192C]">Partner Portal Sign In Required</h1>
        <p className="mt-3 text-sm text-slate-600">
          Sign in with a registered Agent account or launch the Demo Agent workspace to publish listings and manage leads.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => openAuthModal('register')}
            className="px-5 py-2.5 text-sm font-semibold bg-[#0B192C] text-white rounded-md cursor-pointer"
          >
            Register / Sign In
          </button>
          <button
            type="button"
            onClick={() => demoLogin('agent')}
            className="px-5 py-2.5 text-sm font-semibold bg-[#C59B27] text-[#0B192C] rounded-md cursor-pointer"
          >
            Enter Demo Agent Portal
          </button>
        </div>
      </div>
    );
  }

  const handleStatusChange = async (prop: Property, availabilityStatus: Property['availabilityStatus']) => {
    try {
      await apiFetch(`/api/properties/${prop.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ availabilityStatus }),
      });
      await Promise.all([loadDashboard(), refreshMarketData()]);
      notify('Listing status updated.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update status.', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/api/properties/${id}`, { method: 'DELETE' });
      await Promise.all([loadDashboard(), refreshMarketData()]);
      notify('Listing deleted.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to delete listing.', 'error');
    }
  };

  const handleInquiryStatus = async (id: string, status: Inquiry['status']) => {
    try {
      await apiFetch(`/api/inquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await loadDashboard();
      notify('Inquiry status updated.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update inquiry.', 'error');
    }
  };

  const handleVisitStatus = async (id: string, status: VisitRequest['status']) => {
    try {
      await apiFetch(`/api/visits/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await loadDashboard();
      notify('Visit appointment updated.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update visit.', 'error');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name, phone, city, title, agencyName, bio }),
      });
      await Promise.all([refreshUser(), refreshMarketData()]);
      notify('Agent profile updated.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update profile.', 'error');
    }
  };

  const totalViews = myProperties.reduce((acc, p) => acc + p.views, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A67F17]">Agent &amp; Dealer Dashboard</p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-[#0B192C]">{user.name}</h1>
          <p className="text-xs text-slate-500 mt-1">
            {agentProfile?.agencyName || 'EstatePro Partner'} · {user.city}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setEditingProperty(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-[#0B192C] hover:bg-[#14274E] text-white rounded-md cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#C59B27]" />
            Publish New Property
          </button>
          <button
            type="button"
            onClick={() => {
              logout();
              onNavigate('/');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-md cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs text-slate-500 font-medium">My Listings</p>
          <p className="mt-1 text-2xl font-bold text-[#0B192C] tabular-nums">{myProperties.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs text-slate-500 font-medium">Total Listing Views</p>
          <p className="mt-1 text-2xl font-bold text-[#0B192C] tabular-nums">{totalViews.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs text-slate-500 font-medium">Customer Inquiries</p>
          <p className="mt-1 text-2xl font-bold text-[#0B192C] tabular-nums">{inquiries.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-xs text-slate-500 font-medium">Visit Requests</p>
          <p className="mt-1 text-2xl font-bold text-[#0B192C] tabular-nums">{visits.length}</p>
        </div>
      </div>

      {/* Workspace Tabs */}
      <div className="mt-6 flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {[
          { id: 'listings', label: 'Published Properties' },
          { id: 'inquiries', label: `Customer Inquiries (${inquiries.length})` },
          { id: 'visits', label: `Visit Requests (${visits.length})` },
          { id: 'profile', label: 'Agent Profile' },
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

      <div className="mt-6">
        {tab === 'listings' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
            {loading ? (
              <div className="p-8 text-center text-sm text-slate-500">Loading listings...</div>
            ) : myProperties.length === 0 ? (
              <div className="p-12 text-center">
                <p className="text-sm text-slate-600">You have not published any properties yet.</p>
                <button
                  type="button"
                  onClick={() => {
                    setEditingProperty(null);
                    setFormOpen(true);
                  }}
                  className="mt-4 px-4 py-2 text-xs font-semibold bg-[#0B192C] text-white rounded-md cursor-pointer"
                >
                  Publish First Listing
                </button>
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-3 px-4 font-semibold">Property</th>
                    <th className="py-3 px-4 font-semibold">City / Area</th>
                    <th className="py-3 px-4 font-semibold text-right">Price</th>
                    <th className="py-3 px-4 font-semibold">Approval</th>
                    <th className="py-3 px-4 font-semibold">Availability</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myProperties.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => onSelectProperty(p)}
                          className="font-semibold text-[#0B192C] hover:text-[#A67F17] text-left cursor-pointer"
                        >
                          {p.title}
                        </button>
                        <p className="text-xs text-slate-500">
                          {p.category} · {p.purpose}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {p.areaLocation}, {p.city}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-[#0B192C] tabular-nums">
                        {formatPrice(p.pricePkr, currency, p.purpose)}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-xs font-semibold capitalize ${
                            p.approvalStatus === 'approved'
                              ? 'text-emerald-700'
                              : p.approvalStatus === 'rejected'
                                ? 'text-red-700'
                                : 'text-amber-700'
                          }`}
                        >
                          {p.approvalStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={p.availabilityStatus}
                          onChange={(e) =>
                            handleStatusChange(p, e.target.value as Property['availabilityStatus'])
                          }
                          className="rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                        >
                          <option value="available">Available</option>
                          <option value="sold">Sold</option>
                          <option value="rented">Rented</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProperty(p);
                              setFormOpen(true);
                            }}
                            aria-label="Edit property"
                            className="p-1.5 text-slate-600 hover:text-[#0B192C] cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(p.id)}
                            aria-label="Delete property"
                            className="p-1.5 text-red-600 hover:text-red-800 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'inquiries' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
            {inquiries.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">No customer inquiries received yet.</div>
            ) : (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-3 px-4 font-semibold">Client</th>
                    <th className="py-3 px-4 font-semibold">Property / Topic</th>
                    <th className="py-3 px-4 font-semibold">Message</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {inquiries.map((inq) => (
                    <tr key={inq.id}>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#0B192C]">{inq.name}</p>
                        <p className="text-xs text-slate-500">
                          {inq.phone} · {inq.email}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700">{inq.propertyTitle || 'Advisory Request'}</td>
                      <td className="py-3 px-4 text-xs text-slate-600 max-w-md">{inq.message}</td>
                      <td className="py-3 px-4">
                        <select
                          value={inq.status}
                          onChange={(e) => handleInquiryStatus(inq.id, e.target.value as Inquiry['status'])}
                          className="rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="closed">Closed</option>
                        </select>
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
              <div className="p-10 text-center text-sm text-slate-500">No visit appointments scheduled yet.</div>
            ) : (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-3 px-4 font-semibold">Visitor</th>
                    <th className="py-3 px-4 font-semibold">Property</th>
                    <th className="py-3 px-4 font-semibold">Schedule</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visits.map((v) => (
                    <tr key={v.id}>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#0B192C]">{v.visitorName}</p>
                        <p className="text-xs text-slate-500">
                          {v.visitorPhone} · {v.visitType}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700">{v.propertyTitle}</td>
                      <td className="py-3 px-4 text-xs text-slate-700 tabular-nums">
                        {v.preferredDate} at {v.preferredTime}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={v.status}
                          onChange={(e) => handleVisitStatus(v.id, e.target.value as VisitRequest['status'])}
                          className="rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="bg-white rounded-xl border border-slate-200 p-6 max-w-xl space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#0B192C]">Manage Advisor Profile</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Agency Name</label>
                <input
                  type="text"
                  value={agencyName}
                  onChange={(e) => setAgencyName(e.target.value)}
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
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Role / Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-semibold bg-[#0B192C] text-white rounded-md cursor-pointer"
            >
              Save Advisor Profile
            </button>
          </form>
        )}
      </div>

      <PropertyFormModal
        open={formOpen}
        initialProperty={editingProperty}
        onClose={() => setFormOpen(false)}
        onSaved={async () => {
          await Promise.all([loadDashboard(), refreshMarketData()]);
        }}
      />
    </div>
  );
}
