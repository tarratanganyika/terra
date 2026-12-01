export type Collection = 'undiscovered' | 'classic';
/** The catalogue's four-step legend (sun, sun and cloud, showers, heavy rain). Green marks the best months even where
 *  they are wet, e.g. Kitulo's flowering season, so the first step is 'best', not 'dry'. */
export type Season = 'best' | 'good' | 'showers' | 'rain';

/** One programme entry. `day` is a label ("1", "6–11") because the catalogue groups beach days. */
export interface Day { day: string; route: string; text: string[] }

export interface Journey {
  slug: string;
  collection: Collection;
  title: string;
  /** The catalogue's subtitle, e.g. “Jurassic Park”, Fishing and … Safari. */
  nickname: string;
  days: number;
  nights: number;
  intro: string;
  image: string;
  alt: string;
  position?: string;
  /** Seasonal closures printed with the itinerary. */
  note?: string;
  programme: Day[];
  parks: string[];
  lodges: string[];
}

export interface Park {
  slug: string;
  name: string;
  /** One sentence for cards. */
  summary: string;
  body: string[];
  /** Short fact lines where the catalogue lists them. */
  facts?: string[];
  image?: string;
  alt?: string;
  position?: string;
}

export interface Lodge { slug: string; name: string; place: string; stars?: number; note?: string; body: string[] }

export interface SeasonRow { name: string; park?: string; months: Season[] }
