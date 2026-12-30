import { ExternalLink, MapPin } from 'lucide-react';
import { useAdminStore } from '../context/AdminStoreContext';

export function MapCard() {
  const { pharmacy, contact } = useAdminStore();
  const { premisesAddress } = pharmacy;

  return (
    <div
      className="map-placeholder"
      role="region"
      aria-label="Store map location placeholder"
    >
      <div className="map-card-overlay">
        <span className="map-pin-circle" aria-hidden="true">
          <MapPin size={22} />
        </span>
        <h3 className="map-card-title">{pharmacy.name}</h3>
        <p className="map-card-address">
          {premisesAddress.line1}, {premisesAddress.city}, {premisesAddress.state}{' '}
          {premisesAddress.pincode}
        </p>
        <a
          href={contact.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary btn-sm"
        >
          Open in Google Maps
          <ExternalLink size={14} aria-hidden="true" />
        </a>
        <span className="map-card-note">{contact.mapsLabel}</span>
      </div>
    </div>
  );
}
