export type Language = 'bn' | 'en';

export interface ServicePackage {
  id: string;
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
  descriptionEn: string;
  price: number;
  category: 'standard' | 'premium' | 'bridal' | 'custom';
  servicesBn: string[];
  servicesEn: string[];
  photoUrl?: string;
  isCustom?: boolean;
}

export interface Stylist {
  id: string;
  nameBn: string;
  nameEn: string;
  roleBn: string;
  roleEn: string;
  phone: string;
  avatarBg: string;
  joinedDate: string;
  active: boolean;
}

export interface Client {
  id: string;
  clientIdCode: string; // e.g. 'CMC-001'
  name: string;
  phone: string;
  firstVisit: string;
  lastVisit: string;
  totalVisits: number;
  totalSpent: number;
  notes?: string;
}

export interface VisitRecord {
  id: string;
  clientId: string;
  clientIdCode: string; // e.g. 'CMC-001'
  clientName: string;
  clientPhone: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  packageId: string;
  packageNameBn: string;
  packageNameEn: string;
  servicesBn: string;
  servicesEn: string;
  amountPaid: number;
  subtotal?: number;
  discount?: number;
  stylistId: string;
  stylistNameBn: string;
  stylistNameEn: string;
  rating: number; // 1 - 5
  notes?: string;
  photoUrl?: string; // Client Haircut & Styling Photo
  createdAt: number;
}

export type UserRole = 'manager' | 'employee';

export interface AuthUser {
  id: string;
  username: string;
  nameBn: string;
  nameEn: string;
  role: UserRole;
  avatarBg?: string;
}
