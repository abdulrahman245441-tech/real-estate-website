import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  AgentProfile,
  CurrencyCode,
  DevelopmentProject,
  LocationItem,
  Property,
  PropertyCategory,
  UserAccount,
  UserRole,
} from '../types.ts';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface AppContextValue {
  user: UserAccount | null;
  agentProfile: AgentProfile | null;
  token: string | null;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  properties: Property[];
  agents: AgentProfile[];
  projects: DevelopmentProject[];
  locations: LocationItem[];
  categories: PropertyCategory[];
  loadingMarket: boolean;
  favorites: string[];
  compareIds: string[];
  authModalOpen: boolean;
  authModalTab: 'login' | 'register';
  openAuthModal: (tab?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  compareModalOpen: boolean;
  setCompareModalOpen: (open: boolean) => void;
  toggleFavorite: (propertyId: string) => Promise<void>;
  toggleCompare: (propertyId: string) => void;
  clearCompare: () => void;
  login: (email: string, password: string) => Promise<UserAccount>;
  register: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    city: string;
    role: 'customer' | 'agent';
    agencyName?: string;
  }) => Promise<UserAccount>;
  demoLogin: (role: UserRole) => Promise<UserAccount>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  refreshMarketData: () => Promise<void>;
  apiFetch: <T = unknown>(url: string, options?: RequestInit) => Promise<T>;
  notify: (text: string, tone?: 'success' | 'error' | 'info') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserAccount | null>(null);
  const [agentProfile, setAgentProfile] = useState<AgentProfile | null>(null);
  // Session token kept strictly in React memory per security guidelines
  const [token, setToken] = useState<string | null>(null);
  const [currency, setCurrency] = useState<CurrencyCode>('PKR');

  const [properties, setProperties] = useState<Property[]>([]);
  const [agents, setAgents] = useState<AgentProfile[]>([]);
  const [projects, setProjects] = useState<DevelopmentProject[]>([]);
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [categories, setCategories] = useState<PropertyCategory[]>([]);
  const [loadingMarket, setLoadingMarket] = useState(true);

  const [favorites, setFavorites] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register'>('login');
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, tone: 'success' | 'error' | 'info' = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const apiFetch = useCallback(
    async <T = unknown,>(url: string, options: RequestInit = {}): Promise<T> => {
      const headers = new Headers(options.headers || {});
      if (!headers.has('Content-Type') && options.body && !(options.body instanceof FormData)) {
        headers.set('Content-Type', 'application/json');
      }
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      const res = await fetch(url, { ...options, headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || `Request failed (${res.status})`);
      }
      return data as T;
    },
    [token]
  );

  const refreshMarketData = useCallback(async () => {
    setLoadingMarket(true);
    try {
      const [propRes, agentRes, projRes, locRes, catRes] = await Promise.all([
        fetch('/api/properties').then((r) => r.json()),
        fetch('/api/agents').then((r) => r.json()),
        fetch('/api/projects').then((r) => r.json()),
        fetch('/api/locations').then((r) => r.json()),
        fetch('/api/categories').then((r) => r.json()),
      ]);
      setProperties(propRes.properties || []);
      setAgents(agentRes.agents || []);
      setProjects(projRes.projects || []);
      setLocations(locRes.locations || []);
      setCategories(catRes.categories || []);
    } catch {
      notify('Unable to refresh marketplace listings.', 'error');
    } finally {
      setLoadingMarket(false);
    }
  }, [notify]);

  useEffect(() => {
    refreshMarketData();
  }, [refreshMarketData]);

  const refreshUser = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      setUser(data.user);
      setAgentProfile(data.agentProfile || null);
      setFavorites(data.user?.favorites || []);
    } catch {
      // ignore transient network check
    }
  }, [token]);

  const openAuthModal = useCallback((tab: 'login' | 'register' = 'login') => {
    setAuthModalTab(tab);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Sign in failed');
      setToken(data.token);
      setUser(data.user);
      setFavorites(data.user.favorites || []);
      setAuthModalOpen(false);
      notify(`Welcome back, ${data.user.name}.`, 'success');
      return data.user as UserAccount;
    },
    [notify]
  );

  const register = useCallback(
    async (payload: {
      name: string;
      email: string;
      phone: string;
      password: string;
      city: string;
      role: 'customer' | 'agent';
      agencyName?: string;
    }) => {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Registration failed');
      setToken(data.token);
      setUser(data.user);
      setFavorites(data.user.favorites || []);
      setAuthModalOpen(false);
      await refreshMarketData();
      notify(`Account created. Welcome to EstatePro, ${data.user.name}.`, 'success');
      return data.user as UserAccount;
    },
    [notify, refreshMarketData]
  );

  const demoLogin = useCallback(
    async (role: UserRole) => {
      const res = await fetch('/api/auth/demo-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Demo sign in failed');
      setToken(data.token);
      setUser(data.user);
      setFavorites(data.user.favorites || []);
      setAuthModalOpen(false);
      notify(`Signed in as ${data.user.name} (${role} demo).`, 'success');
      return data.user as UserAccount;
    },
    [notify]
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setAgentProfile(null);
    setFavorites([]);
    notify('Signed out of EstatePro.', 'info');
  }, [notify]);

  const toggleFavorite = useCallback(
    async (propertyId: string) => {
      if (!token || !user) {
        setFavorites((prev) =>
          prev.includes(propertyId) ? prev.filter((id) => id !== propertyId) : [...prev, propertyId]
        );
        notify('Saved to session wishlist. Sign in to sync permanently.', 'info');
        return;
      }
      try {
        const res = await apiFetch<{ favorites: string[]; saved: boolean }>(
          `/api/user/favorites/${propertyId}`,
          { method: 'POST' }
        );
        setFavorites(res.favorites);
        notify(res.saved ? 'Property saved to your wishlist.' : 'Removed from wishlist.', 'success');
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Could not update wishlist.', 'error');
      }
    },
    [apiFetch, notify, token, user]
  );

  const toggleCompare = useCallback(
    (propertyId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(propertyId)) {
          return prev.filter((id) => id !== propertyId);
        }
        if (prev.length >= 3) {
          notify('You can compare up to 3 properties side by side.', 'info');
          return prev;
        }
        notify('Added to property comparison.', 'success');
        return [...prev, propertyId];
      });
    },
    [notify]
  );

  const clearCompare = useCallback(() => setCompareIds([]), []);

  useEffect(() => {
    if (token) {
      refreshUser();
    }
  }, [token, refreshUser]);

  return (
    <AppContext.Provider
      value={{
        user,
        agentProfile,
        token,
        currency,
        setCurrency,
        properties,
        agents,
        projects,
        locations,
        categories,
        loadingMarket,
        favorites,
        compareIds,
        authModalOpen,
        authModalTab,
        openAuthModal,
        closeAuthModal,
        compareModalOpen,
        setCompareModalOpen,
        toggleFavorite,
        toggleCompare,
        clearCompare,
        login,
        register,
        demoLogin,
        logout,
        refreshUser,
        refreshMarketData,
        apiFetch,
        notify,
      }}
    >
      {children}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`pointer-events-auto rounded-lg px-4 py-3 text-sm font-medium shadow-lg border transition-all ${
                t.tone === 'error'
                  ? 'bg-red-950 text-white border-red-800'
                  : t.tone === 'success'
                    ? 'bg-[#0B192C] text-white border-[#C59B27]/60'
                    : 'bg-white text-slate-900 border-slate-200'
              }`}
            >
              {t.text}
            </div>
          ))}
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
