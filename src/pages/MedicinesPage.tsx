import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { MedicineCard } from '../components/MedicineCard';
import { SITE_MEDIA } from '../config/pharmacy';
import {
  filterMedicines,
  getCategories,
  getLatestStockUpdateDate,
} from '../services/medicineService';
import { useAdminStore } from '../context/AdminStoreContext';
import type { MedicineCategory } from '../types';
import { formatReadableDate } from '../utils/format';

type CategoryFilter = MedicineCategory | 'All';

export function MedicinesPage() {
  const { medicines: allMedicines } = useAdminStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [inStockOnly, setInStockOnly] = useState(false);

  const categories = useMemo<CategoryFilter[]>(
    () => ['All', ...getCategories()],
    []
  );
  const latestUpdateDate = useMemo(
    () => getLatestStockUpdateDate(allMedicines),
    [allMedicines]
  );

  const filteredMedicines = useMemo(() => {
    const base = filterMedicines(allMedicines, {
      query: searchQuery,
      category: selectedCategory,
    });
    return inStockOnly ? base.filter((item) => item.stockStatus === 'in_stock') : base;
  }, [allMedicines, searchQuery, selectedCategory, inStockOnly]);

  const handleReset = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setInStockOnly(false);
  };

  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Weekly Stock List"
        title="Medicine Catalogue"
        intro="Browse sample stocked medicines with indicative MRP in INR and availability status."
        imageUrl={SITE_MEDIA.botanicalBanner}
        imageAlt={SITE_MEDIA.botanicalBannerAlt}
        aside={
          latestUpdateDate ? (
            <>
              Last updated:{' '}
              <strong>{formatReadableDate(latestUpdateDate)}</strong>
            </>
          ) : null
        }
      />

      <section className="band band-bg">
        <div className="container">
          <div className="catalogue-controls">
            <div className="search-row">
              <div className="search-box">
                <Search size={18} className="search-icon" aria-hidden="true" />
                <label htmlFor="catalogue-search" className="sr-only">
                  Search medicines
                </label>
                <input
                  id="catalogue-search"
                  type="search"
                  className="search-input"
                  placeholder="Search medicine, manufacturer, or strength..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="search-clear"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery('')}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <div className="search-row-meta">
                <button
                  type="button"
                  className={`stock-toggle${inStockOnly ? ' is-active' : ''}`}
                  aria-pressed={inStockOnly}
                  onClick={() => setInStockOnly((value) => !value)}
                >
                  <span className="stock-dot" aria-hidden="true" />
                  In stock only
                </button>
                <p className="result-count" aria-live="polite">
                  Showing {filteredMedicines.length} of {allMedicines.length} items
                </p>
              </div>
            </div>

            <div
              className="category-filters"
              role="group"
              aria-label="Filter medicines by category"
            >
              {categories.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    className={`filter-chip${isActive ? ' is-active' : ''}`}
                    aria-pressed={isActive}
                    onClick={() => setSelectedCategory(category)}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredMedicines.length > 0 ? (
            <div className="medicines-grid">
              {filteredMedicines.map((medicine) => (
                <MedicineCard key={medicine.id} medicine={medicine} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h3>No medicines match your search</h3>
              <p>Try a different keyword or reset the selected filters.</p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleReset}
              >
                Reset filters
              </button>
            </div>
          )}

          <p className="catalogue-disclaimer">
            Sample data notice: All medicine manufacturers, prices (MRP), pack images,
            and stock statuses shown on this page are fictional demo records for preview
            purposes. Prescription medicines are dispensed strictly against a valid
            doctor’s prescription at the pharmacy counter.
          </p>
        </div>
      </section>
    </div>
  );
}
