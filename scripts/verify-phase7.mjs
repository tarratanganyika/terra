/**
 * Phase 7 gate: the About page's content layer says what the live site says.
 *
 * Every other gate in this build drives a browser. This one deliberately does
 * not: Phase 7 produces no route, only `src/types/content.ts` and
 * `src/content/about.ts`, and there is nothing rendered to measure until
 * Phase 9. What can be measured is whether the content module agrees with the
 * extraction — which is the failure Phase 4 paid for. `fixtures.ts` announced
 * itself as verbatim, was silently paraphrased, and three Phase 3 gates passed
 * over the difference because contrast, overflow and row-count checks cannot
 * tell carried copy from invented copy of a plausible length.
 *
 * So this asserts, against `raw/about/content.json` **at run time**:
 *
 *   1. **Nothing is invented.** Every human-readable string the module exports
 *      is either present in the extraction or named in `ADDED` with a reason.
 *      That is the direction the Phase 4 finding came from, and a substring
 *      test cannot see it — this compares whole strings for equality.
 *   2. **Nothing is dropped.** Every section's copy is present.
 *   3. **Decision H is asserted in both directions** — the fixes applied *and*
 *      the live site's defects still present in the extraction. A gate that
 *      only checks the fix passes if someone later "corrects" the source of
 *      truth; a gate that only checks the source passes if the fix regresses.
 *   4. **Authored casing, not rendered casing.** `content.json` records
 *      `innerText`, which applies `text-transform`. Where Phase 6's
 *      `…Source` fields show the stylesheet rewrote a string, the module must
 *      hold the authored one. This is the check that stops the About page
 *      repeating the homepage's all-caps-eyebrows defect.
 *   5. **Vision before Mission, and the DOM still the other way round.** The
 *      original is `row-reverse`, so the screenshot and the HTML disagree and
 *      each misleads a transcriber in the opposite direction.
 *   6. **Every image decodes at its declared dimensions.** Not "matches the
 *      manifest" — the manifest is re-read *and* the file on disk is re-parsed,
 *      because a manifest is a claim about a file, not the file.
 *   7. **Decision G's absence is asserted.** `hadzabe.jpg` is in the manifest
 *      and in `public/assets/`; it must not be referenced.
 *
 * It also checks the claim `about.ts` makes about its own imports: that the
 * header, newsletter, footer and enquiry popup really are the same copy on both
 * pages, measured against the *About* extraction rather than assumed.
 *
 * Usage: node scripts/verify-phase7.mjs
 */
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
import { rawDir } from './lib/paths.mjs';
import { imageSize } from './lib/image-size.mjs';

const RAW = rawDir('about');

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

/* ========================================================================== */
/* Loading the content module                                                 */
/* ========================================================================== */

/**
 * `about.ts` is TypeScript with a `@/` path alias, so it cannot be imported
 * directly. It is transpiled instead of parsed with regexes: Phase 4's first
 * attempt at reading `home.ts` as text used `includes`, which passes when the
 * file holds the expected string *plus* an invented trailing clause — and one
 * did. Loading the real module and comparing real values removes the whole
 * class of error.
 *
 * Only two files need transpiling: `about.ts` and the `./home` it re-exports
 * chrome from. Every other import in both is `import type`, which erases.
 */
