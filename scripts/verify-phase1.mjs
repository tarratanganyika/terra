/**
 * Phase 1 gate check: every section from the original 11-item inventory must be
 * present in content.json, and every media reference must resolve locally.
 *
 * The inventory was written from headings before extraction ran. Three of those
 * headings turned out not to be live sections (two disabled, one popup), so the
 * gate is "accounted for", not "renders" — but each one must be *findable*.
 *
 * Usage: node scripts/verify-phase1.mjs
 */
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { rawDir } from './lib/paths.mjs';

const RAW = rawDir();

const INVENTORY = [
  'Terra Tanganyika Safaris',
  'Working under known regulatories',
  'Welcome to Terra Tanganyika',
  'Exclusive Experiences',
  'Our Most selling Safaris Itineraries',
  'Your Trust, Our Commitment to Protection, Always There for You.',
  'Our Signature Safari Experience',
  'Trip Advisor Reviews here',
  'Help me plan My next safari Adventure!',
  'Subscribe to Our Newsletter for the Latest Safaris Updates and Offers',
  'Make your booking today with us.',
];

const content = JSON.parse(await readFile(`${RAW}/content.json`, 'utf8'));
const manifest = JSON.parse(await readFile(`${RAW}/image-manifest.json`, 'utf8'));

/** Flatten every heading string reachable in content.json, with provenance. */
const found = new Map();
const noteSection = (s, where) => {
  if (!s) return;
  for (const w of s.widgets ?? []) {
    if (w.text) found.set(w.text.trim(), { where, renders: s.renders, eid: s.eid });
    if (w.title) found.set(w.title.trim(), { where, renders: s.renders, eid: s.eid });
  }
};
noteSection(content.header, 'header');
for (const s of content.sections) noteSection(s, `section-${s.index}`);
noteSection(content.footer, 'footer');
for (const p of content.popups ?? []) {
  for (const h of p.headings) found.set(h.text.trim(), { where: `popup-${p.elementorId}`, renders: 'popup', eid: p.elementorId });
}

let fail = 0;
console.log('=== inventory coverage ===');
for (const item of INVENTORY) {
  const hit = [...found.entries()].find(([k]) => k === item || k.includes(item) || item.includes(k));
  if (hit) {
    const [, meta] = hit;
    const state = meta.renders === 'popup' ? 'POPUP' : meta.renders ? 'live' : 'HIDDEN';
    console.log(`  ✓ ${state.padEnd(6)} ${meta.where.padEnd(12)} ${item.slice(0, 62)}`);
  } else {
    fail++;
    console.log(`  ✗ MISSING              ${item}`);
  }
}

console.log('\n=== extraction completeness ===');
const checks = [
  ['sections extracted', content.sections.length >= 13, `${content.sections.length}`],
  ['header extracted', !!content.header, content.header ? 'yes' : 'no'],
  ['footer extracted', !!content.footer, content.footer ? 'yes' : 'no'],
  ['popup extracted', (content.popups ?? []).length >= 1, `${(content.popups ?? []).length}`],
  ['hero slideshow slides', (content.sections.find((s) => s.eid === '4b6e8d06')?.background.slideshow.length ?? 0) === 4, `${content.sections.find((s) => s.eid === '4b6e8d06')?.background.slideshow.length}`],
  ['trust carousel unique slides', (content.sections.find((s) => s.eid === '551cdd64')?.widgets.find((w) => w.type === 'image-carousel.default')?.slides.length ?? 0) === 3, '3 expected'],
  ['itinerary image-boxes', content.sections.find((s) => s.eid === '8ffb412')?.widgets.filter((w) => w.type === 'image-box.default').length === 6, '6 expected'],
  ['signature CTAs', content.sections.find((s) => s.eid === '79a9f82d')?.widgets.filter((w) => w.type === 'call-to-action.default').length === 4, '4 expected'],
  ['no unhandled widgets', !JSON.stringify(content).includes('"unhandled":true'), 'none'],
];
for (const [label, ok, detail] of checks) {
  if (!ok) fail++;
  console.log(`  ${ok ? '✓' : '✗'} ${label.padEnd(30)} ${detail}`);
}

console.log('\n=== image manifest ===');
const missing = manifest.entries.filter((e) => !e.preferredSource);
const noDims = manifest.entries.filter((e) => e.preferredSource && !e.intrinsic);
const gone = manifest.entries.filter((e) => e.preferredSource && !existsSync(e.preferredSource));
for (const [label, ok, detail] of [
  ['all references resolved', missing.length === 0, `${manifest.totals.matchedLocally}/${manifest.totals.references}`],
  ['all have dimensions', noDims.length === 0, `${manifest.entries.length - noDims.length}/${manifest.entries.length}`],
  ['all local paths exist', gone.length === 0, `${manifest.entries.length - gone.length}/${manifest.entries.length}`],
  ['elementor thumbs upgraded', manifest.entries.filter((e) => e.elementorThumbOf).length === 3, `${manifest.entries.filter((e) => e.elementorThumbOf).length}/3`],
]) {
  if (!ok) fail++;
  console.log(`  ${ok ? '✓' : '✗'} ${label.padEnd(30)} ${detail}`);
}

console.log('\n=== required artefacts ===');
for (const f of [
  `${RAW}/content.json`,
  `${RAW}/topology.json`,
  `${RAW}/topology-tablet.json`,
  `${RAW}/topology-mobile.json`,
  `${RAW}/globals.json`,
  `${RAW}/assets.json`,
  `${RAW}/image-manifest.json`,
  `${RAW}/behaviors.json`,
  `${RAW}/dom.html`,
  'docs/research/terratanganyikasafaris.com/PAGE_TOPOLOGY.md',
  'docs/research/terratanganyikasafaris.com/BEHAVIORS.md',
  'docs/design-references/terratanganyikasafaris.com/desktop-1440-full.png',
  'docs/design-references/terratanganyikasafaris.com/desktop-1440-viewport.png',
  'docs/design-references/terratanganyikasafaris.com/tablet-768-full.png',
  'docs/design-references/terratanganyikasafaris.com/tablet-768-viewport.png',
  'docs/design-references/terratanganyikasafaris.com/mobile-390-full.png',
  'docs/design-references/terratanganyikasafaris.com/mobile-390-viewport.png',
]) {
  const ok = existsSync(f);
  if (!ok) fail++;
  console.log(`  ${ok ? '✓' : '✗'} ${f}`);
}

console.log(`\n${fail === 0 ? 'PHASE 1 GATE: PASS' : `PHASE 1 GATE: FAIL (${fail} problems)`}`);
process.exit(fail === 0 ? 0 : 1);
