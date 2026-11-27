import { Check, Edit3, LogOut, Plus, Star, Trash2, X } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { PropertyFormModal } from '../components/PropertyFormModal.tsx';
import { useApp } from '../context/AppContext.tsx';
import { formatPrice } from '../data/seedData.ts';
import type { AdminOverviewStats, Inquiry, LocationItem, Property, UserAccount, UserRole } from '../types.ts';

interface AdminDashboardProps {
  onNavigate: (path: string) => void;
  onSelectProperty: (p: Property) => void;
}

export function AdminDashboard({ onNavigate, onSelectProperty }: AdminDashboardProps) {
  const { user, categories, locations, currency, openAuthModal, demoLogin, logout, apiFetch, refreshMarketData, notify } =
    useApp();

  const [tab, setTab] = useState<'overview' | 'properties' | 'users' | 'taxonomy' | 'inquiries'>('overview');
  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [allUsers, setAllUsers] = useState<UserAccount[]>([]);
  const [allInquiries, setAllInquiries] = useState<Inquiry[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);

  const [newCategory, setNewCategory] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newCountry, setNewCountry] = useState('Pakistan');
  const [newAreaLabel, setNewAreaLabel] = useState('');

  const loadAdmin = useCallback(async () => {
    if (!user || user.role !== 'admin') return;
    try {
      const [ov, propsRes, usersRes, inqRes] = await Promise.all([
        apiFetch<{ stats: AdminOverviewStats }>('/api/admin/overview'),
        apiFetch<{ properties: Property[] }>('/api/admin/properties'),
        apiFetch<{ users: UserAccount[] }>('/api/admin/users'),
        apiFetch<{ inquiries: Inquiry[] }>('/api/agent/inquiries'),
      ]);
      setStats(ov.stats);
      setAllProperties(propsRes.properties);
      setAllUsers(usersRes.users);
      setAllInquiries(inqRes.inquiries);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to load admin console.', 'error');
    }
  }, [apiFetch, notify, user]);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#A67F17]">Administrative Governance</p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#0B192C]">Admin Console Access Required</h1>
        <p className="mt-3 text-sm text-slate-600">
          Sign in as an Administrator or launch the Demo Admin Console to manage approvals, agents, users, categories, and analytics.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="px-5 py-2.5 text-sm font-semibold bg-[#0B192C] text-white rounded-md cursor-pointer"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => demoLogin('admin')}
            className="px-5 py-2.5 text-sm font-semibold bg-[#C59B27] text-[#0B192C] rounded-md cursor-pointer"
          >
            Enter Demo Admin Console
          </button>
        </div>
      </div>
    );
  }

  const updatePropertyGovernance = async (
    prop: Property,
    patch: { approvalStatus?: Property['approvalStatus']; featured?: boolean }
  ) => {
    try {
      await apiFetch(`/api/admin/properties/${prop.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      await Promise.all([loadAdmin(), refreshMarketData()]);
      notify('Property governance updated.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const deleteProperty = async (id: string) => {
    try {
      await apiFetch(`/api/properties/${id}`, { method: 'DELETE' });
      await Promise.all([loadAdmin(), refreshMarketData()]);
      notify('Property removed.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  const updateUser = async (target: UserAccount, patch: { active?: boolean; role?: UserRole }) => {
    try {
      await apiFetch(`/api/admin/users/${target.id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      await loadAdmin();
      notify('User account updated.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update user.', 'error');
    }
  };

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    try {
      await apiFetch('/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ name: newCategory.trim() }),
      });
      setNewCategory('');
      await refreshMarketData();
      notify('Category added.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to add category.', 'error');
    }
  };

  const removeCategory = async (cat: string) => {
    try {
      await apiFetch(`/api/admin/categories/${encodeURIComponent(cat)}`, { method: 'DELETE' });
      await refreshMarketData();
      notify('Category removed.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to remove category.', 'error');
    }
  };

  const addLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCity.trim()) return;
    try {
      await apiFetch('/api/admin/locations', {
        method: 'POST',
        body: JSON.stringify({
          city: newCity.trim(),
          country: newCountry.trim() || 'Pakistan',
          areaCountLabel: newAreaLabel.trim() || 'Prime Sectors & Communities',
        }),
      });
      setNewCity('');
      setNewAreaLabel('');
      await refreshMarketData();
      notify('Location corridor added.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to add location.', 'error');
    }
  };

  const removeLocation = async (loc: LocationItem) => {
    try {
      await apiFetch(`/api/admin/locations/${loc.id}`, { method: 'DELETE' });
      await refreshMarketData();
      notify('Location removed.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to remove location.', 'error');
    }
  };

  const maxLeadCount = stats ? Math.max(...stats.monthlyLeads.map((m) => m.inquiries), 1) : 1;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A67F17]">Platform Governance</p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-[#0B192C]">EstatePro Admin Console</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setEditingProperty(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0B192C] text-white rounded-md cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#C59B27]" />
            Add Property
          </button>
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

      {/* KPI Strip */}
      {stats && (
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Total Properties', value: stats.totalProperties },
            { label: 'Active Listings', value: stats.activeListings },
            { label: 'Pending Approvals', value: stats.pendingApprovals },
            { label: 'Total Agents', value: stats.totalAgents },
            { label: 'Total Users', value: stats.totalUsers },
            { label: 'Total Inquiries', value: stats.totalInquiries },
          ].map((kpi) => (
            <div key={kpi.label} className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-[11px] font-semibold text-slate-500">{kpi.label}</p>
              <p className="mt-1 text-2xl font-bold text-[#0B192C] tabular-nums">{kpi.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {[
          { id: 'overview', label: 'Analytics & Charts' },
          { id: 'properties', label: `Properties & Approvals (${allProperties.length})` },
          { id: 'users', label: `Agents & Users (${allUsers.length})` },
          { id: 'taxonomy', label: 'Categories & Locations' },
          { id: 'inquiries', label: `All Inquiries (${allInquiries.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md cursor-pointer ${
              tab === item.id ? 'bg-white text-[#0B192C] shadow-xs' : 'text-slate-600 hover:text-[#0B192C]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'overview' && stats && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Monthly Inquiries & Tours SVG Chart */}
            <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="font-serif text-lg font-bold text-[#0B192C]">Sales Inquiries &amp; Tour Volume</h2>
                  <p className="text-xs text-slate-500">6-month lead trajectory across active corridors</p>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-slate-700">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#0B192C] inline-block" /> Inquiries
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-slate-700">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#C59B27] inline-block" /> Scheduled Visits
                  </span>
                </div>
              </div>

              <div className="h-56 flex items-end justify-between gap-4 pt-4 border-b border-slate-200 pb-2">
                {stats.monthlyLeads.map((m) => (
                  <div key={m.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <div className="w-full flex items-end justify-center gap-1.5 h-44">
                      <div
                        style={{ height: `${Math.max(12, Math.round((m.inquiries / maxLeadCount) * 100))}%` }}
                        title={`${m.inquiries} inquiries`}
                        className="w-5 sm:w-6 bg-[#0B192C] rounded-t transition-all"
                      />
                      <div
                        style={{ height: `${Math.max(10, Math.round((m.visits / maxLeadCount) * 100))}%` }}
                        title={`${m.visits} visits`}
                        className="w-5 sm:w-6 bg-[#C59B27] rounded-t transition-all"
                      />
                    </div>
                    <div className="text-center">
                      <span className="text-xs font-semibold text-slate-700 block">{m.month}</span>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {m.inquiries}/{m.visits}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Category Breakdown */}
            <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6">
              <h2 className="font-serif text-lg font-bold text-[#0B192C]">Inventory by Category</h2>
              <p className="text-xs text-slate-500 mb-5">Distribution across active property types</p>
              <div className="space-y-3">
                {stats.categoryDistribution.map((item) => {
                  const pct = Math.round((item.count / Math.max(stats.totalProperties, 1)) * 100);
                  return (
                    <div key={item.category}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-medium text-slate-700">{item.category}</span>
                        <span className="font-semibold text-[#0B192C] tabular-nums">
                          {item.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full bg-[#0B192C]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {tab === 'properties' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 px-4 font-semibold">Property</th>
                  <th className="py-3 px-4 font-semibold">Location</th>
                  <th className="py-3 px-4 font-semibold text-right">Price</th>
                  <th className="py-3 px-4 font-semibold">Featured</th>
                  <th className="py-3 px-4 font-semibold">Approval</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allProperties.map((p) => (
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
                      <button
                        type="button"
                        onClick={() => updatePropertyGovernance(p, { featured: !p.featured })}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded border cursor-pointer ${
                          p.featured
                            ? 'bg-[#C59B27]/15 border-[#C59B27] text-[#0B192C]'
                            : 'border-slate-300 text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        <Star className={`w-3 h-3 ${p.featured ? 'fill-[#C59B27] text-[#C59B27]' : ''}`} />
                        {p.featured ? 'Featured' : 'Standard'}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <div className="inline-flex items-center gap-1.5">
                        <span
                          className={`text-xs font-semibold capitalize mr-1 ${
                            p.approvalStatus === 'approved'
                              ? 'text-emerald-700'
                              : p.approvalStatus === 'rejected'
                                ? 'text-red-700'
                                : 'text-amber-700'
                          }`}
                        >
                          {p.approvalStatus}
                        </span>
                        {p.approvalStatus !== 'approved' && (
                          <button
                            type="button"
                            onClick={() => updatePropertyGovernance(p, { approvalStatus: 'approved' })}
                            title="Approve listing"
                            className="p-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {p.approvalStatus !== 'rejected' && (
                          <button
                            type="button"
                            onClick={() => updatePropertyGovernance(p, { approvalStatus: 'rejected' })}
                            title="Reject listing"
                            className="p-1 rounded bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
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
                          onClick={() => deleteProperty(p.id)}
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
          </div>
        )}

        {tab === 'users' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 px-4 font-semibold">User</th>
                  <th className="py-3 px-4 font-semibold">City</th>
                  <th className="py-3 px-4 font-semibold">Role</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#0B192C]">{u.name}</p>
                      <p className="text-xs text-slate-500">
                        {u.email} · {u.phone}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">{u.city}</td>
                    <td className="py-3 px-4">
                      <select
                        value={u.role}
                        onChange={(e) => updateUser(u, { role: e.target.value as UserRole })}
                        className="rounded border border-slate-300 px-2 py-1 text-xs bg-white capitalize"
                      >
                        <option value="customer">Customer</option>
                        <option value="agent">Agent</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => updateUser(u, { active: !u.active })}
                        className={`px-2.5 py-1 text-xs font-semibold rounded border cursor-pointer ${
                          u.active
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-red-50 border-red-200 text-red-800'
                        }`}
                      >
                        {u.active ? 'Active' : 'Suspended'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'taxonomy' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h2 className="font-serif text-lg font-bold text-[#0B192C]">Property Categories</h2>
              <form onSubmit={addCategory} className="mt-4 flex gap-2">
                <input
                  type="text"
                  required
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="New category name"
                  className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-[#0B192C] text-white rounded-md cursor-pointer"
                >
                  Add
                </button>
              </form>
              <ul className="mt-4 divide-y divide-slate-100">
                {categories.map((cat) => (
                  <li key={cat} className="py-2.5 flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-800">{cat}</span>
                    <button
                      type="button"
                      onClick={() => removeCategory(cat)}
                      className="text-xs text-red-600 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h2 className="font-serif text-lg font-bold text-[#0B192C]">Managed Market Locations</h2>
              <form onSubmit={addLocation} className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  placeholder="City (e.g. London)"
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={newCountry}
                  onChange={(e) => setNewCountry(e.target.value)}
                  placeholder="Country"
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-[#0B192C] text-white rounded-md cursor-pointer"
                >
                  Add Location
                </button>
              </form>
              <ul className="mt-4 divide-y divide-slate-100">
                {locations.map((loc) => (
                  <li key={loc.id} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-semibold text-[#0B192C]">
                        {loc.city}, {loc.country}
                      </p>
                      <p className="text-xs text-slate-500">{loc.areaCountLabel}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeLocation(loc)}
                      className="text-xs text-red-600 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {tab === 'inquiries' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 px-4 font-semibold">Client</th>
                  <th className="py-3 px-4 font-semibold">Source / Property</th>
                  <th className="py-3 px-4 font-semibold">Message</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allInquiries.map((inq) => (
                  <tr key={inq.id}>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#0B192C]">{inq.name}</p>
                      <p className="text-xs text-slate-500">
                        {inq.phone} · {inq.email}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">
                      {inq.propertyTitle || `General (${inq.source})`}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 max-w-md">{inq.message}</td>
                    <td className="py-3 px-4 capitalize text-xs font-semibold text-[#A67F17]">{inq.status}</td>
                    <td className="py-3 px-4 text-right text-xs text-slate-500 tabular-nums">
                      {new Date(inq.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <PropertyFormModal
        open={formOpen}
        initialProperty={editingProperty}
        onClose={() => setFormOpen(false)}
        onSaved={async () => {
          await Promise.all([loadAdmin(), refreshMarketData()]);
        }}
      />
    </div>
  );
}
