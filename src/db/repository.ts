import { and, asc, desc, eq, ne, or, sql } from 'drizzle-orm';
import { CLINIC_IMAGES, MARKET_PRESETS } from '../data/markets.ts';
import type {
  AdminOverviewStats,
  AppointmentStatus,
  AppointmentType,
  ClinicSettings,
  MarketCode,
  ReviewStatus,
} from '../types.ts';
import { db } from './index.ts';
import {
  appointments,
  clinicSettings,
  contactMessages,
  doctors,
  newsletterSubscribers,
  reviews,
  services,
  users,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;

function formatFutureDate(daysAhead: number): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + daysAhead);
  return dt.toISOString().slice(0, 10);
}

export async function ensureClinicSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        const existingSettings = await db.select().from(clinicSettings).limit(1);
        if (existingSettings.length === 0) {
          const uae = MARKET_PRESETS.UAE;
          await db.insert(clinicSettings).values({
            clinicName: 'MediCare Pro',
            tagline: 'International Private Medical & Dental Center',
            activeMarket: uae.code,
            currencyCode: uae.currencyCode,
            currencySymbol: uae.currencySymbol,
            exchangeRateFromUsd: uae.exchangeRateFromUsd,
            defaultPhoneCode: uae.defaultPhoneCode,
            timezone: uae.timezone,
            primaryPhone: uae.primaryPhone,
            emergencyPhone: uae.emergencyPhone,
            whatsappNumber: uae.whatsappNumber,
            email: uae.email,
            address: uae.address,
            city: uae.city,
            country: uae.country,
            latitude: uae.latitude,
            longitude: uae.longitude,
            openingHours: uae.openingHours,
            emergencyHours: uae.emergencyHours,
          });
        }

        const existingDoctors = await db.select().from(doctors).limit(1);
        if (existingDoctors.length === 0) {
          const insertedDoctors = await db
            .insert(doctors)
            .values([
              {
                slug: 'dr-tariq-al-mansoor-demo',
                fullName: 'Dr. Tariq Al-Mansoor',
                specialization: 'General Physician',
                qualifications: 'MBBS, MRCGP (Illustrative Demo Profile)',
                experienceYears: 14,
                bio: 'Fictional demo profile representing our primary care and preventive family medicine lead. Focuses on chronic condition screening, travel medicine, and comprehensive adult health assessments.',
                languages: ['English', 'Arabic', 'Urdu'],
                availabilityDays: 'Mon – Sat · 09:00 AM – 06:00 PM',
                availableSlots: [
                  '09:00 AM',
                  '10:00 AM',
                  '11:30 AM',
                  '02:00 PM',
                  '03:30 PM',
                  '05:00 PM',
                ],
                consultationFeeUsd: 80,
                whatsappNumber: '+971505550191',
                imageUrl: CLINIC_IMAGES.doctors.physician,
                featured: true,
                isDemo: true,
                active: true,
              },
              {
                slug: 'dr-claire-bennett-demo',
                fullName: 'Dr. Claire Bennett',
                specialization: 'Dentist',
                qualifications: 'BDS, MSc Restorative Dentistry (Demo Profile)',
                experienceYears: 11,
                bio: 'Fictional demo profile representing our restorative and cosmetic dentistry specialist. Combines digital smile scanning, gentle root canal therapy, and minimally invasive whitening.',
                languages: ['English', 'French'],
                availabilityDays: 'Mon – Fri · 09:30 AM – 07:00 PM',
                availableSlots: [
                  '09:30 AM',
                  '11:00 AM',
                  '01:30 PM',
                  '03:00 PM',
                  '04:30 PM',
                  '06:00 PM',
                ],
                consultationFeeUsd: 95,
                whatsappNumber: '+971505550192',
                imageUrl: CLINIC_IMAGES.doctors.dentist,
                featured: true,
                isDemo: true,
                active: true,
              },
              {
                slug: 'dr-arthur-sterling-demo',
                fullName: 'Dr. Arthur Sterling',
                specialization: 'Cardiologist',
                qualifications: 'MD, FACC Fellowship (Illustrative Demo Profile)',
                experienceYears: 18,
                bio: 'Fictional demo profile illustrating non-invasive cardiovascular diagnostics, ECG stress evaluations, blood pressure management, and long-term preventive heart care.',
                languages: ['English', 'German'],
                availabilityDays: 'Mon – Thu & Sat · 10:00 AM – 05:30 PM',
                availableSlots: [
                  '10:00 AM',
                  '11:00 AM',
                  '01:00 PM',
                  '02:30 PM',
                  '04:00 PM',
                ],
                consultationFeeUsd: 140,
                whatsappNumber: '+971505550193',
                imageUrl: CLINIC_IMAGES.doctors.cardiologist,
                featured: true,
                isDemo: true,
                active: true,
              },
              {
                slug: 'dr-nadia-farooq-demo',
                fullName: 'Dr. Nadia Farooq',
                specialization: 'Dermatologist',
                qualifications: 'MD, Clinical Dermatology (Demo Profile)',
                experienceYears: 10,
                bio: 'Fictional demo profile covering clinical dermatology, acne and eczema protocols, mole mapping, and gentle medical laser skin rejuvenation.',
                languages: ['English', 'Urdu', 'Arabic'],
                availabilityDays: 'Tue – Sat · 10:00 AM – 06:30 PM',
                availableSlots: [
                  '10:00 AM',
                  '11:30 AM',
                  '02:00 PM',
                  '03:30 PM',
                  '05:00 PM',
                ],
                consultationFeeUsd: 110,
                whatsappNumber: '+971505550194',
                imageUrl: CLINIC_IMAGES.doctors.dermatologist,
                featured: true,
                isDemo: true,
                active: true,
              },
              {
                slug: 'dr-hannah-brooklyn-demo',
                fullName: 'Dr. Hannah Brooks',
                specialization: 'Pediatrician',
                qualifications: 'MD, Pediatric Care Specialist (Demo Profile)',
                experienceYears: 13,
                bio: 'Fictional demo profile dedicated to newborn wellness checks, childhood immunizations, developmental milestones, and warm family consultations.',
                languages: ['English', 'Spanish'],
                availabilityDays: 'Mon – Sat · 08:30 AM – 04:30 PM',
                availableSlots: [
                  '08:30 AM',
                  '09:45 AM',
                  '11:00 AM',
                  '01:30 PM',
                  '03:00 PM',
                ],
                consultationFeeUsd: 90,
                whatsappNumber: '+971505550195',
                imageUrl: CLINIC_IMAGES.doctors.pediatrician,
                featured: false,
                isDemo: true,
                active: true,
              },
              {
                slug: 'dr-kenji-tanaka-demo',
                fullName: 'Dr. Kenji Sato',
                specialization: 'Orthopedic Specialist',
                qualifications: 'MS Ortho, Sports Medicine (Demo Profile)',
                experienceYears: 15,
                bio: 'Fictional demo profile focused on joint preservation, sports injury rehabilitation, spine ergonomics, and non-surgical musculoskeletal diagnostics.',
                languages: ['English', 'Japanese'],
                availabilityDays: 'Mon – Fri · 10:30 AM – 06:00 PM',
                availableSlots: [
                  '10:30 AM',
                  '12:00 PM',
                  '02:00 PM',
                  '03:45 PM',
                  '05:15 PM',
                ],
                consultationFeeUsd: 125,
                whatsappNumber: '+971505550196',
                imageUrl: CLINIC_IMAGES.doctors.orthopedic,
                featured: false,
                isDemo: true,
                active: true,
              },
            ])
            .returning();

          const bySpec = new Map(insertedDoctors.map((d) => [d.specialization, d.id]));
          const gpId = bySpec.get('General Physician') ?? insertedDoctors[0].id;
          const dentistId = bySpec.get('Dentist') ?? insertedDoctors[0].id;
          const cardioId = bySpec.get('Cardiologist') ?? insertedDoctors[0].id;
          const dermId = bySpec.get('Dermatologist') ?? insertedDoctors[0].id;
          const pedsId = bySpec.get('Pediatrician') ?? insertedDoctors[0].id;
          const orthoId = bySpec.get('Orthopedic Specialist') ?? insertedDoctors[0].id;

          const insertedServices = await db
            .insert(services)
            .values([
              {
                slug: 'general-consultation',
                title: 'General Consultation',
                category: 'Medical',
                shortDescription:
                  'Thorough primary care assessment, acute symptom relief, and personalized preventive care plans.',
                description:
                  'Comprehensive outpatient medical consultations for adults and families, including vitals assessment, diagnostic referrals, medication reviews, and long-term wellness guidance.',
                benefits: [
                  'Same-day in-clinic or video appointments',
                  'Integrated diagnostic lab and imaging coordination',
                  'Tailored follow-up plan for chronic wellness',
                ],
                durationMinutes: 30,
                startingFeeUsd: 80,
                doctorId: gpId,
                imageUrl: CLINIC_IMAGES.aboutSuite,
                featured: true,
                active: true,
              },
              {
                slug: 'dental-care',
                title: 'Dental Care',
                category: 'Dental',
                shortDescription:
                  'Preventive oral exams, digital X-rays, ultrasonic hygiene scaling, and restorative fillings.',
                description:
                  'Complete preventive and restorative dental care delivered in bright, anxiety-free suites using digital intraoral imaging and gentle ultrasonic cleaning protocols.',
                benefits: [
                  'Low-radiation digital intraoral diagnostics',
                  'Pain-free ultrasonic plaque and tartar scaling',
                  'Tooth-colored composite restorations',
                ],
                durationMinutes: 45,
                startingFeeUsd: 95,
                doctorId: dentistId,
                imageUrl: CLINIC_IMAGES.services.dentalCare,
                featured: true,
                active: true,
              },
              {
                slug: 'teeth-whitening',
                title: 'Teeth Whitening',
                category: 'Dental',
                shortDescription:
                  'Clinical LED enamel brightening designed for safe, immediate, sensitivity-controlled results.',
                description:
                  'In-office professional LED teeth whitening supervised by dental clinicians, featuring gum barrier protection and enamel-safe desensitizing serum.',
                benefits: [
                  'Noticeably brighter smile in a single 60-minute visit',
                  'Enamel-safe medical-grade whitening gel',
                  'Custom post-treatment shade maintenance guide',
                ],
                durationMinutes: 60,
                startingFeeUsd: 220,
                doctorId: dentistId,
                imageUrl: CLINIC_IMAGES.services.teethWhitening,
                featured: true,
                active: true,
              },
              {
                slug: 'root-canal-treatment',
                title: 'Root Canal Treatment',
                category: 'Dental',
                shortDescription:
                  'Precision microscopic endodontic therapy to relieve tooth pain and preserve natural teeth.',
                description:
                  'Modern rotary endodontic treatment performed under targeted local anesthesia with digital apex mapping for comfortable, predictable tooth preservation.',
                benefits: [
                  'Gentle anesthesia for comfort-focused care',
                  'High-precision rotary cleaning and sealing',
                  'Preserves natural tooth structure and bite',
                ],
                durationMinutes: 75,
                startingFeeUsd: 290,
                doctorId: dentistId,
                imageUrl: CLINIC_IMAGES.services.dentalCare,
                featured: false,
                active: true,
              },
              {
                slug: 'cosmetic-dentistry',
                title: 'Cosmetic Dentistry',
                category: 'Dental',
                shortDescription:
                  'Porcelain veneers, composite bonding, and digital smile design crafted for natural harmony.',
                description:
                  'Bespoke smile enhancement combining 3D digital smile previews, ultra-thin porcelain veneers, and precision aesthetic bonding.',
                benefits: [
                  'Digital 3D smile preview prior to treatment',
                  'Natural translucency and stain-resistant ceramics',
                  'Conservative tooth preparation philosophy',
                ],
                durationMinutes: 60,
                startingFeeUsd: 350,
                doctorId: dentistId,
                imageUrl: CLINIC_IMAGES.services.teethWhitening,
                featured: false,
                active: true,
              },
              {
                slug: 'skin-treatment',
                title: 'Skin Treatment',
                category: 'Medical',
                shortDescription:
                  'Evidence-based dermatology for acne, pigmentation, eczema, and clinical skin renewal.',
                description:
                  'Clinical dermatological evaluations and customized barrier-repair protocols alongside medical-grade aesthetic laser options for healthy, resilient skin.',
                benefits: [
                  'Personalized dermatoscopic skin assessment',
                  'Targeted medical regimens for chronic skin conditions',
                  'Safe protocols calibrated for diverse skin tones',
                ],
                durationMinutes: 40,
                startingFeeUsd: 110,
                doctorId: dermId,
                imageUrl: CLINIC_IMAGES.services.skinTreatment,
                featured: true,
                active: true,
              },
              {
                slug: 'child-healthcare',
                title: 'Child Healthcare',
                category: 'Medical',
                shortDescription:
                  'Gentle pediatric wellness checks, growth tracking, vaccinations, and acute child care.',
                description:
                  'Warm, family-centered pediatric care from infancy through adolescence, covering routine developmental checks, immunizations, and same-day sick visits.',
                benefits: [
                  'Calm, child-friendly consultation environment',
                  'Comprehensive growth and milestone monitoring',
                  'Direct follow-up guidance for parents',
                ],
                durationMinutes: 35,
                startingFeeUsd: 90,
                doctorId: pedsId,
                imageUrl: CLINIC_IMAGES.services.childHealthcare,
                featured: true,
                active: true,
              },
              {
                slug: 'heart-checkups',
                title: 'Heart Checkups',
                category: 'Diagnostics',
                shortDescription:
                  'Comprehensive cardiac risk screening, resting ECG, blood pressure, and lipid evaluation.',
                description:
                  'Preventive and diagnostic cardiology workups designed to detect early cardiovascular risk markers using 12-lead ECG, echocardiogram referrals, and metabolic panels.',
                benefits: [
                  '12-lead digital ECG with same-visit specialist review',
                  'Hypertension and cholesterol management plan',
                  'Executive cardiac wellness summary report',
                ],
                durationMinutes: 45,
                startingFeeUsd: 150,
                doctorId: cardioId,
                imageUrl: CLINIC_IMAGES.services.heartCheckup,
                featured: true,
                active: true,
              },
              {
                slug: 'laboratory-testing',
                title: 'Laboratory Testing',
                category: 'Diagnostics',
                shortDescription:
                  'Fast, accurate blood panels, hormone profiles, vitamin screening, and metabolic testing.',
                description:
                  'On-site phlebotomy and automated diagnostic laboratory workflows providing rapid turnaround on complete blood counts, HbA1c, thyroid, and wellness panels.',
                benefits: [
                  'Minimal wait time sample collection',
                  'Same-day digital results for routine panels',
                  'Clinician interpretation included on follow-up',
                ],
                durationMinutes: 20,
                startingFeeUsd: 65,
                doctorId: gpId,
                imageUrl: CLINIC_IMAGES.services.labTesting,
                featured: false,
                active: true,
              },
              {
                slug: 'preventive-healthcare',
                title: 'Preventive Healthcare',
                category: 'Preventive',
                shortDescription:
                  'Annual executive physicals, musculoskeletal mobility screening, and longevity checkups.',
                description:
                  'Proactive annual health screenings combining primary physician review, posture and joint mobility assessment, cardiac screening, and comprehensive lab panels.',
                benefits: [
                  'Coordinated multi-specialty screening in one visit',
                  'Joint, spine, and metabolic baseline benchmarking',
                  'Actionable 12-month lifestyle and care roadmap',
                ],
                durationMinutes: 60,
                startingFeeUsd: 195,
                doctorId: orthoId,
                imageUrl: CLINIC_IMAGES.aboutSuite,
                featured: false,
                active: true,
              },
            ])
            .returning();

          const dentalService = insertedServices.find((s) => s.slug === 'dental-care');
          const gpService = insertedServices.find((s) => s.slug === 'general-consultation');
          const cardioService = insertedServices.find((s) => s.slug === 'heart-checkups');
          const skinService = insertedServices.find((s) => s.slug === 'skin-treatment');

          await db.insert(appointments).values([
            {
              bookingReference: 'MC-2026-1041',
              patientName: 'Zainab Al-Hashimi (Demo)',
              patientEmail: 'zainab.demo@example.com',
              countryCode: '+971',
              patientPhone: '50 555 1041',
              doctorId: dentistId,
              serviceId: dentalService?.id ?? null,
              appointmentDate: formatFutureDate(1),
              timeSlot: '09:30 AM',
              appointmentType: 'In-person',
              notes: 'Demo booking: Annual dental checkup and scaling.',
              status: 'Confirmed',
            },
            {
              bookingReference: 'MC-2026-1042',
              patientName: 'Usman Qureshi (Demo)',
              patientEmail: 'usman.demo@example.com',
              countryCode: '+92',
              patientPhone: '300 555 1042',
              doctorId: gpId,
              serviceId: gpService?.id ?? null,
              appointmentDate: formatFutureDate(1),
              timeSlot: '10:00 AM',
              appointmentType: 'Online Consultation',
              notes: 'Demo booking: Preventive health lab report review.',
              status: 'Pending',
            },
            {
              bookingReference: 'MC-2026-1043',
              patientName: 'Oliver Grant (Demo)',
              patientEmail: 'oliver.demo@example.com',
              countryCode: '+44',
              patientPhone: '7700 900412',
              doctorId: cardioId,
              serviceId: cardioService?.id ?? null,
              appointmentDate: formatFutureDate(2),
              timeSlot: '11:00 AM',
              appointmentType: 'In-person',
              notes: 'Demo booking: Baseline resting ECG and consultation.',
              status: 'Confirmed',
            },
            {
              bookingReference: 'MC-2026-1044',
              patientName: 'Maya Patel (Demo)',
              patientEmail: 'maya.demo@example.com',
              countryCode: '+1',
              patientPhone: '212 555 0199',
              doctorId: dermId,
              serviceId: skinService?.id ?? null,
              appointmentDate: formatFutureDate(3),
              timeSlot: '02:00 PM',
              appointmentType: 'Online Consultation',
              notes: 'Demo booking: Follow-up skincare routine consultation.',
              status: 'Pending',
            },
          ]);
        }

        const existingReviews = await db.select().from(reviews).limit(1);
        if (existingReviews.length === 0) {
          await db.insert(reviews).values([
            {
              patientName: 'Amina K. (Demo Review)',
              patientLocation: 'Dubai, UAE',
              serviceName: 'Dental Care & Whitening',
              rating: 5,
              comment:
                'Sample review: Spotless dental suite, transparent pricing upfront, and gentle hygiene scaling with zero discomfort.',
              reviewDate: '2026-10-14',
              status: 'approved',
              isDemo: true,
            },
            {
              patientName: 'Hamza R. (Demo Review)',
              patientLocation: 'Lahore, Pakistan',
              serviceName: 'Heart Checkups',
              rating: 5,
              comment:
                'Sample review: Booked an ECG heart checkup online in under two minutes and received my specialist review the same afternoon.',
              reviewDate: '2026-10-28',
              status: 'approved',
              isDemo: true,
            },
            {
              patientName: 'Charlotte W. (Demo Review)',
              patientLocation: 'London, UK',
              serviceName: 'Child Healthcare',
              rating: 5,
              comment:
                'Sample review: Calm, welcoming pediatric clinic room that immediately put our five-year-old at ease.',
              reviewDate: '2026-11-05',
              status: 'approved',
              isDemo: true,
            },
            {
              patientName: 'Daniel M. (Demo Review)',
              patientLocation: 'New York, USA',
              serviceName: 'General Consultation',
              rating: 5,
              comment:
                'Sample review: Online consultation started right on schedule and lab requisitions were coordinated seamlessly.',
              reviewDate: '2026-11-12',
              status: 'approved',
              isDemo: true,
            },
            {
              patientName: 'Farah S. (Demo Review)',
              patientLocation: 'Abu Dhabi, UAE',
              serviceName: 'Skin Treatment',
              rating: 4,
              comment:
                'Sample review: Clear explanation of treatment options without pressure. Very organized reception desk.',
              reviewDate: '2026-11-19',
              status: 'pending',
              isDemo: true,
            },
          ]);
        }
      } catch (error) {
        seedPromise = null;
        console.error('Failed to seed MediCare Pro database:', error);
        throw new Error('Failed to initialize clinic data.', { cause: error });
      }
    })();
  }
  return seedPromise;
}

