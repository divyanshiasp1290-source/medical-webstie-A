import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { MedicineCategory, PharmacistProfile, PharmacyInfo, StoreContact } from '../types';
import { MEDICINE_CATEGORIES } from '../data/medicines';
import { createInitialSnapshot } from '../admin/seedData';
import {
  deriveStockStatuses,
  type AdminMedicine,
  type AdminStoreSnapshot,
  type MedicineFormInput,
  type PharmacistRecord,
  type ProfileCompletionResult,
  type StockHistoryEntry,
  type StockUpdateInput,
  type ToastMessage,
} from '../admin/types';
import {
  buildTimestampForDate,
  computeProfileCompletion,
  daysSinceIso,
  getNeutralPhoneHref,
  getTodayIso,
  makeId,
} from '../admin/utils';

const STORAGE_KEY = 'vana_medical_admin_store_v1';

interface DashboardMetrics {
  totalMedicines: number;
  availableMedicines: number;
  lowStockMedicines: number;
  outOfStockMedicines: number;
  staleMedicines: AdminMedicine[];
  requiringUpdates: AdminMedicine[];
  recentlyAdded: AdminMedicine[];
  recentlyUpdated: AdminMedicine[];
  weeklyUpdatesCount: number;
}

interface AdminStoreContextValue {
  pharmacy: PharmacyInfo;
  contact: StoreContact;
  pharmacists: PharmacistRecord[];
  primaryPharmacist: PharmacistRecord;
  medicines: AdminMedicine[];
  categories: MedicineCategory[];
  stockHistory: StockHistoryEntry[];
  profileCompletion: ProfileCompletionResult;
  metrics: DashboardMetrics;
  toasts: ToastMessage[];
  isSignedOut: boolean;
  setIsSignedOut: (value: boolean) => void;
  updatePharmacyProfile: (pharmacy: PharmacyInfo, contact: StoreContact) => void;
  addPharmacist: (record: Omit<PharmacistRecord, 'id' | 'isPrimary'> & { isPrimary?: boolean }) => PharmacistRecord;
  updatePharmacist: (id: string, patch: Partial<Omit<PharmacistRecord, 'id'>>) => void;
  setPrimaryPharmacist: (id: string) => void;
  addMedicine: (input: MedicineFormInput) => AdminMedicine;
  updateMedicine: (id: string, input: MedicineFormInput) => { ok: boolean; error?: string };
  deleteMedicine: (id: string) => void;
  recordStockUpdate: (input: StockUpdateInput) => { ok: boolean; error?: string; entry?: StockHistoryEntry };
  getMedicineById: (id: string) => AdminMedicine | undefined;
  getHistoryForMedicine: (medicineId: string) => StockHistoryEntry[];
  pushToast: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;
  getPublicPharmacistProfile: () => PharmacistProfile;
}

const AdminStoreContext = createContext<AdminStoreContextValue | null>(null);

function loadInitialState(): AdminStoreSnapshot {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialSnapshot();
    const parsed = JSON.parse(raw) as Partial<AdminStoreSnapshot>;
    if (
      parsed &&
      parsed.pharmacy &&
      parsed.contact &&
      Array.isArray(parsed.pharmacists) &&
      parsed.pharmacists.length > 0 &&
      Array.isArray(parsed.medicines) &&
      Array.isArray(parsed.stockHistory)
    ) {
      return {
        pharmacy: parsed.pharmacy,
        contact: parsed.contact,
        pharmacists: parsed.pharmacists,
        medicines: parsed.medicines.map((m) => {
          const { adminStockStatus, stockStatus } = deriveStockStatuses(
            m.availableQuantity,
            m.minStockLevel
          );
          return { ...m, adminStockStatus, stockStatus };
        }),
        stockHistory: parsed.stockHistory,
      };
    }
  } catch {
    // Fallback cleanly to seed snapshot
  }
  return createInitialSnapshot();
}

