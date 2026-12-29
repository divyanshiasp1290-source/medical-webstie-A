import { MEDICINE_CATEGORIES, SAMPLE_MEDICINES } from '../data/medicines';
import type { Medicine, MedicineCategory } from '../types';

/**
 * Data access / service layer for the medicine catalogue.
 * When adding Supabase or a backend API later, replace these implementations
 * while keeping all page and UI components unchanged.
 */

export interface MedicineFilterOptions {
  query?: string;
  category?: MedicineCategory | 'All';
}

export function getMedicines(): Medicine[] {
  return [...SAMPLE_MEDICINES];
}

export function getFeaturedMedicines(limit = 4): Medicine[] {
  const featured = SAMPLE_MEDICINES.filter((item) => item.featured);
  return (featured.length > 0 ? featured : SAMPLE_MEDICINES).slice(0, limit);
}

export function getCategories(): MedicineCategory[] {
  return [...MEDICINE_CATEGORIES];
}

export function filterMedicines(
  medicines: Medicine[],
  options: MedicineFilterOptions
): Medicine[] {
  const normalizedQuery = options.query?.trim().toLowerCase() ?? '';
  const selectedCategory = options.category ?? 'All';

  return medicines.filter((item) => {
    const matchesCategory =
      selectedCategory === 'All' || item.category === selectedCategory;

    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    return (
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.manufacturer.toLowerCase().includes(normalizedQuery) ||
      item.category.toLowerCase().includes(normalizedQuery) ||
      item.strength.toLowerCase().includes(normalizedQuery)
    );
  });
}

export function getLatestStockUpdateDate(medicines: Medicine[]): string | null {
  if (medicines.length === 0) return null;
  return medicines.reduce(
    (latest, item) => (item.lastUpdated > latest ? item.lastUpdated : latest),
    medicines[0].lastUpdated
  );
}
