export type PropertyCategory =
  | 'Houses'
  | 'Apartments'
  | 'Commercial Properties'
  | 'Plots'
  | 'Offices'
  | 'Shops'
  | 'Farmhouses'
  | 'Luxury Villas';

export type PropertyPurpose = 'For Sale' | 'For Rent';

export type PropertyApprovalStatus = 'approved' | 'pending' | 'rejected';

export type PropertyAvailabilityStatus = 'available' | 'sold' | 'rented';

export type UserRole = 'customer' | 'agent' | 'admin';

export type CurrencyCode = 'PKR' | 'AED' | 'GBP' | 'USD';

export interface Property {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: PropertyCategory;
  purpose: PropertyPurpose;
  pricePkr: number;
  city: string;
  areaLocation: string;
  address: string;
  country: string;
  bedrooms: number;
  bathrooms: number;
  areaValue: number;
  areaUnit: 'Marla' | 'Kanal' | 'Sq Ft' | 'Sq Yds';
  areaSqFt: number;
  yearBuilt?: number;
  parkingSpaces?: number;
  furnishing?: 'Unfurnished' | 'Semi-Furnished' | 'Fully Furnished';
  features: string[];
  images: string[];
  featured: boolean;
  luxury: boolean;
  isDemo: boolean;
  approvalStatus: PropertyApprovalStatus;
  availabilityStatus: PropertyAvailabilityStatus;
  agentId: string;
  lat: number;
  lng: number;
  views: number;
  createdAt: string;
  updatedAt: string;
}

export interface AgentProfile {
  id: string;
  userId: string;
  name: string;
  title: string;
  agencyName: string;
  city: string;
  markets: string[];
  phone: string;
  whatsapp: string;
  email: string;
  bio: string;
  avatar: string;
  experienceYears: number;
  dealsClosed: number;
  verified: boolean;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  city: string;
  avatar?: string;
  favorites: string[];
  createdAt: string;
  active: boolean;
}

export interface Inquiry {
  id: string;
  propertyId?: string;
  propertyTitle?: string;
  agentId?: string;
  userId?: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  source: 'property' | 'contact' | 'agent';
  status: 'new' | 'contacted' | 'closed';
  createdAt: string;
}

export interface VisitRequest {
  id: string;
  propertyId: string;
  propertyTitle: string;
  agentId: string;
  userId?: string;
  visitorName: string;
  visitorEmail: string;
  visitorPhone: string;
  preferredDate: string;
  preferredTime: string;
  visitType: 'In-Person' | 'Live Video Tour';
  notes: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface DevelopmentProject {
  id: string;
  name: string;
  developer: string;
  city: string;
  location: string;
  startingPricePkr: number;
  completionYear: string;
  status: 'Pre-Launch' | 'Under Construction' | 'Ready for Possession';
  unitTypes: string[];
  summary: string;
  image: string;
  highlights: string[];
}

export interface LocationItem {
  id: string;
  city: string;
  country: string;
  areaCountLabel: string;
  startingFromPkr: number;
  image: string;
  highlights: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
}

export interface AdminOverviewStats {
  totalProperties: number;
  activeListings: number;
  pendingApprovals: number;
  totalAgents: number;
  totalUsers: number;
  totalInquiries: number;
  totalVisits: number;
  newsletterCount: number;
  monthlyLeads: { month: string; inquiries: number; visits: number }[];
  categoryDistribution: { category: string; count: number }[];
  cityDistribution: { city: string; count: number }[];
}
