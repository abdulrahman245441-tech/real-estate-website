import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useClinic } from '../context/ClinicContext.tsx';

export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const digits = phoneNumber.replace(/[^0-9]/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export const WhatsAppWidget: React.FC = () => {
  const { settings } = useClinic();
  if (!settings?.whatsappNumber) return null;

  const href = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.clinicName}, I would like to inquire about booking a medical or dental appointment.`
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with MediCare Pro on WhatsApp"
      className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#0D9488] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-900/20 transition hover:-translate-y-0.5 hover:bg-teal-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
    >
      <MessageCircle className="h-5 w-5 shrink-0" />
      <span className="hidden whitespace-nowrap sm:inline">WhatsApp Desk</span>
    </a>
  );
};
