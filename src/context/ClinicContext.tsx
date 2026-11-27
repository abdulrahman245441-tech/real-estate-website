import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User as FirebaseUser } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase.ts';
import type {
  AppRoute,
  ClinicSettings,
  DoctorProfile,
  MedicalService,
  PatientReview,
  UserAccount,
} from '../types.ts';

interface BookingPrefill {
  doctorId?: number;
  serviceId?: number;
}

interface ClinicContextValue {
  route: AppRoute;
  navigate: (to: AppRoute, prefill?: BookingPrefill) => void;
  bookingPrefill: BookingPrefill;
  clearBookingPrefill: () => void;
  settings: ClinicSettings | null;
  doctors: DoctorProfile[];
  services: MedicalService[];
  reviews: PatientReview[];
  loadingBootstrap: boolean;
  bootstrapError: string | null;
  refreshBootstrap: () => Promise<void>;
  firebaseUser: FirebaseUser | null;
  currentUser: UserAccount | null;
  authLoading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<UserAccount | null>;
  logout: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  refreshPortalUser: () => Promise<void>;
}

const ClinicContext = createContext<ClinicContextValue | undefined>(undefined);

const VALID_ROUTES: AppRoute[] = [
  '/',
  '/about',
  '/doctors',
  '/services',
  '/appointments',
  '/contact',
  '/portal',
  '/admin',
];

function parsePathToRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (VALID_ROUTES.includes(clean as AppRoute)) {
    return clean as AppRoute;
  }
  return '/';
}

export const ClinicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<AppRoute>(() =>
    parsePathToRoute(window.location.pathname)
  );
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill>({});
  const [settings, setSettings] = useState<ClinicSettings | null>(null);
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [services, setServices] = useState<MedicalService[]>([]);
  const [reviews, setReviews] = useState<PatientReview[]>([]);
  const [loadingBootstrap, setLoadingBootstrap] = useState(true);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);

  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const refreshBootstrap = useCallback(async () => {
    try {
      setBootstrapError(null);
      const res = await fetch('/api/bootstrap');
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to load clinic information.');
      }
      const data = await res.json();
      setSettings(data.settings);
      setDoctors(data.doctors || []);
      setServices(data.services || []);
      setReviews(data.reviews || []);
    } catch (err: any) {
      setBootstrapError(err?.message || 'Could not reach clinic database.');
    } finally {
      setLoadingBootstrap(false);
    }
  }, []);

  const syncBackendUser = useCallback(async (fbUser: FirebaseUser | null) => {
    if (!fbUser) {
      setCurrentUser(null);
      return null;
    }
    try {
      const token = await fbUser.getIdToken();
      const res = await fetch('/api/portal/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) {
        throw new Error('Could not verify your account session.');
      }
      const data = await res.json();
      setCurrentUser(data.user || null);
      return (data.user as UserAccount) || null;
    } catch (err: any) {
      setAuthError(err?.message || 'Authentication sync failed.');
      return null;
    }
  }, []);

  useEffect(() => {
    refreshBootstrap();
  }, [refreshBootstrap]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        await syncBackendUser(fbUser);
      } else {
        setCurrentUser(null);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, [syncBackendUser]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parsePathToRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: AppRoute, prefill?: BookingPrefill) => {
    if (prefill) {
      setBookingPrefill(prefill);
    }
    if (window.location.pathname !== to) {
      window.history.pushState({}, '', to);
    }
    setRoute(to);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const clearBookingPrefill = useCallback(() => {
    setBookingPrefill({});
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      return await syncBackendUser(cred.user);
    } catch (err: any) {
      if (err?.code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in popup was closed before completing.');
      } else {
        setAuthError(err?.message || 'Google Sign-In failed. Please try again.');
      }
      return null;
    }
  }, [syncBackendUser]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setCurrentUser(null);
  }, []);

  const getIdToken = useCallback(async () => {
    if (!auth.currentUser) return null;
    return await auth.currentUser.getIdToken();
  }, []);

  const refreshPortalUser = useCallback(async () => {
    if (auth.currentUser) {
      await syncBackendUser(auth.currentUser);
    }
  }, [syncBackendUser]);

  return (
    <ClinicContext.Provider
      value={{
        route,
        navigate,
        bookingPrefill,
        clearBookingPrefill,
        settings,
        doctors,
        services,
        reviews,
        loadingBootstrap,
        bootstrapError,
        refreshBootstrap,
        firebaseUser,
        currentUser,
        authLoading,
        authError,
        signInWithGoogle,
        logout,
        getIdToken,
        refreshPortalUser,
      }}
    >
      {children}
    </ClinicContext.Provider>
  );
};

export function useClinic() {
  const ctx = useContext(ClinicContext);
  if (!ctx) {
    throw new Error('useClinic must be used within ClinicProvider');
  }
  return ctx;
}
