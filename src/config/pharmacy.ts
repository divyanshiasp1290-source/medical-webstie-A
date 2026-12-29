import type {
  CounterStep,
  NavItem,
  PharmacistProfile,
  PharmacyInfo,
  PharmacyPillar,
  PharmacyService,
  StoreContact,
} from '../types';

/**
 * Single source of truth for pharmacy identity, licensing, pharmacist, services, and contact info.
 * Replace these clearly marked demo placeholders with actual store details
 * (or load them dynamically from Supabase / an API in the future).
 */

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/', end: true },
  { label: 'Medicines', to: '/medicines' },
  { label: 'About Us', to: '/about' },
  { label: 'Licence & Pharmacist', to: '/licence' },
  { label: 'Contact', to: '/contact' },
];

export const PHARMACY_INFO: PharmacyInfo = {
  name: 'Vana Medical Store',
  shortName: 'Vana',
  tagline: 'Neighbourhood Pharmacy',
  foundedNote: 'Community Retail Pharmacy · Pune',
  aboutSummary:
    'A calm, dependable neighbourhood pharmacy dedicated to dispensing genuine medicines with accurate guidance and transparent pricing.',
  aboutDetails:
    'We procure stock exclusively through authorised distributors and maintain proper storage for temperature-sensitive formulations. Our weekly catalogue is kept current so patients and families can check stock before visiting the counter.',
  premisesType: 'Licensed Retail Medical Store (Demo Profile)',
  licenceHolderName: 'Mr. Arvind Deshmukh (Demo Placeholder)',
  drugLicences: [
    {
      form: 'Form 20',
      type: 'Retail Sale (Allopathic Drugs)',
      number: 'DEMO-MH-20-00000',
      validUntil: 'Validity Placeholder',
    },
    {
      form: 'Form 21',
      type: 'Retail Sale (Schedule C & C1)',
      number: 'DEMO-MH-21-00000',
      validUntil: 'Validity Placeholder',
    },
  ],
  premisesAddress: {
    line1: 'Shop No. 4, Ground Floor, Green Park Avenue',
    line2: 'Baner Road (Demo Address Placeholder)',
    city: 'Pune',
    state: 'Maharashtra',
    pincode: '411045',
  },
  isDemoData: true,
};

export const PHARMACY_SERVICES: PharmacyService[] = [
  {
    title: 'Prescription Dispensing',
    description:
      'Accurate dispensing of Schedule H and H1 medicines against a valid registered medical practitioner’s prescription.',
  },
  {
    title: 'Over-the-Counter Care',
    description:
      'Everyday essentials for pain relief, seasonal colds, digestive comfort, and minor first aid.',
  },
  {
    title: 'Chronic Care Refills',
    description:
      'Consistent availability tracking for regular diabetes, blood pressure, and cardiac maintenance strips at the store counter.',
  },
  {
    title: 'Cold-Chain Storage',
    description:
      'Monitored refrigeration for insulin, eye drops, and temperature-sensitive formulations as specified by manufacturers.',
  },
  {
    title: 'Weekly Stock Updates',
    description:
      'Published medicine catalogue with indicative MRP and stock status updated weekly for convenient reference.',
  },
  {
    title: 'Pharmacist Guidance',
    description:
      'Clear dosage timing, storage notes, and basic interaction checks provided directly at the dispensing counter.',
  },
];

export const PHARMACY_PILLARS: PharmacyPillar[] = [
  {
    title: 'Authorised Sourcing',
    description: 'Medicines procured from licensed distributors with proper batch records.',
  },
  {
    title: 'Cold-Chain Care',
    description: 'Temperature-sensitive items stored under recommended refrigeration.',
  },
  {
    title: 'Clear Guidance',
    description: 'Practical dosage timing and storage instructions at the counter.',
  },
  {
    title: 'Transparent MRP',
    description: 'Printed maximum retail prices and weekly stock updates before you visit.',
  },
];

export const COUNTER_STEPS: CounterStep[] = [
  {
    step: '01',
    title: 'Check Weekly Stock',
    description:
      'Browse our medicine catalogue online to see indicative MRP and stock availability.',
  },
  {
    step: '02',
    title: 'Call or Visit with Prescription',
    description:
      'Reach out on phone or WhatsApp, and carry a valid doctor’s prescription for Rx items.',
  },
  {
    step: '03',
    title: 'Verified Counter Dispensing',
    description:
      'Collect properly packed medicines with batch verification and pharmacist guidance.',
  },
];

export const COMPLIANCE_CHECKLIST: string[] = [
  'Original retail drug licence copies displayed at the pharmacy counter',
  'Schedule H & H1 medicines dispensed strictly against a valid prescription',
  'Authorised distributor sourcing with batch & expiry checks before dispensing',
  'Monitored cold-chain storage for insulin and temperature-sensitive formulations',
];

export const PHARMACIST_PROFILE: PharmacistProfile = {
  fullName: 'Rohan Kulkarni',
  qualification: 'B.Pharm',
  role: 'Registered Pharmacist',
  summary:
    'Oversees prescription verification, stock quality checks, and patient counselling at the dispensing counter.',
  registrationAuthority: 'State Pharmacy Council (Demo Authority)',
  registrationNumber: 'SPC-DEMO-00000',
  languages: ['English', 'Hindi', 'Marathi'],
  counterHours: 'Mon – Sat · 9:00 AM – 9:00 PM',
  photoUrl: '/images/pharmacist-portrait.jpg',
  photoAlt: 'Portrait placeholder of the registered pharmacist in a white lab coat',
  isDemoData: true,
};

export const STORE_CONTACT: StoreContact = {
  phoneDisplay: '+91 98000 00000',
  phoneHref: '+919800000000',
  whatsappNumber: '919800000000',
  whatsappMessage:
    'Hello Vana Medical Store, I would like to enquire about medicine availability.',
  email: 'contact@vanamedical.example',
  openingHours: [
    { days: 'Monday – Saturday', hours: '9:00 AM – 9:00 PM' },
    { days: 'Sunday', hours: '10:00 AM – 2:00 PM' },
  ],
  mapsUrl: 'https://maps.google.com/?q=Baner+Road+Pune+Maharashtra',
  mapsLabel: 'Map Location Placeholder',
};

export const SITE_MEDIA = {
  heroBanner: '/images/hero-banner-wide.jpg',
  heroBannerAlt:
    'Modern organic pharmacy interior with forest-green cabinetry, backlit oak shelves, amber bottles, and indoor greenery',
  botanicalBanner: '/images/banner-botanical.jpg',
  botanicalBannerAlt:
    'Frosted white and amber glass apothecary bottles beside fresh eucalyptus and fern leaves on dark green stone',
  heroImage: '/images/hero-pharmacy.jpg',
  heroAlt:
    'Modern neighbourhood pharmacy interior with pale oak shelves, natural daylight, and understated green trim',
  dispensingImage: '/images/pharmacy-dispensing.jpg',
  dispensingAlt:
    'Clean pharmacy dispensing counter with neatly arranged unbranded medicine boxes and amber bottles',
  shelvesImage: '/images/hero-pharmacy.jpg',
  shelvesAlt:
    'Sunlit interior of Vana Medical Store with pale oak shelving, stone counter, and natural green accents',
};

export function getFullAddress(): string {
  const { premisesAddress } = PHARMACY_INFO;
  return `${premisesAddress.line1}, ${premisesAddress.line2}, ${premisesAddress.city}, ${premisesAddress.state} ${premisesAddress.pincode}`;
}
