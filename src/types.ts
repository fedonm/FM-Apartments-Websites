export type Language = 'en' | 'el' | 'ru' | 'sr' | 'mk';

export const LANGUAGES: readonly Language[] = ['el', 'en', 'ru', 'sr', 'mk'] as const;

export type PropertyTab = 'overview' | 'gallery' | 'amenities' | 'location' | 'inquire';

export type GalleryCategory = 'all' | 'living' | 'bedrooms' | 'balcony' | 'exterior';

export type LocalizedText = Record<Language, string>;

export interface GalleryImage {
  id: string;
  src: string;
  category: Exclude<GalleryCategory, 'all'>;
  caption: LocalizedText;
  alt: LocalizedText;
}

export interface AmenityItem {
  label: LocalizedText;
}

export interface AmenityGroup {
  key: 'climate' | 'kitchen' | 'outdoor' | 'parking';
  title: LocalizedText;
  items: AmenityItem[];
}

export interface DistanceItem {
  place: LocalizedText;
  value: LocalizedText;
}

export interface PropertySpec {
  sizeSqm: number;
  outdoorSqm?: number;
  plotSqm: number;
  floorLabel: LocalizedText;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  complexInfo: LocalizedText;
  renovations: LocalizedText[];
}

export interface PropertyItem {
  id: 'mytilinaios' | 'eleni' | 'kalokairaki';
  slug: 'mytilinaios' | 'eleni' | 'kalokairaki';
  spitogatosId: string;
  spitogatosUrl: string;
  type: 'apartment' | 'maisonette';
  navLabel: LocalizedText;
  title: LocalizedText;
  locationLabel: LocalizedText;
  shortTagline: LocalizedText;
  description: LocalizedText[];
  highlights: LocalizedText[];
  specs: PropertySpec;
  heroImage: string;
  videoSlot: {
    url: string | null;
    poster: string;
    label: LocalizedText;
    note: LocalizedText;
  };
  gallery: GalleryImage[];
  amenities: AmenityGroup[];
  locationGuide: {
    summary: LocalizedText;
    coordinates: { lat: number; lng: number };
    mapEmbedUrl: string;
    distances: DistanceItem[];
    neighborhoodTips: LocalizedText[];
  };
  stayTerms: {
    summary: LocalizedText;
    points: LocalizedText[];
  };
}

export interface FaqItem {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
}

export interface InquiryFormData {
  propertyId: string;
  checkIn: string;
  checkOut: string;
  guests: string;
  fullName: string;
  email: string;
  phone: string;
  message: string;
  website: string; // honeypot
}
