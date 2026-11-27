import React, { useState } from 'react';
import {
  CalendarPlus,
  LogIn,
  LogOut,
  Menu,
  PhoneCall,
  ShieldCheck,
  Stethoscope,
  UserCircle2,
  X,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext.tsx';
import type { AppRoute } from '../types.ts';

export const Navbar: React.FC = () => {
  const { route, navigate, settings, currentUser, signInWithGoogle, logout, authLoading } =
    useClinic();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks: { label: string; to: AppRoute }[] = [
    { label: 'Home', to: '/' },
    { label: 'About', to: '/about' },
    { label: 'Doctors', to: '/doctors' },
    { label: 'Services', to: '/services' },
    { label: 'Appointments', to: '/appointments' },
    { label: 'Contact', to: '/contact' },
  ];

  const handleLinkClick = (to: AppRoute) => {
    navigate(to);
    setMobileOpen(false);
  };

  const handleTestimonialsJump = () => {
    setMobileOpen(false);
    if (route !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById('testimonials')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      document.getElementById('testimonials')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      {/* Compact clinical utility strip */}
      <div className="border-b border-slate-100 bg-[#0B1F3A] text-xs text-slate-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-medium text-teal-300">
              {settings?.city || 'Dubai'}, {settings?.country || 'UAE'}
            </span>
            <span className="hidden text-slate-400 sm:inline">·</span>
            <span className="hidden text-slate-300 sm:inline">
              {settings?.openingHours || 'Mon – Sat · 08:30 AM – 09:00 PM'}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={`tel:${(settings?.emergencyPhone || '+97145550911').replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 font-medium text-teal-200 transition hover:text-white tabular-nums"
            >
              <PhoneCall className="h-3.5 w-3.5 text-teal-400" />
              <span>Emergency: {settings?.emergencyPhone || '+971 4 555 0911'}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main 3-Zone Top Bar */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('/')}
          className="flex shrink-0 items-center gap-2.5 text-left focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0B1F3A] text-teal-400">
            <Stethoscope className="h-5 w-5" />
          </span>
          <span className="whitespace-nowrap text-lg font-bold tracking-tight text-[#0B1F3A]">
            MediCare <span className="text-teal-600">Pro</span>
          </span>
        </button>

        {/* Zone 2: Primary Nav Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {navLinks.map((item) => {
            const active = route === item.to;
            return (
              <button
                key={item.to}
                type="button"
                onClick={() => handleLinkClick(item.to)}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-teal-50 text-teal-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-[#0B1F3A]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={handleTestimonialsJump}
            className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-[#0B1F3A]"
          >
            Testimonials
          </button>
        </nav>

        {/* Zone 3: Auth & Primary CTA */}
        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          {!authLoading && currentUser ? (
            <>
              <button
                type="button"
                onClick={() => handleLinkClick('/portal')}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                  route === '/portal'
                    ? 'bg-slate-100 text-[#0B1F3A]'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <UserCircle2 className="h-4 w-4 text-teal-600" />
                <span>Portal</span>
              </button>
              {currentUser.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => handleLinkClick('/admin')}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                    route === '/admin'
                      ? 'bg-[#0B1F3A] text-white'
                      : 'border border-slate-200 text-[#0B1F3A] hover:bg-slate-50'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4 text-teal-500" />
                  <span>Admin</span>
                </button>
              )}
              <button
                type="button"
                onClick={logout}
                title="Sign Out"
                className="inline-flex items-center rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => signInWithGoogle()}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              <LogIn className="h-4 w-4 text-teal-600" />
              <span>Patient Sign In</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleLinkClick('/appointments')}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
          >
            <CalendarPlus className="h-4 w-4" />
            <span>Book Appointment</span>
          </button>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle Menu"
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pt-3 pb-5 lg:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <button
                key={item.to}
                type="button"
                onClick={() => handleLinkClick(item.to)}
                className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                  route === item.to
                    ? 'bg-teal-50 text-teal-700'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleTestimonialsJump}
              className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Testimonials
            </button>
            <div className="my-2 border-t border-slate-100 pt-2">
              {currentUser ? (
                <div className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleLinkClick('/portal')}
                    className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-800 hover:bg-slate-50"
                  >
                    <UserCircle2 className="h-4 w-4 text-teal-600" />
                    <span>Patient Portal ({currentUser.fullName})</span>
                  </button>
                  {currentUser.role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => handleLinkClick('/admin')}
                      className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#0B1F3A] hover:bg-slate-50"
                    >
                      <ShieldCheck className="h-4 w-4 text-teal-600" />
                      <span>Clinic Admin Dashboard</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                    }}
                    className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    signInWithGoogle();
                    setMobileOpen(false);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-800"
                >
                  <LogIn className="h-4 w-4 text-teal-600" />
                  <span>Sign In with Google</span>
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => handleLinkClick('/appointments')}
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-4 py-3 text-sm font-semibold text-white"
            >
              <CalendarPlus className="h-4 w-4" />
              <span>Book an Appointment</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
