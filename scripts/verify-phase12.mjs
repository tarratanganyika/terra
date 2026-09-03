/**
 * Phase 12 gate: the FAQs content layer says what the live site says.
 *
 * Like Phase 7 this drives no browser — Phase 12 produces no route, only types
 * and `src/content/faqs.ts`, and there is nothing rendered to measure until
 * Phase 14. What can be measured is whether the module agrees with the
 * extraction, which is the failure Phase 4 paid for: `fixtures.ts` announced
 * itself as verbatim, was silently paraphrased, and three gates passed over the
 * difference because contrast, overflow and row-count checks cannot tell
 * carried copy from invented copy of a plausible length.
 *
 * This page raises the stakes on that in one specific way. Every string before
 * it was a leaf on a shallow object. Here 84 of the 106 are runs inside
 * `AnswerBlock`s, nested two and three deep — and Phase 7's walker had a hole
 * exactly at a nested-array branch, which no check failed to reveal. It was
 * found by **counting** what the walker returned and comparing that to what the
 * module holds. So the count is here too, pinned, and reconciled a second way.
 *
 * What is asserted, against `raw/faqs/content.json` at run time:
 *
 *   1. **Nothing is invented.** Every copy string the module exports is in the
 *      extraction, or is a decision-L strip derived from it, or is named in
 *      `ADDED` with a reason. Whole-string equality, never `includes`: a
 *      substring test cannot see an addition, and in Phase 4 one was there.
 *   2. **The walker reached everything.** Its count is pinned *and* recomputed
 *      down an independent path, because a walker that silently misses a branch
 *      returns fewer strings than the module holds and fewer reads like success.
 *   3. **The answers round-trip structurally.** Every block, every run, every
 *      list item deep-equal to the extraction — not "the text appears
 *      somewhere", which a block model would let pass while shuffling emphasis.
 *   4. **Decision L in both directions.** No ordinal here; all 16 still in the
 *      extraction. A gate that only checks the strip passes if someone later
 *      "corrects" the source of truth.
 *   5. **The "reeceive" fix and the dropped empty `h4`, both directions too.**
 *   6. **Every image decodes at its declared dimensions** — on disk and in the
 *      manifest. A manifest is a claim about a file, not the file.
 *   7. **The Phase 12 refactor landed.** Chrome comes from `site.ts`, all three
 *      page modules resolve it there, and none of them restates it.
 *
 * Usage: node scripts/verify-phase12.mjs
 */
import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { loadContentModule } from './lib/load-content.mjs';
import { rawDir } from './lib/paths.mjs';
import { imageSize } from './lib/image-size.mjs';

const RAW = rawDir('faqs');

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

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
  'question',
]);

/**
 * Popup copy, which `extract-content.mjs` records under different key names
 * from the section widgets: arrays of bare strings, with no per-string key to
 * match on. Without these the enquiry modal's "Send" sat outside the net —
 * found because the chrome check named the string it could not account for
 * rather than reporting a count.
 */
const COPY_ARRAY_KEYS = new Set(['paragraphs', 'listItems', 'buttonTexts', 'fieldPlaceholders']);

/**
 * Every distinct copy string anywhere in the extraction, including the runs
 * inside the accordion's parsed answer blocks — which is where 84 of this
 * page's 106 strings live, and which a key-name filter alone would not reach.
 */
function copyStrings(node, into = new Set()) {
  if (Array.isArray(node)) {
    for (const v of node) copyStrings(v, into);
    return into;
  }
  if (node && typeof node === 'object') {
    /* An `AnswerBlock` from the extractor: its runs are bare strings and
       `{bold}` objects in arrays, so they carry no key to match on. */
    if (node.kind === 'p') for (const r of node.runs) into.add(typeof r === 'string' ? r : r.bold);
    else if (node.kind === 'ul')
      for (const li of node.items)
        for (const r of li) into.add(typeof r === 'string' ? r : r.bold);
    else if (node.kind === 'h4') {
      if (node.text.trim()) into.add(node.text);
    }
    for (const [k, v] of Object.entries(node)) {
      if (typeof v === 'string') {
        if (COPY_KEYS.has(k) && v.trim()) into.add(v);
      } else if (Array.isArray(v) && COPY_ARRAY_KEYS.has(k)) {
        for (const s of v) if (typeof s === 'string' && s.trim()) into.add(s);
      } else if (v && typeof v === 'object') copyStrings(v, into);
    }
  }
  return into;
}

