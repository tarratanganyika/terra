/**
 * Phase 6 gate: the About Us extraction is complete and self-consistent.
 *
 * Phase 1's gate asked "is every inventory section findable in content.json".
 * This asks the same of `/terra-tanganyika/`, plus three things Phase 1 did not
 * have to check because it was the only page in the tree:
 *
 *   1. **The homepage's artefacts are still the homepage's.** The whole reason
 *      the pipeline was namespaced is that `verify-phase4.mjs` derives its
 *      expected strings from `content.json` at run time, so an extraction run
 *      against a second page could have left that gate passing while measuring
 *      About-page content. This asserts the two trees are distinct and that
 *      `home/` still holds homepage copy.
 *   2. **The counters carry real figures**, not Elementor demo defaults. That
 *      distinction is the entire basis for reversing homepage decision B, and it
 *      is a content fact that could silently change.
 *   3. **The authored casing was recovered.** Decision H fixes a lower-case role
 *      caption, which is invisible in `innerText` because the stylesheet
 *      uppercases it. If `…Source` capture regresses, the fix becomes
 *      unverifiable — and would look fine.
 *
 * Usage: node scripts/verify-phase6.mjs
 */
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { rawDir, shotsDir } from './lib/paths.mjs';

const RAW = rawDir('about');
const SHOTS = shotsDir('about');
const HOME_RAW = rawDir('home');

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
  'About Us',
  'Welcome to Terra Tanganyika',
  'Mission',
  'Vision',
  'Our Commitment to Sustainability',
  'Help me plan My next safari Adventure!',
  'Meet our expert team behind your afari',
  'Subscribe to Our Newsletter for the Latest Safaris Updates and Offers',
  'Get In Touch',
  'Follow Our Social Media',
  'Make your booking today with us.',
];

/** The four counters, as measured. Reversing decision B rests on these. */
const COUNTERS = [
  { to: '2', suffix: '', title: 'Years of Experience' },
  { to: '12', suffix: '+', title: 'Tour Destinations' },
  { to: '60', suffix: '+', title: 'Happy clients with us' },
  { to: '25', suffix: '+', title: 'Reviews' },
];

/** Authored casing the stylesheet hides. Decision H depends on all five. */
const CASING = {
  'MEET OUR TEAM': 'Meet Our Team',
  'MANAGING DIRECTOR': 'Managing Director',
  'HEAD GUIDE': 'Head Guide',
  'ACCOUNTS MANAGER': 'Accounts Manager',
  'RESERVATION MANAGER': 'Reservation manager',
};

const content = JSON.parse(await readFile(`${RAW}/content.json`, 'utf8'));
const manifest = JSON.parse(await readFile(`${RAW}/image-manifest.json`, 'utf8'));

/* ------------------------------------------------ 1. inventory coverage */
console.log('=== inventory coverage ===');

const strings = new Set();
const collect = (s) => {
  for (const w of s?.widgets ?? []) {
    for (const v of [w.text, w.title, w.description]) if (v) strings.add(v.trim());
  }
};
collect(content.header);
for (const s of content.sections) collect(s);
collect(content.footer);
for (const p of content.popups ?? []) {
  for (const h of p.headings ?? []) if (h.text) strings.add(h.text.trim());
}

for (const item of INVENTORY) {
  check(`inventory — ${item.slice(0, 58)}`, [...strings].some((s) => s === item || s.includes(item)));
}

/* ------------------------------------------------------ 2. the counters */
console.log('\n=== counters carry real copy, not Elementor demo defaults ===');

const counters = content.sections
  .flatMap((s) => s.widgets ?? [])
  .filter((w) => w.type === 'counter.default');

check('four counters extracted', counters.length === 4, `${counters.length} found`);

for (const want of COUNTERS) {
  const got = counters.find((c) => c.title === want.title);
  check(
    `counter — ${want.title}`,
    Boolean(got) && got.to === want.to && (got.suffix ?? '') === want.suffix,
    got ? `to=${got.to} suffix="${got.suffix ?? ''}"` : 'not found',
  );
}

