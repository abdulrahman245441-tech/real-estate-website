import React from 'react';
import {
  Clock,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Stethoscope,
} from 'lucide-react';
import { useClinic } from '../context/ClinicContext.tsx';
import { buildWhatsAppUrl } from './WhatsAppWidget.tsx';

export const Footer: React.FC = () => {
  const { navigate, settings } = useClinic();

  const whatsappHref = buildWhatsAppUrl(
    settings?.whatsappNumber || '+971505550190',
    `Hello ${settings?.clinicName || 'MediCare Pro'}, I would like to ask about an appointment.`
  );

  return (
    <footer className="border-t border-slate-200 bg-[#0B1F3A] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-teal-400">
                <Stethoscope className="h-5 w-5" />
              </span>
              <span className="text-lg font-bold tracking-tight text-white">
                MediCare <span className="text-teal-400">Pro</span>
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              {settings?.tagline ||
                'International outpatient medical & dental center delivering attentive care across Pakistan, UAE, UK, and USA.'}
            </p>
            <div className="mt-5 flex items-center gap-2 text-xs text-teal-300">
              <Globe className="h-4 w-4 shrink-0" />
              <span>
                Active Region: {settings?.country || 'United Arab Emirates'} ({settings?.currencyCode || 'AED'})
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold tracking-wider text-white uppercase">
              Clinic Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="text-slate-400 transition hover:text-teal-300"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="text-slate-400 transition hover:text-teal-300"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/doctors')}
                  className="text-slate-400 transition hover:text-teal-300"
                >
                  Doctors Directory
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/services')}
                  className="text-slate-400 transition hover:text-teal-300"
                >
                  Medical &amp; Dental Services
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/appointments')}
                  className="text-slate-400 transition hover:text-teal-300"
                >
                  Book Appointment
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="text-slate-400 transition hover:text-teal-300"
                >
                  Contact &amp; Location
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold tracking-wider text-white uppercase">
              Patient &amp; Clinic Portals
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/portal')}
                  className="text-slate-400 transition hover:text-teal-300"
                >
                  Patient Portal
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/admin')}
                  className="text-slate-400 transition hover:text-teal-300"
                >
                  Clinic Admin Dashboard
                </button>
              </li>
              <li>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-teal-300 transition hover:text-teal-200"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp Appointment Desk</span>
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold tracking-wider text-white uppercase">
              Contact Details
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                <span>
                  {settings?.address || 'Building 42, Al Razi Street, Dubai Healthcare City'},{' '}
                  {settings?.city || 'Dubai'}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-teal-400" />
                <span className="tabular-nums">
                  {settings?.primaryPhone || '+971 4 555 0190'}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-teal-400" />
                <span>{settings?.email || 'care@medicarepro-clinic.example'}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                <span>{settings?.openingHours || 'Mon – Sat: 08:30 AM – 09:00 PM'}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} MediCare Pro Clinic &amp; Dental Platform. Sample doctor
            profiles and demo reviews are illustrative only.
          </p>
          <p className="text-slate-500">
            Timezone: {settings?.timezone || 'Asia/Dubai (GMT+4)'}
          </p>
        </div>
      </div>
    </footer>
  );
};
