import type { PharmacyInfo, StoreContact } from '../types';
import type {
  AdminStockStatus,
  ProfileCompletionResult,
  StockUpdateType,
} from './types';

export const ADMIN_STOCK_STATUS_META: Record<
  AdminStockStatus,
  { label: string; shortLabel: string; className: string }
> = {
  in_stock: {
    label: 'Available',
    shortLabel: 'In Stock',
    className: 'is-available',
  },
  low_stock: {
    label: 'Low Stock',
    shortLabel: 'Low Stock',
    className: 'is-low',
  },
  out_of_stock: {
    label: 'Out of Stock',
    shortLabel: 'Out',
    className: 'is-out',
  },
};

export const STOCK_UPDATE_TYPE_META: Record<
  StockUpdateType,
  { label: string; shortLabel: string; className: string }
> = {
  stock_added: {
    label: 'Stock Added',
    shortLabel: 'Added',
    className: 'is-added',
  },
  stock_reduced: {
    label: 'Stock Reduced',
    shortLabel: 'Reduced',
    className: 'is-reduced',
  },
  correction: {
    label: 'Correction',
    shortLabel: 'Correction',
    className: 'is-correction',
  },
};

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildTimestampForDate(isoDate: string): string {
  const now = new Date();
  const timePart = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  return `${isoDate}T${timePart}`;
}

export function formatDateTime(isoDateTime: string): string {
  const parsed = new Date(isoDateTime);
  if (Number.isNaN(parsed.getTime())) return isoDateTime;
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(parsed);
}

export function formatTimeOnly(isoDateTime: string): string {
  const parsed = new Date(isoDateTime);
  if (Number.isNaN(parsed.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(parsed);
}

export function formatAddressString(pharmacy: PharmacyInfo): string {
  const { line1, line2, city, state, pincode } = pharmacy.premisesAddress;
  return [line1, line2, city, state].filter(Boolean).join(', ') + (pincode ? ` ${pincode}` : '');
}

export function daysSinceIso(isoDate: string, referenceIso = getTodayIso()): number {
  const [y1, m1, d1] = isoDate.slice(0, 10).split('-').map(Number);
  const [y2, m2, d2] = referenceIso.slice(0, 10).split('-').map(Number);
  if (!y1 || !m1 || !d1 || !y2 || !m2 || !d2) return 0;
  const a = new Date(y1, m1 - 1, d1).getTime();
  const b = new Date(y2, m2 - 1, d2).getTime();
  return Math.max(0, Math.round((b - a) / 86_400_000));
}

export function computeProfileCompletion(
  pharmacy: PharmacyInfo,
  contact: StoreContact
): ProfileCompletionResult {
  const primaryLicence = pharmacy.drugLicences[0];
  const items: ProfileCompletionResult['items'] = [
    {
      id: 'name',
      label: 'Pharmacy Name',
      section: 'Basic',
      complete: pharmacy.name.trim().length > 0,
    },
    {
      id: 'logo',
      label: 'Pharmacy Logo',
      section: 'Basic',
      complete: Boolean(pharmacy.logoUrl && pharmacy.logoUrl.trim().length > 0),
    },
    {
      id: 'phone',
      label: 'Contact Number',
      section: 'Basic',
      complete: contact.phoneDisplay.trim().length > 0,
    },
    {
      id: 'email',
      label: 'Email Address',
      section: 'Basic',
      complete: contact.email.trim().length > 0,
    },
    {
      id: 'licenceNumber',
      label: 'Drug Licence Number',
      section: 'Licence',
      complete: Boolean(primaryLicence && primaryLicence.number.trim().length > 0),
    },
    {
      id: 'licenceHolder',
      label: 'Licence Holder Name',
      section: 'Licence',
      complete: pharmacy.licenceHolderName.trim().length > 0,
    },
    {
      id: 'licenceType',
      label: 'Licence Type',
      section: 'Licence',
      complete: Boolean(primaryLicence && primaryLicence.type.trim().length > 0),
    },
    {
      id: 'licenceValidity',
      label: 'Licence Validity',
      section: 'Licence',
      complete: Boolean(
        primaryLicence &&
          primaryLicence.validUntil.trim().length > 0 &&
          !primaryLicence.validUntil.toLowerCase().includes('placeholder')
      ),
    },
    {
      id: 'addressLine1',
      label: 'Complete Address',
      section: 'Address',
      complete: pharmacy.premisesAddress.line1.trim().length > 0,
    },
    {
      id: 'city',
      label: 'City',
      section: 'Address',
      complete: pharmacy.premisesAddress.city.trim().length > 0,
    },
    {
      id: 'state',
      label: 'State',
      section: 'Address',
      complete: pharmacy.premisesAddress.state.trim().length > 0,
    },
    {
      id: 'pincode',
      label: 'Pincode',
      section: 'Address',
      complete: /^\d{6}$/.test(pharmacy.premisesAddress.pincode.trim()),
    },
  ];

  const completedCount = items.filter((item) => item.complete).length;
  const totalCount = items.length;
  return {
    percentage: Math.round((completedCount / totalCount) * 100),
    completedCount,
    totalCount,
    items,
  };
}

export function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function getNeutralPhoneHref(phoneDisplay: string): string {
  const cleaned = phoneDisplay.replace(/[^\d+]/g, '');
  return cleaned || phoneDisplay;
}