// The homepage's hidden counters are untouched Elementor demo copy. If any of
// those titles appear here, the two have been confused and decision B's
// reasoning no longer holds.
const DEMO = ['Amazing Project', 'Awards Winning', 'Happy Clients', 'Team Members'];
check(
  'no Elementor demo counter titles',
  !counters.some((c) => DEMO.some((d) => (c.title ?? '').startsWith(d))),
  counters.map((c) => c.title).join(' · '),
);

/* --------------------------------------------------- 3. authored casing */
console.log('\n=== the stylesheet-uppercased strings kept their authored casing ===');

const sources = new Map();
const collectSources = (s) => {
  for (const w of s?.widgets ?? []) {
    if (w.textSource) sources.set(w.text, w.textSource);
    if (w.titleSource) sources.set(w.title, w.titleSource);
    if (w.descriptionSource) sources.set(w.description, w.descriptionSource);
  }
};
for (const s of content.sections) collectSources(s);

for (const [rendered, authored] of Object.entries(CASING)) {
  check(`casing — ${rendered}`, sources.get(rendered) === authored, `→ ${sources.get(rendered) ?? 'not captured'}`);
}

// The defect decision H fixes must be present in the extraction, or the fix is
// asserting against nothing.
check(
  'the "Reservation manager" casing defect is in the source, not invented',
  sources.get('RESERVATION MANAGER') === 'Reservation manager',
);

/* ------------------------------------------------------- 4. the imagery */
console.log('\n=== images ===');

check(
  'every image reference resolved locally',
  manifest.entries.length > 0 && manifest.entries.every((e) => e.localPath),
  `${manifest.totals.references} references, ${manifest.totals.missingLocally} missing`,
);
check('every entry carries intrinsic dimensions', manifest.entries.every((e) => e.intrinsic?.w > 0 && e.intrinsic?.h > 0));

const { assets } = JSON.parse(await readFile(`${RAW}/public-assets.json`, 'utf8'));

// The four the About page adds. Three are CSS backgrounds that appear nowhere in
// the markup, so a manifest built from `<img>` alone would have missed them and
// the page would have been built against images nobody copied.
for (const name of ['image-30.jpg', 'open-vehicle-safari.jpg', 'vehicle-with-elephants.jpg', 'hadzabe.jpg']) {
  const entry = assets[name];
  check(
    `asset ${name} copied with real alt text`,
    Boolean(entry) && !entry.decorative && (entry.alt ?? '').length > 20,
    entry ? `"${(entry.alt ?? '').slice(0, 46)}…"` : 'missing',
  );
  check(
    `asset ${name} on disk at its recorded size`,
    existsSync(`public/assets/${name}`) && entry?.width > 0 && entry?.height > 0,
    entry ? `${entry.width}x${entry.height}` : '',
  );
}

/* ------------------------------------- 5. the namespacing actually holds */
console.log('\n=== the homepage artefacts are still the homepage’s ===');

const home = JSON.parse(await readFile(`${HOME_RAW}/content.json`, 'utf8'));
const homeStrings = JSON.stringify(home);

check(
  'home/content.json is the homepage',
  homeStrings.includes('Our Most selling Safaris Itineraries'),
  'its own inventory strings are present',
);
check(
  'home/content.json was not overwritten by the About extraction',
  !homeStrings.includes('Our Commitment to Sustainability') &&
    !homeStrings.includes('Meet our expert team behind your afari'),
);
check('the two extractions are different pages', home.url !== content.url, `${home.url} vs ${content.url}`);

for (const shot of ['desktop-1440-full.png', 'tablet-768-full.png', 'mobile-390-full.png']) {
  check(`capture ${shot}`, existsSync(`${SHOTS}/${shot}`));
}

/* ------------------------------------------------------------- verdict */
const failed = results.filter((r) => !r.pass);
console.log('');
if (failed.length) {
  console.error(`PHASE 6 GATE: FAIL — ${failed.length}/${results.length} checks failed`);
  process.exit(1);
}
console.log(`PHASE 6 GATE: PASS — ${results.length} checks`);
