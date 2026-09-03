#!/usr/bin/env node
/**
 * Phase 9 gate. Drives the built **About Us** page (`/terra-tanganyika/`) with
 * Playwright.
 *
 * Same premise as Phase 4's, which this is modelled on: the central question is
 * not "does the page render" but "is the text on it the text the live site
 * serves". Expected strings are derived from `raw/about/content.json` at run
 * time rather than restated, so the gate cannot drift from the extraction, and
 * every string deliberately *not* carried has to be named in `NOT_CARRIED` with
 * a reason — an undecided edit fails rather than passing quietly.
 *
 * ## Three things this gate has to do that Phase 4's did not
 *
 * **Prove which page it is measuring.** The Welcome heading and its paragraph
 * are byte-identical on both pages — the live site reuses them — so the obvious
 * identity check would pass against the homepage. Identity comes from the banner
 * `h1`, the counters and the team block, and the homepage's own sections are
 * asserted *absent*.
 *
 * **Assert decision H in both directions.** Phase B departs from Phase A's
 * carry-verbatim rule at two strings. The gate asserts the fixes are on the page
 * *and* that the extraction still holds the defects, so a later "correction" to
 * the source of truth fails too.
 *
 * **Check the links resolve, not just that they read correctly.** Phase 4
 * compared 35 hrefs against the extraction; every one of them pointed at a page
 * that did not exist yet, so "correct" and "works" were the same claim by
 * default. This is the first build where a link has somewhere to go, and the
 * first time the two can disagree — see check 11.
 *
 * Checks:
 *    1. page identity — this is the About page, not the homepage
 *    2. verbatim copy — every carried string from the extraction, character for
 *       character, in authored casing
 *    3. popup 842 — the enquiry modal's copy
 *    4. section order — eight body sections in live-site order
 *    5. Vision before Mission, in the DOM as well as on screen
 *    6. the counter strip overlaps the CTA band above it
 *    7. decision G — no team photographs, four distinct monograms
 *    8. decision H — both fixes applied, both defects still in the extraction
 *    9. images — every one decoded, alt text matching the manifest
 *   10. the counters' real figures are in the served markup, not only after JS
 *   11. links — every internal link to a page this build ships resolves
 *   12. no third-party requests
 *   13. no horizontal overflow at 390 / 768 / 1440
 *   14. no failed or 4xx/5xx requests
 *
 * Usage: node scripts/verify-phase9.mjs   (run `npm run build` first)
 */
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { rawDir } from './lib/paths.mjs';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3119;
const BASE = `http://127.0.0.1:${PORT}`;

/**
 * The **trailing slash is the subject**, not an accident of formatting.
 *
 * Every internal href on this build ends in one, because the live WordPress site
 * does and the extraction was carried verbatim. `next.config.ts` now sets
 * `trailingSlash: true` so the export answers that form; before it did,
 * `/terra-tanganyika` returned 200 and `/terra-tanganyika/` — the only form
 * anything links to — returned 404. Requesting the slugless form here would
 * measure a URL nothing uses.
 */
const PATH = '/terra-tanganyika/';

const RESEARCH = rawDir('about');
const content = JSON.parse(readFileSync(`${RESEARCH}/content.json`, 'utf8'));
const manifest = JSON.parse(readFileSync(`${RESEARCH}/public-assets.json`, 'utf8'));

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

/** Collapse HTML whitespace. Punctuation, casing and typos are left alone. */
const norm = (s) => s.replace(/\s+/g, ' ').trim();

const byEid = Object.fromEntries(content.sections.map((s) => [s.eid, s]));

/* -------------------------------------------------------------------------- */
/* Widgets the live site does not actually show                               */
/* -------------------------------------------------------------------------- */

/**
 * Every widget id inside a container carrying `elementor-hidden-desktop` **and**
 * `-tablet` **and** `-mobile` — Elementor's way of switching a container off,
 * per Phase 1's finding on the homepage's two disabled sections.
 *
 * **The extraction cannot answer this on its own.** `renders` is recorded per
 * *top-level* section, and the extractor un-hides disabled containers to read
 * their copy — so a hidden container nested inside a rendering one comes back
 * looking exactly like content. The About header is precisely that case:
 * `6c305a06` is a child of the header container, hidden at every breakpoint, and
 * it holds "Remarkable Safari Territory" and the phone/email list.
 *
 * The first run of this gate demanded that tagline on the page and failed. The
 * page was right: the live site never shows it, and our logo raster has the
 * script line baked into the mark. **The homepage gate has the same blind spot
 * and passes by coincidence** — `HeroSlider` happens to render the identical
 * string as the hero tagline. Recorded in `findings.md`.
 *
 * Derived from `dom.html` rather than listed, so a re-extraction that un-hides
 * the strip puts its copy straight back into the required set.
 */
