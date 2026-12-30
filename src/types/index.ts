export type StockStatus = 'in_stock' | 'out_of_stock';

export type MedicineCategory =
  | 'Pain & Fever'
  | 'Cold & Allergy'
  | 'Digestive Care'
  | 'Vitamins & Minerals'
  | 'Chronic Care'
  | 'First Aid';

export interface Medicine {
  id: string;
  name: string;
  manufacturer: string;
  category: MedicineCategory;
  strength: string;
  packSize: string;
  mrp: number;
  currency: 'INR';
  stockStatus: StockStatus;
  lastUpdated: string; // ISO date YYYY-MM-DD
  imageUrl: string;
  imageAlt: string;
  featured?: boolean;
  requiresPrescription?: boolean;
  description?: string;
  availableQuantity?: number;
  minStockLevel?: number;
}

export interface DrugLicence {
  form: string;
  type: string;
  number: string;
  validUntil: string;
}

export interface OpeningHour {
  days: string;
  hours: string;
}

export interface PharmacyService {
  title: string;
  description: string;
}

export interface PharmacyInfo {
  name: string;
  shortName: string;
  tagline: string;
  foundedNote: string;
  aboutSummary: string;
  aboutDetails: string;
  premisesType: string;
  licenceHolderName: string;
  drugLicences: DrugLicence[];
  premisesAddress: {
    line1: string;
    line2: string;
    city: string;
    state: string;
    pincode: string;
  };
  logoUrl?: string;
  isDemoData: boolean;
}

export interface PharmacistProfile {
  fullName: string;
  qualification: string;
  role: string;
  summary: string;
  registrationAuthority: string;
  registrationNumber: string;
  languages: string[];
  counterHours: string;
  phone?: string;
  email?: string;
  photoUrl: string;
  photoAlt: string;
  isDemoData: boolean;
}

export interface PharmacyPillar {
  title: string;
  description: string;
}

export interface CounterStep {
  step: string;
  title: string;
  description: string;
}

export interface StoreContact {
  phoneDisplay: string;
  phoneHref: string;
  whatsappNumber: string;
  whatsappMessage: string;
  email: string;
  openingHours: OpeningHour[];
  mapsUrl: string;
  mapsLabel: string;
}

export interface NavItem {
  label: string;
  to: string;
  end?: boolean;
}
