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

export function isResidenceId(value: string): value is ResidenceId {
  return Object.prototype.hasOwnProperty.call(RESIDENCE_CATALOG, value);
}

export function isSupportedLanguage(value: string): value is SupportedLanguage {
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}