function hiddenWidgetIds() {
  const html = readFileSync(`${RESEARCH}/dom.html`, 'utf8');
  const OPEN = /<div[^>]*>/g;
  const ids = new Set();

  const containers = [...html.matchAll(/<div[^>]*class="([^"]*)"[^>]*data-id="([^"]+)"[^>]*>/g)]
    .filter(([, cls]) =>
      ['desktop', 'tablet', 'mobile'].every((bp) => cls.includes(`elementor-hidden-${bp}`)),
    );

  for (const match of containers) {
    /* Walk forward from the opening tag counting `<div>`/`</div>` to find where
       this container's subtree ends. Every Elementor container and widget is a
       `div`, and the extracted DOM is a browser's own serialisation, so the tags
       balance. Nothing else in the subtree is counted. */
    let depth = 0;
    let i = match.index;
    OPEN.lastIndex = i;
    const end = (() => {
      const TAG = /<\/?div\b[^>]*>/g;
      TAG.lastIndex = i;
      for (let t = TAG.exec(html); t; t = TAG.exec(html)) {
        depth += t[0].startsWith('</') ? -1 : 1;
        if (depth === 0) return t.index;
      }
      return html.length;
    })();

    for (const w of html.slice(i, end).matchAll(/data-id="([^"]+)"/g)) ids.add(w[1]);
  }
  return ids;
}

const HIDDEN = hiddenWidgetIds();

/**
 * Strings inside a hidden container that our design **deliberately brings back**.
 *
 * Phase 3 moved the full contact list into the nav drawer and kept the phone in
 * the header at `wide:` — a decision recorded in `task_plan.md`, made because the
 * details are useful and the original merely hid the strip that held them. They
 * are excluded from the derived required set above (the live site does not show
 * them), so they are asserted here by name instead. Without this the exclusion
 * would silently drop two real strings from the gate's coverage.
 *
 * "Remarkable Safari Territory" is **not** here: it stays unrendered as text
 * because the logo raster carries it as part of the mark.
 */
const REVIVED = ['+39 371 176 4350', 'info@terratanganyikasafaris.com'];

/* -------------------------------------------------------------------------- */
/* What the page is expected to say                                           */
/* -------------------------------------------------------------------------- */

/** Current top-level containers in document order. The source newsletter is omitted. */
const RENDERED = [
  '2b949343', // header  — global template, shared with the homepage
  '420f3b9e', // page banner
  '2b1e16ec', // welcome
  '2e86ee12', // vision + mission
  '43bca68a', // sustainability
  'be23e3a', //  plan CTA
  '92e59b2', //  counters
  '5cfa3e0c', // team
  'a053b', //    footer — global template
];

/**
 * Strings in the extraction that this page deliberately does not carry.
 *
 * Two of the three are **decision H**, which is Phase B's one departure from
 * Phase A's carry-verbatim rule: the user asked for the typo and the casing to
 * be fixed. Naming them here is what keeps check 2 strict — anything else
 * missing from the page is a failure rather than an oversight — and check 8
 * then asserts the replacements are present, so neither edit can be quietly
 * reverted in either direction.
 */
const NOT_CARRIED = new Map([
  [
    'Meet our expert team behind your afari',
    'decision H — "afari" is a typo for "safari"; the page reads "…behind your safari"',
  ],
  [
    'Reservation manager',
    'decision H — sentence case where the other three roles are title case; the page reads "Reservation Manager"',
  ],
  [
    'Copyright © 2024 Terra Tanganyika, All rights reserved.',
    'decision F — stale year, carried forward from the homepage as 2026',
  ],
  [
    'Enquire',
    /* The shared header's CTA label, relabelled in Phase 2. Same string, same
       reason and same treatment as `verify-phase4.mjs` — this page renders the
       same global template. */
    'Phase 2 — the header CTA is relabelled `PLAN MY JOURNEY`; one verb for one action, and the modal it opens is unchanged (popup 842)',
  ],
]);

/**
 * The archived WordPress menu: 11 items, caps then title case.
 *
 * **Superseded by Phase 2's navigation redesign, and no longer required on the
 * page.** Same reasoning and same treatment as `verify-phase4.mjs`: demanding
 * these labels would fail this gate on a decision rather than a defect, while
 * deleting them outright would quietly shrink what it covers. They move out of
 * the required set, and `APPROVED_NAV` — the menu that actually ships, asserted
 * just as strictly — moves in.
 *
 * The About page renders the same shared header as the homepage, so this list
 * and phase 4's are the same list twice. They are deliberately not shared: each
 * gate reads its own page's extraction, and a gate that imports its expectation
 * from another gate stops being independent evidence.
 */
