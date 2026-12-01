import { readFileSync, writeFileSync } from 'node:fs';
const [,, oldMod, routesFile, out] = process.argv;
const { journeys } = await import(oldMod);
const routes = readFileSync(routesFile, 'utf8').trim().split('\n');
const fresh = ['rubondo-burigi-chato','katavi-gombe','ruaha-kitulo','mikumi-udzungwa-saadani','selous-mafia','kilimanjaro-manyara-ngorongoro-serengeti','zanzibar-saadani','manyara-ngorongoro-serengeti-zanzibar'];
const rules = [
  [/mafia|nyerere|selous|rufiji/, 'selous-mafia'],
  [/mikumi|udzungwa/, 'mikumi-udzungwa-saadani'],
  [/ruaha|kitulo/, 'ruaha-kitulo'],
  [/katavi|gombe|mahale|kigoma|tanganyika/, 'katavi-gombe'],
  [/(serengeti|ngorongoro|manyara|northern).*zanzibar|zanzibar.*(serengeti|ngorongoro|manyara|northern)/, 'manyara-ngorongoro-serengeti-zanzibar'],
  [/zanzibar|saadani/, 'zanzibar-saadani'],
  [/rubondo|victoria|mwanza|burigi/, 'rubondo-burigi-chato'],
];
const target = j => {
  const text = [j.title, j.region, ...(j.destinations ?? []), ...(j.experience ?? [])].join(' ').toLowerCase();
  if (/kilimanjaro|meru/.test(text) && (j.experience ?? []).some(e => e === 'climbing' || e === 'hiking')) return '/parks/kilimanjaro/';
  for (const [re, slug] of rules) if (re.test(text)) return `/itineraries/${slug}/`;
  if (/serengeti|ngorongoro|manyara|tarangire|northern/.test(text)) return '/itineraries/kilimanjaro-manyara-ngorongoro-serengeti/';
  return '/itineraries/';
};
const bySlug = new Map(journeys.map(j => [j.slug, j]));
const lines = [];
const fixed = {
  '/destinations/northern-tanzania/': '/itineraries/kilimanjaro-manyara-ngorongoro-serengeti/',
  '/destinations/southern-tanzania/': '/itineraries/ruaha-kitulo/',
  '/destinations/western-tanzania/': '/itineraries/katavi-gombe/',
  '/destinations/coast-and-islands/': '/itineraries/zanzibar-saadani/',
  '/mt-trekking/': '/parks/kilimanjaro/',
  '/cultural/': '/terra-tanganyika/',
  '/faqs/': '/travel-information/',
  '/travel-with-purpose/save-the-mountains/': '/terra-tanganyika/',
};
for (const [from, to] of Object.entries(fixed)) lines.push(`${from} ${to} 301`, `${from.slice(0, -1)} ${to} 301`);
let unknown = 0;
for (const route of routes) {
  const m = route.match(/^\/itineraries\/([^/]+)\/$/);
  if (!m) continue;
  if (fresh.includes(m[1])) throw new Error(`old slug collides with new journey: ${m[1]}`);
  const j = bySlug.get(m[1]);
  if (!j) unknown++;
  { const to = j ? target(j) : "/itineraries/"; lines.push(`${route} ${to} 301`, `${route.slice(0, -1)} ${to} 301`); }
}
writeFileSync(out, `# Old routes from before the catalogue rebuild (2026-12-01). Generated from the previous build's route list.\n${lines.join('\n')}\n`);
console.log(lines.length, 'rules;', unknown, 'old slugs without data (sent to /itineraries/)');
const counts = {}; for (const l of lines) { const t = l.split(' ')[1]; counts[t] = (counts[t] ?? 0) + 1; } console.log(counts);
