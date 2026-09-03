/**
 * Phase 11 gate: the FAQs extraction is complete, self-consistent, and models
 * rich text without losing any of it.
 *
 * Phases 1 and 6 asked "is every inventory section findable in content.json".
 * This asks the same of `/faqs/`, plus the three things that are structurally
 * new on this page:
 *
 *   1. **A third-party widget contract.** The accordion is ElementsKit, not
 *      Elementor stock, and every selector that works on Elementor's own
 *      accordion reports **0 items** here. A count of zero prints as cleanly as
 *      any other number, so every accordion check below carries a floor.
 *   2. **A rich-text block model.** Decision K stores `p`/`ul`/`li`/`strong`/
 *      `h4` as typed blocks rather than an HTML blob, because the verbatim gates
 *      compare rendered strings to this file character for character and a blob
 *      is not comparable that way. The risk a block parser carries is Phase 7's
 *      walker-with-a-hole: silently dropping a tag returns fewer blocks than the
 *      source holds, and fewer blocks read exactly like success. So the parser's
 *      own opinion of what it saw is **not** trusted — its output is round-
 *      tripped against the source markup it was built from.
 *   3. **Three preconditions for later decisions.** Decision L strips the
 *      "1. "…"16. " prefixes, the precedent table fixes "reeceive" and drops the
 *      empty `h4`. Each of those is a departure from carry-verbatim, so the
 *      thing being departed from has to be provably present *here* — otherwise
 *      Phase 12 asserts a fix against nothing.
 *
 * Usage: node scripts/verify-phase11.mjs
 */
import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { rawDir, shotsDir } from './lib/paths.mjs';

const RAW = rawDir('faqs');
const SHOTS = shotsDir('faqs');

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

/**
 * The section inventory, from `findings.md`. Written from the *rendered* page,
 * so every entry must be findable — this is "accounted for", not "renders".
 */
const INVENTORY = [
  'FAQs',
  'Safari related Questions',
  'Safari Questions that we mostly reeceive',
  'Help me plan My next safari Adventure!',
  'Subscribe to Our Newsletter for the Latest Safaris Updates and Offers',
  'Get In Touch',
  'Follow Our Social Media',
  'Make your booking today with us.',
];

/** The tag set decision K's block model covers. Nothing else may appear. */
const BLOCK_KINDS = new Set(['p', 'ul', 'h4']);
const SOURCE_TAGS = new Set(['p', 'ul', 'li', 'strong', 'h4']);

const content = JSON.parse(await readFile(`${RAW}/content.json`, 'utf8'));
const manifest = JSON.parse(await readFile(`${RAW}/image-manifest.json`, 'utf8'));

const sections = content.sections ?? [];
const allWidgets = [content.header, ...sections, content.footer]
  .filter(Boolean)
  .flatMap((s) => s.widgets ?? []);

/* ------------------------------------------------ 1. inventory coverage */
console.log('=== inventory coverage ===');

const strings = new Set();
for (const w of allWidgets) {
  for (const v of [w.text, w.title, w.description]) if (v) strings.add(v.trim());
}
for (const p of content.popups ?? []) {
  for (const h of p.headings ?? []) if (h.text) strings.add(h.text.trim());
}

for (const item of INVENTORY) {
  check(`inventory — ${item.slice(0, 58)}`, [...strings].some((s) => s === item || s.includes(item)));
}

check(
  'six top-level sections',
  sections.length === 6,
  `${sections.length}: ${sections.map((s) => s.eid).join(' · ')}`,
);
check('the enquiry popup (842) came through', (content.popups ?? []).some((p) => p.elementorId === '842'));

/* ---------------------------------------- 2. every widget type was handled */
console.log('\n=== no widget fell through to raw text ===');

const unhandled = allWidgets.filter((w) => w.unhandled);
check(
  'zero unhandled widget types',
  unhandled.length === 0,
  unhandled.length ? unhandled.map((w) => w.type).join(', ') : `${allWidgets.length} widgets, all typed`,
);
check(
  'the ElementsKit accordion has a handler',
  allWidgets.some((w) => w.type === 'elementskit-accordion.default' && !w.unhandled),
);

