import type { Collection, Journey, Lodge, Park, Season, SeasonRow } from './types';
import { journeys } from './journeys';
import { parks } from './parks';
import { lodges } from './lodges';
import { seasons } from './seasons';
import { travelInfo } from './travel-info';

export type { Collection, Day, Journey, Lodge, Park, Season, SeasonRow } from './types';
export { journeys, parks, lodges, seasons, travelInfo };

export const collections: Record<Collection, { name: string; tagline: string; intro: string[]; href: string }> = {
  undiscovered: {
    name: 'Undiscovered Tanzania',
    tagline: 'The Deep West and the South-East',
    href: '/itineraries/#undiscovered',
    intro: [
      'Safaris in the parks of the Deep West — little-known places, an alternative to the northern parks, remote territories and primordial landscapes: Rubondo Island and Burigi-Chato on Lake Victoria; Katavi, Gombe and Lake Tanganyika; Ruaha and Kitulo.',
      'Safaris and beach stays in the little-known parks of the South-East: Mikumi, Udzungwa and Saadani; the Selous and Mafia Island, a precious marine park in the Indian Ocean.',
    ],
  },
  classic: {
    name: 'Tanzania Classic',
    tagline: 'The northern parks and Zanzibar',
    href: '/itineraries/#classic',
    intro: ['The Tanzania everyone dreams of: Kilimanjaro, Lake Manyara, the Ngorongoro Crater and the Serengeti — and Zanzibar, where safari meets sea.'],
  },
};

export const seasonLabels: Record<Season, string> = { best: 'Best', good: 'Good', showers: 'Some rain', rain: 'Heavy rain' };

/** "Why is Tanzania the best safari destination?" (catalogue p. 2), condensed. */
export const whyTanzania = [
  { title: 'Nature comes to you', body: 'Mass tourism has not yet reached most of Tanzania. You can still go out to meet nature, or sit back and wait for it to come to you, in some of the wildest reserves on the continent.' },
  { title: 'Every kind of landscape', body: 'Ancient lands, volcanic highlands farmed with tea and coffee, forests among the oldest in Africa, savannahs of baobabs and umbrella acacias — and every kind of animal, from the big five to the chimpanzee.' },
  { title: 'The Roof of Africa', body: 'Mount Kilimanjaro, 5,895 metres high.' },
  { title: 'The great migration', body: 'The largest migratory movement on earth: 2.5 million wildebeest, zebras and gazelles on the Serengeti.' },
  { title: 'People and cultures', body: 'Some 120 ethnic groups — among them the Maasai, Datoga and Hadzabe — who live together peacefully.' },
  { title: 'Safari meets sea', body: 'After the parks, the white beaches of Zanzibar, Pemba and Mafia Island Marine Park, the divers’ paradise.' },
  { title: 'Travel for everyone', body: 'Solo, as a couple, as a family or a group of 2 to 20 or more; honeymoons and incentive trips; in tents or lodges from comfortable to luxurious. A minimum age of 4–6 is advised for children.' },
  { title: 'Easy and safe', body: 'Good flight connections to the north, the south and the islands; excellent hygiene in camps and lodges; and one of the most stable and safe countries in Africa.' },
];

/** Park name without its designation, for lists: "Katavi", "Mafia Island", "Selous". */
export const shortName = (name: string): string => name.replace(/ (National Park|Game Reserve.*|Conservation Area|Marine Park)$/, '');

export const journeysIn = (collection: Collection): Journey[] => journeys.filter(journey => journey.collection === collection);
export const journeysVisiting = (parkSlug: string): Journey[] => journeys.filter(journey => journey.parks.includes(parkSlug));
export const seasonFor = (parkSlug: string): SeasonRow | undefined => seasons.find(row => row.park === parkSlug);
export const collectionsOf = (parkSlug: string): Collection[] => [...new Set(journeysVisiting(parkSlug).map(journey => journey.collection))];

export function park(slug: string): Park {
  const found = parks.find(item => item.slug === slug);
  if (!found) throw new Error(`Unknown park: ${slug}`);
  return found;
}

export function lodge(slug: string): Lodge {
  const found = lodges.find(item => item.slug === slug);
  if (!found) throw new Error(`Unknown lodge: ${slug}`);
  return found;
}

// Integrity: runs when any page imports the catalogue, so a broken reference fails `npm run build`.
const images = import.meta.glob('../../assets/images/**/*.{jpg,jpeg,png,webp,avif}');
const fail = (message: string) => { throw new Error(`Catalogue data: ${message}`); };
const unique = (label: string, slugs: string[]) => slugs.forEach((slug, index) => slugs.indexOf(slug) !== index && fail(`duplicate ${label} slug "${slug}"`));
const banned = /\b(Ital(y|ian)|iCREATOURS|Emirates|Milan|Rome|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/i;

if (journeys.length !== 8) fail(`expected 8 journeys, found ${journeys.length}`);
if (journeysIn('undiscovered').length !== 5 || journeysIn('classic').length !== 3) fail('expected 5 Undiscovered and 3 Classic journeys');
if (parks.length !== 17) fail(`expected 17 parks, found ${parks.length}`);
unique('journey', journeys.map(item => item.slug));
unique('park', parks.map(item => item.slug));
unique('lodge', lodges.map(item => item.slug));
for (const journey of journeys) {
  journey.parks.forEach(park);
  journey.lodges.forEach(lodge);
  if (journey.programme.length === 0) fail(`${journey.slug} has no programme`);
}
for (const item of parks) if (!journeysVisiting(item.slug).length) fail(`no journey visits park "${item.slug}"`);
for (const item of lodges) if (!journeys.some(journey => journey.lodges.includes(item.slug))) fail(`no journey uses lodge "${item.slug}"`);
for (const row of seasons) {
  if (row.months.length !== 12) fail(`season row "${row.name}" has ${row.months.length} months`);
  if (row.park) park(row.park);
}
for (const name of [...journeys.map(item => item.image), ...parks.flatMap(item => item.image ?? [])]) {
  if (!images[`../../assets/images/${name}`]) fail(`missing photograph src/assets/images/${name}`);
}
const text = JSON.stringify({ journeys, parks, lodges, travelInfo, collections, whyTanzania });
const hit = text.match(banned);
if (hit) fail(`banned word "${hit[0]}" in copy: …${text.slice(Math.max(0, hit.index! - 60), hit.index! + 40)}…`);
