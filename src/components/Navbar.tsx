import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const { user, openAuthModal } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardPath =
    user?.role === 'admin'
      ? '/dashboard/admin'
      : user?.role === 'agent'
        ? '/dashboard/agent'
        : '/dashboard/user';

  const navItems = [
    { label: 'Buy', path: '/listings?purpose=For+Sale' },
    { label: 'Rent', path: '/listings?purpose=For+Rent' },
    { label: 'Projects', path: '/projects' },
    { label: 'Agents', path: '/agents' },
    { label: 'Contact', path: '/contact' },
  ];

  const handleLink = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLink('/')}
          className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#0B192C] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C59B27]"
        >
          EstatePro
        </button>

        {/* Zone 2: Clean Single-Line Text Nav Links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          {navItems.map((item) => {
            const isActive =
              (item.path === '/projects' && currentPath.startsWith('/projects')) ||
              (item.path === '/agents' && currentPath.startsWith('/agents')) ||
              (item.path === '/contact' && currentPath.startsWith('/contact')) ||
              (item.label === 'Buy' && currentPath.includes('For+Sale')) ||
              (item.label === 'Rent' && currentPath.includes('For+Rent'));
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleLink(item.path)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C59B27] ${
                  isActive
                    ? 'text-[#0B192C] border-[#C59B27]'
                    : 'border-transparent hover:text-[#0B192C] hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => handleLink(dashboardPath)}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold tracking-wide text-white bg-[#0B192C] hover:bg-[#14274E] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              {user.role === 'admin' ? 'Admin Console' : user.role === 'agent' ? 'Agent Portal' : 'My Account'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold tracking-wide text-white bg-[#0B192C] hover:bg-[#14274E] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-[#0B192C] hover:bg-slate-100 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-2">
          <button
            type="button"
            onClick={() => handleLink('/')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-md"
          >
            Home
          </button>
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleLink(item.path)}
              className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-md"
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleLink('/about')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-md"
          >
            About Us
          </button>
          <div className="pt-2 border-t border-slate-100">
            {user ? (
              <button
                type="button"
                onClick={() => handleLink(dashboardPath)}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0B192C] rounded-md"
              >
                {user.role === 'admin' ? 'Admin Console' : user.role === 'agent' ? 'Agent Portal' : 'My Account'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openAuthModal('login');
                }}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0B192C] rounded-md"
              >
                Sign In / Register
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
