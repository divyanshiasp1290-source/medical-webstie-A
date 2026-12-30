import type {
  Medicine,
  PharmacistProfile,
  PharmacyInfo,
  StockStatus,
  StoreContact,
} from '../types';

export type AdminStockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export type StockUpdateType = 'stock_added' | 'stock_reduced' | 'correction';

export interface AdminMedicine extends Medicine {
  description: string;
  availableQuantity: number;
  minStockLevel: number;
  adminStockStatus: AdminStockStatus;
  createdAt: string; // ISO date YYYY-MM-DD
  updatedAt: string; // ISO datetime string
}

export interface PharmacistRecord extends PharmacistProfile {
  id: string;
  isPrimary: boolean;
  phone: string;
  email: string;
  registrationValidUntil?: string;
  joinedDate: string;
}

export interface StockHistoryEntry {
  id: string;
  medicineId: string;
  medicineName: string;
  previousQuantity: number;
  quantityChanged: number; // positive for add, negative for reduce, signed delta for correction
  newQuantity: number;
  updateType: StockUpdateType;
  remarks: string;
  timestamp: string; // ISO datetime string
  updatedBy: string;
}

export interface StockUpdateInput {
  medicineId: string;
  updateType: StockUpdateType;
  quantityInput: number; // amount to add/reduce, or target new qty for correction
  updateDate: string; // YYYY-MM-DD
  remarks: string;
}

export interface MedicineFormInput {
  name: string;
  category: Medicine['category'];
  manufacturer: string;
  description: string;
  strength: string;
  packSize: string;
  mrp: number;
  imageUrl: string;
  imageAlt: string;
  availableQuantity: number;
  minStockLevel: number;
  requiresPrescription: boolean;
  featured: boolean;
}

export interface ProfileCompletionResult {
  percentage: number;
  completedCount: number;
  totalCount: number;
  items: {
    id: string;
    label: string;
    section: 'Basic' | 'Licence' | 'Address';
    complete: boolean;
  }[];
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}

export interface AdminStoreSnapshot {
  pharmacy: PharmacyInfo;
  contact: StoreContact;
  pharmacists: PharmacistRecord[];
  medicines: AdminMedicine[];
  stockHistory: StockHistoryEntry[];
}

export function deriveStockStatuses(
  availableQuantity: number,
  minStockLevel: number
): { adminStockStatus: AdminStockStatus; stockStatus: StockStatus } {
  const safeQty = Math.max(0, Math.floor(Number.isFinite(availableQuantity) ? availableQuantity : 0));
  const safeMin = Math.max(0, Math.floor(Number.isFinite(minStockLevel) ? minStockLevel : 0));

  if (safeQty <= 0) {
    return { adminStockStatus: 'out_of_stock', stockStatus: 'out_of_stock' };
  }
  if (safeQty <= safeMin) {
    return { adminStockStatus: 'low_stock', stockStatus: 'in_stock' };
  }
  return { adminStockStatus: 'in_stock', stockStatus: 'in_stock' };
}
