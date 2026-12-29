import type { Medicine } from '../types';
import { formatINR, formatShortDate } from '../utils/format';

interface MedicineCardProps {
  medicine: Medicine;
}

export function MedicineCard({ medicine }: MedicineCardProps) {
  const isInStock = medicine.stockStatus === 'in_stock';

  return (
    <article className="medicine-card">
      <div className="medicine-image-wrap">
        <img
          src={medicine.imageUrl}
          alt={medicine.imageAlt}
          width={600}
          height={450}
          loading="lazy"
        />
      </div>

      <div className="medicine-body">
        <span className="medicine-category">{medicine.category}</span>
        <h3 className="medicine-name">{medicine.name}</h3>
        <p className="medicine-manufacturer">{medicine.manufacturer}</p>
        <p className="medicine-spec">
          {medicine.strength} · {medicine.packSize}
        </p>

        <div className="medicine-footer">
          <div className="medicine-divider" />
          <div className="medicine-price-row">
            <div className="medicine-mrp">
              <span className="mrp-label">MRP</span>
              <span className="mrp-value">{formatINR(medicine.mrp)}</span>
            </div>

            <span
              className={`stock-status ${isInStock ? 'is-in' : 'is-out'}`}
              aria-label={isInStock ? 'In Stock' : 'Out of Stock'}
            >
              <span className="stock-dot" aria-hidden="true" />
              {isInStock ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>

          <p className="medicine-updated">
            Updated {formatShortDate(medicine.lastUpdated)}
          </p>
        </div>
      </div>
    </article>
  );
}