const ARCHIVED_NAV_LABELS = [
  'HOME',
  'ABOUT US',
  'Terra Tanganyika',
  'FAQ’s',
  'WILDLIFE',
  'MT-TREKKING',
  'ZANZIBAR',
  'CULTURAL',
  'ARTICLES',
  'GALLERY',
  'CONTACTS',
];

/** The menu that ships, exactly as `src/content/site.ts` declares it. */
const APPROVED_NAV = [
  'DESTINATIONS',
  'Northern Tanzania',
  'Southern Tanzania',
  'Western Tanzania',
  'Coast & Islands',
  'EXPERIENCES',
  'The Great Migration',
  'Climbing Kilimanjaro',
  'Chimpanzee Trekking',
  'Walking Safaris',
  'Cultural Journeys',
  'Reef & Coast',
  'ITINERARIES',
  'TRAVEL WITH PURPOSE',
  'Save the Mountains',
  'ABOUT US',
  'Terra Tanganyika',
  'FAQs',
  'CONTACT',
];

/**
 * Pull every user-visible string out of one extracted section.
 *
 * **Authored casing, not rendered casing.** Phase 6 taught the extractor to
 * record `textSource` whenever `text-transform` rewrote a string, and
 * `about.ts` is built from those. So the expectation here is `textSource ?? text`:
 * asking for "MEET OUR TEAM" would be asking the page to ship the stylesheet as
 * content, which is the homepage's open defect and not one to reproduce.
 */
const stringsOf = (section) => {
  const out = [];
  const authored = (w, field) => w[`${field}Source`] ?? w[field];

  for (const w of section.widgets ?? []) {
    /* Inside a container the live site hides at every breakpoint. Not content. */
    if (HIDDEN.has(w.eid)) continue;

    switch (w.type) {
      case 'heading.default': {
        const s = authored(w, 'text');
        if (s) out.push(s);
        break;
      }
      case 'text-editor.default':
        out.push(...(w.paragraphs ?? []), ...(w.listItems ?? []));
        break;
      case 'icon-box.default':
      case 'image-box.default':
      case 'call-to-action.default': {
        const title = authored(w, 'title');
        const description = authored(w, 'description');
        if (title) out.push(title);
        if (description) out.push(description);
        break;
      }
      case 'button.default': {
        const s = authored(w, 'text');
        if (s) out.push(s);
        break;
      }
      case 'counter.default':
        /* The figure itself is checked separately (check 10) because the
           original serves `0` and animates up, so the extraction's `number` is
           a rendered artefact and `to` is the content. */
        if (w.title) out.push(w.title);
        break;
      case 'form.default':
        for (const f of w.fields ?? []) if (f.label) out.push(f.label);
        if (w.submitText) out.push(w.submitText);
        break;
      case 'icon-list.default':
        for (const i of w.items ?? []) if (i.text) out.push(i.text);
        break;
      case 'nav-menu.default':
        /* Superseded — see `ARCHIVED_NAV_LABELS`. The approved menu is asserted
           by its own check below instead. */
        break;
      default:
        break; // image, social-icons and divider carry no copy
    }
  }
  return out;
};

/**
 * Internal destinations this build does not ship yet, pinned rather than
 * tolerated.
 *
 * Every one is a page from the live site's nav that this build has not shipped.
 * They are expected to 404 against `out/`, and listing them here is what makes
 * check 11 meaningful: a link to anything *not* on this list either resolves or
 * fails the gate, so the next page to land cannot quietly acquire a dead link.
 *
 * ⚠ **The list shrinks as pages land, and shrinking it must be deliberate.**
 * `/faqs/` left in Phase 14 and `/cultural/` with it. The mechanism only works
 * if a pinned destination that *starts* resolving fails the gate — see the
 * tautology note at check 11, which is where this list stopped meaning anything
 * for two phases.
 */
const NOT_BUILT_YET = new Set([
  /* Declared by `site.ts` before their pages exist — decision C defers the two
     trees, and Phase 5 builds Save the Mountains. Ten of the sixteen leaves.
     `/cultural/` is deliberately absent: it shipped from another branch of work
     and resolves, which is exactly the case the tautology note at check 11
     describes. */
  '/destinations/northern-tanzania/',
  /* `/destinations/southern-tanzania/` was here and is gone: the Southern
     Circuit page ships, so the pin has to lift in the same change that builds
     it. That is this list working rather than an exception to it — it fetches
     every path it holds and fails when one starts resolving, precisely so a
     page cannot land while the build still calls its route deferred. */
  '/destinations/western-tanzania/',
  '/destinations/coast-and-islands/',
  '/experiences/great-migration/',
  '/experiences/kilimanjaro/',
  '/experiences/chimpanzee-trekking/',
  '/experiences/walking-safaris/',
  '/experiences/reef-and-coast/',
  '/itineraries/',
  '/travel-with-purpose/save-the-mountains/',
  '/gallery/',
  '/contacts/',
]);