/* --------------------------------------------------- 3. the 16 questions */
console.log('\n=== the accordion: two widgets, sixteen questions, one order ===');

const accordions = allWidgets.filter((w) => w.type === 'elementskit-accordion.default');
check('two accordion widgets', accordions.length === 2, accordions.map((a) => `${a.eid}:${a.items?.length ?? 0}`).join(' · '));

// Decision M merges the two columns into one list, so source order has to be
// preserved *across* both widgets or the questions interleave.
const items = accordions.flatMap((a) => a.items ?? []);
check('sixteen questions extracted', items.length === 16, `${items.length} found`);
check(
  'each widget holds eight',
  accordions.length === 2 && accordions.every((a) => (a.items ?? []).length === 8),
  accordions.map((a) => (a.items ?? []).length).join(' + '),
);

// The floor: `items.length === 16` above is the only thing standing between
// these checks and vacuously passing over an empty array.
const numbers = items.map((i) => Number.parseInt(i.question, 10));
check(
  'source order across both widgets is 1 → 16',
  items.length === 16 && numbers.every((n, i) => n === i + 1),
  numbers.join(','),
);
check('every question has a non-empty answer', items.length === 16 && items.every((i) => (i.answer ?? []).length > 0));

/* ---------------------------- 4. the block model lost nothing on the way */
console.log('\n=== decision K: the block model round-trips against the source markup ===');

const blocks = items.flatMap((i) => i.answer ?? []);
check('blocks parsed', blocks.length > 0, `${blocks.length} blocks across ${items.length} answers`);
check(
  'every block is a modelled kind',
  blocks.length > 0 && blocks.every((b) => BLOCK_KINDS.has(b.kind)),
  [...new Set(blocks.map((b) => b.kind))].join(', '),
);
check(
  'the parser reported nothing it could not model',
  accordions.every((a) => (a.unsupported ?? []).length === 0),
  accordions.flatMap((a) => a.unsupported ?? []).join('; ') || 'none',
);

/**
 * The parser's own `unsupported` list is its opinion of what it saw. This is the
 * independent measurement: scan the raw markup it was handed and assert the tag
 * set is exactly the one the model covers. A tag the parser never learned to
 * look for cannot appear in its own report.
 */
const sourceTags = new Set();
for (const i of items) {
  for (const m of (i.answerHtml ?? '').matchAll(/<\s*([a-zA-Z][a-zA-Z0-9]*)/g)) {
    sourceTags.add(m[1].toLowerCase());
  }
}
const unmodelled = [...sourceTags].filter((t) => !SOURCE_TAGS.has(t));
check(
  'the source markup uses only modelled tags',
  sourceTags.size > 0 && unmodelled.length === 0,
  `source: {${[...sourceTags].sort().join(', ')}}${unmodelled.length ? ` — unmodelled: ${unmodelled.join(', ')}` : ''}`,
);

/**
 * The strongest check here. Flattening the blocks back to a string and
 * comparing against the tag-stripped source markup proves no *text* was
 * dropped, invented or reordered — which a tag-coverage check alone does not.
 * Phase 7's walker passed 43/43 while silently losing the three longest
 * paragraphs on the page.
 */
const flatten = (answer) =>
  answer
    .map((b) => {
      if (b.kind === 'p') return b.runs.map((r) => (typeof r === 'string' ? r : r.bold)).join('');
      if (b.kind === 'ul') return b.items.map((it) => it.map((r) => (typeof r === 'string' ? r : r.bold)).join('')).join('');
      return b.text;
    })
    .join('');

const stripTags = (html) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

const roundTripped = items.filter((i) => flatten(i.answer) === stripTags(i.answerHtml ?? ''));
check(
  'every answer round-trips to its source markup character for character',
  items.length === 16 && roundTripped.length === 16,
  `${roundTripped.length}/${items.length} exact`,
);

// Counts reconciled against an independent scan of the markup. A count nothing
// compares against is not a measurement — Phase 7 and Phase 8, three times.
const countTag = (tag) =>
  items.reduce((n, i) => n + [...(i.answerHtml ?? '').matchAll(new RegExp(`<${tag}[\\s>]`, 'g'))].length, 0);