/* ========================================================================== */
/* Reading the content module                                                 */
/* ========================================================================== */

const isSplitHeading = (v) =>
  v && typeof v === 'object' && !Array.isArray(v) && ('serif' in v || 'script' in v);

/** A `SplitHeading` as one string, the way `SplitHeadingRuns` renders it. */
function joinHeading(h) {
  const runs = h.scriptFirst ? [h.script, h.serif] : [h.serif, h.script];
  return runs.filter(Boolean).join(h.separator === 'none' ? '' : ' ');
}

/** Keys whose string values are copy. */
const CONTENT_KEYS = new Set(['body', 'question', 'subtitle', 'eyebrow', 'label', 'text']);

/** Keys that are never copy — ids, paths, tokens. */
const SKIP_KEYS = new Set([
  'id',
  'src',
  'alt',
  'width',
  'height',
  'href',
  'variant',
  'imageSide',
  'layout',
  'kind',
  'type',
  'homeHref',
  'opensEnquiry',
  'required',
]);

/**
 * Every copy string the module exports, with a path for the failure message.
 *
 * The `runs` / `items` branches are the ones Phase 7 taught this walker to
 * have. Without them the recursion walks into an array of bare strings, finds
 * elements that are neither objects nor headings, and drops them — so every
 * word of all 16 answers would sit outside the invented-copy net while the net
 * still reported a confident pass.
 */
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
    if (node.kind === 'p') {
      node.runs.forEach((r, i) =>
        into.push({ path: `${path}.runs[${i}]`, value: typeof r === 'string' ? r : r.bold }),
      );
      return into;
    }
    if (node.kind === 'ul') {
      node.items.forEach((li, i) =>
        li.forEach((r, j) =>
          into.push({
            path: `${path}.items[${i}][${j}]`,
            value: typeof r === 'string' ? r : r.bold,
          }),
        ),
      );
      return into;
    }
    for (const [k, v] of Object.entries(node)) {
      if (SKIP_KEYS.has(k)) continue;
      const p = path ? `${path}.${k}` : k;
      if (typeof v === 'string') {
        if (CONTENT_KEYS.has(k) && v.trim()) into.push({ path: p, value: v });
      } else if (CONTENT_KEYS.has(k) && Array.isArray(v)) {
        v.forEach((s, i) => {
          if (typeof s === 'string' && s.trim()) into.push({ path: `${p}[${i}]`, value: s });
          else moduleStrings(s, `${p}[${i}]`, into);
        });
      } else moduleStrings(v, p, into);
    }
  }
  return into;
}

/**
 * A second, independent count of the module's copy leaves — deliberately not
 * sharing a line of code with `moduleStrings`. Two walkers with the same blind
 * spot would agree with each other and both be wrong; this one knows only the
 * shapes, not the key names.
 */
function countLeaves(sections) {
  let n = 0;
  const walk = (v) => {
    if (typeof v === 'string') return;
    if (Array.isArray(v)) return v.forEach(walk);
    if (!v || typeof v !== 'object') return;
    if ('serif' in v || 'script' in v) return void (n += 1);
    if (v.kind === 'p') return void (n += v.runs.length);
    if (v.kind === 'ul') return void (n += v.items.reduce((a, li) => a + li.length, 0));
    if (v.kind === 'h4') return void (n += v.text.trim() ? 1 : 0);
    for (const [k, x] of Object.entries(v)) {
      if (SKIP_KEYS.has(k)) continue;
      if (typeof x === 'string') n += CONTENT_KEYS.has(k) && x.trim() ? 1 : 0;
      /* `body` is `string[]`. Without this branch `walk` descends into the
         array, meets bare strings, and returns from each without counting —
         so the CTA paragraph went uncounted and this recount reported 105
         against the walker's 106. That disagreement is the check working:
         the hole was in the *counter*, and it took ten seconds to find
         because the two walkers name their blind spots by disagreeing. */
      else if (CONTENT_KEYS.has(k) && Array.isArray(x))
        for (const e of x) n += typeof e === 'string' && e.trim() ? 1 : (walk(e), 0);
      else walk(x);
    }
  };
  walk(sections);
  return n;
}

