import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import ts from 'typescript';

// Load the actual content modules, including their extensionless Astro imports.
const contentRoot = fileURLToPath(new URL('../src/content/itineraries/', import.meta.url));
const modules = new Map();
function loadContent(file) {
  if (modules.has(file)) return modules.get(file).exports;
  const module = { exports: {} };
  modules.set(file, module);
  const { outputText } = ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    fileName: file,
  });
  const requireContent = specifier => loadContent(resolve(dirname(file), `${specifier}.ts`));
  new Function('require', 'module', 'exports', outputText)(requireContent, module, module.exports);
  return module.exports;
}

const { journeys, published, bestTime, travelStyle } = loadContent(resolve(contentRoot, 'index.ts'));
const journey = slug => {
  const result = journeys.find(item => item.slug === slug);
  assert.ok(result, `Itinerary exists: ${slug}`);
  return result;
};

const regionalCopy = [
  'June to October is the dry season and the easiest game viewing. The calving on the southern Serengeti plains runs late January to March.',
  'June to October, when the rivers shrink and the animals concentrate on what water is left. Some southern camps close during the March–May rains.',
  'May to October for chimpanzee tracking, when the forest paths are passable and the groups range lower.',
  'Good all year. The long rains fall from March to May, and the humidity peaks either side of them.',
  'June to October suits most of this route. Tell us your dates and we will say honestly what they will and will not give you.',
];

console.log(`${published.length} published itineraries; ${published.filter(item => regionalCopy.includes(bestTime(item))).length} use regional timing copy.`);

test('every itinerary has authored timing instead of a regional default', () => {
  for (const item of journeys) {
    assert.ok(item.bestTime?.trim(), `${item.slug}: missing authored timing`);
    assert.equal(bestTime(item), item.bestTime);
    assert.ok(!regionalCopy.includes(bestTime(item)), `${item.slug}: regional fallback`);
  }
});

test('non-safari walks and climbs do not recommend Serengeti calving or animal concentration', () => {
  for (const item of published.filter(item => !item.experience.includes('wildlife') && !item.experience.includes('migration'))) {
    assert.doesNotMatch(bestTime(item), /Serengeti|calving|animals concentrate|rivers shrink/i, item.slug);
  }
});

test('Kilimanjaro guidance addresses climbing seasons and mountain weather', () => {
  for (const slug of ['kilimanjaro-lemosho-9-day', 'kilimanjaro-machame-8-day', 'kilimanjaro-marangu-6-day']) {
    const timing = bestTime(journey(slug));
    assert.match(timing, /January.*February/i, slug);
    assert.match(timing, /June.*October/i, slug);
    assert.match(timing, /rain|weather|cold|summit/i, slug);
  }
});

test('forest, waterfall and highland trips discuss their paths and weather', () => {
  for (const slug of ['pugu-forest-day-trip', 'choma-waterfall-day-trip', 'materuni-village-2-day', 'ngorongoro-highlands-trek-7-day', 'ngorongoro-highlands-trek-9-day']) {
    assert.match(bestTime(journey(slug)), /path|trail|trek|walking/i, slug);
    assert.match(bestTime(journey(slug)), /rain|wet|slippery|mud/i, slug);
    assert.doesNotMatch(bestTime(journey(slug)), /Serengeti|calving/i, slug);
  }
});

test('seasonal products and mixed routes keep their particular constraints', () => {
  assert.match(bestTime(journey('wildebeest-migration-10-day')), /Mara|crossing/i);
  assert.match(bestTime(journey('serengeti-ndutu-calving-6-day')), /January.*March|January.*February/i);
  assert.match(bestTime(journey('southern-highlands-ruaha-zanzibar-14-day')), /Kitulo.*flower|flower.*Kitulo/i);
  assert.match(bestTime(journey('southern-highlands-ruaha-zanzibar-14-day')), /November|December/i);
  const combined = bestTime(journey('lemosho-migration-zanzibar-22-day'));
  assert.match(combined, /climb|Lemosho|Kilimanjaro/i);
  assert.match(combined, /migration|herd|crossing/i);
  assert.match(combined, /Zanzibar|coast|beach/i);
});

test('mountain routes are presented as treks, with their actual sleeping arrangements', () => {
  assert.equal(typeof travelStyle, 'function');
  for (const item of journeys.filter(item => item.experience.includes('climbing'))) {
    assert.match(travelStyle(item), /trek|climb/i, item.slug);
    assert.ok(item.accommodation?.description, `${item.slug}: missing mountain accommodation`);
    assert.match(item.gettingAround ?? '', /foot|walk|trek/i, item.slug);
    if (item.experience.length === 1) {
      assert.doesNotMatch(travelStyle(item), /Mid-range|Budget|Luxury/);
    }
  }
  assert.match(journey('kilimanjaro-lemosho-9-day').accommodation.label, /camp/i);
  assert.match(journey('kilimanjaro-marangu-6-day').accommodation.label, /hut/i);
  assert.match(journey('mount-meru-4-day').accommodation.label, /hut/i);
});

test('safari travel style still reflects comfort and routed transport', () => {
  assert.equal(typeof travelStyle, 'function');
  assert.equal(travelStyle(journey('ruaha-fly-in-3-day')), 'Luxury · Fly-in');
  assert.equal(travelStyle(journey('mikumi-sgr-weekend')), 'Mid-range · SGR train, Drive');
});