async function loadContent() {
  const dir = await mkdtemp(join(tmpdir(), 'terra-phase7-'));
  const emit = async (from, to) => {
    const src = await readFile(from, 'utf8');
    const { outputText } = ts.transpileModule(src, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
    });
    await writeFile(join(dir, to), outputText.replace(/(['"])\.\/home\1/g, '$1./home.mjs$1'));
  };
  await emit('src/content/home.ts', 'home.mjs');
  await emit('src/content/about.ts', 'about.mjs');
  const mod = await import(pathToFileURL(join(dir, 'about.mjs')).href);
  await rm(dir, { recursive: true, force: true });
  return mod;
}

/* ========================================================================== */
/* Reading the extraction                                                     */
/* ========================================================================== */

/** Keys in `content.json` that carry copy a visitor reads. */
const COPY_KEYS = new Set([
  'text',
  'textSource',
  'title',
  'titleSource',
  'description',
  'descriptionSource',
  'label',
  'placeholder',
  'submitText',
  'paragraphs',
]);

/** Every distinct copy string anywhere in the extraction. */
function copyStrings(node, into = new Set()) {
  if (Array.isArray(node)) {
    for (const v of node) copyStrings(v, into);
    return into;
  }
  if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      if (typeof v === 'string') {
        if (COPY_KEYS.has(k) && v.trim()) into.add(v);
      } else if (k === 'paragraphs' || k === 'listItems' || typeof v === 'object') {
        if (k === 'paragraphs' && Array.isArray(v)) for (const p of v) into.add(p);
        else copyStrings(v, into);
      }
    }
  }
  return into;
}

/* ========================================================================== */
/* Reading the content module                                                 */
/* ========================================================================== */

const isSplitHeading = (v) =>
  v && typeof v === 'object' && !Array.isArray(v) && ('serif' in v || 'script' in v);

/**
 * A `SplitHeading` as one string, the way `SplitHeadingRuns` renders it.
 *
 * Only correct while no About heading sets `lineBreak` or `separator: 'none'`;
 * `check` below asserts that rather than assuming it, because a heading that
 * joined differently would compare against the extraction wrongly and the
 * failure would look like a content defect.
 */
function joinHeading(h) {
  const runs = h.scriptFirst ? [h.script, h.serif] : [h.serif, h.script];
  return runs.filter(Boolean).join(h.separator === 'none' ? '' : ' ');
}

/** Keys whose string values are copy. Everything else is plumbing or measured. */
const CONTENT_KEYS = new Set(['body', 'eyebrow', 'label', 'name', 'role', 'blurb']);

/** Keys that are never copy — ids, paths, tokens, and the derived monogram. */
const SKIP_KEYS = new Set([
  'id',
  'src',
  'alt',
  'width',
  'height',
  'href',
  'variant',
  'monogram',
  'imageSide',
  'layout',
  'to',
  'prefix',
  'suffix',
  'kind',
  'type',
  'homeHref',
  'network',
  'opensEnquiry',
  'required',
  'timing',
]);

/** Every copy string the module exports, with a path for the failure message. */
function moduleStrings(node, path = '', into = []) {
  if (Array.isArray(node)) {
    node.forEach((v, i) => moduleStrings(v, `${path}[${i}]`, into));
    return into;
  }
  if (isSplitHeading(node)) {
    into.push({ path, value: joinHeading(node) });
    return into;
  }
  if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      if (SKIP_KEYS.has(k)) continue;
      const p = path ? `${path}.${k}` : k;
      if (typeof v === 'string') {
        if (CONTENT_KEYS.has(k) && v.trim()) into.push({ path: p, value: v });
      } else if (CONTENT_KEYS.has(k) && Array.isArray(v)) {
        /* `body` is `string[]`. Without this branch the recursion walks into the
           array, finds elements that are neither objects nor headings, and drops
           them — so every paragraph on the page would have been outside the
           invented-copy net. Counting the strings the walker returned against
           the strings the module holds is what surfaced it: 23, not 26. */
        v.forEach((s, i) => {
          if (typeof s === 'string' && s.trim()) into.push({ path: `${p}[${i}]`, value: s });
          else moduleStrings(s, `${p}[${i}]`, into);
        });
      } else moduleStrings(v, p, into);
    }
  }
  return into;
}

/* ========================================================================== */
/* Strings the module holds that the extraction does not                      */
/* ========================================================================== */

/**
 * Every departure from the extraction, each with the decision that authorises
 * it. An undeclared one fails, which is the point: the Phase 4 finding was that
 * invented copy of a plausible length passes every gate that is not looking for
 * it by name.
 */
