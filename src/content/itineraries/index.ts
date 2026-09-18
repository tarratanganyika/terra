import { programmes, type PriceTier, type Programme } from './programmes';
import { northern } from './northern';
import { southern } from './southern';
import { western } from './western';
import { coast } from './coast';
import { across } from './across';

export type Region = 'northern' | 'southern' | 'western' | 'coast' | 'across';
export type Experience = 'wildlife' | 'migration' | 'climbing' | 'hiking' | 'chimpanzees' | 'culture' | 'beach' | 'honeymoon';
export type Comfort = 'budget' | 'mid-range' | 'luxury';
export type Transport = 'drive' | 'fly-in' | 'train' | 'boat';
export type Start = 'arusha' | 'dar' | 'zanzibar' | 'iringa' | 'kigoma' | 'mwanza';

/** One canonical record per journey. Editorial fields only — the day-by-day lives in programmes.ts. */
export interface Entry {
  /** Public URL segment. Stable; not the source slug. */
  slug: string;
  /** Key into programmes.ts. */
  source: string;
  /** Omitted means published. Drafts never reach the catalogue or a route. */
  status?: 'draft';
  /** Why a draft is held back, so the reason survives in the data. */
  hold?: string;
  title: string;
  days: number;
  region: Region;
  destinations: string[];
  experience: Experience[];
  start: Start;
  /** Where the journey begins and ends in words, e.g. "Starts and ends in Arusha". */
  route: string;
  comfort: Comfort;
  transport: Transport[];
  /** One unique sentence for the card. 20–30 words. */
  summary: string;
  /** Two or three sentences opening the detail page. Never repeats the summary. */
  overview: string;
  /** Four to six reasons to choose this journey over its neighbours. */
  highlights: string[];
  image?: string;
  alt?: string;
  /** Focal position shared by catalogue cards and the wide itinerary header. */
  imagePosition?: string;
  /** Visible source context when the cover is illustrative of the wildlife. */
  imageCaption?: string;
  /** Used where no honest photograph exists yet. */
  placeholder?: string;
  /** Presentation group for near-identical variants, e.g. "Mount Meru climbs". */
  family?: string;
  /** Set only where the route is genuinely seasonal. */
  season?: string;
  /** Internal product code. Never shown. */
  ref?: string;
}

export type Journey = Entry & {
  programme: Programme;
  priceFrom: number | null;
  regionLabel: string;
  startLabel: string;
  durationBand: DurationBand;
};

export type DurationBand = 'day' | '2-4' | '5-8' | '9-14' | '15+';

export const regionLabels: Record<Region, string> = {
  northern: 'Northern Circuit',
  southern: 'Southern Circuit',
  western: 'Western Circuit',
  coast: 'Coast & Islands',
  across: 'Across Tanzania',
};

export const experienceLabels: Record<Experience, string> = {
  wildlife: 'Wildlife safari',
  migration: 'Great Migration',
  climbing: 'Climbing',
  hiking: 'Hiking',
  chimpanzees: 'Chimpanzees',
  culture: 'Culture & history',
  beach: 'Beach & marine',
  honeymoon: 'Honeymoon',
};

/** Card tag lines stay short: two of these, joined, is the whole category line. */
export const shortLabels: Record<Experience, string> = {
  wildlife: 'Wildlife',
  migration: 'Migration',
  climbing: 'Climbing',
  hiking: 'Hiking',
  chimpanzees: 'Chimpanzees',
  culture: 'Culture',
  beach: 'Coast',
  honeymoon: 'Honeymoon',
};

export const durationLabels: Record<DurationBand, string> = {
  day: 'Day trip',
  '2-4': '2–4 days',
  '5-8': '5–8 days',
  '9-14': '9–14 days',
  '15+': '15+ days',
};

export const startLabels: Record<Start, string> = {
  arusha: 'Arusha/Moshi',
  dar: 'Dar es Salaam',
  zanzibar: 'Zanzibar',
  iringa: 'Iringa',
  kigoma: 'Kigoma',
  // Not in the blueprint's list, but one route genuinely begins on Lake Victoria.
  mwanza: 'Mwanza',
};

export const comfortLabels: Record<Comfort, string> = {
  budget: 'Budget',
  'mid-range': 'Mid-range',
  luxury: 'Luxury',
};

export const transportLabels: Record<Transport, string> = {
  drive: 'Drive',
  'fly-in': 'Fly-in',
  train: 'SGR train',
  boat: 'Ferry/boat',
};

/** Applies to every journey. Per-trip additions live in each programme's alsoIncluded. */
export const standardIncluded = [
  'Every activity named in the day-by-day',
  'Accommodation as listed, or a similar alternative if a camp is full',
  'Meals as noted against each day',
  'Transfers between the agreed pick-up and drop-off points',
  'Park, reserve and conservation area fees',
  'An English-speaking Tanzanian driver-guide',
  'A 4×4 with a roof hatch, or the vehicle the route calls for',
  'Drinking water through the day',
  'Government taxes',
];

export const standardExcluded = [
  'International flights, airport taxes and visa fees',
  'Travel, medical and baggage insurance',
  'Personal spending — drinks, laundry, telephone',
  'Tips for your guide and crew',
  'Anything not listed as included',
];

const band = (days: number): DurationBand =>
  days <= 1 ? 'day' : days <= 4 ? '2-4' : days <= 8 ? '5-8' : days <= 14 ? '9-14' : '15+';

const entries: Entry[] = [...northern, ...southern, ...western, ...coast, ...across];

