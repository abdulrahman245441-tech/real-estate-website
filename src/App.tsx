import { APIProvider } from '@vis.gl/react-google-maps';
import { useCallback, useEffect, useState } from 'react';
import { AuthModal } from './components/AuthModal.tsx';
import { CompareModal } from './components/CompareModal.tsx';
import { Footer } from './components/Footer.tsx';
import { Navbar } from './components/Navbar.tsx';
import { AppProvider } from './context/AppContext.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { AdminDashboard } from './pages/AdminDashboard.tsx';
import { AgentDashboard } from './pages/AgentDashboard.tsx';
import { AgentsPage } from './pages/AgentsPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ListingsPage } from './pages/ListingsPage.tsx';
import { ProjectsPage } from './pages/ProjectsPage.tsx';
import { PropertyDetailsPage } from './pages/PropertyDetailsPage.tsx';
import { UserDashboard } from './pages/UserDashboard.tsx';
import type { Property, UserRole } from './types.ts';

function EstateProRouter() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return `${window.location.pathname}${window.location.search}` || '/';
  });

  useEffect(() => {
    const onPop = () => {
      setCurrentPath(`${window.location.pathname}${window.location.search}` || '/');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((path: string) => {
    if (path !== `${window.location.pathname}${window.location.search}`) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectProperty = useCallback(
    (property: Property) => {
      navigate(`/property/${property.id}`);
    },
    [navigate]
  );

  const handleAuthRedirect = useCallback(
    (role: UserRole) => {
      if (role === 'admin' && currentPath.startsWith('/dashboard')) {
        navigate('/dashboard/admin');
      } else if (role === 'agent' && currentPath.startsWith('/dashboard')) {
        navigate('/dashboard/agent');
      }
    },
    [currentPath, navigate]
  );

  const [pathname, queryString = ''] = currentPath.split('?');

  const renderPage = () => {
    if (pathname === '/' || pathname === '') {
      return <HomePage onNavigate={navigate} onSelectProperty={handleSelectProperty} />;
    }
    if (pathname.startsWith('/listings')) {
      return <ListingsPage queryString={queryString} onSelectProperty={handleSelectProperty} />;
    }
    if (pathname.startsWith('/property/')) {
      const id = pathname.replace('/property/', '').split('/')[0];
      return (
        <PropertyDetailsPage
          propertyId={id}
          onBack={() => navigate('/listings')}
          onSelectProperty={handleSelectProperty}
        />
      );
    }
    if (pathname.startsWith('/projects')) {
      return <ProjectsPage />;
    }
    if (pathname.startsWith('/agents')) {
      return <AgentsPage />;
    }
    if (pathname.startsWith('/about')) {
      return <AboutPage onNavigate={navigate} />;
    }
    if (pathname.startsWith('/contact')) {
      return <ContactPage />;
    }
    if (pathname.startsWith('/dashboard/admin')) {
      return <AdminDashboard onNavigate={navigate} onSelectProperty={handleSelectProperty} />;
    }
    if (pathname.startsWith('/dashboard/agent')) {
      return <AgentDashboard onNavigate={navigate} onSelectProperty={handleSelectProperty} />;
    }
    if (pathname.startsWith('/dashboard/user')) {
      return <UserDashboard onSelectProperty={handleSelectProperty} onNavigate={navigate} />;
    }
    return <HomePage onNavigate={navigate} onSelectProperty={handleSelectProperty} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar currentPath={currentPath} onNavigate={navigate} />
      <main className="flex-1">{renderPage()}</main>
      <Footer onNavigate={navigate} />
      <AuthModal onSuccessRedirect={handleAuthRedirect} />
      <CompareModal onSelectProperty={handleSelectProperty} />
    </div>
  );
}

export default function App() {
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handler = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

  return (
    <AppProvider>
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      {mapsApiKey ? (
        <APIProvider apiKey={mapsApiKey} libraries={['marker']} language="en" region="PK">
          <EstateProRouter />
        </APIProvider>
      ) : (
        <EstateProRouter />
      )}
    </AppProvider>
  );
}
