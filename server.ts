import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  INITIAL_AGENTS,
  INITIAL_CATEGORIES,
  INITIAL_INQUIRIES,
  INITIAL_LOCATIONS,
  INITIAL_PROJECTS,
  INITIAL_PROPERTIES,
  INITIAL_VISITS,
  PROPERTY_IMAGES,
} from './src/data/seedData.ts';
import type {
  AgentProfile,
  DevelopmentProject,
  Inquiry,
  LocationItem,
  NewsletterSubscriber,
  Property,
  PropertyApprovalStatus,
  PropertyAvailabilityStatus,
  PropertyCategory,
  UserAccount,
  UserRole,
  VisitRequest,
} from './src/types.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_FILE = path.resolve(DATA_DIR, 'estatepro-db.json');

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const DEMO_MODE_ENABLED = process.env.ENABLE_DEMO_MODE !== 'false';

interface StoredUser extends UserAccount {
  passwordHash: string;
  passwordSalt: string;
}

interface DatabaseSchema {
  users: StoredUser[];
  agents: AgentProfile[];
  properties: Property[];
  projects: DevelopmentProject[];
  locations: LocationItem[];
  categories: PropertyCategory[];
  inquiries: Inquiry[];
  visits: VisitRequest[];
  newsletter: NewsletterSubscriber[];
}

function hashPassword(password: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const computed = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (computed.length !== expected.length) return false;
  return crypto.timingSafeEqual(computed, expected);
}

function signToken(payload: { uid: string; role: UserRole; exp: number }): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): { uid: string; role: UserRole; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed.uid !== 'string' || typeof parsed.exp !== 'number') return null;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function sanitizeUser(user: StoredUser): UserAccount {
  const { passwordHash: _ph, passwordSalt: _ps, ...safe } = user;
  return safe;
}

function createInitialDb(): DatabaseSchema {
  const makeDemoCredentials = (seedKey: string) => {
    const secretSeed = crypto.createHmac('sha256', SESSION_SECRET).update(seedKey).digest('hex');
    return hashPassword(secretSeed);
  };

  const adminCreds = makeDemoCredentials('demo-admin');
  const tariqCreds = makeDemoCredentials('demo-agent-1');
  const ayeshaCreds = makeDemoCredentials('demo-agent-2');
  const omarCreds = makeDemoCredentials('demo-agent-3');
  const buyerCreds = makeDemoCredentials('demo-customer');

  const users: StoredUser[] = [
    {
      id: 'user-admin',
      name: 'Zain Raza (Managing Director)',
      email: 'admin@estatepro.pk',
      phone: '+92 42 35781900',
      role: 'admin',
      city: 'Lahore',
      avatar: PROPERTY_IMAGES.agentTariq,
      favorites: [],
      createdAt: '2026-01-10T09:00:00.000Z',
      active: true,
      passwordHash: adminCreds.hash,
      passwordSalt: adminCreds.salt,
    },
    {
      id: 'user-agent-1',
      name: 'Tariq Mahmood',
      email: 'tariq@estatepro.pk',
      phone: '+92 300 8451920',
      role: 'agent',
      city: 'Lahore',
      avatar: PROPERTY_IMAGES.agentTariq,
      favorites: [],
      createdAt: '2026-02-01T09:00:00.000Z',
      active: true,
      passwordHash: tariqCreds.hash,
      passwordSalt: tariqCreds.salt,
    },
    {
      id: 'user-agent-2',
      name: 'Ayesha Khan',
      email: 'ayesha@estatepro.pk',
      phone: '+92 321 5190844',
      role: 'agent',
      city: 'Islamabad',
      avatar: PROPERTY_IMAGES.agentAyesha,
      favorites: [],
      createdAt: '2026-02-12T09:00:00.000Z',
      active: true,
      passwordHash: ayeshaCreds.hash,
      passwordSalt: ayeshaCreds.salt,
    },
    {
      id: 'user-agent-3',
      name: 'Omar Farooq',
      email: 'omar@estatepro.pk',
      phone: '+92 333 2194408',
      role: 'agent',
      city: 'Karachi',
      avatar: PROPERTY_IMAGES.agentOmar,
      favorites: [],
      createdAt: '2026-03-04T09:00:00.000Z',
      active: true,
      passwordHash: omarCreds.hash,
      passwordSalt: omarCreds.salt,
    },
    {
      id: 'user-customer-1',
      name: 'Saad Mansoor',
      email: 'buyer@estatepro.pk',
      phone: '+92 300 4129901',
      role: 'customer',
      city: 'Lahore',
      favorites: ['prop-1', 'prop-10'],
      createdAt: '2026-06-15T09:00:00.000Z',
      active: true,
      passwordHash: buyerCreds.hash,
      passwordSalt: buyerCreds.salt,
    },
  ];

  return {
    users,
    agents: INITIAL_AGENTS,
    properties: INITIAL_PROPERTIES,
    projects: INITIAL_PROJECTS,
    locations: INITIAL_LOCATIONS,
    categories: INITIAL_CATEGORIES,
    inquiries: INITIAL_INQUIRIES,
    visits: INITIAL_VISITS,
    newsletter: [],
  };
}

