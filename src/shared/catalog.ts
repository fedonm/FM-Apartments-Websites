/**
 * Single source of truth for residence metadata and supported UI languages.
 * Shared across the React frontend, Express backend, and image optimization CLI.
 */

export const SUPPORTED_LANGUAGES = ['el', 'en', 'ru', 'sr', 'mk'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const RESIDENCE_IDS = ['mytilinaios', 'eleni', 'kalokairaki'] as const;
export type ResidenceId = (typeof RESIDENCE_IDS)[number];

export interface ResidenceCatalogEntry {
  readonly id: ResidenceId;
  readonly slug: ResidenceId;
  readonly spitogatosId: string;
  readonly spitogatosUrl: string;
  readonly defaultTitle: string;
  readonly defaultLocation: string;
  readonly maxGuests: number;
}

export const RESIDENCE_CATALOG: Readonly<Record<ResidenceId, ResidenceCatalogEntry>> = {
  mytilinaios: {
    id: 'mytilinaios',
    slug: 'mytilinaios',
    spitogatosId: '17880508',
    spitogatosUrl: 'https://www.spitogatos.gr/aggelia/2117880508',
    defaultTitle: "Seagull's Retreat 1",
    defaultLocation: 'Hanioti (Pallini), Halkidiki',
    maxGuests: 5,
  },
  eleni: {
    id: 'eleni',
    slug: 'eleni',
    spitogatosId: '15931138',
    spitogatosUrl: 'https://www.spitogatos.gr/aggelia/2115931138',
    defaultTitle: "Seagull's Retreat 2",
    defaultLocation: 'Hanioti (Pallini), Halkidiki',
    maxGuests: 4,
  },
  kalokairaki: {
    id: 'kalokairaki',
    slug: 'kalokairaki',
    spitogatosId: '15820336',
    spitogatosUrl: 'https://www.spitogatos.gr/aggelia/2115820336',
    defaultTitle: 'Villa Kalokairaki',
    defaultLocation: 'Hanioti (Pallini), Halkidiki',
    maxGuests: 6,
  },
};

export const DEFAULT_MAX_GUESTS = 6;

export const ROOM_CATEGORIES = [
  'bedrooms',
  'living',
  'kitchen',
  'bathroom',
  'balcony',
] as const;
export type RoomCategory = (typeof ROOM_CATEGORIES)[number];
export type GalleryCategoryFilter = 'all' | RoomCategory;

export interface GalleryManifestItem {
  readonly src: string;
  readonly category: RoomCategory;
}

const FOLDER_CATEGORY_ALIASES: Readonly<Record<string, RoomCategory>> = {
  bedrooms: 'bedrooms',
  bedroom: 'bedrooms',
  bedroom1: 'bedrooms',
  bedroom2: 'bedrooms',
  'bedroom-1': 'bedrooms',
  'bedroom-2': 'bedrooms',
  living: 'living',
  'living-room': 'living',
  livingroom: 'living',
  lounge: 'living',
  dining: 'living',
  kitchen: 'kitchen',
  kitchenette: 'kitchen',
  bathroom: 'bathroom',
  bathrooms: 'bathroom',
  bath: 'bathroom',
  wc: 'bathroom',
  balcony: 'balcony',
  terrace: 'balcony',
  veranda: 'balcony',
  patio: 'balcony',
  view: 'balcony',
  exterior: 'balcony',
  garden: 'balcony',
  courtyard: 'balcony',
  outside: 'balcony',
};

export function resolveRoomCategoryFromFolder(folderName: string): RoomCategory | null {
  const normalized = folderName.trim().toLowerCase();
  return FOLDER_CATEGORY_ALIASES[normalized] ?? null;
}

export function isResidenceId(value: string): value is ResidenceId {
  return Object.prototype.hasOwnProperty.call(RESIDENCE_CATALOG, value);
}

export function isSupportedLanguage(value: string): value is SupportedLanguage {
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}

export function buildOpenStreetMapEmbedUrl(lat: number, lng: number, spanLat = 0.01, spanLng = 0.02): string {
  const minLng = (lng - spanLng).toFixed(6);
  const minLat = (lat - spanLat).toFixed(6);
  const maxLng = (lng + spanLng).toFixed(6);
  const maxLat = (lat + spanLat).toFixed(6);
  const bbox = `${minLng}%2C${minLat}%2C${maxLng}%2C${maxLat}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat.toFixed(6)}%2C${lng.toFixed(6)}`;
}

export function buildOpenStreetMapLinkUrl(lat: number, lng: number, zoom = 14): string {
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=${zoom}/${lat}/${lng}`;
}

