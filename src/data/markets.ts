import type { MarketCode } from '../types.ts';

export interface MarketPreset {
  code: MarketCode;
  label: string;
  country: string;
  city: string;
  address: string;
  currencyCode: string;
  currencySymbol: string;
  exchangeRateFromUsd: string;
  defaultPhoneCode: string;
  timezone: string;
  primaryPhone: string;
  emergencyPhone: string;
  whatsappNumber: string;
  email: string;
  latitude: string;
  longitude: string;
  openingHours: string;
  emergencyHours: string;
}

export const MARKET_PRESETS: Record<MarketCode, MarketPreset> = {
  UAE: {
    code: 'UAE',
    label: 'United Arab Emirates (Dubai)',
    country: 'United Arab Emirates',
    city: 'Dubai',
    address: 'Building 42, Al Razi Street, Dubai Healthcare City',
    currencyCode: 'AED',
    currencySymbol: 'AED ',
    exchangeRateFromUsd: '3.67',
    defaultPhoneCode: '+971',
    timezone: 'Asia/Dubai (GMT+4)',
    primaryPhone: '+971 4 555 0190',
    emergencyPhone: '+971 4 555 0911',
    whatsappNumber: '+971505550190',
    email: 'care@medicarepro-clinic.example',
    latitude: '25.2314',
    longitude: '55.3186',
    openingHours: 'Mon - Sat: 08:30 AM - 09:00 PM | Sun: 10:00 AM - 06:00 PM',
    emergencyHours: '24/7 Urgent Medical & Dental Triage Desk',
  },
  PK: {
    code: 'PK',
    label: 'Pakistan (Lahore / Islamabad)',
    country: 'Pakistan',
    city: 'Lahore',
    address: '78-H Block, Main Boulevard, Gulberg III, Lahore',
    currencyCode: 'PKR',
    currencySymbol: 'PKR ',
    exchangeRateFromUsd: '278',
    defaultPhoneCode: '+92',
    timezone: 'Asia/Karachi (PKT)',
    primaryPhone: '+92 42 3555 0140',
    emergencyPhone: '+92 42 3555 0911',
    whatsappNumber: '+923005550140',
    email: 'lahore@medicarepro-clinic.example',
    latitude: '31.5122',
    longitude: '74.3496',
    openingHours: 'Mon - Sat: 09:00 AM - 10:00 PM | Sun: 11:00 AM - 06:00 PM',
    emergencyHours: '24/7 Urgent Care & Dental Trauma Support',
  },
  UK: {
    code: 'UK',
    label: 'United Kingdom (London)',
    country: 'United Kingdom',
    city: 'London',
    address: '118 Harley Street, Marylebone, London W1G 7JL',
    currencyCode: 'GBP',
    currencySymbol: '£',
    exchangeRateFromUsd: '0.79',
    defaultPhoneCode: '+44',
    timezone: 'Europe/London (GMT)',
    primaryPhone: '+44 20 7946 0192',
    emergencyPhone: '+44 20 7946 0999',
    whatsappNumber: '+447700900192',
    email: 'london@medicarepro-clinic.example',
    latitude: '51.5204',
    longitude: '-0.1483',
    openingHours: 'Mon - Fri: 08:00 AM - 07:30 PM | Sat: 09:00 AM - 05:00 PM',
    emergencyHours: 'Same-Day Urgent Private Consultation Line',
  },
  USA: {
    code: 'USA',
    label: 'United States (New York)',
    country: 'United States',
    city: 'New York',
    address: '450 Lexington Avenue, Suite 1400, Midtown Manhattan, NY',
    currencyCode: 'USD',
    currencySymbol: '$',
    exchangeRateFromUsd: '1',
    defaultPhoneCode: '+1',
    timezone: 'America/New_York (EST)',
    primaryPhone: '+1 (212) 555-0184',
    emergencyPhone: '+1 (212) 555-0911',
    whatsappNumber: '+12125550184',
    email: 'ny@medicarepro-clinic.example',
    latitude: '40.7527',
    longitude: '-73.9772',
    openingHours: 'Mon - Sat: 08:00 AM - 08:00 PM | Sun: Closed (Telehealth Open)',
    emergencyHours: '24/7 Nurse & On-Call Physician Triage',
  },
};

export const COUNTRY_CODES = [
  { code: '+971', label: 'UAE (+971)' },
  { code: '+92', label: 'Pakistan (+92)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+1', label: 'USA (+1)' },
  { code: '+966', label: 'Saudi Arabia (+966)' },
  { code: '+974', label: 'Qatar (+974)' },
];

export const CLINIC_IMAGES = {
  hero: '/src/assets/images/hero_medicare_clinic_1795791987449.jpg',
  aboutSuite: '/src/assets/images/clinic_about_suite_1795791987247.jpg',
  doctors: {
    physician: '/src/assets/images/doc_general_physician_1795791986460.jpg',
    dentist: '/src/assets/images/doc_dentist_1795791986182.jpg',
    cardiologist: '/src/assets/images/doc_cardiologist_1795791987118.jpg',
    dermatologist: '/src/assets/images/doc_dermatologist_1795791987525.jpg',
    pediatrician: '/src/assets/images/doc_pediatrician_1795791987338.jpg',
    orthopedic: '/src/assets/images/doc_orthopedic_1795791988214.jpg',
  },
  services: {
    dentalCare: '/src/assets/images/svc_dental_care_1795791987798.jpg',
    teethWhitening: '/src/assets/images/svc_teeth_whitening_1795791988819.jpg',
    heartCheckup: '/src/assets/images/svc_heart_checkup_1795792029410.jpg',
    skinTreatment: '/src/assets/images/svc_skin_treatment_1795791989119.jpg',
    childHealthcare: '/src/assets/images/svc_child_healthcare_1795791989456.jpg',
    labTesting: '/src/assets/images/svc_lab_testing_1795792027388.jpg',
  },
};

export function formatFee(feeUsd: number, symbol: string, rateStr: string): string {
  const rate = Number.parseFloat(rateStr);
  const multiplier = Number.isFinite(rate) && rate > 0 ? rate : 1;
  const converted = Math.round(feeUsd * multiplier);
  return `${symbol}${converted.toLocaleString('en-US')}`;
}