function ensureStorage(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }

  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as DatabaseSchema;
    if (!parsed.properties || !parsed.users) {
      throw new Error('Invalid DB schema');
    }
    return parsed;
  } catch {
    const initial = createInitialDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
}

let db: DatabaseSchema = ensureStorage();

function saveDb() {
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

interface AuthedRequest extends Request {
  authUser?: StoredUser;
}

function attachUser(req: AuthedRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice(7).trim();
    const decoded = verifyToken(token);
    if (decoded) {
      const found = db.users.find((u) => u.id === decoded.uid && u.active);
      if (found) req.authUser = found;
    }
  }
  next();
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.authUser) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  next();
}

function requireRoles(...roles: UserRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!roles.includes(req.authUser.role)) {
      res.status(403).json({ error: 'You do not have permission for this action.' });
      return;
    }
    next();
  };
}

function safeString(val: unknown, maxLen = 500): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function safeNumber(val: unknown, fallback = 0): number {
  const num = Number(val);
  return Number.isFinite(num) ? num : fallback;
}

function isValidHttpOrLocalImage(url: string): boolean {
  if (url.startsWith('/src/assets/images/') || url.startsWith('/uploads/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function areaToSqFt(value: number, unit: Property['areaUnit']): number {
  switch (unit) {
    case 'Kanal':
      return Math.round(value * 4500);
    case 'Marla':
      return Math.round(value * 225);
    case 'Sq Yds':
      return Math.round(value * 9);
    default:
      return Math.round(value);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));
  app.use(attachUser);

  // Serve uploaded property images safely
  app.get('/uploads/:filename', (req, res) => {
    const filename = path.basename(req.params.filename || '');
    if (!/^[a-zA-Z0-9._-]+$/.test(filename)) {
      res.status(400).json({ error: 'Invalid filename' });
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, filename);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }
    if (!fs.existsSync(resolved)) {
      res.status(404).json({ error: 'File not found' });
      return;
    }
    res.sendFile(resolved);
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      demoMode: DEMO_MODE_ENABLED,
      mapsConfigured: Boolean(process.env.VITE_GOOGLE_MAPS_API_KEY),
    });
  });

  // Upload image (agent or admin)
  app.post('/api/uploads', requireRoles('agent', 'admin'), (req: AuthedRequest, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only JPEG, PNG, or WebP images are supported.' });
      return;
    }
    const mime = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 2.5 * 1024 * 1024) {
      res.status(400).json({ error: 'Image size must be under 2.5 MB.' });
      return;
    }
    const ext = mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : 'jpg';
    const filename = `prop_${Date.now()}_${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload path' });
      return;
    }
    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({ url: `/uploads/${filename}` });
  });

  // Auth routes
  app.post('/api/auth/register', (req, res) => {
    const name = safeString(req.body?.name, 100);
    const email = safeString(req.body?.email, 140).toLowerCase();
    const phone = safeString(req.body?.phone, 40);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const city = safeString(req.body?.city, 60) || 'Lahore';
    const requestedRole: UserRole = req.body?.role === 'agent' ? 'agent' : 'customer';
    const agencyName = safeString(req.body?.agencyName, 120) || 'Independent Property Advisor';

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid full name and email address.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }
    if (db.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    const userId = `user-${crypto.randomUUID().slice(0, 8)}`;
    const newUser: StoredUser = {
      id: userId,
      name,
      email,
      phone: phone || '+92 300 0000000',
      role: requestedRole,
      city,
      avatar: PROPERTY_IMAGES.agentOmar,
      favorites: [],
      createdAt: new Date().toISOString(),
      active: true,
      passwordHash: hash,
      passwordSalt: salt,
    };
    db.users.push(newUser);

    if (requestedRole === 'agent') {
      const newAgent: AgentProfile = {
        id: `agent-${crypto.randomUUID().slice(0, 8)}`,
        userId,
        name,
        title: `Property Consultant · ${city}`,
        agencyName,
        city,
        markets: [city],
        phone: newUser.phone,
        whatsapp: newUser.phone.replace(/\D/g, '') || '923000000000',
        email,
        bio: `Registered EstatePro advisor specializing in residential and commercial opportunities across ${city}.`,
        avatar: PROPERTY_IMAGES.agentOmar,
        experienceYears: 3,
        dealsClosed: 0,
        verified: true,
      };
      db.agents.push(newAgent);
    }

    saveDb();
    const token = signToken({
      uid: newUser.id,
      role: newUser.role,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });
    res.status(201).json({ token, user: sanitizeUser(newUser) });
  });

  app.post('/api/auth/login', (req, res) => {
    const email = safeString(req.body?.email, 140).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const user = db.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    if (!user.active) {
      res.status(403).json({ error: 'This account has been suspended by an administrator.' });
      return;
    }
    const token = signToken({
      uid: user.id,
      role: user.role,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });
    res.json({ token, user: sanitizeUser(user) });
  });

  app.post('/api/auth/demo-login', (req, res) => {
    if (!DEMO_MODE_ENABLED) {
      res.status(403).json({ error: 'Demo mode is disabled in this environment.' });
      return;
    }
    const role = req.body?.role as UserRole;
    const targetEmail =
      role === 'admin'
        ? 'admin@estatepro.pk'
        : role === 'agent'
          ? 'tariq@estatepro.pk'
          : 'buyer@estatepro.pk';

    const user = db.users.find((u) => u.email === targetEmail);
    if (!user) {
      res.status(404).json({ error: 'Demo persona not found.' });
      return;
    }
    const token = signToken({
      uid: user.id,
      role: user.role,
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });
    res.json({ token, user: sanitizeUser(user) });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const agentProfile = db.agents.find((a) => a.userId === user.id) || null;
    res.json({ user: sanitizeUser(user), agentProfile });
  });

  app.patch('/api/auth/profile', requireAuth, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const name = safeString(req.body?.name, 100);
    const phone = safeString(req.body?.phone, 40);
    const city = safeString(req.body?.city, 60);
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (city) user.city = city;

    if (user.role === 'agent') {
      const agent = db.agents.find((a) => a.userId === user.id);
      if (agent) {
        if (name) agent.name = name;
        if (phone) {
          agent.phone = phone;
          agent.whatsapp = phone.replace(/\D/g, '') || agent.whatsapp;
        }
        if (city) agent.city = city;
        const bio = safeString(req.body?.bio, 600);
        const title = safeString(req.body?.title, 120);
        const agencyName = safeString(req.body?.agencyName, 120);
        if (bio) agent.bio = bio;
        if (title) agent.title = title;
        if (agencyName) agent.agencyName = agencyName;
      }
    }

    saveDb();
    const agentProfile = db.agents.find((a) => a.userId === user.id) || null;
    res.json({ user: sanitizeUser(user), agentProfile });
  });

  // Public Marketplace Data
  app.get('/api/properties', (req, res) => {
    const city = safeString(req.query.city, 60);
    const area = safeString(req.query.area, 100).toLowerCase();
    const category = safeString(req.query.category, 60);
    const purpose = safeString(req.query.purpose, 30);
    const q = safeString(req.query.q, 120).toLowerCase();
    const minPrice = safeNumber(req.query.minPrice, 0);
    const maxPrice = safeNumber(req.query.maxPrice, 0);
    const bedrooms = safeNumber(req.query.bedrooms, 0);
    const bathrooms = safeNumber(req.query.bathrooms, 0);
    const minSqFt = safeNumber(req.query.minSqFt, 0);
    const sort = safeString(req.query.sort, 30) || 'newest';

    let items = db.properties.filter((p) => p.approvalStatus === 'approved');

    if (city && city !== 'All') {
      items = items.filter((p) => p.city.toLowerCase() === city.toLowerCase());
    }
    if (area) {
      items = items.filter(
        (p) =>
          p.areaLocation.toLowerCase().includes(area) ||
          p.address.toLowerCase().includes(area) ||
          p.city.toLowerCase().includes(area)
      );
    }
    if (category && category !== 'All') {
      items = items.filter((p) => p.category === category);
    }
    if (purpose && purpose !== 'All') {
      items = items.filter((p) => p.purpose === purpose);
    }
    if (minPrice > 0) {
      items = items.filter((p) => p.pricePkr >= minPrice);
    }
    if (maxPrice > 0) {
      items = items.filter((p) => p.pricePkr <= maxPrice);
    }
    if (bedrooms > 0) {
      items = items.filter((p) => p.bedrooms >= bedrooms);
    }
    if (bathrooms > 0) {
      items = items.filter((p) => p.bathrooms >= bathrooms);
    }
    if (minSqFt > 0) {
      items = items.filter((p) => p.areaSqFt >= minSqFt);
    }
    if (q) {
      items = items.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.areaLocation.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    if (sort === 'price_asc') {
      items.sort((a, b) => a.pricePkr - b.pricePkr);
    } else if (sort === 'price_desc') {
      items.sort((a, b) => b.pricePkr - a.pricePkr);
    } else {
      items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    res.json({ properties: items });
  });

  app.get('/api/properties/:id', (req: AuthedRequest, res) => {
    const prop = db.properties.find((p) => p.id === req.params.id || p.slug === req.params.id);
    if (!prop) {
      res.status(404).json({ error: 'Property not found.' });
      return;
    }
    const agent = db.agents.find((a) => a.id === prop.agentId) || db.agents[0];
    if (prop.approvalStatus !== 'approved') {
      const user = req.authUser;
      const isOwner = user && agent && agent.userId === user.id;
      if (!user || (user.role !== 'admin' && !isOwner)) {
        res.status(404).json({ error: 'Property is not published.' });
        return;
      }
    }

    prop.views += 1;
    saveDb();

    const similar = db.properties
      .filter((p) => p.id !== prop.id && p.approvalStatus === 'approved' && (p.city === prop.city || p.category === prop.category))
      .slice(0, 3);

    res.json({ property: prop, agent, similar });
  });

  app.get('/api/agents', (_req, res) => {
    res.json({ agents: db.agents });
  });

  app.get('/api/projects', (_req, res) => {
    res.json({ projects: db.projects });
  });

  app.get('/api/locations', (_req, res) => {
    res.json({ locations: db.locations });
  });

  app.get('/api/categories', (_req, res) => {
    res.json({ categories: db.categories });
  });

  // Lead Generation (Inquiries, Visits, Newsletter)
  app.post('/api/inquiries', (req: AuthedRequest, res) => {
    const name = safeString(req.body?.name, 100);
    const email = safeString(req.body?.email, 140);
    const phone = safeString(req.body?.phone, 40);
    const message = safeString(req.body?.message, 1500);
    const propertyId = safeString(req.body?.propertyId, 80) || undefined;
    const agentId = safeString(req.body?.agentId, 80) || undefined;
    const source = req.body?.source === 'contact' || req.body?.source === 'agent' ? req.body.source : 'property';

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !phone || !message) {
      res.status(400).json({ error: 'Please complete your name, valid email, phone, and message.' });
      return;
    }

    const prop = propertyId ? db.properties.find((p) => p.id === propertyId) : undefined;
    const resolvedAgentId = agentId || prop?.agentId || db.agents[0]?.id;

    const inquiry: Inquiry = {
      id: `inq-${crypto.randomUUID().slice(0, 8)}`,
      propertyId: prop?.id,
      propertyTitle: prop?.title,
      agentId: resolvedAgentId,
      userId: req.authUser?.id,
      name,
      email,
      phone,
      message,
      source,
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    db.inquiries.unshift(inquiry);
    saveDb();
    res.status(201).json({ inquiry });
  });

  app.post('/api/visits', (req: AuthedRequest, res) => {
    const propertyId = safeString(req.body?.propertyId, 80);
    const visitorName = safeString(req.body?.visitorName, 100);
    const visitorEmail = safeString(req.body?.visitorEmail, 140);
    const visitorPhone = safeString(req.body?.visitorPhone, 40);
    const preferredDate = safeString(req.body?.preferredDate, 30);
    const preferredTime = safeString(req.body?.preferredTime, 30);
    const visitType = req.body?.visitType === 'Live Video Tour' ? 'Live Video Tour' : 'In-Person';
    const notes = safeString(req.body?.notes, 600);

    const prop = db.properties.find((p) => p.id === propertyId);
    if (!prop) {
      res.status(404).json({ error: 'Property not found.' });
      return;
    }
    if (!visitorName || !visitorEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(visitorEmail) || !visitorPhone || !preferredDate) {
      res.status(400).json({ error: 'Please provide visitor name, valid email, phone, and preferred date.' });
      return;
    }

    const visit: VisitRequest = {
      id: `vis-${crypto.randomUUID().slice(0, 8)}`,
      propertyId: prop.id,
      propertyTitle: prop.title,
      agentId: prop.agentId,
      userId: req.authUser?.id,
      visitorName,
      visitorEmail,
      visitorPhone,
      preferredDate,
      preferredTime: preferredTime || '11:00',
      visitType,
      notes,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    db.visits.unshift(visit);
    saveDb();
    res.status(201).json({ visit });
  });

  app.post('/api/newsletter', (req, res) => {
    const email = safeString(req.body?.email, 140).toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!db.newsletter.some((n) => n.email === email)) {
      db.newsletter.push({
        id: `news-${crypto.randomUUID().slice(0, 8)}`,
        email,
        createdAt: new Date().toISOString(),
      });
      saveDb();
    }
    res.status(201).json({ message: 'Subscribed to EstatePro market intelligence.' });
  });

  // Customer User Routes
  app.get('/api/user/favorites', requireAuth, (req: AuthedRequest, res) => {
    const favIds = req.authUser!.favorites || [];
    const properties = db.properties.filter((p) => favIds.includes(p.id) && p.approvalStatus === 'approved');
    res.json({ favorites: favIds, properties });
  });

  app.post('/api/user/favorites/:propertyId', requireAuth, (req: AuthedRequest, res) => {
    const propId = safeString(req.params.propertyId, 80);
    const prop = db.properties.find((p) => p.id === propId);
    if (!prop) {
      res.status(404).json({ error: 'Property not found.' });
      return;
    }
    const user = req.authUser!;
    const exists = user.favorites.includes(propId);
    user.favorites = exists ? user.favorites.filter((id) => id !== propId) : [...user.favorites, propId];
    saveDb();
    res.json({ favorites: user.favorites, saved: !exists });
  });

  app.get('/api/user/inquiries', requireAuth, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const inquiries = db.inquiries.filter(
      (inq) => inq.userId === user.id || inq.email.toLowerCase() === user.email.toLowerCase()
    );
    res.json({ inquiries });
  });

  app.get('/api/user/visits', requireAuth, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const visits = db.visits.filter(
      (v) => v.userId === user.id || v.visitorEmail.toLowerCase() === user.email.toLowerCase()
    );
    res.json({ visits });
  });

  // Agent & Property Management Routes
  app.get('/api/agent/properties', requireRoles('agent', 'admin'), (req: AuthedRequest, res) => {
    const user = req.authUser!;
    if (user.role === 'admin') {
      res.json({ properties: db.properties });
      return;
    }
    const agent = db.agents.find((a) => a.userId === user.id);
    const list = agent ? db.properties.filter((p) => p.agentId === agent.id) : [];
    res.json({ properties: list });
  });

  app.get('/api/agent/inquiries', requireRoles('agent', 'admin'), (req: AuthedRequest, res) => {
    const user = req.authUser!;
    if (user.role === 'admin') {
      res.json({ inquiries: db.inquiries });
      return;
    }
    const agent = db.agents.find((a) => a.userId === user.id);
    const list = agent ? db.inquiries.filter((i) => i.agentId === agent.id) : [];
    res.json({ inquiries: list });
  });

  app.get('/api/agent/visits', requireRoles('agent', 'admin'), (req: AuthedRequest, res) => {
    const user = req.authUser!;
    if (user.role === 'admin') {
      res.json({ visits: db.visits });
      return;
    }
    const agent = db.agents.find((a) => a.userId === user.id);
    const list = agent ? db.visits.filter((v) => v.agentId === agent.id) : [];
    res.json({ visits: list });
  });

  app.post('/api/properties', requireRoles('agent', 'admin'), (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const agent =
      user.role === 'admin' && req.body?.agentId
        ? db.agents.find((a) => a.id === req.body.agentId) || db.agents[0]
        : db.agents.find((a) => a.userId === user.id) || db.agents[0];

    const title = safeString(req.body?.title, 160);
    const description = safeString(req.body?.description, 2500);
    const category = db.categories.includes(req.body?.category) ? (req.body.category as PropertyCategory) : 'Houses';
    const purpose = req.body?.purpose === 'For Rent' ? 'For Rent' : 'For Sale';
    const pricePkr = Math.max(10000, safeNumber(req.body?.pricePkr, 0));
    const city = safeString(req.body?.city, 60);
    const areaLocation = safeString(req.body?.areaLocation, 100);
    const address = safeString(req.body?.address, 200) || `${areaLocation}, ${city}`;
    const country = safeString(req.body?.country, 60) || 'Pakistan';
    const bedrooms = Math.max(0, Math.min(30, safeNumber(req.body?.bedrooms, 0)));
    const bathrooms = Math.max(0, Math.min(30, safeNumber(req.body?.bathrooms, 0)));
    const areaValue = Math.max(1, safeNumber(req.body?.areaValue, 10));
    const areaUnit: Property['areaUnit'] = ['Marla', 'Kanal', 'Sq Ft', 'Sq Yds'].includes(req.body?.areaUnit)
      ? req.body.areaUnit
      : 'Marla';
    const areaSqFt = areaToSqFt(areaValue, areaUnit);

    if (!title || !description || !city || !areaLocation) {
      res.status(400).json({ error: 'Title, description, city, and area location are required.' });
      return;
    }

    const rawImages = Array.isArray(req.body?.images) ? req.body.images : [];
    const validImages = rawImages
      .filter((img: unknown): img is string => typeof img === 'string' && isValidHttpOrLocalImage(img))
      .slice(0, 10);
    if (validImages.length === 0) {
      validImages.push(PROPERTY_IMAGES.dhaLahoreHouse);
    }

    const rawFeatures = Array.isArray(req.body?.features) ? req.body.features : [];
    const features = rawFeatures
      .map((f: unknown) => safeString(f, 80))
      .filter(Boolean)
      .slice(0, 16);

    const cityCoords: Record<string, { lat: number; lng: number }> = {
      Lahore: { lat: 31.5204, lng: 74.3587 },
      Karachi: { lat: 24.8607, lng: 67.0011 },
      Islamabad: { lat: 33.6844, lng: 73.0479 },
      Dubai: { lat: 25.2048, lng: 55.2708 },
      London: { lat: 51.5072, lng: -0.1276 },
    };
    const baseCoord = cityCoords[city] || { lat: 31.5204, lng: 74.3587 };
    const lat = safeNumber(req.body?.lat, baseCoord.lat + (Math.random() - 0.5) * 0.04);
    const lng = safeNumber(req.body?.lng, baseCoord.lng + (Math.random() - 0.5) * 0.04);

    const id = `prop-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    const newProperty: Property = {
      id,
      title,
      slug: `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60)}-${id.slice(-4)}`,
      description,
      category,
      purpose,
      pricePkr,
      city,
      areaLocation,
      address,
      country,
      bedrooms,
      bathrooms,
      areaValue,
      areaUnit,
      areaSqFt,
      yearBuilt: safeNumber(req.body?.yearBuilt, 2025),
      parkingSpaces: safeNumber(req.body?.parkingSpaces, 2),
      furnishing: ['Unfurnished', 'Semi-Furnished', 'Fully Furnished'].includes(req.body?.furnishing)
        ? req.body.furnishing
        : 'Semi-Furnished',
      features,
      images: validImages,
      featured: user.role === 'admin' ? Boolean(req.body?.featured) : false,
      luxury: Boolean(req.body?.luxury) || pricePkr >= 80000000,
      isDemo: false,
      approvalStatus: user.role === 'admin' ? 'approved' : 'pending',
      availabilityStatus: 'available',
      agentId: agent.id,
      lat,
      lng,
      views: 0,
      createdAt: now,
      updatedAt: now,
    };

    db.properties.unshift(newProperty);
    saveDb();
    res.status(201).json({ property: newProperty });
  });

  app.patch('/api/properties/:id', requireRoles('agent', 'admin'), (req: AuthedRequest, res) => {
    const prop = db.properties.find((p) => p.id === req.params.id);
    if (!prop) {
      res.status(404).json({ error: 'Property not found.' });
      return;
    }
    const user = req.authUser!;
    const agent = db.agents.find((a) => a.userId === user.id);
    if (user.role !== 'admin' && (!agent || prop.agentId !== agent.id)) {
      res.status(403).json({ error: 'You can only edit your own listings.' });
      return;
    }

    if (typeof req.body?.title === 'string' && req.body.title.trim()) prop.title = safeString(req.body.title, 160);
    if (typeof req.body?.description === 'string' && req.body.description.trim()) {
      prop.description = safeString(req.body.description, 2500);
    }
    if (db.categories.includes(req.body?.category)) prop.category = req.body.category;
    if (req.body?.purpose === 'For Sale' || req.body?.purpose === 'For Rent') prop.purpose = req.body.purpose;
    if (req.body?.pricePkr !== undefined) prop.pricePkr = Math.max(10000, safeNumber(req.body.pricePkr, prop.pricePkr));
    if (typeof req.body?.city === 'string' && req.body.city.trim()) prop.city = safeString(req.body.city, 60);
    if (typeof req.body?.areaLocation === 'string' && req.body.areaLocation.trim()) {
      prop.areaLocation = safeString(req.body.areaLocation, 100);
    }
    if (typeof req.body?.address === 'string' && req.body.address.trim()) prop.address = safeString(req.body.address, 200);
    if (req.body?.bedrooms !== undefined) prop.bedrooms = Math.max(0, safeNumber(req.body.bedrooms, prop.bedrooms));
    if (req.body?.bathrooms !== undefined) prop.bathrooms = Math.max(0, safeNumber(req.body.bathrooms, prop.bathrooms));
    if (req.body?.areaValue !== undefined || req.body?.areaUnit !== undefined) {
      const val = req.body?.areaValue !== undefined ? Math.max(1, safeNumber(req.body.areaValue, prop.areaValue)) : prop.areaValue;
      const unit: Property['areaUnit'] = ['Marla', 'Kanal', 'Sq Ft', 'Sq Yds'].includes(req.body?.areaUnit)
        ? req.body.areaUnit
        : prop.areaUnit;
      prop.areaValue = val;
      prop.areaUnit = unit;
      prop.areaSqFt = areaToSqFt(val, unit);
    }
    if (Array.isArray(req.body?.images)) {
      const imgs = req.body.images.filter((i: unknown): i is string => typeof i === 'string' && isValidHttpOrLocalImage(i));
      if (imgs.length > 0) prop.images = imgs.slice(0, 10);
    }
    if (Array.isArray(req.body?.features)) {
      prop.features = req.body.features.map((f: unknown) => safeString(f, 80)).filter(Boolean).slice(0, 16);
    }
    if (['available', 'sold', 'rented'].includes(req.body?.availabilityStatus)) {
      prop.availabilityStatus = req.body.availabilityStatus as PropertyAvailabilityStatus;
    }
    if (user.role === 'admin') {
      if (typeof req.body?.featured === 'boolean') prop.featured = req.body.featured;
      if (['approved', 'pending', 'rejected'].includes(req.body?.approvalStatus)) {
        prop.approvalStatus = req.body.approvalStatus as PropertyApprovalStatus;
      }
    }
    prop.updatedAt = new Date().toISOString();
    saveDb();
    res.json({ property: prop });
  });

  app.delete('/api/properties/:id', requireRoles('agent', 'admin'), (req: AuthedRequest, res) => {
    const prop = db.properties.find((p) => p.id === req.params.id);
    if (!prop) {
      res.status(404).json({ error: 'Property not found.' });
      return;
    }
    const user = req.authUser!;
    const agent = db.agents.find((a) => a.userId === user.id);
    if (user.role !== 'admin' && (!agent || prop.agentId !== agent.id)) {
      res.status(403).json({ error: 'You can only delete your own listings.' });
      return;
    }
    db.properties = db.properties.filter((p) => p.id !== prop.id);
    saveDb();
    res.json({ deletedId: prop.id });
  });

  app.patch('/api/inquiries/:id', requireRoles('agent', 'admin'), (req: AuthedRequest, res) => {
    const inq = db.inquiries.find((i) => i.id === req.params.id);
    if (!inq) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    const user = req.authUser!;
    const agent = db.agents.find((a) => a.userId === user.id);
    if (user.role !== 'admin' && (!agent || inq.agentId !== agent.id)) {
      res.status(403).json({ error: 'Access denied.' });
      return;
    }
    if (['new', 'contacted', 'closed'].includes(req.body?.status)) {
      inq.status = req.body.status;
      saveDb();
    }
    res.json({ inquiry: inq });
  });

  app.patch('/api/visits/:id', requireRoles('agent', 'admin'), (req: AuthedRequest, res) => {
    const visit = db.visits.find((v) => v.id === req.params.id);
    if (!visit) {
      res.status(404).json({ error: 'Visit request not found.' });
      return;
    }
    const user = req.authUser!;
    const agent = db.agents.find((a) => a.userId === user.id);
    if (user.role !== 'admin' && (!agent || visit.agentId !== agent.id)) {
      res.status(403).json({ error: 'Access denied.' });
      return;
    }
    if (['pending', 'confirmed', 'completed', 'cancelled'].includes(req.body?.status)) {
      visit.status = req.body.status;
      saveDb();
    }
    res.json({ visit });
  });

  // Admin Routes
  app.get('/api/admin/overview', requireRoles('admin'), (_req, res) => {
    const categoryMap: Record<string, number> = {};
    const cityMap: Record<string, number> = {};
    for (const p of db.properties) {
      categoryMap[p.category] = (categoryMap[p.category] || 0) + 1;
      cityMap[p.city] = (cityMap[p.city] || 0) + 1;
    }

    res.json({
      stats: {
        totalProperties: db.properties.length,
        activeListings: db.properties.filter(
          (p) => p.approvalStatus === 'approved' && p.availabilityStatus === 'available'
        ).length,
        pendingApprovals: db.properties.filter((p) => p.approvalStatus === 'pending').length,
        totalAgents: db.agents.length,
        totalUsers: db.users.length,
        totalInquiries: db.inquiries.length,
        totalVisits: db.visits.length,
        newsletterCount: db.newsletter.length,
        monthlyLeads: [
          { month: 'Jun', inquiries: 18, visits: 11 },
          { month: 'Jul', inquiries: 24, visits: 15 },
          { month: 'Aug', inquiries: 29, visits: 19 },
          { month: 'Sep', inquiries: 35, visits: 22 },
          { month: 'Oct', inquiries: 42, visits: 28 },
          { month: 'Nov', inquiries: 48 + db.inquiries.length, visits: 31 + db.visits.length },
        ],
        categoryDistribution: Object.entries(categoryMap).map(([category, count]) => ({ category, count })),
        cityDistribution: Object.entries(cityMap).map(([city, count]) => ({ city, count })),
      },
    });
  });

  app.get('/api/admin/properties', requireRoles('admin'), (_req, res) => {
    res.json({ properties: db.properties });
  });

  app.patch('/api/admin/properties/:id/status', requireRoles('admin'), (req, res) => {
    const prop = db.properties.find((p) => p.id === req.params.id);
    if (!prop) {
      res.status(404).json({ error: 'Property not found.' });
      return;
    }
    if (['approved', 'pending', 'rejected'].includes(req.body?.approvalStatus)) {
      prop.approvalStatus = req.body.approvalStatus as PropertyApprovalStatus;
    }
    if (typeof req.body?.featured === 'boolean') {
      prop.featured = req.body.featured;
    }
    if (['available', 'sold', 'rented'].includes(req.body?.availabilityStatus)) {
      prop.availabilityStatus = req.body.availabilityStatus as PropertyAvailabilityStatus;
    }
    prop.updatedAt = new Date().toISOString();
    saveDb();
    res.json({ property: prop });
  });

  app.get('/api/admin/users', requireRoles('admin'), (_req, res) => {
    res.json({ users: db.users.map(sanitizeUser) });
  });

  app.patch('/api/admin/users/:id', requireRoles('admin'), (req: AuthedRequest, res) => {
    const target = db.users.find((u) => u.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    if (target.id === req.authUser!.id && req.body?.active === false) {
      res.status(400).json({ error: 'You cannot deactivate your own admin account.' });
      return;
    }
    if (typeof req.body?.active === 'boolean') target.active = req.body.active;
    if (['customer', 'agent', 'admin'].includes(req.body?.role)) {
      target.role = req.body.role as UserRole;
    }
    saveDb();
    res.json({ user: sanitizeUser(target) });
  });

  app.post('/api/admin/categories', requireRoles('admin'), (req, res) => {
    const name = safeString(req.body?.name, 60) as PropertyCategory;
    if (!name) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    if (!db.categories.includes(name)) {
      db.categories.push(name);
      saveDb();
    }
    res.status(201).json({ categories: db.categories });
  });

  app.delete('/api/admin/categories/:name', requireRoles('admin'), (req, res) => {
    const name = decodeURIComponent(req.params.name);
    db.categories = db.categories.filter((c) => c !== name);
    saveDb();
    res.json({ categories: db.categories });
  });

  app.post('/api/admin/locations', requireRoles('admin'), (req, res) => {
    const city = safeString(req.body?.city, 60);
    const country = safeString(req.body?.country, 60) || 'Pakistan';
    const areaCountLabel = safeString(req.body?.areaCountLabel, 120) || 'Prime Residential & Commercial Sectors';
    const startingFromPkr = Math.max(100000, safeNumber(req.body?.startingFromPkr, 25000000));
    const highlights = safeString(req.body?.highlights, 200) || 'Curated investment and residential corridors.';
    if (!city) {
      res.status(400).json({ error: 'City name is required.' });
      return;
    }
    const loc: LocationItem = {
      id: `loc-${crypto.randomUUID().slice(0, 8)}`,
      city,
      country,
      areaCountLabel,
      startingFromPkr,
      image: PROPERTY_IMAGES.residentialPlot,
      highlights,
    };
    db.locations.push(loc);
    saveDb();
    res.status(201).json({ locations: db.locations });
  });

  app.delete('/api/admin/locations/:id', requireRoles('admin'), (req, res) => {
    db.locations = db.locations.filter((l) => l.id !== req.params.id);
    saveDb();
    res.json({ locations: db.locations });
  });

  // Vite integration in development / static files in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EstatePro server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start EstatePro server:', err);
  process.exit(1);
});
