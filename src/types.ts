export type UserRole = 'patient' | 'admin';

export type AppointmentType = 'In-person' | 'Online Consultation';
export type AppointmentStatus = 'Pending' | 'Confirmed' | 'Cancelled';
export type ReviewStatus = 'pending' | 'approved' | 'rejected';
export type MarketCode = 'PK' | 'UAE' | 'UK' | 'USA';

export interface UserAccount {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  countryCode: string;
  dateOfBirth: string;
  gender: string;
  city: string;
  role: UserRole;
  avatarUrl: string;
  createdAt: string;
}

export interface DoctorProfile {
  id: number;
  slug: string;
  fullName: string;
  specialization: string;
  qualifications: string;
  experienceYears: number;
  bio: string;
  languages: string[];
  availabilityDays: string;
  availableSlots: string[];
  consultationFeeUsd: number;
  whatsappNumber: string;
  imageUrl: string;
  featured: boolean;
  isDemo: boolean;
  active: boolean;
}

export interface MedicalService {
  id: number;
  slug: string;
  title: string;
  category: string;
  shortDescription: string;
  description: string;
  benefits: string[];
  durationMinutes: number;
  startingFeeUsd: number;
  doctorId: number | null;
  doctorName?: string;
  doctorSpecialization?: string;
  imageUrl: string;
  featured: boolean;
  active: boolean;
}

export interface AppointmentRecord {
  id: number;
  bookingReference: string;
  userUid: string | null;
  patientName: string;
  patientEmail: string;
  countryCode: string;
  patientPhone: string;
  doctorId: number;
  doctorName?: string;
  doctorSpecialization?: string;
  serviceId: number | null;
  serviceTitle?: string;
  appointmentDate: string;
  timeSlot: string;
  appointmentType: AppointmentType;
  notes: string;
  status: AppointmentStatus;
  cancellationRequested: boolean;
  cancellationReason: string;
  createdAt: string;
}

export interface PatientReview {
  id: number;
  patientName: string;
  patientLocation: string;
  serviceName: string;
  rating: number;
  comment: string;
  reviewDate: string;
  status: ReviewStatus;
  isDemo: boolean;
  userUid: string | null;
}

export interface ClinicSettings {
  id: number;
  clinicName: string;
  tagline: string;
  activeMarket: MarketCode;
  currencyCode: string;
  currencySymbol: string;
  exchangeRateFromUsd: string;
  defaultPhoneCode: string;
  timezone: string;
  primaryPhone: string;
  emergencyPhone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  city: string;
  country: string;
  latitude: string;
  longitude: string;
  openingHours: string;
  emergencyHours: string;
}

export interface ContactMessageRecord {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface SlotAvailabilityItem {
  slot: string;
  available: boolean;
}

export interface AdminOverviewStats {
  totalAppointments: number;
  pendingAppointments: number;
  confirmedAppointments: number;
  cancelledAppointments: number;
  totalDoctors: number;
  totalPatients: number;
  totalServices: number;
  pendingReviews: number;
  monthlyTrend: { label: string; total: number; confirmed: number }[];
  serviceBreakdown: { label: string; count: number }[];
}

export type AppRoute =
  | '/'
  | '/about'
  | '/doctors'
  | '/services'
  | '/appointments'
  | '/contact'
  | '/portal'
  | '/admin';
