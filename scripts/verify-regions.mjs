import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { test } from 'node:test';
import ts from 'typescript';

const modules = new Map();
function loadContent(file) {
  if (modules.has(file)) return modules.get(file).exports;
  const module = { exports: {} };
  modules.set(file, module);
  const { outputText } = ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    fileName: file,
  });
  const requireContent = specifier => {
    const target = resolve(dirname(file), specifier);
    try { return loadContent(`${target}.ts`); }
    catch (error) { if (error.code !== 'ENOENT') throw error; return loadContent(resolve(target, 'index.ts')); }
  };
  new Function('require', 'module', 'exports', outputText)(requireContent, module, module.exports);
  return module.exports;
}

const { regions, primaryNav } = loadContent(resolve('src/content/site.ts'));
const { published, recommended, regionLabels, related } = loadContent(resolve('src/content/itineraries/index.ts'));
const names = ['Northern Tanzania', 'Southern Tanzania', 'Western Tanzania'];

test('navigation and footer offer exactly the three canonical regions', () => {
  assert.deepEqual(regions.map(region => region.name), names);
  assert.deepEqual(primaryNav.filter(item => item.href.startsWith('/destinations/')).map(item => item.name), names);
});

test('all regional itinerary labels use the full Tanzania names', () => {
  assert.deepEqual(['northern', 'southern', 'western'].map(key => regionLabels[key]), names);
  for (const journey of published) {
    assert.equal(journey.regionLabel, regionLabels[journey.region], journey.slug);
    assert.doesNotMatch(journey.title, /(?:Northern|Southern|Western) Circuit|in the (?:North|South|West)\b/i, journey.slug);
  }
});

test('published, featured and related journeys do not expose the retired coastal region', () => {
  assert.ok(published.length > 0);
  for (const journey of [...published, ...recommended, ...published.flatMap(related)]) {
    assert.notEqual(journey.region, 'coast', journey.slug);
  }
});

test('existing regional journeys and combined island routes remain available', () => {
  for (const slug of ['mahale-4-day', 'ruaha-fly-in-3-day', 'northern-circuit-8-day-mid-range', 'south-and-mafia-17-day']) {
    assert.ok(published.some(journey => journey.slug === slug), slug);
  }
});
