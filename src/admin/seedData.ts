import { PHARMACIST_PROFILE, PHARMACY_INFO, STORE_CONTACT } from '../config/pharmacy';
import { SAMPLE_MEDICINES } from '../data/medicines';
import {
  deriveStockStatuses,
  type AdminMedicine,
  type AdminStoreSnapshot,
  type PharmacistRecord,
  type StockHistoryEntry,
} from './types';

const MEDICINE_EXTRAS: Record<
  string,
  {
    availableQuantity: number;
    minStockLevel: number;
    description: string;
    createdAt: string;
    lastUpdated: string;
    updatedAt: string;
  }
> = {
  'med-001': {
    availableQuantity: 42,
    minStockLevel: 15,
    description:
      'Standard analgesic and antipyretic tablets for mild-to-moderate pain and fever relief. Stored in dry ambient shelving.',
    createdAt: '2026-10-12',
    lastUpdated: '2026-12-28',
    updatedAt: '2026-12-28T11:20:00',
  },
  'med-002': {
    availableQuantity: 10,
    minStockLevel: 12,
    description:
      'Second-generation antihistamine tablets used for seasonal allergic rhinitis and skin allergy symptoms.',
    createdAt: '2026-10-18',
    lastUpdated: '2026-12-28',
    updatedAt: '2026-12-28T16:40:00',
  },
  'med-003': {
    availableQuantity: 0,
    minStockLevel: 8,
    description:
      'Mucolytic syrup formulation for productive cough support. Reorder pending from authorised distributor.',
    createdAt: '2026-10-20',
    lastUpdated: '2026-12-28',
    updatedAt: '2026-12-28T18:10:00',
  },
  'med-004': {
    availableQuantity: 28,
    minStockLevel: 10,
    description:
      'Enteric-coated proton pump inhibitor capsules prescribed for acidity and gastroesophageal reflux.',
    createdAt: '2026-10-22',
    lastUpdated: '2026-12-28',
    updatedAt: '2026-12-28T10:05:00',
  },
  'med-005': {
    availableQuantity: 6,
    minStockLevel: 10,
    description:
      'Weekly cholecalciferol softgel supplement for maintaining healthy Vitamin D levels and bone strength.',
    createdAt: '2026-11-04',
    lastUpdated: '2026-12-27',
    updatedAt: '2026-12-27T14:30:00',
  },
  'med-006': {
    availableQuantity: 22,
    minStockLevel: 8,
    description:
      'Daily mineral and vitamin B12 tablet bottle supporting skeletal wellness and energy metabolism.',
    createdAt: '2026-11-08',
    lastUpdated: '2026-12-26',
    updatedAt: '2026-12-26T12:15:00',
  },
  'med-007': {
    availableQuantity: 0,
    minStockLevel: 15,
    description:
      'Sustained-release oral hypoglycaemic tablets dispensed strictly against a valid physician prescription.',
    createdAt: '2026-11-11',
    lastUpdated: '2026-12-25',
    updatedAt: '2026-12-25T13:45:00',
  },
  'med-008': {
    availableQuantity: 9,
    minStockLevel: 10,
    description:
      'Calcium channel blocker tablets commonly stocked for regular blood pressure maintenance refills.',
    createdAt: '2026-11-15',
    lastUpdated: '2026-12-29',
    updatedAt: '2026-12-29T10:50:00',
  },
  'med-009': {
    availableQuantity: 35,
    minStockLevel: 12,
    description:
      'WHO-recommended oral rehydration salts powder sachets for dehydration care and fluid balance.',
    createdAt: '2026-11-26',
    lastUpdated: '2026-12-29',
    updatedAt: '2026-12-29T15:10:00',
  },
  'med-010': {
    availableQuantity: 18,
    minStockLevel: 8,
    description:
      'Liquid oral suspension for fever and mild inflammation relief. Check batch count during weekly review.',
    createdAt: '2026-12-03',
    lastUpdated: '2026-12-19',
    updatedAt: '2026-12-19T17:20:00',
  },
  'med-011': {
    availableQuantity: 24,
    minStockLevel: 10,
    description:
      'Topical antiseptic cream tube for minor cuts, scrapes, and first-aid skin hygiene.',
    createdAt: '2026-12-18',
    lastUpdated: '2026-12-27',
    updatedAt: '2026-12-27T09:40:00',
  },
  'med-012': {
    availableQuantity: 14,
    minStockLevel: 6,
    description:
      'Pre-packed sterile gauze and dressing kit for clean home wound care and first-aid cabinets.',
    createdAt: '2026-12-22',
    lastUpdated: '2026-12-15',
    updatedAt: '2026-12-15T11:00:00',
  },
};