export async function getClinicSettings(): Promise<ClinicSettings> {
  await ensureClinicSeeded();
  try {
    const rows = await db.select().from(clinicSettings).limit(1);
    const s = rows[0];
    return {
      ...s,
      activeMarket: s.activeMarket as MarketCode,
    };
  } catch (error) {
    console.error('Database query failed in getClinicSettings:', error);
    throw new Error('Failed to load clinic settings.', { cause: error });
  }
}

export async function updateClinicSettings(
  patch: Partial<Omit<ClinicSettings, 'id'>>
): Promise<ClinicSettings> {
  await ensureClinicSeeded();
  try {
    const current = await getClinicSettings();
    const rows = await db
      .update(clinicSettings)
      .set({
        ...(patch.clinicName !== undefined ? { clinicName: patch.clinicName } : {}),
        ...(patch.tagline !== undefined ? { tagline: patch.tagline } : {}),
        ...(patch.activeMarket !== undefined ? { activeMarket: patch.activeMarket } : {}),
        ...(patch.currencyCode !== undefined ? { currencyCode: patch.currencyCode } : {}),
        ...(patch.currencySymbol !== undefined ? { currencySymbol: patch.currencySymbol } : {}),
        ...(patch.exchangeRateFromUsd !== undefined
          ? { exchangeRateFromUsd: patch.exchangeRateFromUsd }
          : {}),
        ...(patch.defaultPhoneCode !== undefined
          ? { defaultPhoneCode: patch.defaultPhoneCode }
          : {}),
        ...(patch.timezone !== undefined ? { timezone: patch.timezone } : {}),
        ...(patch.primaryPhone !== undefined ? { primaryPhone: patch.primaryPhone } : {}),
        ...(patch.emergencyPhone !== undefined ? { emergencyPhone: patch.emergencyPhone } : {}),
        ...(patch.whatsappNumber !== undefined ? { whatsappNumber: patch.whatsappNumber } : {}),
        ...(patch.email !== undefined ? { email: patch.email } : {}),
        ...(patch.address !== undefined ? { address: patch.address } : {}),
        ...(patch.city !== undefined ? { city: patch.city } : {}),
        ...(patch.country !== undefined ? { country: patch.country } : {}),
        ...(patch.latitude !== undefined ? { latitude: patch.latitude } : {}),
        ...(patch.longitude !== undefined ? { longitude: patch.longitude } : {}),
        ...(patch.openingHours !== undefined ? { openingHours: patch.openingHours } : {}),
        ...(patch.emergencyHours !== undefined ? { emergencyHours: patch.emergencyHours } : {}),
        updatedAt: new Date(),
      })
      .where(eq(clinicSettings.id, current.id))
      .returning();

    return {
      ...rows[0],
      activeMarket: rows[0].activeMarket as MarketCode,
    };
  } catch (error) {
    console.error('Database query failed in updateClinicSettings:', error);
    throw new Error('Failed to update clinic settings.', { cause: error });
  }
}