const main = async () => {
  const server = await startStaticServer(PORT);

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const failedRequests = [];
    const thirdParty = [];
    const requested = [];
    page.on('requestfailed', (r) => failedRequests.push(r.url()));
    page.on('response', (r) => {
      if (r.status() >= 400) failedRequests.push(`${r.status()} ${r.url()}`);
    });
    page.on('request', (r) => {
      requested.push(r.url());
      if (!r.url().startsWith(BASE) && !r.url().startsWith('data:')) thirdParty.push(r.url());
    });

    await page.goto(`${BASE}${PATH}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    /**
     * Two readings of the same page, for the reason Phase 4 recorded at length:
     * `innerText` applies `text-transform`, so it is what the *order* checks
     * want and what a verbatim comparison must never use; and plain
     * `document.body.textContent` swallows the RSC flight payload in `<script>`
     * tags, which carries every string in the content module whether a component
     * rendered it or not. Walk the text nodes, skip the non-rendering elements.
     */
    const textContentOf = () => {
      const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE']);
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode: (node) =>
          SKIP.has(node.parentElement?.tagName ?? '')
            ? NodeFilter.FILTER_REJECT
            : NodeFilter.FILTER_ACCEPT,
      });
      const parts = [];
      for (let n = walker.nextNode(); n; n = walker.nextNode()) parts.push(n.textContent);
      return parts.join(' ');
    };
    const pageText = norm(await page.evaluate(() => document.body.innerText));
    const pageSource = norm(await page.evaluate(textContentOf));

    /* The drawer holds the full nav at 1440 and the modal holds popup 842. Both
       are part of the page's text, so open them before reading it. */
    await page.evaluate(() => {
      const btn = [...document.querySelectorAll('button')].find((b) =>
        /menu|nav/i.test(b.getAttribute('aria-label') ?? ''),
      );
      btn?.click();
    });
    await page.waitForTimeout(400);
    const drawerText = norm(await page.evaluate(textContentOf));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    /* Phase 2 relabelled the header CTA `Enquire` → `PLAN MY JOURNEY`. A stale
       needle here finds no button, leaves `modalText` empty, and fails the
       popup-842 check with a message about missing copy rather than a missing
       button — so it is worth being explicit about what this string is. */
    await page.evaluate(() => {
      const btn = [...document.querySelectorAll('a,button')].find(
        (b) => b.textContent.trim() === 'PLAN MY JOURNEY',
      );
      btn?.click();
    });
    await page.waitForTimeout(400);
    const modalText = norm(await page.evaluate(textContentOf));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    const allText = `${pageSource} ${drawerText} ${modalText}`;

    /* --------------------------------------------- 1. page identity */

    /**
     * ⚠ **Not the Welcome copy.** "Welcome to Terra Tanganyika" and the
     * paragraph under it are byte-identical on the homepage and this page — the
     * live site reuses them — so an identity check built on them passes when
     * pointed at the wrong page, which is the failure this whole gate exists to
     * prevent. Identity is the banner, the counters and the team block.
     */
    const h1s = await page.evaluate(() =>
      [...document.querySelectorAll('h1')].map((h) => h.textContent.trim()),
    );
    check(
      'identity — exactly one h1, and it is the page banner’s "About Us"',
      h1s.length === 1 && h1s[0] === 'About Us',
      JSON.stringify(h1s),
    );

    const HOMEPAGE_ONLY = [
      'Working under known regulatories',
      'Exclusive Experiences',
      'Our Most selling Safaris Itineraries',
      'Our Signature Safari Experience',
      'Trip Advisor Reviews here',
    ];
    check(
      'identity — none of the homepage’s five own sections render here',
      HOMEPAGE_ONLY.every((s) => !allText.includes(s)),
      HOMEPAGE_ONLY.filter((s) => allText.includes(s)).join(' | '),
    );

    /* --------------------------------------------- 2. verbatim copy */
    const missing = [];
    let carried = 0;
    for (const eid of RENDERED) {
      const section = byEid[eid];
      if (!section) {
        missing.push(`[no section ${eid} in content.json]`);
        continue;
      }
      for (const raw of stringsOf(section)) {
        const s = norm(raw);
        if (!s || NOT_CARRIED.has(raw) || NOT_CARRIED.has(s)) continue;
        carried += 1;
        if (!allText.includes(s)) missing.push(`${eid}: "${s.slice(0, 72)}"`);
      }
    }
    check(
      `verbatim copy — ${carried} strings from the extraction present character for character`,
      carried > 0 && missing.length === 0,
      missing.slice(0, 6).join(' | '),
    );

    /* Every NOT_CARRIED entry must actually be in the extraction. Otherwise the
       map silently becomes a list of strings nobody has to account for, and
       check 2 quietly loosens as the extraction changes underneath it. */
    const everyExtracted = new Set(
      RENDERED.flatMap((eid) => (byEid[eid] ? stringsOf(byEid[eid]).map(norm) : [])),
    );
    const stale = [...NOT_CARRIED.keys()].filter((s) => !everyExtracted.has(norm(s)));
    check(
      `NOT_CARRIED — all ${NOT_CARRIED.size} entries are strings the extraction actually holds`,
      stale.length === 0,
      stale.join(' | '),
    );

    /* The exclusion above is a real narrowing of check 2, so it is reported
       rather than left implicit — and floored, because a subtree walk that
       silently matches nothing would loosen the gate while printing "ok". */
    check(
      `hidden containers — ${HIDDEN.size} widget ids sit inside a container the live site hides at every breakpoint, and are not required`,
      HIDDEN.size > 0 && HIDDEN.has('239186d9'),
      [...HIDDEN].join(', '),
    );

    check(
      'chrome — the contact details our design revives from that hidden strip are on the page',
      REVIVED.every((s) => allText.includes(s)),
      REVIVED.filter((s) => !allText.includes(s)).join(' | '),
    );

    /* --------------------------- 2b. the approved navigation renders here too */
    const navMissing = APPROVED_NAV.filter((label) => !allText.includes(norm(label)));
    check(
      `approved navigation — all ${APPROVED_NAV.length} labels render on the About page's shared header`,
      navMissing.length === 0,
      navMissing.join(' | '),
    );
    const RETIRED = ARCHIVED_NAV_LABELS.filter(
      (label) => !['HOME', 'ABOUT US', 'Terra Tanganyika', 'GALLERY'].includes(label),
    );
    const resurrected = RETIRED.filter((label) => allText.includes(norm(label)));
    check(
      `approved navigation — none of the ${RETIRED.length} retired labels render`,
      resurrected.length === 0,
      resurrected.join(' | '),
    );
    check(
      'approved navigation — GALLERY left the menu for the footer',
      !allText.includes('GALLERY') && pageSource.includes('Gallery'),
      allText.includes('GALLERY') ? 'still in the menu' : 'not in the footer',
    );

    /* --------------------------------------------- 3. popup 842 */
    const popup = content.popups?.[0];
    const popupStrings = [
      ...(popup?.headings ?? []).map((h) => h.text),
      ...(popup?.buttonTexts ?? []),
      ...(popup?.fieldPlaceholders ?? []),
    ].filter(Boolean);
    check(
      `popup 842 — ${popupStrings.length} strings carried into the enquiry modal`,
      popupStrings.length > 0 && popupStrings.every((s) => modalText.includes(norm(s))),
      popupStrings.filter((s) => !modalText.includes(norm(s))).join(' | '),
    );

    /* --------------------------------------------- 4. section order */
    const ORDER = [
      ['banner', 'About Us'],
      ['welcome', 'Welcome to Terra Tanganyika'],
      ['vision', 'Vision'],
      ['mission', 'Mission'],
      ['sustainability', 'Our Commitment to Sustainability'],
      ['plan CTA', 'Help me plan My next safari Adventure!'],
      ['counters', 'Years of Experience'],
      ['team', 'Meet Our Team'],
      ['footer', 'Get In Touch'],
    ];
    /**
     * Case-folded, and only here.
     *
     * This check reads `innerText` because *visual* order is its subject, and
     * `innerText` applies `text-transform` — the design uppercases every eyebrow,
     * so "Meet Our Team" reads back as "MEET OUR TEAM" and the team block looked
     * absent from a page it is plainly on. Phase 4 hit the same thing from the
     * verbatim side and answered it by switching that check to `textContent`;
     * that answer is not available here, because `textContent` is DOM order and
     * DOM order is what check 5 exists to distinguish from this.
     *
     * Folding costs nothing: these are position lookups. Check 2 owns the exact
     * strings, character for character, casing included.
     */
    const visualOrder = pageText.toUpperCase();
    const positions = ORDER.map(([name, needle]) => [
      name,
      visualOrder.indexOf(needle.toUpperCase()),
    ]);
    const absent = positions.filter(([, i]) => i < 0).map(([n]) => n);
    const ascending = positions.every(([, i], k) => k === 0 || i > positions[k - 1][1]);
    check(
      `section order — ${ORDER.length} sections in live-site order`,
      absent.length === 0 && ascending,
      absent.length ? `absent: ${absent.join(', ')}` : ascending ? '' : 'out of order',
    );

    const liveNewsletterStrings = stringsOf(byEid['7df635']).map(norm).filter(Boolean);
    const mainText = norm(
      await page.evaluate(() => document.querySelector('main')?.innerText ?? ''),
    );
    check(
      'Phase 8 — the extracted newsletter remains accounted for but none of its copy renders',
      liveNewsletterStrings.length > 0 &&
        liveNewsletterStrings.every((text) => !mainText.includes(text)),
      liveNewsletterStrings.filter((text) => mainText.includes(text)).join(' | '),
    );

    /* --------------------------------------------- 5. Vision before Mission */

    /**
     * The original renders Mission first in the DOM and flips the columns with
     * `--flex-direction:row-reverse`, so its reading order and its visual order
     * disagree. Both are asserted here: `innerText` is what a sighted visitor
     * sees, the text-node walk is what a screen reader and the tab key follow,
     * and they have to agree. The third assertion is that the *extraction* is
     * still Mission-first — if the live site is ever re-authored, the trap
     * re-announces itself instead of silently inverting this page.
     */
    const visual = [pageText.indexOf('Vision'), pageText.indexOf('Mission')];
    const dom = [pageSource.indexOf('Vision'), pageSource.indexOf('Mission')];
    const vmWidgets = (byEid['2e86ee12'].widgets ?? [])
      .filter((w) => w.type === 'heading.default')
      .map((w) => w.text);
    check(
      'row-reverse — Vision precedes Mission on screen and in the DOM, where the original disagrees with itself',
      visual[0] > -1 && visual[0] < visual[1] && dom[0] > -1 && dom[0] < dom[1],
      `visual ${visual.join('/')}, dom ${dom.join('/')}`,
    );
    check(
      'row-reverse — the extraction is still Mission-first, so the reversal is ours and deliberate',
      vmWidgets[0] === 'Mission' && vmWidgets[1] === 'Vision',
      vmWidgets.join(' → '),
    );

    /* --------------------------------------------- 6. the overlap */

    /**
     * `margin-top:-4em` (`-1em` at mobile) is the section's whole visual
     * signature: build it as a band that merely sits below the CTA and the
     * design is gone. Measured as a geometric overlap rather than as a computed
     * style, because Phase 8 found the margin collapses out through the section
     * when it is put on the grid — the number would still be in the CSS while
     * the overlap was not on the page.
     */
    for (const [width, min] of [
      [1440, 40],
      [390, 8],
    ]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(300);
      const overlap = await page.evaluate(() => {
        const strip = document.querySelector('[aria-label="Terra Tanganyika in numbers"]');
        const band = strip?.previousElementSibling;
        if (!strip || !band) return null;
        const s = strip.getBoundingClientRect();
        const b = band.getBoundingClientRect();
        return Math.round(b.bottom - s.top);
      });
      check(
        `counter strip overlaps the CTA band by ≥${min}px at ${width}px`,
        overlap !== null && overlap >= min,
        `${overlap}px`,
      );
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(300);

    /* --------------------------------------------- 7. decision G */
    const teamImgs = await page.evaluate(() => {
      const team = document.querySelector('#team');
      return team ? team.querySelectorAll('img').length : -1;
    });
    check(
      'decision G — the team section renders no photographs',
      teamImgs === 0,
      teamImgs < 0 ? 'no #team section found' : `${teamImgs} img`,
    );
    check(
      'decision G — hadzabe.jpg is never requested',
      !requested.some((u) => /hadzabe/i.test(u)),
      requested.filter((u) => /hadzabe/i.test(u)).join(' | '),
    );
    const monograms = await page.evaluate(() =>
      [...document.querySelectorAll('#team li span[aria-hidden]')].map((s) => s.textContent.trim()),
    );
    check(
      'decision G — four monogram tiles, all distinct ("Eng. Isam" and "Isam" do not collide)',
      monograms.length === 4 && new Set(monograms).size === 4,
      monograms.join(', '),
    );

    /* --------------------------------------------- 8. decision H */
    check(
      'decision H — the heading reads "…behind your safari", and the typo is gone',
      pageSource.includes('Meet our expert team behind your safari') &&
        !pageSource.includes('behind your afari'),
    );
    check(
      'decision H — Judith’s role is title case, matching the other three',
      pageSource.includes('Reservation Manager') && !pageSource.includes('Reservation manager'),
    );
    check(
      'decision H — the extraction still holds both defects, so a "fix" to the source of truth fails too',
      byEid['5cfa3e0c'].widgets.some((w) => w.text === 'Meet our expert team behind your afari') &&
        byEid['5cfa3e0c'].widgets.some((w) => w.descriptionSource === 'Reservation manager'),
    );
    check(
      'decision H — "2 Years of Experience" is carried verbatim and pinned',
      pageSource.includes('Years of Experience') &&
        byEid['92e59b2'].widgets.some((w) => w.title === 'Years of Experience' && w.to === '2'),
    );

    /* --------------------------------------------- 9. images */

    /**
     * Scroll the page through before looking, then require `naturalWidth > 0`.
     * `complete && naturalWidth === 0` tests for a *failed* load, which an image
     * that has not started passes — Phase 4 reported "24 render, none broken"
     * for a page whose screenshot showed grey rectangles.
     *
     * `behavior: 'instant'` is load-bearing: `globals.css` sets
     * `scroll-behavior: smooth`, which applies to programmatic `scrollTo`, and a
     * sweep that retargets an animation still in flight never arrives.
     */
    const sweep = async () => {
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo({ top: y, behavior: 'instant' });
          await new Promise((r) => setTimeout(r, 120));
        }
        window.scrollTo({ top: 0, behavior: 'instant' });
      });
      await page.waitForLoadState('networkidle');
    };
    await sweep();

    const imgs = await page.evaluate(() =>
      [...document.querySelectorAll('img')].map((i) => ({
        src: new URL(i.currentSrc || i.src, location.href).pathname,
        alt: i.alt,
        loaded: i.naturalWidth > 0,
        sized: i.getBoundingClientRect().width > 0 && i.getBoundingClientRect().height > 0,
      })),
    );
    check(
      `images — ${imgs.length} render, every one decoded and laid out`,
      imgs.length > 0 && imgs.every((i) => i.loaded && i.sized),
      imgs
        .filter((i) => !i.loaded || !i.sized)
        .map((i) => `${i.src}${i.loaded ? '' : ' (not decoded)'}${i.sized ? '' : ' (zero box)'}`)
        .join(' | '),
    );
    check(
      'images — every img carries an alt attribute',
      imgs.every((i) => i.alt !== undefined && i.alt !== null),
      `${imgs.filter((i) => i.alt === undefined || i.alt === null).length} without`,
    );

    /**
     * Alt text on the **rendered page** against the manifest.
     *
     * Phase 7 asserts `about.ts` against the same manifest, which is a check on
     * the file. This is a check on the page: the two differ the moment a
     * component passes `alt=""` where the content declares real alt text, which
     * is a legitimate choice for a decorative background (`VisionMission`,
     * `CtaBand`) and a defect anywhere else. So the requirement is one-way —
     * a non-empty alt must match the manifest exactly; `alt=""` is allowed and
     * counted, because the component owns that call and Phase 3 documented it.
     */
    const bySrc = Object.fromEntries(Object.values(manifest.assets).map((e) => [e.src, e]));
    const altDrift = [];
    let checkedAlts = 0;
    let decorative = 0;
    for (const i of imgs) {
      const want = bySrc[i.src];
      if (!want) continue;
      if (i.alt === '') {
        decorative += 1;
        continue;
      }
      checkedAlts += 1;
      if (i.alt !== want.alt) altDrift.push(`${i.src}: alt differs from the manifest`);
    }
    check(
      `images — ${checkedAlts} rendered alt strings match the manifest exactly (${decorative} decorative)`,
      checkedAlts > 0 && altDrift.length === 0,
      altDrift.slice(0, 4).join(' | '),
    );

    /* --------------------------------------------- 10. counters without JS */

    /**
     * The original serves four `0`s and animates up from `data-to-value`, so
     * with JS off it reports nothing. Here the truth is in the markup and the
     * client drops it to zero only after it has mounted and established that
     * motion is wanted — which means the served HTML has to be checked as HTML,
     * not through a browser that has already run the effect.
     */
    const html = await (await fetch(`${BASE}${PATH}`)).text();
    const figures = content.sections
      .find((s) => s.eid === '92e59b2')
      .widgets.map((w) => `${w.prefix ?? ''}${w.to}${w.suffix ?? ''}`);
    check(
      `counters — all ${figures.length} real figures are in the served HTML, before any JS runs`,
      figures.every((f) => html.includes(`>${f}<`)),
      figures.filter((f) => !html.includes(`>${f}<`)).join(', '),
    );

    /* The animating numeral is `aria-hidden` with the real figure in an
       `sr-only` span beside it, so a reader landing mid-count is never read a
       number that is false. */
    const srTruths = await page.evaluate(() =>
      [...document.querySelectorAll('[aria-label="Terra Tanganyika in numbers"] .sr-only')].map(
        (s) => s.textContent.trim(),
      ),
    );
    check(
      'counters — assistive tech is given the true figure, not the animating one',
      figures.every((f) => srTruths.includes(f)),
      srTruths.join(', '),
    );

    /* --------------------------------------------- 11. links resolve */

    /**
     * The check Phase 4 could not make. Every one of its 35 hrefs pointed at a
     * page that did not exist, so "the href is correct" and "the link works"
     * could not disagree. They can now, and they did: with `trailingSlash` off,
     * `/terra-tanganyika` returned 200 while `/terra-tanganyika/` — the only
     * form the nav, the hero CTA and every indexed result use — returned 404.
     *
     * So this fetches every internal destination the page renders. Anything on
     * `NOT_BUILT_YET` is expected to 404; anything else must resolve. A new dead
     * link therefore fails the gate rather than waiting for someone to click it.
     */
    const hrefs = await page.evaluate(() => {
      const out = new Set();
      for (const a of document.querySelectorAll('a[href]')) {
        const href = a.getAttribute('href');
        if (href && href.startsWith('/')) out.add(new URL(href, location.href).pathname);
      }
      return [...out];
    });

    const unexpected = [];
    let resolved = 0;
    for (const href of hrefs) {
      if (NOT_BUILT_YET.has(href)) continue;
      const status = (await fetch(`${BASE}${href}`)).status;
      if (status === 200) resolved += 1;
      else unexpected.push(`${status} ${href}`);
    }
    check(
      `links — all ${resolved} internal links to pages this build ships resolve 200`,
      resolved > 0 && unexpected.length === 0,
      unexpected.join(' | '),
    );

    /* The URL this page is linked by, asserted directly and in the form the
       links use. `/terra-tanganyika` without the slash is not the subject. */
    check(
      `links — the About page answers at "${PATH}", the form every link uses`,
      (await fetch(`${BASE}${PATH}`)).status === 200 &&
        hrefs.includes(PATH) &&
        (await fetch(`${BASE}/`)).status === 200,
    );

    /**
     * ⚠ **This check used to be a tautology, and it was the load-bearing one.**
     *
     * It filtered the page's hrefs down to those *in* `NOT_BUILT_YET` and then
     * asserted every member of that filtered list was in `NOT_BUILT_YET`, which
     * is true by construction. Nothing was fetched. So the pin never verified
     * that a pinned destination actually 404s — which is the entire mechanism
     * the list exists for: "a destination that starts resolving has to be a
     * deliberate edit". `/cultural/` landed from another branch of work and this
     * gate stayed green with a stale pin.
     *
     * Now each pinned destination is **requested**. If one resolves, the pin is
     * out of date and the gate says so by name.
     */
    const dead = hrefs.filter((h) => NOT_BUILT_YET.has(h));
    const stalePins = [];
    for (const href of NOT_BUILT_YET) {
      if ((await fetch(`${BASE}${href}`)).status === 200) stalePins.push(href);
    }
    check(
      `links — all ${NOT_BUILT_YET.size} pinned destinations really do 404`,
      stalePins.length === 0,
      stalePins.length
        ? `NOW RESOLVING, un-pin them: ${stalePins.join(', ')}`
        : `${dead.length} of them are linked from this page`,
    );

    /* --------------------------------------------- 12. third party */
    check(
      'no third-party requests',
      thirdParty.length === 0,
      thirdParty.slice(0, 5).join(' | '),
    );

    /* --------------------------------------------- 13. overflow */
    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(300);
      const overflow = await page.evaluate((w) => document.documentElement.scrollWidth - w, width);
      check(`no horizontal overflow at ${width}px`, overflow <= 0, `${overflow}px over`);
    }

    /* --------------------------------------------- 14. the network */
    check(
      'no failed or 4xx/5xx requests',
      failedRequests.length === 0,
      failedRequests.slice(0, 5).join(' | '),
    );

    await page.setViewportSize({ width: 1440, height: 1200 });
    /* Scrolled again: the overflow sweep resized the viewport, and `next/image`
       re-picks a `srcset` candidate per width, so widths visited above may have
       queued fetches this one has not made. */
    await sweep();
    await page.waitForTimeout(400);
    await page.screenshot({
      path: 'docs/design-references/terratanganyikasafaris.com/phase9-about.png',
      fullPage: true,
      animations: 'disabled',
    });
  } finally {
    await browser.close();
    await server.close();
  }

  const failed = results.filter((r) => !r.pass);
  console.log('');
  if (failed.length) {
    console.error(`PHASE 9 GATE: FAIL — ${failed.length}/${results.length} checks failed`);
    process.exit(1);
  }
  console.log(`PHASE 9 GATE: PASS — ${results.length} checks`);
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