const ADDED = new Map([
  [
    'Meet our expert team behind your safari',
    'Decision H — the live site reads "…behind your afari".',
  ],
  ['Reservation Manager', 'Decision H — the live site reads "Reservation manager".'],
  [
    'Copyright © 2026 Terra Tanganyika, All rights reserved.',
    'Decision F (Phase A) — the live site reads "Copyright © 2024".',
  ],
]);

/* ========================================================================== */

const main = async () => {
  const content = JSON.parse(await readFile(`${RAW}/content.json`, 'utf8'));
  const manifest = JSON.parse(await readFile(`${RAW}/public-assets.json`, 'utf8'));
  const live = copyStrings(content);

  const about = await loadContent();
  const {
    banner,
    welcome,
    visionMission,
    sustainability,
    planCta,
    counters,
    team,
    header,
    footer,
    newsletter,
    newsletterImage,
    enquiry,
  } = about;

  /* ---------------------------------------------- 1. the module is complete */

  const sections = { banner, welcome, visionMission, sustainability, planCta, counters, team };
  const missing = Object.entries(sections)
    .filter(([, v]) => v == null || (Array.isArray(v) && v.length === 0))
    .map(([k]) => k);
  check('module — all 7 body sections export a value', missing.length === 0, missing.join(', '));

  const chrome = { header, footer, newsletter, newsletterImage, enquiry };
  const chromeMissing = Object.entries(chrome)
    .filter(([, v]) => v == null)
    .map(([k]) => k);
  check(
    'module — chrome re-exported from home.ts (header, footer, newsletter, enquiry)',
    chromeMissing.length === 0,
    chromeMissing.join(', '),
  );

  /* Asserted, not assumed: `joinHeading` is only faithful while this holds. */
  const headings = moduleStrings(sections).length;
  const oddJoins = [];
  const walkHeadings = (n) => {
    if (Array.isArray(n)) return n.forEach(walkHeadings);
    if (isSplitHeading(n)) {
      if (n.lineBreak || n.separator === 'none') oddJoins.push(joinHeading(n));
      return;
    }
    if (n && typeof n === 'object') Object.values(n).forEach(walkHeadings);
  };
  walkHeadings(sections);
  check(
    'module — no heading uses lineBreak or separator:none, so joining with a space is exact',
    oddJoins.length === 0,
    oddJoins.join(' | '),
  );
  check('module — copy strings found to compare', headings > 20, `${headings} strings`);

  /* ------------------------------------ 2. nothing invented, nothing dropped */

  const strings = moduleStrings(sections);
  const invented = strings.filter((s) => !live.has(s.value) && !ADDED.has(s.value));
  check(
    `content — all ${strings.length} strings are in the extraction or declared in ADDED`,
    invented.length === 0,
    invented
      .slice(0, 4)
      .map((s) => `${s.path}: ${JSON.stringify(s.value.slice(0, 60))}`)
      .join(' | '),
  );

  const declaredButPresent = [...ADDED.keys()].filter((k) => live.has(k));
  check(
    'content — every ADDED entry really is absent from the extraction',
    declaredButPresent.length === 0,
    declaredButPresent.join(' | '),
  );

  const usedAdditions = new Set(strings.map((s) => s.value).filter((v) => ADDED.has(v)));
  const staleAdditions = [...ADDED.keys()].filter(
    (k) => !usedAdditions.has(k) && k !== footer.copyright,
  );
  check(
    'content — no stale ADDED entry (a departure that is no longer taken)',
    staleAdditions.length === 0,
    staleAdditions.join(' | '),
  );

  /* Per-section presence, so a dropped paragraph is named rather than counted. */
  const w = (sectionIndex, widgetIndex) => content.sections[sectionIndex].widgets[widgetIndex];
  const authored = (x) => x.textSource ?? x.text;

  const carried = [
    ['banner heading', joinHeading(banner.heading), authored(w(1, 0))],
    ['welcome heading', joinHeading(welcome.heading), authored(w(2, 1))],
    ['welcome body', welcome.body[0], w(2, 2).paragraphs[0]],
    ['vision heading', joinHeading(visionMission.panels[0].heading), authored(w(3, 2))],
    ['vision body', visionMission.panels[0].body, w(3, 3).paragraphs[0]],
    ['mission heading', joinHeading(visionMission.panels[1].heading), authored(w(3, 0))],
    ['mission body', visionMission.panels[1].body, w(3, 1).paragraphs[0]],
    ['sustainability heading', joinHeading(sustainability.heading), authored(w(4, 0))],
    ['sustainability body', sustainability.body[0], w(4, 1).paragraphs[0]],
    ['plan CTA heading', joinHeading(planCta.heading), authored(w(5, 0))],
    ['plan CTA body', planCta.body[0], w(5, 1).paragraphs[0]],
    ['plan CTA button', planCta.cta.label, authored(w(5, 2))],
    ['team eyebrow', team.eyebrow, authored(w(7, 0))],
  ];
  for (const [name, got, want] of carried) {
    check(
      `carried — ${name}`,
      got === want,
      got === want ? '' : `${JSON.stringify(got)} != ${JSON.stringify(want)}`,
    );
  }

  /* ------------------------------------------------------- counters, 4 of 4 */

  const liveCounters = content.sections[6].widgets;
  const counterDrift = counters
    .map((c, i) => {
      const src = liveCounters[i];
      if (!src) return `${c.label}: no counter ${i} in the extraction`;
      if (c.label !== src.title) return `${c.label} != ${src.title}`;
      if (c.to !== Number(src.to)) return `${c.label}: to ${c.to} != ${src.to}`;
      if ((c.suffix ?? '') !== src.suffix) return `${c.label}: suffix ${c.suffix} != ${src.suffix}`;
      return null;
    })
    .filter(Boolean);
  check(
    'counters — 4 labels, figures and suffixes match the extraction exactly',
    counters.length === 4 && counterDrift.length === 0,
    counterDrift.join(' | '),
  );

  /** Decision H carries this one. It dates the business; the gate pins it. */
  check(
    'counters — "2 Years of Experience" carried, not silently updated (decision H)',
    counters[0].to === 2 && counters[0].label === 'Years of Experience',
    `${counters[0].to} ${counters[0].label}`,
  );

  /* ------------------------------------------- 3. decision H, both directions */

  const teamHeading = joinHeading(team.heading);
  check(
    'decision H — the team heading reads "…behind your safari"',
    teamHeading === 'Meet our expert team behind your safari',
    teamHeading,
  );
  check(
    'decision H — and the live site still reads "afari", so the fix is still a fix',
    w(7, 1).text === 'Meet our expert team behind your afari',
    w(7, 1).text,
  );

  const judith = team.members.find((m) => m.id === 'judith');
  const judithLive = content.sections[7].widgets.find((x) => x.title === 'Judith');
  check(
    'decision H — Judith’s role reads "Reservation Manager"',
    judith?.role === 'Reservation Manager',
    judith?.role,
  );
  check(
    'decision H — and the live site still authors "Reservation manager"',
    judithLive?.descriptionSource === 'Reservation manager',
    judithLive?.descriptionSource,
  );

  /* ------------------------------------------------------ 4. authored casing */

  /**
   * The three roles decision H does *not* touch must still come from
   * `…Source`. If they were taken from `text` they would be SHOUTED, render
   * identically once the design uppercases them, and be wrong for a screen
   * reader — exactly the homepage's open defect.
   */
  const roleDrift = content.sections[7].widgets
    .filter((x) => x.type === 'icon-box.default' && x.descriptionSource)
    .filter((x) => x.title !== 'Judith')
    .map((x) => {
      const member = team.members.find((m) => m.name === x.title);
      return member?.role === x.descriptionSource
        ? null
        : `${x.title}: ${member?.role} != ${x.descriptionSource}`;
    })
    .filter(Boolean);
  check(
    'casing — the three untouched roles use the authored casing, not innerText',
    roleDrift.length === 0,
    roleDrift.join(' | '),
  );

  const shouted = strings.filter(
    (s) => /^[^a-z]+$/.test(s.value) && s.value.replace(/[^A-Z]/g, '').length > 3,
  );
  check(
    'casing — no exported string is a CSS-uppercased run carried as content',
    shouted.length === 0,
    shouted.map((s) => `${s.path}: ${s.value}`).join(' | '),
  );

  /* ---------------------------------------- 5. vision/mission, both directions */

  check(
    'row-reverse — panels are in visual order, Vision first',
    visionMission.panels[0].id === 'vision' && visionMission.panels[1].id === 'mission',
    visionMission.panels.map((p) => p.id).join(', '),
  );
  check(
    'row-reverse — and the extraction is still DOM order, Mission first',
    w(3, 0).text === 'Mission' && w(3, 2).text === 'Vision',
    `${w(3, 0).text}, ${w(3, 2).text}`,
  );

  /* -------------------------------------------------------------- 6. images */

  const declared = new Map();
  const collectImages = (n) => {
    if (Array.isArray(n)) return n.forEach(collectImages);
    if (n && typeof n === 'object') {
      if (typeof n.src === 'string' && typeof n.width === 'number')
        declared.set(n.src, { alt: n.alt, width: n.width, height: n.height });
      else Object.values(n).forEach(collectImages);
    }
  };
  collectImages({ ...sections, newsletterImage });

  const bySrc = Object.fromEntries(Object.values(manifest.assets).map((e) => [e.src, e]));
  const drift = [];
  for (const [src, got] of declared) {
    const want = bySrc[src];
    if (!want) {
      drift.push(`${src}: not in the About manifest`);
      continue;
    }
    if (got.width !== want.width || got.height !== want.height)
      drift.push(`${src}: ${got.width}x${got.height} declared, ${want.width}x${want.height} claimed`);
    if (got.alt !== want.alt) drift.push(`${src}: alt differs from the manifest`);
  }
  check(
    `images — ${declared.size} declared entries match the Phase 6 manifest exactly`,
    declared.size >= 5 && drift.length === 0,
    drift.slice(0, 4).join(' | '),
  );

  /**
   * The manifest is a claim about a file. This re-parses the file's own header,
   * so a copy that was replaced or truncated after the manifest was written
   * fails here rather than at layout time.
   */
  const decodeDrift = [];
  for (const [src, got] of declared) {
    const file = `public${src}`;
    if (!existsSync(file)) {
      decodeDrift.push(`${src}: missing from public/assets`);
      continue;
    }
    const size = await imageSize(file);
    if (!size) decodeDrift.push(`${src}: header not parseable`);
    else if (size.w !== got.width || size.h !== got.height)
      decodeDrift.push(`${src}: decodes ${size.w}x${size.h}, declared ${got.width}x${got.height}`);
  }
  check(
    `images — all ${declared.size} decode on disk at their declared dimensions`,
    decodeDrift.length === 0,
    decodeDrift.slice(0, 4).join(' | '),
  );

  const altless = [...declared.entries()].filter(([, v]) => !v.alt);
  check(
    'images — every declared image carries alt text',
    altless.length === 0,
    altless.map(([s]) => s).join(' | '),
  );

  /** Decision G, asserted as an absence so it cannot be undone by accident. */
  check(
    'decision G — hadzabe.jpg is in the manifest and referenced by nothing',
    Boolean(bySrc['/assets/hadzabe.jpg']) && !declared.has('/assets/hadzabe.jpg'),
    declared.has('/assets/hadzabe.jpg') ? 'referenced' : '',
  );
  const withPhotos = team.members.filter((m) => m.image);
  check(
    'decision G — no team member carries a photograph',
    withPhotos.length === 0,
    withPhotos.map((m) => m.name).join(', '),
  );
  const monograms = new Set(team.members.map((m) => m.monogram));
  check(
    'decision G — all 4 monograms are distinct, so Eng. Isam and Isam differ',
    team.members.length === 4 && monograms.size === 4,
    [...monograms].join(', '),
  );

  /* ---------------------------------------- 7. the chrome really is the same */

  /**
   * `about.ts` claims the header, newsletter, footer and popup are the same
   * global templates, and imports rather than restates them on that basis. It
   * is measured here against the **About** extraction, so the claim is checked
   * on this page rather than inherited from the homepage's gate.
   */
  const liveNav = content.header.widgets
    .find((x) => x.type === 'nav-menu.default')
    .items.slice(0, 11);
  const navFlat = [];
  for (const item of header.nav) {
    navFlat.push(item.label);
    for (const kid of item.children ?? []) navFlat.push(kid.label);
  }
  check(
    'chrome — the 11 nav labels match the About page’s own header',
    navFlat.join('|') === liveNav.map((i) => i.text).join('|'),
    navFlat.join('|'),
  );

  const liveFooterStrings = copyStrings(content.footer);
  const footerCarried = [footer.blurb, footer.contactHeading, footer.followHeading, footer.followBlurb];
  const footerDrift = footerCarried.filter((s) => !liveFooterStrings.has(s));
  check(
    'chrome — footer blurb and both headings match the About page’s footer',
    footerDrift.length === 0,
    footerDrift.map((s) => s.slice(0, 40)).join(' | '),
  );
  check(
    'chrome — decision F still applies: copyright reads 2026, the live site 2024',
    footer.copyright.includes('2026') && liveFooterStrings.has('Copyright © 2024 Terra Tanganyika, All rights reserved.'),
    footer.copyright,
  );
  check(
    'chrome — decision F still applies: no social icon ships (all four href null live)',
    footer.socials.length === 0 &&
      content.footer.widgets
        .find((x) => x.type === 'social-icons.default')
        .items.every((i) => i.href === null),
    `${footer.socials.length} shipped`,
  );

  const liveNewsletter = content.sections[8].widgets;
  check(
    'chrome — newsletter heading, label and submit match the About page’s band',
    joinHeading(newsletter.heading) === liveNewsletter[0].text &&
      newsletter.fields[0].label === liveNewsletter[1].fields[0].label &&
      newsletter.submitLabel === liveNewsletter[1].submitText,
    joinHeading(newsletter.heading).slice(0, 40),
  );
  check(
    'chrome — decision F still applies: the newsletter field is type=email, the live site text',
    newsletter.fields[0].type === 'email' && liveNewsletter[1].fields[0].type === 'text',
    newsletter.fields[0].type,
  );

  const popup = content.popups.find((p) => p.elementorId === '842');
  check(
    'chrome — popup 842 heading, three fields and submit match',
    joinHeading(enquiry.heading) === popup.headings[0].text &&
      enquiry.fields.map((f) => f.label).join('|') === popup.fieldPlaceholders.join('|') &&
      enquiry.submitLabel === popup.buttonTexts[0],
    joinHeading(enquiry.heading),
  );

  /* -------------------------------------------------------------- verdict */

  const failed = results.filter((r) => !r.pass);
  console.log(
    `\nPHASE 7 GATE: ${failed.length === 0 ? 'PASS' : 'FAIL'} — ${results.length - failed.length}/${results.length} checks`,
  );
  if (failed.length) {
    for (const f of failed) console.log(`  FAILED: ${f.name}${f.detail ? ` — ${f.detail}` : ''}`);
    process.exitCode = 1;
  }
};

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