export async function listDoctors(includeInactive = false) {
  await ensureClinicSeeded();
  try {
    const rows = includeInactive
      ? await db.select().from(doctors).orderBy(asc(doctors.id))
      : await db
          .select()
          .from(doctors)
          .where(eq(doctors.active, true))
          .orderBy(desc(doctors.featured), asc(doctors.id));
    return rows;
  } catch (error) {
    console.error('Database query failed in listDoctors:', error);
    throw new Error('Failed to load doctors.', { cause: error });
  }
}

export async function createDoctor(input: {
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
  featured?: boolean;
}) {
  await ensureClinicSeeded();
  try {
    const slugBase = input.fullName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const slug = `${slugBase}-${Date.now().toString(36)}`;
    const rows = await db
      .insert(doctors)
      .values({
        slug,
        fullName: input.fullName,
        specialization: input.specialization,
        qualifications: input.qualifications,
        experienceYears: input.experienceYears,
        bio: input.bio,
        languages: input.languages,
        availabilityDays: input.availabilityDays,
        availableSlots: input.availableSlots,
        consultationFeeUsd: input.consultationFeeUsd,
        whatsappNumber: input.whatsappNumber,
        imageUrl: input.imageUrl,
        featured: Boolean(input.featured),
        isDemo: true,
        active: true,
      })
      .returning();
    return rows[0];
  } catch (error) {
    console.error('Database query failed in createDoctor:', error);
    throw new Error('Failed to add doctor profile.', { cause: error });
  }
}