export function AdminStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AdminStoreSnapshot>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isSignedOut, setIsSignedOut] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues in demo mode
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (message: string, tone: ToastMessage['tone'] = 'success') => {
      const id = makeId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3600);
    },
    []
  );

  const primaryPharmacist = useMemo<PharmacistRecord>(() => {
    return state.pharmacists.find((p) => p.isPrimary) ?? state.pharmacists[0];
  }, [state.pharmacists]);

  const updatePharmacyProfile = useCallback(
    (pharmacy: PharmacyInfo, contact: StoreContact) => {
      const nextContact: StoreContact = {
        ...contact,
        phoneHref: getNeutralPhoneHref(contact.phoneDisplay),
      };
      setState((prev) => ({
        ...prev,
        pharmacy: {
          ...pharmacy,
          drugLicences: pharmacy.drugLicences.map((lic) => ({ ...lic })),
          premisesAddress: { ...pharmacy.premisesAddress },
        },
        contact: nextContact,
      }));
    },
    []
  );

  const addPharmacist = useCallback(
    (record: Omit<PharmacistRecord, 'id' | 'isPrimary'> & { isPrimary?: boolean }) => {
      const newRecord: PharmacistRecord = {
        ...record,
        id: makeId('pharm'),
        isPrimary: Boolean(record.isPrimary),
      };
      setState((prev) => ({
        ...prev,
        pharmacists: newRecord.isPrimary
          ? [
              ...prev.pharmacists.map((p) => ({ ...p, isPrimary: false })),
              newRecord,
            ]
          : [...prev.pharmacists, newRecord],
      }));
      return newRecord;
    },
    []
  );

  const updatePharmacist = useCallback(
    (id: string, patch: Partial<Omit<PharmacistRecord, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        pharmacists: prev.pharmacists.map((p) => {
          if (p.id === id) return { ...p, ...patch };
          if (patch.isPrimary) return { ...p, isPrimary: false };
          return p;
        }),
      }));
    },
    []
  );

  const setPrimaryPharmacist = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      pharmacists: prev.pharmacists.map((p) => ({
        ...p,
        isPrimary: p.id === id,
      })),
    }));
  }, []);

  const addMedicine = useCallback(
    (input: MedicineFormInput) => {
      const today = getTodayIso();
      const timestamp = buildTimestampForDate(today);
      const qty = Math.max(0, Math.floor(input.availableQuantity));
      const minLevel = Math.max(0, Math.floor(input.minStockLevel));
      const { adminStockStatus, stockStatus } = deriveStockStatuses(qty, minLevel);

      const newMedicine: AdminMedicine = {
        id: makeId('med'),
        name: input.name.trim(),
        category: input.category,
        manufacturer: input.manufacturer.trim(),
        description: input.description.trim(),
        strength: input.strength.trim(),
        packSize: input.packSize.trim(),
        mrp: Number(input.mrp),
        currency: 'INR',
        imageUrl: input.imageUrl.trim() || '/images/med-001-paracetamol.jpg',
        imageAlt: input.imageAlt.trim() || `${input.name.trim()} product image`,
        availableQuantity: qty,
        minStockLevel: minLevel,
        stockStatus,
        adminStockStatus,
        requiresPrescription: input.requiresPrescription,
        featured: input.featured,
        lastUpdated: today,
        createdAt: today,
        updatedAt: timestamp,
      };

      const historyEntry: StockHistoryEntry = {
        id: makeId('hist'),
        medicineId: newMedicine.id,
        medicineName: newMedicine.name,
        previousQuantity: 0,
        quantityChanged: qty,
        newQuantity: qty,
        updateType: 'stock_added',
        remarks:
          qty > 0
            ? 'Opening stock logged when adding medicine to catalogue.'
            : 'Added to catalogue with zero initial stock.',
        timestamp,
        updatedBy: primaryPharmacist.fullName,
      };

      setState((prev) => ({
        ...prev,
        medicines: [newMedicine, ...prev.medicines],
        stockHistory: [historyEntry, ...prev.stockHistory],
      }));

      return newMedicine;
    },
    [primaryPharmacist.fullName]
  );

  const updateMedicine = useCallback(
    (id: string, input: MedicineFormInput): { ok: boolean; error?: string } => {
      const target = state.medicines.find((item) => item.id === id);
      if (!target) {
        return { ok: false, error: 'Medicine record could not be found.' };
      }

      const today = getTodayIso();
      const timestamp = buildTimestampForDate(today);
      const qty = Math.max(0, Math.floor(input.availableQuantity));
      const minLevel = Math.max(0, Math.floor(input.minStockLevel));
      const { adminStockStatus, stockStatus } = deriveStockStatuses(qty, minLevel);
      const qtyChanged = qty - target.availableQuantity;

      const updated: AdminMedicine = {
        ...target,
        name: input.name.trim(),
        category: input.category,
        manufacturer: input.manufacturer.trim(),
        description: input.description.trim(),
        strength: input.strength.trim(),
        packSize: input.packSize.trim(),
        mrp: Number(input.mrp),
        imageUrl: input.imageUrl.trim() || target.imageUrl,
        imageAlt: input.imageAlt.trim() || `${input.name.trim()} product image`,
        availableQuantity: qty,
        minStockLevel: minLevel,
        stockStatus,
        adminStockStatus,
        requiresPrescription: input.requiresPrescription,
        featured: input.featured,
        lastUpdated: today,
        updatedAt: timestamp,
      };

      const maybeHistoryEntry: StockHistoryEntry | null =
        qtyChanged !== 0
          ? {
              id: makeId('hist'),
              medicineId: updated.id,
              medicineName: updated.name,
              previousQuantity: target.availableQuantity,
              quantityChanged: qtyChanged,
              newQuantity: qty,
              updateType: 'correction',
              remarks: 'Adjusted while editing medicine record in catalogue.',
              timestamp,
              updatedBy: primaryPharmacist.fullName,
            }
          : null;

      setState((prev) => ({
        ...prev,
        medicines: prev.medicines.map((item) => (item.id === id ? updated : item)),
        stockHistory: maybeHistoryEntry
          ? [maybeHistoryEntry, ...prev.stockHistory]
          : prev.stockHistory,
      }));

      return { ok: true };
    },
    [primaryPharmacist.fullName, state.medicines]
  );

  const deleteMedicine = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      medicines: prev.medicines.filter((item) => item.id !== id),
    }));
  }, []);

  const recordStockUpdate = useCallback(
    (input: StockUpdateInput): { ok: boolean; error?: string; entry?: StockHistoryEntry } => {
      const target = state.medicines.find((item) => item.id === input.medicineId);
      if (!target) {
        return { ok: false, error: 'Please select a valid medicine.' };
      }

      const rawQty = Math.floor(Number(input.quantityInput));
      if (!Number.isFinite(rawQty) || rawQty < 0) {
        return { ok: false, error: 'Please enter a valid non-negative quantity.' };
      }

      let newQuantity = target.availableQuantity;
      let quantityChanged = 0;

      if (input.updateType === 'stock_added') {
        if (rawQty <= 0) {
          return { ok: false, error: 'Quantity to add must be greater than zero.' };
        }
        newQuantity = target.availableQuantity + rawQty;
        quantityChanged = rawQty;
      } else if (input.updateType === 'stock_reduced') {
        if (rawQty <= 0) {
          return { ok: false, error: 'Quantity to reduce must be greater than zero.' };
        }
        if (rawQty > target.availableQuantity) {
          return {
            ok: false,
            error: `Cannot reduce by ${rawQty}. Current available stock is ${target.availableQuantity}.`,
          };
        }
        newQuantity = target.availableQuantity - rawQty;
        quantityChanged = -rawQty;
      } else {
        newQuantity = rawQty;
        quantityChanged = newQuantity - target.availableQuantity;
      }

      const dateIso = input.updateDate || getTodayIso();
      const timestamp = buildTimestampForDate(dateIso);
      const { adminStockStatus, stockStatus } = deriveStockStatuses(
        newQuantity,
        target.minStockLevel
      );

      const entry: StockHistoryEntry = {
        id: makeId('hist'),
        medicineId: target.id,
        medicineName: target.name,
        previousQuantity: target.availableQuantity,
        quantityChanged,
        newQuantity,
        updateType: input.updateType,
        remarks:
          input.remarks.trim() ||
          (input.updateType === 'stock_added'
            ? 'Stock replenished at counter.'
            : input.updateType === 'stock_reduced'
            ? 'Stock reduced following counter dispensing.'
            : 'Manual inventory reconciliation.'),
        timestamp,
        updatedBy: primaryPharmacist.fullName,
      };

      setState((prev) => ({
        ...prev,
        medicines: prev.medicines.map((item) =>
          item.id === target.id
            ? {
                ...item,
                availableQuantity: newQuantity,
                stockStatus,
                adminStockStatus,
                lastUpdated: dateIso,
                updatedAt: timestamp,
              }
            : item
        ),
        stockHistory: [entry, ...prev.stockHistory],
      }));

      return { ok: true, entry };
    },
    [primaryPharmacist.fullName, state.medicines]
  );

  const getMedicineById = useCallback(
    (id: string) => state.medicines.find((item) => item.id === id),
    [state.medicines]
  );

  const getHistoryForMedicine = useCallback(
    (medicineId: string) => state.stockHistory.filter((entry) => entry.medicineId === medicineId),
    [state.stockHistory]
  );

  const profileCompletion = useMemo(
    () => computeProfileCompletion(state.pharmacy, state.contact),
    [state.pharmacy, state.contact]
  );

  const metrics = useMemo<DashboardMetrics>(() => {
    const totalMedicines = state.medicines.length;
    let availableMedicines = 0;
    let lowStockMedicines = 0;
    let outOfStockMedicines = 0;

    for (const med of state.medicines) {
      if (med.adminStockStatus === 'in_stock') availableMedicines += 1;
      else if (med.adminStockStatus === 'low_stock') lowStockMedicines += 1;
      else outOfStockMedicines += 1;
    }

    const today = getTodayIso();
    const staleMedicines = state.medicines.filter(
      (med) => daysSinceIso(med.lastUpdated, today) > 7
    );

    const requiringUpdates = [...state.medicines]
      .filter(
        (med) =>
          med.adminStockStatus === 'out_of_stock' ||
          med.adminStockStatus === 'low_stock' ||
          daysSinceIso(med.lastUpdated, today) > 7
      )
      .sort((a, b) => {
        const weight = (s: AdminMedicine['adminStockStatus']) =>
          s === 'out_of_stock' ? 0 : s === 'low_stock' ? 1 : 2;
        const diff = weight(a.adminStockStatus) - weight(b.adminStockStatus);
        if (diff !== 0) return diff;
        return a.lastUpdated.localeCompare(b.lastUpdated);
      });

    const recentlyAdded = [...state.medicines]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5);

    const recentlyUpdated = [...state.medicines]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 5);

    const weeklyUpdatesCount = state.stockHistory.filter(
      (entry) => daysSinceIso(entry.timestamp, today) <= 6
    ).length;

    return {
      totalMedicines,
      availableMedicines,
      lowStockMedicines,
      outOfStockMedicines,
      staleMedicines,
      requiringUpdates,
      recentlyAdded,
      recentlyUpdated,
      weeklyUpdatesCount,
    };
  }, [state.medicines, state.stockHistory]);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialSnapshot();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    pushToast('Demo inventory and profile records restored to defaults.', 'info');
  }, [pushToast]);

  const getPublicPharmacistProfile = useCallback((): PharmacistProfile => {
    return {
      fullName: primaryPharmacist.fullName,
      qualification: primaryPharmacist.qualification,
      role: primaryPharmacist.role,
      summary: primaryPharmacist.summary,
      registrationAuthority: primaryPharmacist.registrationAuthority,
      registrationNumber: primaryPharmacist.registrationNumber,
      languages: primaryPharmacist.languages,
      counterHours: primaryPharmacist.counterHours,
      phone: primaryPharmacist.phone,
      email: primaryPharmacist.email,
      photoUrl: primaryPharmacist.photoUrl,
      photoAlt: primaryPharmacist.photoAlt,
      isDemoData: primaryPharmacist.isDemoData,
    };
  }, [primaryPharmacist]);

  const value = useMemo<AdminStoreContextValue>(
    () => ({
      pharmacy: state.pharmacy,
      contact: state.contact,
      pharmacists: state.pharmacists,
      primaryPharmacist,
      medicines: state.medicines,
      categories: MEDICINE_CATEGORIES,
      stockHistory: state.stockHistory,
      profileCompletion,
      metrics,
      toasts,
      isSignedOut,
      setIsSignedOut,
      updatePharmacyProfile,
      addPharmacist,
      updatePharmacist,
      setPrimaryPharmacist,
      addMedicine,
      updateMedicine,
      deleteMedicine,
      recordStockUpdate,
      getMedicineById,
      getHistoryForMedicine,
      pushToast,
      dismissToast,
      resetDemoData,
      getPublicPharmacistProfile,
    }),
    [
      state.pharmacy,
      state.contact,
      state.pharmacists,
      primaryPharmacist,
      state.medicines,
      state.stockHistory,
      profileCompletion,
      metrics,
      toasts,
      isSignedOut,
      updatePharmacyProfile,
      addPharmacist,
      updatePharmacist,
      setPrimaryPharmacist,
      addMedicine,
      updateMedicine,
      deleteMedicine,
      recordStockUpdate,
      getMedicineById,
      getHistoryForMedicine,
      pushToast,
      dismissToast,
      resetDemoData,
      getPublicPharmacistProfile,
    ]
  );

  return (
    <AdminStoreContext.Provider value={value}>{children}</AdminStoreContext.Provider>
  );
}

export function useAdminStore(): AdminStoreContextValue {
  const ctx = useContext(AdminStoreContext);
  if (!ctx) {
    throw new Error('useAdminStore must be used within AdminStoreProvider');
  }
  return ctx;
}