/**
 * The number of copy strings this page's body sections hold, hand-reckoned:
 *
 *   banner heading 1 + subtitle 1
 *   section heading 1 + 16 questions + 84 runs across 27 answer blocks
 *   CTA heading 1 + body 1 + button label 1
 *
 * Pinned rather than derived, so a content edit has to change this number
 * deliberately. Phase 7's walker hole was found by exactly this arithmetic
 * disagreeing with the walker: 23 returned against 26 held.
 */
const EXPECTED_STRINGS = 106;

/* ========================================================================== */
/* Strings the module holds that the extraction does not                      */
/* ========================================================================== */

/**
 * Every departure from the extraction that is *not* the decision-L strip, each
 * with the decision that authorises it. An undeclared one fails.
 */
const ADDED = new Map([
  [
    'Safari Questions that we mostly receive',
    'Precedent of decisions F and H — the live site reads "reeceive". A straight misspelling is not a wording choice.',
  ],
  [
    'Copyright © 2026 Terra Tanganyika, All rights reserved.',
    'Decision F (Phase A) — the live site reads "Copyright © 2024".',
  ],
]);

/** Decision L's prefix, the one thing stripped from all 16 questions. */
const ORDINAL = /^(\d+)\.\s+/;

/* ========================================================================== */

const main = async () => {
  const content = JSON.parse(await readFile(`${RAW}/content.json`, 'utf8'));
  const manifest = JSON.parse(await readFile(`${RAW}/public-assets.json`, 'utf8'));
  const live = copyStrings(content);

  const mod = await loadContentModule('faqs');
  const { banner, faqs, planCta, header, footer, enquiry } = mod;

  /* ---------------------------------------------- 1. the module is complete */

  const sections = { banner, faqs, planCta };
  const missingSections = Object.entries(sections)
    .filter(([, v]) => v == null)
    .map(([k]) => k);
  check('module — all 3 body sections export a value', missingSections.length === 0, missingSections.join(', '));

  const chrome = { header, footer, enquiry };
  const chromeMissing = Object.entries(chrome)
    .filter(([, v]) => v == null)
    .map(([k]) => k);
  check(
    'module — chrome re-exported (header, footer, enquiry)',
    chromeMissing.length === 0,
    chromeMissing.join(', '),
  );

  /* Asserted, not assumed: `joinHeading` is only faithful while this holds. */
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

  /* ------------------------------------------- 2. the walker reached it all */

  const strings = moduleStrings(sections);
  check(
    `module — the walker returned the ${EXPECTED_STRINGS} copy strings the page holds`,
    strings.length === EXPECTED_STRINGS,
    `${strings.length} returned, ${EXPECTED_STRINGS} expected`,
  );
  const independent = countLeaves(sections);
  check(
    'module — an independent recount agrees with the walker',
    independent === strings.length,
    `${independent} vs ${strings.length}`,
  );
  const emptyStrings = strings.filter((s) => !s.value.trim());
  check('module — no empty string reached the net', emptyStrings.length === 0, emptyStrings.map((s) => s.path).join(' | '));

  /* ------------------------------------ 3. nothing invented, nothing dropped */

  /**
   * The 16 decision-L strips, derived from the extraction at run time rather
   * than hand-listed. Sixteen hand-typed allowlist entries would be sixteen
   * more chances to transcribe a tail wrongly — the Phase 4 defect — and would
   * pass this gate while differing from the live site.
   */
  const liveItems = content.sections
    .flatMap((s) => s.widgets ?? [])
    .filter((w) => w.type === 'elementskit-accordion.default')
    .flatMap((w) => w.items);
  const STRIPPED = new Map(
    liveItems.filter((it) => ORDINAL.test(it.question)).map((it) => [it.question.replace(ORDINAL, ''), it.question]),
  );
  check(
    'decision L — all 16 stripped forms derived from the extraction, not hand-listed',
    STRIPPED.size === 16 && liveItems.length === 16,
    `${STRIPPED.size} of ${liveItems.length}`,
  );

  const invented = strings.filter(
    (s) => !live.has(s.value) && !STRIPPED.has(s.value) && !ADDED.has(s.value),
  );
  check(
    `content — all ${strings.length} strings are in the extraction, a decision-L strip, or declared in ADDED`,
    invented.length === 0,
    invented.slice(0, 4).map((s) => `${s.path}: ${JSON.stringify(s.value.slice(0, 60))}`).join(' | '),
  );

  const declaredButPresent = [...ADDED.keys()].filter((k) => live.has(k));
  check(
    'content — every ADDED entry really is absent from the extraction',
    declaredButPresent.length === 0,
    declaredButPresent.join(' | '),
  );

  const used = new Set(strings.map((s) => s.value));
  const stale = [...ADDED.keys()].filter((k) => !used.has(k) && k !== footer.copyright);
  check('content — no stale ADDED entry', stale.length === 0, stale.join(' | '));

  /* --------------------------------------- 4. the answers round-trip exactly */

  /**
   * Not "the text appears somewhere" — deep equality on the block structure.
   * A block model lets a mistake through that a flat string could not: the same
   * words with the emphasis moved, or a list item promoted to a paragraph, read
   * identically to any check that flattens before comparing.
   */
  const norm = (blocks) => JSON.stringify(blocks);
  const answerDrift = [];
  faqs.items.forEach((item, i) => {
    const src = liveItems[i];
    if (!src) return answerDrift.push(`${item.id}: no extraction item ${i}`);
    const expectedQ = src.question.replace(ORDINAL, '');
    if (item.question !== expectedQ)
      answerDrift.push(`${item.id}: question ${JSON.stringify(item.question)} != ${JSON.stringify(expectedQ)}`);
    /* The empty `h4` is the one block dropped, by the precedent table. */
    const expectedBlocks = src.answer.filter((b) => !(b.kind === 'h4' && !b.text.trim()));
    if (norm(item.answer) !== norm(expectedBlocks))
      answerDrift.push(`${item.id}: answer blocks differ from the extraction`);
  });
  check(
    'answers — all 16 questions and every block, run and list item deep-equal the extraction',
    faqs.items.length === 16 && answerDrift.length === 0,
    answerDrift.slice(0, 3).join(' | '),
  );

  const blockCount = faqs.items.reduce((a, it) => a + it.answer.length, 0);
  const srcBlockCount = liveItems.reduce((a, it) => a + it.answer.length, 0);
  check(
    'answers — 27 blocks shipped against 28 extracted: exactly one dropped',
    blockCount === 27 && srcBlockCount === 28,
    `${blockCount} shipped, ${srcBlockCount} extracted`,
  );

  const ids = faqs.items.map((it) => it.id);
  check('answers — 16 unique ids', new Set(ids).size === 16, ids.filter((v, i) => ids.indexOf(v) !== i).join(', '));

  /* Decision M merged two widgets into one array. Order across the seam is the
     thing that breaks silently: interleaved questions still count 16. */
  check(
    'decision M — one list in source order 1 → 16 across both original widgets',
    liveItems.every((src, i) => ORDINAL.exec(src.question)?.[1] === String(i + 1)),
    liveItems.map((s) => ORDINAL.exec(s.question)?.[1]).join(','),
  );

  /* ------------------------------------------- 5. decision L, both directions */

  const withOrdinal = faqs.items.filter((it) => ORDINAL.test(it.question));
  check(
    'decision L — no shipped question carries an ordinal',
    withOrdinal.length === 0,
    withOrdinal.map((it) => it.question.slice(0, 30)).join(' | '),
  );
  check(
    'decision L — and all 16 still carry one in the extraction, so the strip is still a strip',
    liveItems.filter((it) => ORDINAL.test(it.question)).length === 16,
    `${liveItems.filter((it) => ORDINAL.test(it.question)).length}/16`,
  );

  /* --------------------------------- 6. the typo fix and the dropped heading */

  const faqHeading = joinHeading(faqs.heading);
  check(
    'precedent F/H — the section heading reads "…we mostly receive"',
    faqHeading === 'Safari Questions that we mostly receive',
    faqHeading,
  );
  const liveHeading = content.sections
    .flatMap((s) => s.widgets ?? [])
    .find((w) => w.type === 'heading.default' && /mostly/.test(w.text ?? ''));
  check(
    'precedent F/H — and the live site still reads "reeceive", so the fix is still a fix',
    liveHeading?.text === 'Safari Questions that we mostly reeceive',
    liveHeading?.text,
  );

  const shippedH4 = faqs.items.flatMap((it) => it.answer).filter((b) => b.kind === 'h4');
  check('precedent — no h4 ships in any answer', shippedH4.length === 0, JSON.stringify(shippedH4));
  const liveH4 = liveItems.flatMap((it) => it.answer).filter((b) => b.kind === 'h4');
  check(
    'precedent — and the extraction still holds exactly one, and it is empty',
    liveH4.length === 1 && liveH4[0].text.trim() === '',
    JSON.stringify(liveH4),
  );

  /* ------------------------------------------------------ 7. banner subtitle */

  const bannerH1 = content.sections
    .flatMap((s) => s.widgets ?? [])
    .find((w) => w.tag === 'h1');
  check(
    'banner — the h1 is "FAQs", matching the corrected nav label "FAQs"',
    joinHeading(banner.heading) === 'FAQs' && bannerH1?.text === 'FAQs',
    `${joinHeading(banner.heading)} / ${bannerH1?.text}`,
  );
  const liveSubtitle = content.sections[1].widgets[1];
  check(
    'banner — the subtitle is carried verbatim from the extraction',
    banner.subtitle === (liveSubtitle.textSource ?? liveSubtitle.text),
    `${JSON.stringify(banner.subtitle)} vs ${JSON.stringify(liveSubtitle.textSource ?? liveSubtitle.text)}`,
  );
  /* Decision I stays intact: the field is optional, and About must not gain one. */
  const about = await loadContentModule('about');
  check(
    'banner — the new subtitle field is optional, and the About banner still has none',
    about.banner.subtitle === undefined,
    JSON.stringify(about.banner.subtitle),
  );

  /* ------------------------------------------------------- 8. the CTA band */

  const ctaWidgets = content.sections[3].widgets;
  const ctaCarried = [
    ['CTA heading', joinHeading(planCta.heading), ctaWidgets[0].textSource ?? ctaWidgets[0].text],
    ['CTA body', planCta.body[0], ctaWidgets[1].paragraphs[0]],
    ['CTA button', planCta.cta.label, ctaWidgets[2].textSource ?? ctaWidgets[2].text],
  ];
  for (const [name, got, want] of ctaCarried) {
    check(`carried — ${name}`, got === want, got === want ? '' : `${JSON.stringify(got)} != ${JSON.stringify(want)}`);
  }
  /* The label differs from the homepage's band. Two labels, one destination —
     the live site's, and pinned so a "consistency" edit is a deliberate one. */
  check(
    'carried — the button is "Contact Us" here, not the homepage’s "Reach to Us"',
    planCta.cta.label === 'Contact Us' && planCta.cta.href === '/contacts/',
    `${planCta.cta.label} → ${planCta.cta.href}`,
  );

  /* ------------------------------------------------------------- 9. images */

  /**
   * Declared dimensions checked against the manifest **and** re-parsed from the
   * file on disk. A manifest is a claim about a file, not the file.
   */
  const declared = new Map([
    ['banner', banner.image],
    ['planCta', planCta.image],
    ['logo', header.logo],
  ]);
  const bySrc = Object.fromEntries(Object.values(manifest.assets).map((e) => [e.src, e]));
  const drift = [];
  for (const [name, asset] of declared) {
    const want = bySrc[asset.src];
    if (!want) {
      drift.push(`${name}: ${asset.src} not in the FAQs manifest`);
      continue;
    }
    if (asset.width !== want.width || asset.height !== want.height)
      drift.push(`${name}: ${asset.width}x${asset.height} declared, ${want.width}x${want.height} in the manifest`);
    if (asset.alt !== want.alt) drift.push(`${name}: alt differs from the manifest`);
  }
  check(`images — all ${declared.size} match the Phase 11 manifest exactly`, drift.length === 0, drift.join(' | '));

  const decodeDrift = [];
  for (const [name, asset] of declared) {
    const file = `public${asset.src}`;
    if (!existsSync(file)) {
      decodeDrift.push(`${name}: missing from public/assets`);
      continue;
    }
    const size = await imageSize(file);
    if (!size) decodeDrift.push(`${name}: header not parseable`);
    else if (size.w !== asset.width || size.h !== asset.height)
      decodeDrift.push(`${name}: decodes ${size.w}x${size.h}, declared ${asset.width}x${asset.height}`);
  }
  check(
    `images — all ${declared.size} decode on disk at their declared dimensions`,
    decodeDrift.length === 0,
    decodeDrift.join(' | '),
  );

  /* Phase 11's correction, pinned: the CTA band is the rhino, not the plane. */
  check(
    'images — the CTA band is mkomazi-rhino-2.jpg, not plane.jpg',
    planCta.image.src === '/assets/mkomazi-rhino-2.jpg',
    planCta.image.src,
  );

  /* --------------------------------------------- 10. the Phase 12 refactor */

  const siteSrc = readFileSync('src/content/site.ts', 'utf8');
  const homeSrc = readFileSync('src/content/home.ts', 'utf8');
  const aboutSrc = readFileSync('src/content/about.ts', 'utf8');
  const faqsSrc = readFileSync('src/content/faqs.ts', 'utf8');

  check(
    'refactor — site.ts declares the chrome',
    ['export const header', 'export const footer', 'export const enquiry'].every(
      (d) => siteSrc.includes(d),
    ),
    '',
  );
  check(
    'refactor — home.ts no longer declares it',
    !/export const (header|footer|enquiry)\b/.test(homeSrc),
    homeSrc.match(/export const (header|footer|enquiry)\b/g)?.join(', ') ?? '',
  );
  check(
    'refactor — about.ts and faqs.ts both take chrome from ./site, not ./home',
    /from '\.\/site'/.test(aboutSrc) &&
      /from '\.\/site'/.test(faqsSrc) &&
      !/from '\.\/home'/.test(aboutSrc) &&
      !/from '\.\/home'/.test(faqsSrc),
    '',
  );
  check(
    'Phase 8 — newsletter content and re-exports are absent from site, home, About, and FAQs',
    [siteSrc, homeSrc, aboutSrc, faqsSrc].every(
      (src) =>
        !/export const newsletter(?:Image)?\b/.test(src) &&
        !/export\s*\{[^}]*\bnewsletter(?:Image)?\b[^}]*\}/s.test(src),
    ),
    '',
  );

  /* The claim the import direction rests on: the three pages really do carry
     identical chrome copy. Measured against *this* page's extraction. */
  const chromeStrings = [
    footer.blurb,
    footer.contactHeading,
    footer.followHeading,
    footer.followBlurb,
    joinHeading(enquiry.heading),
    enquiry.submitLabel,
    header.tagline,
  ];
  const chromeDrift = chromeStrings.filter((s) => !live.has(s));
  check(
    `chrome — all ${chromeStrings.length} shared strings are in the FAQs extraction too`,
    chromeDrift.length === 0,
    chromeDrift.map((s) => JSON.stringify(s.slice(0, 40))).join(' | '),
  );

  const faqNav = header.nav
    .flatMap((item) => item.children ?? [])
    .find((child) => child.href === '/faqs/');
  check(
    'chrome — the approved navigation corrects the child label to "FAQs"',
    faqNav?.label === 'FAQs',
    faqNav?.label,
  );

  /* ------------------------------------------------------------------------ */

  const failed = results.filter((r) => !r.pass);
  console.log(
    `\nPHASE 12 GATE: ${failed.length ? `FAIL — ${failed.length}/${results.length} checks failed` : `PASS — ${results.length} checks`}`,
  );
  process.exit(failed.length ? 1 : 0);
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