const build = (entry: Entry): Journey => {
  const programme = programmes[entry.source];
  if (!programme) throw new Error(`No programme for itinerary "${entry.slug}" (source: ${entry.source})`);
  return {
    ...entry,
    programme,
    priceFrom: programme.priceTiers ? Math.min(...programme.priceTiers.map(t => t.usd)) : null,
    regionLabel: regionLabels[entry.region],
    startLabel: startLabels[entry.start],
    durationBand: band(entry.days),
  };
};

export const journeys: Journey[] = entries.map(build);

/** Everything the catalogue and the routes may show. Drafts are held back by design. */
export const published: Journey[] = journeys
  .filter(journey => journey.status !== 'draft')
  .sort((a, b) => a.days - b.days || a.title.localeCompare(b.title));

export const drafts: Journey[] = journeys.filter(journey => journey.status === 'draft');

/**
 * The default catalogue order. A hand-picked opening spread that varies region, length, travel
 * style and subject matter, then everything else shortest first.
 */
const featured = [
  'mikumi-ruaha-udzungwa-7-day',
  'wildebeest-migration-10-day',
  'kilimanjaro-lemosho-9-day',
  'mahale-4-day',
  'zanzibar-3-day',
  'northern-circuit-8-day-mid-range',
  'ruaha-fly-in-3-day',
  'ngorongoro-crater-day-safari',
  'south-and-mafia-17-day',
  'saadani-3-day',
  'ngorongoro-highlands-trek-7-day',
  'mikumi-sgr-weekend',
  'machame-northern-safari-zanzibar-22-day',
  'kilwa-swahili-coast-4-day',
];

const rank = (journey: Journey) => {
  const pick = featured.indexOf(journey.slug);
  return pick === -1 ? featured.length + journey.days : pick;
};

export const recommended: Journey[] = [...published].sort((a, b) => rank(a) - rank(b));

export const priceLabel = (journey: Journey): string =>
  journey.priceFrom ? `From $${journey.priceFrom.toLocaleString('en-US')} per person` : 'Private journey · Price on request';

export const tiers = (journey: Journey): PriceTier[] => journey.programme.priceTiers ?? [];

/**
 * Blueprint: a shorter version, a longer or upgraded one, and a different region in a similar
 * style. Same-family variants come first so near-identical routes are easy to compare.
 */
export const related = (journey: Journey): Journey[] => {
  const pool = published.filter(other => other.slug !== journey.slug);
  const shares = (other: Journey) => other.experience.some(tag => journey.experience.includes(tag));
  const picks: Journey[] = [];
  const take = (candidate?: Journey) => {
    if (candidate && !picks.some(pick => pick.slug === candidate.slug)) picks.push(candidate);
  };

  if (journey.family) {
    for (const sibling of pool.filter(other => other.family === journey.family)) take(sibling);
  }
  take([...pool].reverse().find(other => other.region === journey.region && other.days < journey.days && shares(other)));
  take(pool.find(other => other.region === journey.region && other.days > journey.days && shares(other)));
  take(pool.find(other => other.region !== journey.region && shares(other) && Math.abs(other.days - journey.days) <= 3));

  return picks.slice(0, 3);
};

const seasons: Record<Region, string> = {
  northern: 'June to October is the dry season and the easiest game viewing. The calving on the southern Serengeti plains runs late January to March.',
  southern: 'June to October, when the rivers shrink and the animals concentrate on what water is left. Some southern camps close during the March–May rains.',
  western: 'May to October for chimpanzee tracking, when the forest paths are passable and the groups range lower.',
  coast: 'Good all year. The long rains fall from March to May, and the humidity peaks either side of them.',
  across: 'June to October suits most of this route. Tell us your dates and we will say honestly what they will and will not give you.',
};

export const bestTime = (journey: Journey): string => journey.season ?? seasons[journey.region];

/** A short, honest read on how hard the days are. */
export const activityLevel = (journey: Journey): string =>
  journey.experience.includes('climbing') ? 'Demanding — long days on foot at altitude'
  : journey.experience.includes('hiking') ? 'Moderate — walking days on forest and mountain paths'
  : journey.experience.includes('chimpanzees') ? 'Moderate — tracking is on foot, sometimes for hours'
  : 'Easy — most of the day is spent in a vehicle or on a boat';

/** Only the notes a given journey actually needs. */
export const practical = (journey: Journey): { label: string; text: string }[] => {
  const notes: { label: string; text: string }[] = [];
  if (journey.experience.includes('climbing')) {
    notes.push({ label: 'Fitness and altitude', text: 'No technical climbing, but long days on your feet and real altitude. Come with hill-walking fitness and take the acclimatisation days seriously.' });
    notes.push({ label: 'Mountain equipment', text: 'Layers, a four-season sleeping bag and broken-in boots. Anything you would rather not buy can be hired in Moshi — tell us and we will arrange it.' });
  }
  if (journey.experience.includes('hiking') && !journey.experience.includes('climbing')) {
    notes.push({ label: 'Activity level', text: 'Walking days on forest and mountain paths, some of them steep and often wet underfoot. Ordinary walking fitness is enough.' });
  }
  if (journey.transport.includes('fly-in')) {
    notes.push({ label: 'Luggage on light aircraft', text: 'Bush flights cap baggage at around 15 kg in a soft bag. Anything else can wait at your first hotel.' });
  }
  if (journey.experience.includes('chimpanzees')) {
    notes.push({ label: 'Chimpanzee trekking', text: 'Tracking is on foot, on the animals’ terms, and can mean several hours of steep forest walking. Minimum ages and group sizes are set by the park — we confirm both when you book.' });
  }
  if (journey.season) notes.push({ label: 'When this runs', text: journey.season });
  notes.push({ label: 'Visas, insurance and tipping', text: 'A visa is arranged before travel or on arrival. Travel and medical insurance is a condition of booking. Tipping is customary and we will suggest a range rather than set one.' });
  return notes;
};
