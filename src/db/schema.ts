import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  fullName: text('full_name').notNull().default('Patient'),
  phone: text('phone').notNull().default(''),
  countryCode: text('country_code').notNull().default('+971'),
  dateOfBirth: text('date_of_birth').notNull().default(''),
  gender: text('gender').notNull().default(''),
  city: text('city').notNull().default(''),
  role: text('role').notNull().default('patient'),
  avatarUrl: text('avatar_url').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const doctors = pgTable('doctors', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  fullName: text('full_name').notNull(),
  specialization: text('specialization').notNull(),
  qualifications: text('qualifications').notNull(),
  experienceYears: integer('experience_years').notNull().default(8),
  bio: text('bio').notNull(),
  languages: jsonb('languages').$type<string[]>().notNull(),
  availabilityDays: text('availability_days').notNull(),
  availableSlots: jsonb('available_slots').$type<string[]>().notNull(),
  consultationFeeUsd: integer('consultation_fee_usd').notNull().default(85),
  whatsappNumber: text('whatsapp_number').notNull(),
  imageUrl: text('image_url').notNull(),
  featured: boolean('featured').notNull().default(false),
  isDemo: boolean('is_demo').notNull().default(true),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const services = pgTable('services', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  shortDescription: text('short_description').notNull(),
  description: text('description').notNull(),
  benefits: jsonb('benefits').$type<string[]>().notNull(),
  durationMinutes: integer('duration_minutes').notNull().default(30),
  startingFeeUsd: integer('starting_fee_usd').notNull().default(65),
  doctorId: integer('doctor_id').references(() => doctors.id, {
    onDelete: 'set null',
  }),
  imageUrl: text('image_url').notNull(),
  featured: boolean('featured').notNull().default(false),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const appointments = pgTable('appointments', {
  id: serial('id').primaryKey(),
  bookingReference: text('booking_reference').notNull().unique(),
  userUid: text('user_uid'),
  patientName: text('patient_name').notNull(),
  patientEmail: text('patient_email').notNull(),
  countryCode: text('country_code').notNull(),
  patientPhone: text('patient_phone').notNull(),
  doctorId: integer('doctor_id')
    .references(() => doctors.id, { onDelete: 'cascade' })
    .notNull(),
  serviceId: integer('service_id').references(() => services.id, {
    onDelete: 'set null',
  }),
  appointmentDate: text('appointment_date').notNull(),
  timeSlot: text('time_slot').notNull(),
  appointmentType: text('appointment_type').notNull(),
  notes: text('notes').notNull().default(''),
  status: text('status').notNull().default('Pending'),
  cancellationRequested: boolean('cancellation_requested').notNull().default(false),
  cancellationReason: text('cancellation_reason').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const reviews = pgTable('reviews', {
  id: serial('id').primaryKey(),
  patientName: text('patient_name').notNull(),
  patientLocation: text('patient_location').notNull(),
  serviceName: text('service_name').notNull(),
  rating: integer('rating').notNull().default(5),
  comment: text('comment').notNull(),
  reviewDate: text('review_date').notNull(),
  status: text('status').notNull().default('pending'),
  isDemo: boolean('is_demo').notNull().default(true),
  userUid: text('user_uid'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const clinicSettings = pgTable('clinic_settings', {
  id: serial('id').primaryKey(),
  clinicName: text('clinic_name').notNull(),
  tagline: text('tagline').notNull(),
  activeMarket: text('active_market').notNull().default('UAE'),
  currencyCode: text('currency_code').notNull().default('USD'),
  currencySymbol: text('currency_symbol').notNull().default('$'),
  exchangeRateFromUsd: text('exchange_rate_from_usd').notNull().default('1'),
  defaultPhoneCode: text('default_phone_code').notNull().default('+971'),
  timezone: text('timezone').notNull().default('Asia/Dubai (GMT+4)'),
  primaryPhone: text('primary_phone').notNull(),
  emergencyPhone: text('emergency_phone').notNull(),
  whatsappNumber: text('whatsapp_number').notNull(),
  email: text('email').notNull(),
  address: text('address').notNull(),
  city: text('city').notNull(),
  country: text('country').notNull(),
  latitude: text('latitude').notNull().default('25.1972'),
  longitude: text('longitude').notNull().default('55.2744'),
  openingHours: text('opening_hours').notNull(),
  emergencyHours: text('emergency_hours').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  fullName: text('full_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull().default(''),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('new'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const newsletterSubscribers = pgTable('newsletter_subscribers', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const doctorsRelations = relations(doctors, ({ many }) => ({
  services: many(services),
  appointments: many(appointments),
}));

export const servicesRelations = relations(services, ({ one, many }) => ({
  doctor: one(doctors, {
    fields: [services.doctorId],
    references: [doctors.id],
  }),
  appointments: many(appointments),
}));

export const appointmentsRelations = relations(appointments, ({ one }) => ({
  doctor: one(doctors, {
    fields: [appointments.doctorId],
    references: [doctors.id],
  }),
  service: one(services, {
    fields: [appointments.serviceId],
    references: [services.id],
  }),
}));