export async function updateDoctor(
  id: number,
  patch: Partial<{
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
    active: boolean;
  }>
) {
  try {
    const rows = await db
      .update(doctors)
      .set(patch)
      .where(eq(doctors.id, id))
      .returning();
    return rows[0] || null;
  } catch (error) {
    console.error('Database query failed in updateDoctor:', error);
    throw new Error('Failed to update doctor profile.', { cause: error });
  }
}

export async function deleteDoctor(id: number) {
  try {
    const rows = await db.delete(doctors).where(eq(doctors.id, id)).returning();
    return rows[0] || null;
  } catch (error) {
    console.error('Database query failed in deleteDoctor:', error);
    throw new Error('Failed to delete doctor profile.', { cause: error });
  }
}

export async function listServices(includeInactive = false) {
  await ensureClinicSeeded();
  try {
    const allDoctors = await db.select().from(doctors);
    const docMap = new Map(allDoctors.map((d) => [d.id, d]));

    const rows = includeInactive
      ? await db.select().from(services).orderBy(asc(services.id))
      : await db
          .select()
          .from(services)
          .where(eq(services.active, true))
          .orderBy(desc(services.featured), asc(services.id));

    return rows.map((svc) => {
      const doc = svc.doctorId ? docMap.get(svc.doctorId) : undefined;
      return {
        ...svc,
        doctorName: doc?.fullName,
        doctorSpecialization: doc?.specialization,
      };
    });
  } catch (error) {
    console.error('Database query failed in listServices:', error);
    throw new Error('Failed to load medical services.', { cause: error });
  }
}