export function createInitialSnapshot(): AdminStoreSnapshot {
  const medicines: AdminMedicine[] = SAMPLE_MEDICINES.map((med) => {
    const extra = MEDICINE_EXTRAS[med.id] ?? {
      availableQuantity: med.stockStatus === 'out_of_stock' ? 0 : 16,
      minStockLevel: 8,
      description: 'Sample medicine record prepared for weekly counter stock tracking.',
      createdAt: '2026-11-01',
      lastUpdated: med.lastUpdated,
      updatedAt: `${med.lastUpdated}T10:00:00`,
    };
    const { adminStockStatus, stockStatus } = deriveStockStatuses(
      extra.availableQuantity,
      extra.minStockLevel
    );

    return {
      ...med,
      description: extra.description,
      availableQuantity: extra.availableQuantity,
      minStockLevel: extra.minStockLevel,
      stockStatus,
      adminStockStatus,
      lastUpdated: extra.lastUpdated,
      createdAt: extra.createdAt,
      updatedAt: extra.updatedAt,
    };
  });

  const pharmacists: PharmacistRecord[] = [
    {
      ...PHARMACIST_PROFILE,
      id: 'pharm-001',
      isPrimary: true,
      phone: '+91 98220 00001',
      email: 'rohan.kulkarni@vanamedical.example',
      registrationValidUntil: '31 Dec 2029',
      joinedDate: '2021-04-12',
    },
  ];

  const stockHistory: StockHistoryEntry[] = [
    {
      id: 'hist-010',
      medicineId: 'med-009',
      medicineName: 'ORS Oral Rehydration Powder',
      previousQuantity: 20,
      quantityChanged: 15,
      newQuantity: 35,
      updateType: 'stock_added',
      remarks: 'Weekly replenishment received from Kaveri Healthcare distributor.',
      timestamp: '2026-12-29T15:10:00',
      updatedBy: 'Rohan Kulkarni',
    },
    {
      id: 'hist-009',
      medicineId: 'med-008',
      medicineName: 'Amlodipine Besylate',
      previousQuantity: 14,
      quantityChanged: -5,
      newQuantity: 9,
      updateType: 'stock_reduced',
      remarks: 'Regular chronic care counter dispensing across morning shift.',
      timestamp: '2026-12-29T10:50:00',
      updatedBy: 'Rohan Kulkarni',
    },
    {
      id: 'hist-008',
      medicineId: 'med-003',
      medicineName: 'Ambroxol Cough Syrup',
      previousQuantity: 4,
      quantityChanged: -4,
      newQuantity: 0,
      updateType: 'stock_reduced',
      remarks: 'Last four bottles dispensed; added to Monday distributor indent.',
      timestamp: '2026-12-28T18:10:00',
      updatedBy: 'Rohan Kulkarni',
    },
    {
      id: 'hist-007',
      medicineId: 'med-002',
      medicineName: 'Cetirizine Hydrochloride',
      previousQuantity: 16,
      quantityChanged: -6,
      newQuantity: 10,
      updateType: 'stock_reduced',
      remarks: 'High seasonal demand — dropped below minimum threshold of 12 strips.',
      timestamp: '2026-12-28T16:40:00',
      updatedBy: 'Rohan Kulkarni',
    },
    {
      id: 'hist-006',
      medicineId: 'med-001',
      medicineName: 'Paracetamol Tablets IP',
      previousQuantity: 22,
      quantityChanged: 20,
      newQuantity: 42,
      updateType: 'stock_added',
      remarks: 'Fresh batch #AL-2612 added after expiry verification.',
      timestamp: '2026-12-28T11:20:00',
      updatedBy: 'Rohan Kulkarni',
    },
    {
      id: 'hist-005',
      medicineId: 'med-004',
      medicineName: 'Pantoprazole Capsules',
      previousQuantity: 30,
      quantityChanged: -2,
      newQuantity: 28,
      updateType: 'correction',
      remarks: 'Physical shelf count reconciliation during weekly audit.',
      timestamp: '2026-12-28T10:05:00',
      updatedBy: 'Rohan Kulkarni',
    },
    {
      id: 'hist-004',
      medicineId: 'med-005',
      medicineName: 'Vitamin D3 Cholecalciferol',
      previousQuantity: 9,
      quantityChanged: -3,
      newQuantity: 6,
      updateType: 'stock_reduced',
      remarks: 'Dispensed at counter; marked for replenishment.',
      timestamp: '2026-12-27T14:30:00',
      updatedBy: 'Rohan Kulkarni',
    },
    {
      id: 'hist-003',
      medicineId: 'med-011',
      medicineName: 'Antiseptic Wound Cream',
      previousQuantity: 12,
      quantityChanged: 12,
      newQuantity: 24,
      updateType: 'stock_added',
      remarks: 'Restocked Malabar Care first-aid tubes.',
      timestamp: '2026-12-27T09:40:00',
      updatedBy: 'Rohan Kulkarni',
    },
    {
      id: 'hist-002',
      medicineId: 'med-006',
      medicineName: 'Calcium & Vitamin B12',
      previousQuantity: 10,
      quantityChanged: 12,
      newQuantity: 22,
      updateType: 'stock_added',
      remarks: 'New stock carton unpacked and placed in wellness section.',
      timestamp: '2026-12-26T12:15:00',
      updatedBy: 'Rohan Kulkarni',
    },
    {
      id: 'hist-001',
      medicineId: 'med-007',
      medicineName: 'Metformin Hydrochloride SR',
      previousQuantity: 6,
      quantityChanged: -6,
      newQuantity: 0,
      updateType: 'stock_reduced',
      remarks: 'Out of stock following scheduled refill pickups.',
      timestamp: '2026-12-25T13:45:00',
      updatedBy: 'Rohan Kulkarni',
    },
  ];

  return {
    pharmacy: { ...PHARMACY_INFO, drugLicences: PHARMACY_INFO.drugLicences.map((l) => ({ ...l })), premisesAddress: { ...PHARMACY_INFO.premisesAddress } },
    contact: { ...STORE_CONTACT, openingHours: STORE_CONTACT.openingHours.map((h) => ({ ...h })) },
    pharmacists,
    medicines,
    stockHistory,
  };
}
