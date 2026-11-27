import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { MARKET_PRESETS } from './src/data/markets.ts';
import {
  createAppointment,
  createContactMessage,
  createDoctor,
  createReview,
  createService,
  deleteDoctor,
  deleteReview,
  deleteService,
  getAdminOverviewStats,
  getClinicSettings,
  getDoctorAvailableSlots,
  listAppointments,
  listContactMessages,
  listDoctors,
  listReviews,
  listServices,
  requestAppointmentCancellation,
  SlotConflictError,
  subscribeNewsletter,
  updateAppointmentStatus,
  updateClinicSettings,
  updateDoctor,
  updateReviewStatus,
  updateService,
} from './src/db/repository.ts';
import { listUsers, updateUserProfile, updateUserRole } from './src/db/users.ts';
import {
  AuthRequest,
  optionalAuth,
  requireAdmin,
  requireAuth,
} from './src/middleware/auth.ts';
import type {
  AppointmentStatus,
  AppointmentType,
  MarketCode,
  ReviewStatus,
} from './src/types.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function parsePositiveInt(val: unknown): number | null {
  const num = Number(val);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT || 3000);

  app.use(express.json({ limit: '8mb' }));

  // Serve uploaded clinic images with strict path confinement
  app.get('/uploads/:filename', (req: Request, res: Response) => {
    const safeName = path.basename(req.params.filename || '');
    const resolved = path.resolve(UPLOADS_DIR, safeName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      return res.status(404).json({ error: 'File not found' });
    }
    return res.sendFile(resolved);
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'MediCare Pro',
      mapsConfigured: Boolean(process.env.VITE_GOOGLE_MAPS_API_KEY),
    });
  });

  // Public bootstrap data
  app.get('/api/bootstrap', async (_req: Request, res: Response) => {
    try {
      const [settings, doctorsList, servicesList, approvedReviews] = await Promise.all([
        getClinicSettings(),
        listDoctors(false),
        listServices(false),
        listReviews(true),
      ]);
      res.json({
        settings,
        doctors: doctorsList,
        services: servicesList,
        reviews: approvedReviews,
      });
    } catch (error: any) {
      console.error('Bootstrap error:', error);
      res.status(500).json({ error: error?.message || 'Failed to load clinic data.' });
    }
  });

  app.get('/api/doctors', async (_req: Request, res: Response) => {
    try {
      const rows = await listDoctors(false);
      res.json(rows);
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Failed to load doctors.' });
    }
  });

  app.get('/api/services', async (_req: Request, res: Response) => {
    try {
      const rows = await listServices(false);
      res.json(rows);
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Failed to load services.' });
    }
  });

  app.get('/api/appointments/slots', async (req: Request, res: Response) => {
    const doctorId = parsePositiveInt(req.query.doctorId);
    const date = typeof req.query.date === 'string' ? req.query.date.trim() : '';
    if (!doctorId || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: 'Valid doctorId and YYYY-MM-DD date are required.' });
    }
    try {
      const slots = await getDoctorAvailableSlots(doctorId, date);
      res.json({ doctorId, date, slots });
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Failed to check slot availability.' });
    }
  });

  app.post('/api/appointments', optionalAuth, async (req: AuthRequest, res: Response) => {
    const body = req.body || {};
    const patientName = typeof body.patientName === 'string' ? body.patientName.trim() : '';
    const patientEmail = typeof body.patientEmail === 'string' ? body.patientEmail.trim() : '';
    const countryCode = typeof body.countryCode === 'string' ? body.countryCode.trim() : '+971';
    const patientPhone = typeof body.patientPhone === 'string' ? body.patientPhone.trim() : '';
    const doctorId = parsePositiveInt(body.doctorId);
    const serviceId = body.serviceId ? parsePositiveInt(body.serviceId) : null;
    const appointmentDate =
      typeof body.appointmentDate === 'string' ? body.appointmentDate.trim() : '';
    const timeSlot = typeof body.timeSlot === 'string' ? body.timeSlot.trim() : '';
    const appointmentType: AppointmentType =
      body.appointmentType === 'Online Consultation' ? 'Online Consultation' : 'In-person';
    const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 1000) : '';

    if (patientName.length < 2) {
      return res.status(400).json({ error: 'Please enter the patient full name.' });
    }
    if (!isValidEmail(patientEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (patientPhone.length < 5) {
      return res.status(400).json({ error: 'Please enter a valid contact phone number.' });
    }
    if (!doctorId) {
      return res.status(400).json({ error: 'Please select a doctor.' });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(appointmentDate)) {
      return res.status(400).json({ error: 'Please select a valid appointment date.' });
    }
    if (!timeSlot) {
      return res.status(400).json({ error: 'Please select an available time slot.' });
    }

    try {
      const created = await createAppointment({
        userUid: req.user?.uid ?? null,
        patientName,
        patientEmail,
        countryCode,
        patientPhone,
        doctorId,
        serviceId,
        appointmentDate,
        timeSlot,
        appointmentType,
        notes,
      });
      res.status(201).json(created);
    } catch (error: any) {
      if (error instanceof SlotConflictError) {
        return res.status(409).json({ error: error.message });
      }
      res.status(400).json({ error: error?.message || 'Could not complete appointment booking.' });
    }
  });

  app.get('/api/reviews', async (_req: Request, res: Response) => {
    try {
      const rows = await listReviews(true);
      res.json(rows);
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Failed to load reviews.' });
    }
  });

  app.post('/api/reviews', optionalAuth, async (req: AuthRequest, res: Response) => {
    const body = req.body || {};
    const patientName = typeof body.patientName === 'string' ? body.patientName.trim() : '';
    const patientLocation =
      typeof body.patientLocation === 'string' ? body.patientLocation.trim() : '';
    const serviceName = typeof body.serviceName === 'string' ? body.serviceName.trim() : '';
    const rating = Number(body.rating);
    const comment = typeof body.comment === 'string' ? body.comment.trim() : '';

    if (patientName.length < 2 || comment.length < 10) {
      return res
        .status(400)
        .json({ error: 'Please enter your name and a brief review (min 10 characters).' });
    }

    try {
      const created = await createReview({
        patientName,
        patientLocation: patientLocation || 'Verified Visitor',
        serviceName: serviceName || 'General Consultation',
        rating: Number.isFinite(rating) ? rating : 5,
        comment,
        userUid: req.user?.uid ?? null,
      });
      res.status(201).json(created);
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Failed to submit review.' });
    }
  });

  app.post('/api/contact', async (req: Request, res: Response) => {
    const body = req.body || {};
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (fullName.length < 2 || !isValidEmail(email) || message.length < 5) {
      return res
        .status(400)
        .json({ error: 'Please provide your name, a valid email address, and your message.' });
    }

    try {
      const saved = await createContactMessage({
        fullName,
        email,
        phone,
        subject: subject || 'Clinic Inquiry',
        message,
      });
      res.status(201).json(saved);
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Failed to send inquiry.' });
    }
  });

  app.post('/api/newsletter', async (req: Request, res: Response) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    try {
      const result = await subscribeNewsletter(email);
      res.status(201).json(result);
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Failed to subscribe.' });
    }
  });

  // Authenticated Patient Portal Routes
  app.get('/api/portal/me', requireAuth, async (req: AuthRequest, res: Response) => {
    res.json({
      user: {
        ...req.dbUser,
        createdAt: req.dbUser?.createdAt.toISOString(),
      },
    });
  });

  app.patch('/api/portal/profile', requireAuth, async (req: AuthRequest, res: Response) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const body = req.body || {};
    try {
      const updated = await updateUserProfile(req.user.uid, {
        fullName: typeof body.fullName === 'string' ? body.fullName.trim() : undefined,
        phone: typeof body.phone === 'string' ? body.phone.trim() : undefined,
        countryCode: typeof body.countryCode === 'string' ? body.countryCode.trim() : undefined,
        dateOfBirth: typeof body.dateOfBirth === 'string' ? body.dateOfBirth.trim() : undefined,
        gender: typeof body.gender === 'string' ? body.gender.trim() : undefined,
        city: typeof body.city === 'string' ? body.city.trim() : undefined,
      });
      res.json({
        user: updated ? { ...updated, createdAt: updated.createdAt.toISOString() } : null,
      });
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Failed to update profile.' });
    }
  });

  app.get('/api/portal/appointments', requireAuth, async (req: AuthRequest, res: Response) => {
    if (!req.user || !req.dbUser) return res.status(401).json({ error: 'Unauthorized' });
    try {
      const rows = await listAppointments({
        userUid: req.user.uid,
        email: req.dbUser.email,
      });
      res.json(rows);
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Failed to load appointments.' });
    }
  });

  app.post(
    '/api/portal/appointments/:id/cancel-request',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      if (!req.user || !req.dbUser) return res.status(401).json({ error: 'Unauthorized' });
      const id = parsePositiveInt(req.params.id);
      if (!id) return res.status(400).json({ error: 'Invalid appointment ID.' });
      const reason =
        typeof req.body?.reason === 'string' ? req.body.reason.trim().slice(0, 300) : '';

      try {
        const result = await requestAppointmentCancellation(
          id,
          req.user.uid,
          req.dbUser.email,
          reason
        );
        if (!result.found) return res.status(404).json({ error: 'Appointment not found.' });
        if (result.forbidden) {
          return res.status(403).json({ error: 'You cannot modify another patient booking.' });
        }
        res.json(result.appointment);
      } catch (error: any) {
        res.status(500).json({ error: error?.message || 'Failed to submit cancellation request.' });
      }
    }
  );

  // Admin Dashboard Routes
  app.get(
    '/api/admin/overview',
    requireAuth,
    requireAdmin,
    async (_req: AuthRequest, res: Response) => {
      try {
        const [
          stats,
          doctorsList,
          servicesList,
          appointmentsList,
          usersList,
          reviewsList,
          messagesList,
          settings,
        ] = await Promise.all([
          getAdminOverviewStats(),
          listDoctors(true),
          listServices(true),
          listAppointments(),
          listUsers(),
          listReviews(false),
          listContactMessages(),
          getClinicSettings(),
        ]);

        res.json({
          stats,
          doctors: doctorsList,
          services: servicesList,
          appointments: appointmentsList,
          users: usersList.map((u) => ({ ...u, createdAt: u.createdAt.toISOString() })),
          reviews: reviewsList,
          messages: messagesList,
          settings,
        });
      } catch (error: any) {
        res.status(500).json({ error: error?.message || 'Failed to load admin overview.' });
      }
    }
  );

  app.post(
    '/api/uploads',
    requireAuth,
    requireAdmin,
    (req: AuthRequest, res: Response) => {
      const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
      const match = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/);
      if (!match) {
        return res.status(400).json({ error: 'Invalid image payload. Allowed: PNG, JPG, WEBP.' });
      }
      const mime = match[1];
      const buf = Buffer.from(match[2], 'base64');
      if (buf.length > 4 * 1024 * 1024) {
        return res.status(400).json({ error: 'Image file size must be under 4MB.' });
      }
      const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
      const filename = `clinic-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
      const target = path.resolve(UPLOADS_DIR, filename);
      if (!target.startsWith(UPLOADS_DIR + path.sep)) {
        return res.status(400).json({ error: 'Invalid filename.' });
      }
      fs.writeFileSync(target, buf);
      res.status(201).json({ url: `/uploads/${filename}` });
    }
  );

  app.post(
    '/api/admin/doctors',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const b = req.body || {};
      if (!b.fullName || !b.specialization || !b.qualifications) {
        return res
          .status(400)
          .json({ error: 'Doctor name, specialization, and qualifications are required.' });
      }
      try {
        const created = await createDoctor({
          fullName: String(b.fullName).trim(),
          specialization: String(b.specialization).trim(),
          qualifications: String(b.qualifications).trim(),
          experienceYears: Number(b.experienceYears) || 5,
          bio: String(b.bio || '').trim() || 'Fictional demo clinician profile.',
          languages: Array.isArray(b.languages)
            ? b.languages.map(String)
            : String(b.languages || 'English')
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
          availabilityDays: String(b.availabilityDays || 'Mon – Fri · 09:00 AM – 05:00 PM'),
          availableSlots: Array.isArray(b.availableSlots)
            ? b.availableSlots.map(String)
            : ['09:00 AM', '11:00 AM', '02:00 PM', '04:00 PM'],
          consultationFeeUsd: Number(b.consultationFeeUsd) || 85,
          whatsappNumber: String(b.whatsappNumber || '+971505550190'),
          imageUrl: String(b.imageUrl || '/src/assets/images/doc_general_physician_1795791986460.jpg'),
          featured: Boolean(b.featured),
        });
        res.status(201).json(created);
      } catch (error: any) {
        res.status(500).json({ error: error?.message || 'Failed to add doctor.' });
      }
    }
  );

  app.patch(
    '/api/admin/doctors/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const id = parsePositiveInt(req.params.id);
      if (!id) return res.status(400).json({ error: 'Invalid doctor ID.' });
      try {
        const updated = await updateDoctor(id, req.body || {});
        if (!updated) return res.status(404).json({ error: 'Doctor not found.' });
        res.json(updated);
      } catch (error: any) {
        res.status(500).json({ error: error?.message || 'Failed to update doctor.' });
      }
    }
  );

  app.delete(
    '/api/admin/doctors/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const id = parsePositiveInt(req.params.id);
      if (!id) return res.status(400).json({ error: 'Invalid doctor ID.' });
      try {
        const deleted = await deleteDoctor(id);
        if (!deleted) return res.status(404).json({ error: 'Doctor not found.' });
        res.json({ deleted: true });
      } catch (error: any) {
        res.status(500).json({ error: error?.message || 'Failed to delete doctor.' });
      }
    }
  );

  app.post(
    '/api/admin/services',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const b = req.body || {};
      if (!b.title || !b.shortDescription) {
        return res.status(400).json({ error: 'Service title and summary are required.' });
      }
      try {
        const created = await createService({
          title: String(b.title).trim(),
          category: String(b.category || 'Medical'),
          shortDescription: String(b.shortDescription).trim(),
          description: String(b.description || b.shortDescription).trim(),
          benefits: Array.isArray(b.benefits)
            ? b.benefits.map(String)
            : ['Clinician-supervised assessment', 'Transparent consultation pricing'],
          durationMinutes: Number(b.durationMinutes) || 30,
          startingFeeUsd: Number(b.startingFeeUsd) || 75,
          doctorId: b.doctorId ? parsePositiveInt(b.doctorId) : null,
          imageUrl: String(b.imageUrl || '/src/assets/images/clinic_about_suite_1795791987247.jpg'),
          featured: Boolean(b.featured),
        });
        res.status(201).json(created);
      } catch (error: any) {
        res.status(500).json({ error: error?.message || 'Failed to create service.' });
      }
    }
  );

  app.patch(
    '/api/admin/services/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const id = parsePositiveInt(req.params.id);
      if (!id) return res.status(400).json({ error: 'Invalid service ID.' });
      try {
        const updated = await updateService(id, req.body || {});
        if (!updated) return res.status(404).json({ error: 'Service not found.' });
        res.json(updated);
      } catch (error: any) {
        res.status(500).json({ error: error?.message || 'Failed to update service.' });
      }
    }
  );

  app.delete(
    '/api/admin/services/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const id = parsePositiveInt(req.params.id);
      if (!id) return res.status(400).json({ error: 'Invalid service ID.' });
      try {
        const deleted = await deleteService(id);
        if (!deleted) return res.status(404).json({ error: 'Service not found.' });
        res.json({ deleted: true });
      } catch (error: any) {
        res.status(500).json({ error: error?.message || 'Failed to delete service.' });
      }
    }
  );

  app.patch(
    '/api/admin/appointments/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const id = parsePositiveInt(req.params.id);
      const status = req.body?.status as AppointmentStatus;
      if (!id || !['Pending', 'Confirmed', 'Cancelled'].includes(status)) {
        return res.status(400).json({ error: 'Valid appointment ID and status are required.' });
      }
      try {
        const updated = await updateAppointmentStatus(id, status);
        if (!updated) return res.status(404).json({ error: 'Appointment not found.' });
        res.json(updated);
      } catch (error: any) {
        res.status(500).json({ error: error?.message || 'Failed to update appointment status.' });
      }
    }
  );

  app.patch(
    '/api/admin/users/:id/role',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const id = parsePositiveInt(req.params.id);
      const role = req.body?.role === 'admin' ? 'admin' : 'patient';
      if (!id) return res.status(400).json({ error: 'Invalid user ID.' });
      try {
        const updated = await updateUserRole(id, role);
        if (!updated) return res.status(404).json({ error: 'User not found.' });
        res.json({ ...updated, createdAt: updated.createdAt.toISOString() });
      } catch (error: any) {
        res.status(500).json({ error: error?.message || 'Failed to update user role.' });
      }
    }
  );

  app.patch(
    '/api/admin/reviews/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const id = parsePositiveInt(req.params.id);
      const status = req.body?.status as ReviewStatus;
      if (!id || !['pending', 'approved', 'rejected'].includes(status)) {
        return res.status(400).json({ error: 'Valid review ID and status are required.' });
      }
      try {
        const updated = await updateReviewStatus(id, status);
        if (!updated) return res.status(404).json({ error: 'Review not found.' });
        res.json(updated);
      } catch (error: any) {
        res.status(500).json({ error: error?.message || 'Failed to moderate review.' });
      }
    }
  );

  app.delete(
    '/api/admin/reviews/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const id = parsePositiveInt(req.params.id);
      if (!id) return res.status(400).json({ error: 'Invalid review ID.' });
      try {
        const deleted = await deleteReview(id);
        if (!deleted) return res.status(404).json({ error: 'Review not found.' });
        res.json({ deleted: true });
      } catch (error: any) {
        res.status(500).json({ error: error?.message || 'Failed to delete review.' });
      }
    }
  );

  app.patch(
    '/api/admin/settings',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res: Response) => {
      const b = req.body || {};
      try {
        if (b.applyMarketPreset && MARKET_PRESETS[b.applyMarketPreset as MarketCode]) {
          const preset = MARKET_PRESETS[b.applyMarketPreset as MarketCode];
          const updated = await updateClinicSettings({
            activeMarket: preset.code,
            currencyCode: preset.currencyCode,
            currencySymbol: preset.currencySymbol,
            exchangeRateFromUsd: preset.exchangeRateFromUsd,
            defaultPhoneCode: preset.defaultPhoneCode,
            timezone: preset.timezone,
            primaryPhone: preset.primaryPhone,
            emergencyPhone: preset.emergencyPhone,
            whatsappNumber: preset.whatsappNumber,
            email: preset.email,
            address: preset.address,
            city: preset.city,
            country: preset.country,
            latitude: preset.latitude,
            longitude: preset.longitude,
            openingHours: preset.openingHours,
            emergencyHours: preset.emergencyHours,
          });
          return res.json(updated);
        }

        const updated = await updateClinicSettings(b);
        res.json(updated);
      } catch (error: any) {
        res.status(500).json({ error: error?.message || 'Failed to update clinic settings.' });
      }
    }
  );

  // Vite middleware in development, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MediCare Pro server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
