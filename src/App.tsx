import React, { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Footer } from './components/Footer.tsx';
import { Navbar } from './components/Navbar.tsx';
import { WhatsAppWidget } from './components/WhatsAppWidget.tsx';
import { ClinicProvider, useClinic } from './context/ClinicContext.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import { AppointmentBookingPage } from './pages/AppointmentBookingPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { DoctorsPage } from './pages/DoctorsPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { PatientPortalPage } from './pages/PatientPortalPage.tsx';
import { ServicesPage } from './pages/ServicesPage.tsx';

const AppShell: React.FC = () => {
  const { route, bootstrapError, refreshBootstrap } = useClinic();
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const renderPage = () => {
    switch (route) {
      case '/about':
        return <AboutPage />;
      case '/doctors':
        return <DoctorsPage />;
      case '/services':
        return <ServicesPage />;
      case '/appointments':
        return <AppointmentBookingPage />;
      case '/contact':
        return <ContactPage quotaExceeded={quotaExceeded} />;
      case '/portal':
        return <PatientPortalPage />;
      case '/admin':
        return <AdminDashboardPage />;
      case '/':
      default:
        return <HomePage quotaExceeded={quotaExceeded} />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      {quotaExceeded && (
        <div className="border-b border-amber-300 bg-amber-50 px-4 py-2 text-center text-xs text-amber-900">
          Interactive map preview limit reached for this demo key — clinic location coordinates and
          direct Google Maps links remain available below.
        </div>
      )}

      <Navbar />

      {bootstrapError && (
        <div className="mx-auto mt-4 flex w-full max-w-7xl items-center justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{bootstrapError}</span>
          </div>
          <button
            type="button"
            onClick={() => refreshBootstrap()}
            className="rounded-lg bg-rose-700 px-3 py-1.5 font-semibold text-white"
          >
            Retry
          </button>
        </div>
      )}

      <main className="flex-1">{renderPage()}</main>

      <Footer />
      <WhatsAppWidget />
    </div>
  );
};

export default function App() {
  return (
    <ClinicProvider>
      <AppShell />
    </ClinicProvider>
  );
}