export async function createService(input: {
  title: string;
  category: string;
  shortDescription: string;
  description: string;
  benefits: string[];
  durationMinutes: number;
  startingFeeUsd: number;
  doctorId: number | null;
  imageUrl: string;
  featured?: boolean;
}) {
  await ensureClinicSeeded();
  try {
    const slugBase = input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const slug = `${slugBase}-${Date.now().toString(36)}`;
    const rows = await db
      .insert(services)
      .values({
        slug,
        title: input.title,
        category: input.category,
        shortDescription: input.shortDescription,
        description: input.description,
        benefits: input.benefits,
        durationMinutes: input.durationMinutes,
        startingFeeUsd: input.startingFeeUsd,
        doctorId: input.doctorId,
        imageUrl: input.imageUrl,
        featured: Boolean(input.featured),
        active: true,
      })
      .returning();
    return rows[0];
  } catch (error) {
    console.error('Database query failed in createService:', error);
    throw new Error('Failed to create medical service.', { cause: error });
  }
}

export async function updateService(
  id: number,
  patch: Partial<{
    title: string;
    category: string;
    shortDescription: string;
    description: string;
    benefits: string[];
    durationMinutes: number;
    startingFeeUsd: number;
    doctorId: number | null;
    imageUrl: string;
    featured: boolean;
    active: boolean;
  }>
) {
  try {
    const rows = await db
      .update(services)
      .set(patch)
      .where(eq(services.id, id))
      .returning();
    return rows[0] || null;
  } catch (error) {
    console.error('Database query failed in updateService:', error);
    throw new Error('Failed to update medical service.', { cause: error });
  }
}