const modelled = {
  p: blocks.filter((b) => b.kind === 'p').length,
  ul: blocks.filter((b) => b.kind === 'ul').length,
  h4: blocks.filter((b) => b.kind === 'h4').length,
  li: blocks.filter((b) => b.kind === 'ul').reduce((n, b) => n + b.items.length, 0),
  strong: blocks.reduce(
    (n, b) =>
      n +
      (b.kind === 'p' ? b.runs : b.kind === 'ul' ? b.items.flat() : []).filter((r) => typeof r !== 'string').length,
    0,
  ),
};
for (const tag of ['p', 'ul', 'li', 'h4', 'strong']) {
  check(`block count matches the markup — ${tag}`, modelled[tag] === countTag(tag), `${modelled[tag]} modelled vs ${countTag(tag)} in source`);
}

/* --------------------------- 5. what later phases will depart from, pinned */
console.log('\n=== the departures have something to depart from ===');

// Decision L strips these. The digits must be here, or Phase 12 asserts a strip
// against copy that never had them.
check(
  'every question still carries its authored "N. " prefix',
  items.length === 16 && items.every((i) => /^\d+\.\s/.test(i.question)),
  items.filter((i) => !/^\d+\.\s/.test(i.question)).map((i) => i.question.slice(0, 30)).join(' · ') || 'all 16',
);

// The precedent table fixes this misspelling. Same reasoning as decision H's
// "Reservation manager" check in Phase 6.
check(
  'the "reeceive" misspelling is in the source, not invented',
  strings.has('Safari Questions that we mostly reeceive'),
);

// The precedent table drops this. It is the *only* h4 in all 16 answers, and it
// is empty — so once it goes, `AnswerBlock` kind `h4` has no instance on this
// page at all. Recorded here so that stays a measured fact rather than a guess.
const h4s = blocks.filter((b) => b.kind === 'h4');
check('exactly one h4 across all 16 answers', h4s.length === 1, `${h4s.length} found`);
check('and it is empty — broken markup, not content', h4s.length === 1 && h4s[0].text === '', JSON.stringify(h4s[0] ?? null));

// Phase 13 replaces the link with a `<button>`, and adds heading semantics.
// Both are improvements on the original, so the original's shape is pinned.
check(
  'every toggler is a link with no role — the defect Phase 13 improves on',
  items.length === 16 && items.every((i) => i.toggler?.tag === 'a' && !i.toggler?.role),
  `tags: {${[...new Set(items.map((i) => i.toggler?.tag))].join(', ')}} roles: {${[...new Set(items.map((i) => String(i.toggler?.role)))].join(', ')}}`,
);
check(
  'each widget is single-open — decision N departs from this',
  accordions.length === 2 && accordions.every((a) => a.singleOpen === true),
);
check(
  'two panels are open on load, one per widget — decision N departs from this too',
  items.filter((i) => i.toggler?.expanded).length === 2,
  `expanded: ${items.map((i, n) => (i.toggler?.expanded ? n + 1 : null)).filter(Boolean).join(', ')}`,
);

/* ------------------------------------------------------- 6. the imagery */
console.log('\n=== images ===');

check(
  'every image reference resolved locally',
  manifest.entries.length > 0 && manifest.entries.every((e) => e.localPath),
  `${manifest.totals.references} references, ${manifest.totals.missingLocally} missing`,
);
check('every entry carries intrinsic dimensions', manifest.entries.every((e) => e.intrinsic?.w > 0 && e.intrinsic?.h > 0));

const { assets } = JSON.parse(await readFile(`${RAW}/public-assets.json`, 'utf8'));
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');

/**
 * "We already have it" is a claim to test, not a filename comparison.
 *
 * `plane-scaled.jpg` is WordPress's 2560px derivative of `plane.jpg`, and the
 * two differ in bytes — so the manifest resolving one to the other has to be
 * checked against the file that actually shipped, not assumed from the naming
 * convention. Same for `Mkomazi-rhino-2.jpg`, which arrives here as a CTA-band
 * background and was already in the tree as a homepage hero slide.
 */