export async function deleteService(id: number) {
  try {
    const rows = await db.delete(services).where(eq(services.id, id)).returning();
    return rows[0] || null;
  } catch (error) {
    console.error('Database query failed in deleteService:', error);
    throw new Error('Failed to delete medical service.', { cause: error });
  }
}

export async function getDoctorAvailableSlots(doctorId: number, date: string) {
  await ensureClinicSeeded();
  try {
    const docRows = await db
      .select()
      .from(doctors)
      .where(eq(doctors.id, doctorId))
      .limit(1);
    const doctor = docRows[0];
    if (!doctor) {
      return [];
    }

    const bookedRows = await db
      .select({ timeSlot: appointments.timeSlot })
      .from(appointments)
      .where(
        and(
          eq(appointments.doctorId, doctorId),
          eq(appointments.appointmentDate, date),
          ne(appointments.status, 'Cancelled')
        )
      );

    const bookedSet = new Set(bookedRows.map((r) => r.timeSlot));
    return doctor.availableSlots.map((slot) => ({
      slot,
      available: !bookedSet.has(slot),
    }));
  } catch (error) {
    console.error('Database query failed in getDoctorAvailableSlots:', error);
    throw new Error('Failed to check doctor slot availability.', { cause: error });
  }
}

export class SlotConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SlotConflictError';
  }
}

export async function createAppointment(input: {
  userUid?: string | null;
  patientName: string;
  patientEmail: string;
  countryCode: string;
  patientPhone: string;
  doctorId: number;
  serviceId: number | null;
  appointmentDate: string;
  timeSlot: string;
  appointmentType: AppointmentType;
  notes?: string;
}) {
  await ensureClinicSeeded();
  try {
    const docRows = await db
      .select()
      .from(doctors)
      .where(eq(doctors.id, input.doctorId))
      .limit(1);
    const doctor = docRows[0];
    if (!doctor || !doctor.active) {
      throw new Error('Selected doctor is not currently available.');
    }

    if (!doctor.availableSlots.includes(input.timeSlot)) {
      throw new Error('Selected time slot is outside the doctor consultation schedule.');
    }

    const existingSlot = await db
      .select({ id: appointments.id })
      .from(appointments)
      .where(
        and(
          eq(appointments.doctorId, input.doctorId),
          eq(appointments.appointmentDate, input.appointmentDate),
          eq(appointments.timeSlot, input.timeSlot),
          ne(appointments.status, 'Cancelled')
        )
      )
      .limit(1);

    if (existingSlot.length > 0) {
      throw new SlotConflictError(
        'This time slot has just been booked. Please select another available time slot.'
      );
    }

    let serviceTitle: string | undefined;
    if (input.serviceId) {
      const svcRows = await db
        .select()
        .from(services)
        .where(eq(services.id, input.serviceId))
        .limit(1);
      serviceTitle = svcRows[0]?.title;
    }

    const bookingReference = `MC-${new Date().getFullYear()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const inserted = await db
      .insert(appointments)
      .values({
        bookingReference,
        userUid: input.userUid ?? null,
        patientName: input.patientName,
        patientEmail: input.patientEmail,
        countryCode: input.countryCode,
        patientPhone: input.patientPhone,
        doctorId: input.doctorId,
        serviceId: input.serviceId,
        appointmentDate: input.appointmentDate,
        timeSlot: input.timeSlot,
        appointmentType: input.appointmentType,
        notes: input.notes || '',
        status: 'Pending',
      })
      .returning();

    return {
      ...inserted[0],
      appointmentType: inserted[0].appointmentType as AppointmentType,
      status: inserted[0].status as AppointmentStatus,
      doctorName: doctor.fullName,
      doctorSpecialization: doctor.specialization,
      serviceTitle,
      createdAt: inserted[0].createdAt.toISOString(),
    };
  } catch (error) {
    if (error instanceof SlotConflictError) {
      throw error;
    }
    console.error('Database query failed in createAppointment:', error);
    throw new Error(
      error instanceof Error ? error.message : 'Failed to create appointment.',
      { cause: error }
    );
  }
}

export async function listAppointments(filter?: {
  userUid?: string;
  email?: string;
}) {
  await ensureClinicSeeded();
  try {
    const [allDoctors, allServices] = await Promise.all([
      db.select().from(doctors),
      db.select().from(services),
    ]);
    const docMap = new Map(allDoctors.map((d) => [d.id, d]));
    const svcMap = new Map(allServices.map((s) => [s.id, s]));

    const rows = filter?.userUid
      ? await db
          .select()
          .from(appointments)
          .where(
            filter.email
              ? or(
                  eq(appointments.userUid, filter.userUid),
                  sql`lower(${appointments.patientEmail}) = lower(${filter.email})`
                )
              : eq(appointments.userUid, filter.userUid)
          )
          .orderBy(desc(appointments.createdAt))
      : await db
          .select()
          .from(appointments)
          .orderBy(desc(appointments.createdAt));

    return rows.map((appt) => {
      const doc = docMap.get(appt.doctorId);
      const svc = appt.serviceId ? svcMap.get(appt.serviceId) : undefined;
      return {
        ...appt,
        appointmentType: appt.appointmentType as AppointmentType,
        status: appt.status as AppointmentStatus,
        doctorName: doc?.fullName || 'Assigned Clinician',
        doctorSpecialization: doc?.specialization || '',
        serviceTitle: svc?.title || 'General Consultation',
        createdAt: appt.createdAt.toISOString(),
      };
    });
  } catch (error) {
    console.error('Database query failed in listAppointments:', error);
    throw new Error('Failed to load appointments.', { cause: error });
  }
}

export async function updateAppointmentStatus(
  appointmentId: number,
  status: AppointmentStatus
) {
  try {
    const rows = await db
      .update(appointments)
      .set({
        status,
        ...(status === 'Cancelled' ? { cancellationRequested: false } : {}),
      })
      .where(eq(appointments.id, appointmentId))
      .returning();
    return rows[0] || null;
  } catch (error) {
    console.error('Database query failed in updateAppointmentStatus:', error);
    throw new Error('Failed to update appointment status.', { cause: error });
  }
}

export async function requestAppointmentCancellation(
  appointmentId: number,
  userUid: string,
  userEmail: string,
  reason: string
) {
  try {
    const rows = await db
      .select()
      .from(appointments)
      .where(eq(appointments.id, appointmentId))
      .limit(1);
    const appt = rows[0];
    if (!appt) {
      return { found: false as const, forbidden: false as const };
    }
    const ownsByUid = appt.userUid === userUid;
    const ownsByEmail =
      appt.patientEmail.toLowerCase() === userEmail.toLowerCase();
    if (!ownsByUid && !ownsByEmail) {
      return { found: true as const, forbidden: true as const };
    }

    const updated = await db
      .update(appointments)
      .set({
        cancellationRequested: true,
        cancellationReason: reason || 'Requested via Patient Portal',
      })
      .where(eq(appointments.id, appointmentId))
      .returning();

    return {
      found: true as const,
      forbidden: false as const,
      appointment: updated[0],
    };
  } catch (error) {
    console.error('Database query failed in requestAppointmentCancellation:', error);
    throw new Error('Failed to submit cancellation request.', { cause: error });
  }
}

export async function listReviews(approvedOnly = true) {
  await ensureClinicSeeded();
  try {
    const rows = approvedOnly
      ? await db
          .select()
          .from(reviews)
          .where(eq(reviews.status, 'approved'))
          .orderBy(desc(reviews.id))
      : await db.select().from(reviews).orderBy(desc(reviews.id));
    return rows.map((r) => ({
      ...r,
      status: r.status as ReviewStatus,
    }));
  } catch (error) {
    console.error('Database query failed in listReviews:', error);
    throw new Error('Failed to load patient reviews.', { cause: error });
  }
}

export async function createReview(input: {
  patientName: string;
  patientLocation: string;
  serviceName: string;
  rating: number;
  comment: string;
  userUid?: string | null;
}) {
  await ensureClinicSeeded();
  try {
    const reviewDate = new Date().toISOString().slice(0, 10);
    const rows = await db
      .insert(reviews)
      .values({
        patientName: input.patientName,
        patientLocation: input.patientLocation,
        serviceName: input.serviceName,
        rating: Math.min(5, Math.max(1, Math.round(input.rating))),
        comment: input.comment,
        reviewDate,
        status: 'pending',
        isDemo: false,
        userUid: input.userUid ?? null,
      })
      .returning();
    return rows[0];
  } catch (error) {
    console.error('Database query failed in createReview:', error);
    throw new Error('Failed to submit patient review.', { cause: error });
  }
}

export async function updateReviewStatus(id: number, status: ReviewStatus) {
  try {
    const rows = await db
      .update(reviews)
      .set({ status })
      .where(eq(reviews.id, id))
      .returning();
    return rows[0] || null;
  } catch (error) {
    console.error('Database query failed in updateReviewStatus:', error);
    throw new Error('Failed to moderate review.', { cause: error });
  }
}

export async function deleteReview(id: number) {
  try {
    const rows = await db.delete(reviews).where(eq(reviews.id, id)).returning();
    return rows[0] || null;
  } catch (error) {
    console.error('Database query failed in deleteReview:', error);
    throw new Error('Failed to delete review.', { cause: error });
  }
}

export async function createContactMessage(input: {
  fullName: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}) {
  await ensureClinicSeeded();
  try {
    const rows = await db
      .insert(contactMessages)
      .values({
        fullName: input.fullName,
        email: input.email,
        phone: input.phone || '',
        subject: input.subject,
        message: input.message,
        status: 'new',
      })
      .returning();
    return rows[0];
  } catch (error) {
    console.error('Database query failed in createContactMessage:', error);
    throw new Error('Failed to send contact inquiry.', { cause: error });
  }
}

export async function listContactMessages() {
  await ensureClinicSeeded();
  try {
    const rows = await db
      .select()
      .from(contactMessages)
      .orderBy(desc(contactMessages.createdAt));
    return rows.map((m) => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
    }));
  } catch (error) {
    console.error('Database query failed in listContactMessages:', error);
    throw new Error('Failed to load contact inquiries.', { cause: error });
  }
}

export async function subscribeNewsletter(email: string) {
  await ensureClinicSeeded();
  try {
    const rows = await db
      .insert(newsletterSubscribers)
      .values({ email: email.trim().toLowerCase() })
      .onConflictDoNothing({ target: newsletterSubscribers.email })
      .returning();
    return { subscribed: true, alreadyExists: rows.length === 0 };
  } catch (error) {
    console.error('Database query failed in subscribeNewsletter:', error);
    throw new Error('Failed to subscribe to clinic updates.', { cause: error });
  }
}

export async function getAdminOverviewStats(): Promise<AdminOverviewStats> {
  await ensureClinicSeeded();
  try {
    const [allAppts, allDoctors, allUsers, allServices, allReviews] =
      await Promise.all([
        db.select().from(appointments),
        db.select().from(doctors),
        db.select().from(users),
        db.select().from(services),
        db.select().from(reviews),
      ]);

    const pendingAppointments = allAppts.filter((a) => a.status === 'Pending').length;
    const confirmedAppointments = allAppts.filter((a) => a.status === 'Confirmed').length;
    const cancelledAppointments = allAppts.filter((a) => a.status === 'Cancelled').length;
    const pendingReviews = allReviews.filter((r) => r.status === 'pending').length;

    const svcMap = new Map(allServices.map((s) => [s.id, s.title]));
    const svcCounts = new Map<string, number>();
    for (const appt of allAppts) {
      const label = (appt.serviceId && svcMap.get(appt.serviceId)) || 'General Consultation';
      svcCounts.set(label, (svcCounts.get(label) || 0) + 1);
    }

    const serviceBreakdown = Array.from(svcCounts.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const byDateMap = new Map<string, { total: number; confirmed: number }>();
    for (const appt of allAppts) {
      const entry = byDateMap.get(appt.appointmentDate) || { total: 0, confirmed: 0 };
      entry.total += 1;
      if (appt.status === 'Confirmed') entry.confirmed += 1;
      byDateMap.set(appt.appointmentDate, entry);
    }

    const monthlyTrend = Array.from(byDateMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([label, counts]) => ({ label, ...counts }));

    return {
      totalAppointments: allAppts.length,
      pendingAppointments,
      confirmedAppointments,
      cancelledAppointments,
      totalDoctors: allDoctors.length,
      totalPatients: allUsers.filter((u) => u.role === 'patient').length,
      totalServices: allServices.length,
      pendingReviews,
      monthlyTrend,
      serviceBreakdown,
    };
  } catch (error) {
    console.error('Database query failed in getAdminOverviewStats:', error);
    throw new Error('Failed to load clinic analytics.', { cause: error });
  }
}