for (const [name, upload] of [
  ['cheetar-from-serengeti.jpg', '2024/09/Cheetar-from-Serengeti.jpg'],
  ['mkomazi-rhino-2.jpg', '2024/09/Mkomazi-rhino-2.jpg'],
  ['plane.jpg', '2024/09/plane.jpg'],
]) {
  const entry = assets[name];
  const shipped = `public/assets/${name}`;
  const source = `old/wp-content/uploads/${upload}`;
  check(
    `asset ${name} shipped, and is byte-identical to its upload original`,
    existsSync(shipped) && existsSync(source) && sha(shipped) === sha(source),
  );
  check(
    `asset ${name} carries real alt text and its measured size`,
    Boolean(entry) && !entry.decorative && (entry.alt ?? '').length > 20 && entry.width > 0 && entry.height > 0,
    entry ? `${entry.width}x${entry.height} "${(entry.alt ?? '').slice(0, 40)}…"` : 'missing',
  );
}

// The banner is a CSS background on the top-level container; the CTA band's is
// too. A markup image scan finds neither — only two `<img>` exist on the whole
// page and both are the logo. This asserts the manifest did read them.
const bannerBg = sections.find((s) => s.eid === '27e60c87')?.background?.image ?? '';
const ctaBg = sections.find((s) => s.eid === '5d1c0cd')?.background?.image ?? '';
check('the banner background was read from CSS, not markup', bannerBg.endsWith('Cheetar-from-Serengeti.jpg'), bannerBg.split('/').pop() || 'none');
check(
  'the CTA band background is Mkomazi-rhino-2.jpg, not plane-scaled.jpg',
  ctaBg.endsWith('Mkomazi-rhino-2.jpg'),
  `${ctaBg.split('/').pop() || 'none'} — plane-scaled.jpg is the *newsletter* band's, on child container 73b6ffbc`,
);

/* ------------------------------------------- 7. the namespacing still holds */
console.log('\n=== the other two pages’ artefacts are still their own ===');

const home = JSON.parse(await readFile(`${rawDir('home')}/content.json`, 'utf8'));
const about = JSON.parse(await readFile(`${rawDir('about')}/content.json`, 'utf8'));

check('home/content.json is still the homepage', JSON.stringify(home).includes('Our Most selling Safaris Itineraries'));
check('about/content.json is still the About page', JSON.stringify(about).includes('Our Commitment to Sustainability'));
check(
  'neither was overwritten by the FAQs extraction',
  !JSON.stringify(home).includes('reeceive') && !JSON.stringify(about).includes('reeceive'),
);
check(
  'three distinct extraction URLs',
  new Set([home.url, about.url, content.url]).size === 3,
  [home.url, about.url, content.url].map((u) => new URL(u).pathname).join(' · '),
);

/**
 * The Phase 9 trap, recurring. `6c305a06` carries `elementor-hidden-desktop`,
 * `-tablet` and `-mobile` at once and holds "Remarkable Safari Territory" — but
 * the extractor un-hides containers to read them, and `renders` is per
 * *top-level* section, so a hidden container nested inside a rendering one comes
 * back looking exactly like content. Phase 14's gate must derive the hidden set
 * from `dom.html` rather than demanding this string.
 */
check(
  'the hidden "Remarkable Safari Territory" container is flagged as un-hidden',
  (content.unhiddenForExtraction ?? []).includes('6c305a06'),
  (content.unhiddenForExtraction ?? []).join(', ') || 'none',
);

for (const shot of ['desktop-1440-full.png', 'tablet-768-full.png', 'mobile-390-full.png']) {
  check(`capture ${shot}`, existsSync(`${SHOTS}/${shot}`));
}

/* ------------------------------------------------------------- verdict */
const failed = results.filter((r) => !r.pass);
console.log('');
if (failed.length) {
  console.error(`PHASE 11 GATE: FAIL — ${failed.length}/${results.length} checks failed`);
  process.exit(1);
}
console.log(`PHASE 11 GATE: PASS — ${results.length} checks`);
