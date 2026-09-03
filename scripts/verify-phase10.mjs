#!/usr/bin/env node
/**
 * Phase 10 gate — QA on the **About Us** page (`/terra-tanganyika/`).
 *
 * Phase 8 proved the five new components work on the `/components` gallery.
 * Phase 9 proved the assembled page says the right words in the right order.
 * Neither asks whether the page is *operable* — by keyboard, at a real
 * breakpoint, by a reader who cannot use a mouse, or by one who has asked the
 * platform for less motion.
 *
 * ## Why this is not "run Phase 5 against a second URL"
 *
 * Phase 5 asked those questions of the homepage's components. Four subjects here
 * are structurally new, and two of them are the same *component* on a different
 * *ground* — which is the shape of half the findings in this build:
 *
 *   - **The nav's seven 12px labels sit on `image-30.jpg`.** The header is
 *     transparent at rest and marked `data-over-media`; Phase 5 measured those
 *     labels against the hero's four slides. `PageBanner`'s own docblock claims
 *     its scrim floor is set by this text rather than by its `h1`, and that
 *     claim has never been measured on an assembled page.
 *   - **`CtaBand` has a photograph here.** The homepage's is `rgba(0,0,0,0)`
 *     under the scrim, so its slate/65 was set in Phase 3 against a flat ground
 *     and `derive-scrim.mjs` covers the banner and the Vision/Mission band only.
 *     `vehicle-with-elephants.jpg` is golden grass in full sun.
 *   - **`CounterStrip` is the only client component Phase B added.** Its
 *     count-up is `IntersectionObserver`-gated and its reduced-motion path is
 *     "off", not "slower". On the gallery route the strip is in view on load, so
 *     the observer never had to do anything.
 *   - **This page's reflow is not the homepage's.** § 2 is `split` (two columns
 *     from `tablet:`) where the homepage's § 3 is `stacked`; the team grid runs
 *     1→2→4 and the counters 2→4; and the counter strip's overlap is `-1em`
 *     below `tablet:` and `-4em` above it, so the edge at 768/769 changes the
 *     section's whole visual signature.
 *
 * Checks:
 *    1. responsive — 11 widths, each measured breakpoint at n-1 and n
 *    2. document semantics — lang, landmarks, one h1, no skipped heading levels
 *    3. keyboard — tab order follows DOM order, every stop visibly focused
 *    4. accessible names on every interactive element
 *    5. the nav drawer — keyboard open, dialog semantics, focus trap, restore
 *    6. the enquiry modal — the same, from the native `<dialog>`
 *    7. the current page is marked as such, as the live site marks it
 *    8. contrast on the real page — DOM probe and pixel probe, at 1440 and 390
 *    9. the counters — count-up on scroll, and off under reduced motion
 *   10. behaviour — header on scroll, hover feedback, a form that validates
 *   11. no third-party requests, no failed requests
 *
 * Usage: node scripts/verify-phase10.mjs   (run `npm run build` first)
 *
 * ⚠ Run it alone. Phase 4 lost 28 minutes to a hang that turned out to be
 * chromium being OOM-killed under WSL2 while `sharp` decoded screenshots beside
 * it, with Playwright then awaiting a promise that could never settle.
 */
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { CONTRAST_PROBE, measureOverMedia } from './lib/contrast-probe.mjs';
import { loadContentModule } from './lib/load-content.mjs';
import { rawDir } from './lib/paths.mjs';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3120;

/** The form every link uses, and the only form `trailingSlash: true` answers. */
const PATH = '/terra-tanganyika/';

const RESEARCH = rawDir('about');
const ORIGIN = 'https://terratanganyikasafaris.com';
const { header: sharedHeader } = await loadContentModule('site');
const aboutNav = sharedHeader.nav.find((item) => item.label === 'ABOUT US');
const ABOUT_CHILDREN = (aboutNav?.children ?? []).map((item) => item.label);
const TOP_LEVEL_NAV_LABELS = new Set(sharedHeader.nav.map((item) => item.label));

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

/* -------------------------------------------------------------------------- */
/* What the design system says should happen, derived rather than tabulated    */
/* -------------------------------------------------------------------------- */

/**
 * The four breakpoints from `globals.css`, each visited at `n-1` and `n`. 1024
 * and 1440 are here only because they are the widths every earlier sweep used,
 * so a regression at those stays visible.
 */
const WIDTHS = [390, 540, 541, 768, 769, 1024, 1240, 1241, 1440, 1799, 1800];

/** `html { font-size: 120% }` at and above 1800px carries the rem display scale.
    Body, small and label are pinned in px above 1800 and do not ride it. */
const scale = (w) => (w >= 1800 ? 1.2 : 1);

const expected = (w) => ({
  /* The editorial scale (homepage refinement Phase 2), not the original's.
     h1: 52 (<=540) -> 60 (541-768) -> 72 (>=769). h2: 40 (<=768) -> 52 (>=769).
     The small steps sit below the brief's bands on purpose: 64px h1 clips real
     words in the 351px container a 390px viewport gives. See globals.css. */
  h1: (w <= 540 ? 52 : w <= 768 ? 60 : 72) * scale(w),
  h2: (w <= 768 ? 40 : 52) * scale(w),
  /* `h-[60px] nav:h-[77px]` — arbitrary px, so the 1800px root scale does not
     reach it. */
  header: w >= 1241 ? 77 : 60,
  navInline: w >= 1241,
  /* § 2 is `layout: 'split'` **with** an image, so `MediaTextSection` adds
     `tablet:grid-cols-2` and the photograph moves beside the copy. This is the
     homepage's § 3 in the other shape — there it is `stacked` and never splits,
     which is why Phase 5's equivalent expectation is a constant `false`. */
  welcomeTwoColumn: w >= 769,
  /* `grid-cols-1 tablet:grid-cols-2` on the Vision/Mission grid. */
  visionMissionColumns: w >= 769 ? 2 : 1,
  /* `grid-cols-2 tablet:grid-cols-4` on the counter strip. */
  counterCells: w >= 769 ? 4 : 2,
  /* `grid-cols-1 phone:grid-cols-2 tablet:grid-cols-4` on the team grid. */
  teamCards: w <= 540 ? 1 : w <= 768 ? 2 : 4,
  /* `-mt-4 tablet:-mt-16` on the *section* — 1rem and 4rem, so unlike the header
     these do ride the 1800px root scale. The overlap is the section's whole
     visual signature; measured as geometry rather than as a computed margin
     because Phase 8 found the margin collapses out through the section when it
     is put on the grid, leaving the number in the CSS and no overlap on screen. */
  overlap: (w >= 769 ? 64 : 16) * scale(w),
  /* The header's phone number is `hidden wide:flex`. */
  headerContacts: w >= 1800,
});

/**
 * The paths the **live site** marks as the current page, read out of the
 * extracted DOM rather than asserted from memory.
 *
 * WordPress emits `aria-current="page"` and `.elementor-item-active` on the menu
 * item for the page being viewed — twice on this page, because the theme renders
 * the menu once for the main bar and once for the mobile dropdown. Deriving the
 * set from `dom.html` keeps this check grounded in what the original does
 * instead of in what this gate's author thinks it ought to do.
 */
function currentPageHrefs() {
  const html = readFileSync(`${RESEARCH}/dom.html`, 'utf8');
  const out = new Set();
  for (const tag of html.matchAll(/<a\b[^>]*>/g)) {
    if (!/aria-current="page"/.test(tag[0])) continue;
    const href = tag[0].match(/href="([^"]+)"/)?.[1];
    if (href?.startsWith(ORIGIN)) out.add(href.slice(ORIGIN.length));
  }
  return out;
}

/**
 * The `--text-*` scale, read out of `globals.css` rather than tabulated here.
 *
 * Phase 10 found `cn()` deleting font sizes: `tailwind-merge` does not know this
 * project's theme, so it read `text-h3` as a colour, saw `text-white` after it,
 * and resolved the "conflict" by dropping the size. Every affected element still
 * had a size — the inherited one — so nothing rendered blank, nothing overflowed
 * and no build failed. The checks that use this map compare each subject against
 * **the token it claims**, so the next silent substitution has a number to fail.
 */
function typeScale() {
  const css = readFileSync('src/app/globals.css', 'utf8');
  const out = new Map();
  for (const [, name, rem] of css.matchAll(/--text-([\w-]+):\s*([\d.]+)rem;/g)) {
    if (name.endsWith('-line-height')) continue;
    out.set(name, parseFloat(rem) * 16);
  }
  return out;
}

/**
 * The scale `src/lib/utils.ts` declares to `tailwind-merge`.
 *
 * A token added to the theme and forgotten here does not error: it silently
 * rejoins the colour group and starts being dropped again, which is exactly the
 * failure this phase spent its budget on. Parsed rather than imported because
 * the gate runs on the built output and this is a source-level coupling.
 */
function mergeFontSizes() {
  const src = readFileSync('src/lib/utils.ts', 'utf8');
  const body = src.match(/const FONT_SIZES = \[([^\]]+)\]/)?.[1] ?? '';
  return new Set([...body.matchAll(/'([\w-]+)'/g)].map((m) => m[1]));
}

/* -------------------------------------------------------------------------- */
/* Browser-side probes — shared with Phase 5, and shared deliberately          */
/* -------------------------------------------------------------------------- */

/**
 * Every probe below locates its subject through the **accessible interface** —
 * `aria-label`, `role`, `aria-roledescription` — rather than through a
 * `data-testid`. No markup exists solely to be tested, and a gate that finds a
 * control the way a screen reader does fails when the control stops being
 * findable that way. The one exception is `data-over-media`, which is not a test
 * hook but a declaration that a subtree has no CSS ground to measure.
 */
const DRAWER = '[role="dialog"][aria-modal="true"], div[class*="z-[100005]"]';
const COUNTERS = '[aria-label="Terra Tanganyika in numbers"]';

/** Accessible name, near enough for a gate: the four sources that appear here. */
const NAME_PROBE = () => {
  const nameOf = (el) => {
    const labelledby = el.getAttribute('aria-labelledby');
    if (labelledby) {
      const text = labelledby
        .split(/\s+/)
        .map((id) => document.getElementById(id)?.textContent?.trim() ?? '')
        .join(' ')
        .trim();
      if (text) return text;
    }
    const label = el.getAttribute('aria-label')?.trim();
    if (label) return label;
    const own = el.textContent?.trim();
    if (own) return own;
    const alt = [...el.querySelectorAll('img')].map((i) => i.alt?.trim()).filter(Boolean).join(' ');
    if (alt) return alt;
    return el.getAttribute('title')?.trim() ?? '';
  };

  const out = [];
  for (const el of document.querySelectorAll('a[href], button, input, textarea, select, [tabindex]')) {
    if (el.closest('[inert]') || el.closest('[aria-hidden="true"]')) continue;
    const rect = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    if (rect.width === 0 && rect.height === 0) continue;
    const labelled =
      el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)?.textContent?.trim();
    out.push({
      tag: el.tagName.toLowerCase(),
      type: el.getAttribute('type') ?? '',
      name: labelled || nameOf(el),
      snippet: el.outerHTML.slice(0, 90),
    });
  }
  return out;
};

/** Heading level sequence in document order, skipping anything not presented. */
const HEADING_PROBE = () =>
  [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')]
    .filter((h) => {
      if (h.closest('[inert]') || h.closest('[aria-hidden="true"]')) return false;
      const cs = getComputedStyle(h);
      return cs.display !== 'none' && cs.visibility !== 'hidden';
    })
    .map((h) => ({ level: Number(h.tagName[1]), text: h.textContent.trim().slice(0, 44) }));

/** What is focused right now, and whether a sighted keyboard user can tell. */
const FOCUS_PROBE = () => {
  const el = document.activeElement;
  if (!el || el === document.body) return null;
  const cs = getComputedStyle(el);
  const outline =
    cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0 && cs.outlineColor !== 'transparent';
  /* Tailwind v4's `ring-*` compiles to a box-shadow, so `outline-none
     focus-visible:ring-2` is still visibly focused. Both count. */
  const ring = cs.boxShadow !== 'none' && cs.boxShadow !== '';
  return {
    tag: el.tagName.toLowerCase(),
    label: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 36),
    visible: outline || ring,
    outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`,
    boxShadow: cs.boxShadow.slice(0, 40),
    inDrawer: Boolean(el.closest('[role="dialog"], div[class*="z-[100005]"], div[class*="z-[100004]"]')),
    inDialog: Boolean(el.closest('dialog')),
    docIndex: [...document.querySelectorAll('*')].indexOf(el),
  };
};

/** The four animating numerals, read as text. `sr-only` holds the truth. */
const NUMERALS = (selector) =>
  [...document.querySelectorAll(`${selector} p span[aria-hidden]`)].map((s) => s.textContent.trim());

/* -------------------------------------------------------------------------- */

const main = async () => {
  const server = await startStaticServer(PORT);
  const BASE = server.base;
  const browser = await chromium.launch();

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    const failedRequests = [];
    const thirdParty = [];
    page.on('requestfailed', (r) => failedRequests.push(r.url()));
    page.on('response', (r) => {
      if (r.status() >= 400) failedRequests.push(`${r.status()} ${r.url()}`);
    });
    page.on('request', (r) => {
      if (!r.url().startsWith(BASE) && !r.url().startsWith('data:')) thirdParty.push(r.url());
    });

    await page.goto(`${BASE}${PATH}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    /* Everything below is meaningless if this is the wrong page or an error
       page. Phase 9's `trailingSlash` mutation 404'd the whole route and its
       identity check reported `h1 = "404"` before anything else could misread
       the error page as content. Same guard, first. */
    const identity = await page.evaluate(() => ({
      h1s: [...document.querySelectorAll('h1')].map((h) => h.textContent.trim()),
      counters: Boolean(document.querySelector('[aria-label="Terra Tanganyika in numbers"]')),
    }));
    check(
      'identity — one h1 reading "About Us", and the counter strip is present',
      identity.h1s.length === 1 && identity.h1s[0] === 'About Us' && identity.counters,
      `${JSON.stringify(identity.h1s)} counters=${identity.counters}`,
    );

    /* ============================ 0. the type scale survives `cn()` (source) */

    /**
     * `cn()` must know every size token, or it deletes the ones it does not.
     *
     * This is the static half of the Phase 10 finding. The rendered halves are
     * on the drawer and the counters below; this one fails the moment a token is
     * added to the theme without being declared to `tailwind-merge`, which is
     * before any component has had the chance to lose its size on a page nobody
     * screenshotted.
     */
    const scaleTokens = typeScale();
    const declared = mergeFontSizes();
    const undeclared = [...scaleTokens.keys()].filter((t) => !declared.has(t));
    check(
      `cn() knows all ${scaleTokens.size} font-size tokens, so it cannot mistake one for a colour`,
      scaleTokens.size > 0 && declared.size > 0 && undeclared.length === 0,
      undeclared.length ? `missing from FONT_SIZES: ${undeclared.join(', ')}` : `${declared.size} declared`,
    );

    /* ================================================== 1. responsive sweep */

    /* Media queries resolve against the layout viewport, which excludes a
       classic scrollbar. If one intrudes, every band shifts by ~15px and an edge
       test at `n` is really a test at `n-15` — asserted once rather than
       silently absorbed into eleven expectations. */
    const effective = await page.evaluate(() => document.documentElement.clientWidth);
    check(
      'the layout viewport equals the requested width (no scrollbar inset)',
      effective === 1440,
      `${effective}px for a 1440px viewport`,
    );

    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.waitForTimeout(260);

      const want = expected(width);
      const got = await page.evaluate((countersSelector) => {
        const px = (el) => (el ? parseFloat(getComputedStyle(el).fontSize) : null);
        const box = (el) => el?.getBoundingClientRect() ?? null;

        /* Items sharing the first item's top edge are the first row. Counted by
           box rather than read off a class, so a grid rule that does not apply
           is visible as a number. */
        const perRow = (nodes) => {
          const items = [...nodes];
          if (!items.length) return null;
          const first = Math.round(items[0].getBoundingClientRect().top);
          return items.filter((el) => Math.round(el.getBoundingClientRect().top) === first).length;
        };

        const header = document.querySelector('header');
        const navList = document.querySelector('header nav ul');
        const navVisible = navList ? navList.getBoundingClientRect().width > 0 : false;
        const burger = [...document.querySelectorAll('header button')].find(
          (b) => b.getAttribute('aria-label') === 'Open menu',
        );

        /* Two columns or one, measured as boxes: does the photograph sit beside
           the copy, or above it? */
        const welcome = document.querySelector('#welcome');
        const figure = box(welcome?.querySelector('figure'));
        const copy = box(welcome?.querySelector('p'));
        const welcomeTwoColumn =
          figure && copy ? figure.right <= copy.left + 1 || copy.right <= figure.left + 1 : null;

        const vision = box(document.querySelector('[data-over-media="vision"]'));
        const mission = box(document.querySelector('[data-over-media="mission"]'));
        const visionMissionColumns =
          vision && mission ? (Math.abs(vision.top - mission.top) < 2 ? 2 : 1) : null;

        const strip = document.querySelector(countersSelector);
        const band = strip?.previousElementSibling;
        const overlap =
          strip && band
            ? Math.round(band.getBoundingClientRect().bottom - strip.getBoundingClientRect().top)
            : null;

        /* `hidden` is `display: none` — the box goes and the string stays, so a
           `textContent` test reports the header's phone present at 390px where
           nobody can see it. Ask for a box. */
        const contacts = [...document.querySelectorAll('header li')].some(
          (li) => /\+39/.test(li.textContent ?? '') && li.getClientRects().length > 0,
        );

        return {
          root: parseFloat(getComputedStyle(document.documentElement).fontSize),
          h1: px(document.querySelector('h1')),
          /* `#welcome h2`, not `main h2`: the first h2 in `main` is whichever
             section leads, and Phase 5 spent a run reporting the entire type
             ladder broken because its own heading fix moved a `text-h3` h2 to
             the front. The subject is the h2 ladder, so name an h2 that rides
             it. */
          h2: px(document.querySelector('#welcome h2')),
          header: header ? Math.round(header.getBoundingClientRect().height) : null,
          navVisible,
          burgerVisible: burger ? burger.getBoundingClientRect().width > 0 : false,
          /* `:scope > li`, not `li`. Phase 3 added this check because the
             nine-item bar silently wrapped to two rows at 1440 while every other
             check passed. Phase 10 gave ABOUT US a dropdown, whose two items are
             also `li` inside this list and sit *below* the bar by design — a
             descendant query counted them and reported the bar on three rows at
             every inline-nav width. The subject is whether the top-level bar
             wraps, so the query has to say top-level. */
          navRows: navVisible
            ? new Set(
                [...navList.querySelectorAll(':scope > li')].map((li) =>
                  Math.round(li.getBoundingClientRect().top),
                ),
              ).size
            : 0,
          welcomeTwoColumn,
          visionMissionColumns,
          counterCells: perRow(document.querySelectorAll(`${countersSelector} li`)),
          teamCards: perRow(document.querySelectorAll('#team ul > li')),
          overlap,
          headerContacts: contacts,
          overflow:
            document.documentElement.scrollWidth - document.documentElement.clientWidth,
          clientWidth: document.documentElement.clientWidth,
        };
      }, COUNTERS);

      const near = (a, b, tol = 0.6) => a !== null && Math.abs(a - b) < tol;
      const problems = [];
      if (!near(got.h1, want.h1)) problems.push(`h1 ${got.h1} want ${want.h1}`);
      if (!near(got.h2, want.h2)) problems.push(`h2 ${got.h2} want ${want.h2}`);
      if (got.header !== want.header) problems.push(`header ${got.header} want ${want.header}`);
      if (got.navVisible !== want.navInline)
        problems.push(`inline nav ${got.navVisible} want ${want.navInline}`);
      if (got.burgerVisible === want.navInline)
        problems.push(`burger ${got.burgerVisible} at inline-nav ${want.navInline}`);
      if (want.navInline && got.navRows !== 1) problems.push(`nav on ${got.navRows} rows`);
      if (got.welcomeTwoColumn !== want.welcomeTwoColumn)
        problems.push(`welcome two-column ${got.welcomeTwoColumn} want ${want.welcomeTwoColumn}`);
      if (got.visionMissionColumns !== want.visionMissionColumns)
        problems.push(
          `vision/mission ${got.visionMissionColumns} col, want ${want.visionMissionColumns}`,
        );
      if (got.counterCells !== want.counterCells)
        problems.push(`${got.counterCells} counters per row, want ${want.counterCells}`);
      if (got.teamCards !== want.teamCards)
        problems.push(`${got.teamCards} team cards per row, want ${want.teamCards}`);
      /* 2px: the overlap is a rem margin against two rounded box edges. */
      if (!near(got.overlap, want.overlap, 2.5))
        problems.push(`overlap ${got.overlap}px want ${want.overlap}px`);
      if (got.headerContacts !== want.headerContacts)
        problems.push(`header contacts ${got.headerContacts} want ${want.headerContacts}`);
      if (got.overflow > 1) problems.push(`${got.overflow}px horizontal overflow`);
      if (got.clientWidth !== width) problems.push(`layout viewport ${got.clientWidth}px`);

      check(
        `${width}px — h1 ${got.h1} · h2 ${got.h2} · header ${got.header} · ` +
          `${want.navInline ? 'inline nav' : 'drawer'} · ` +
          `${got.welcomeTwoColumn ? 'two-col' : 'stacked'} welcome · ` +
          `${got.visionMissionColumns}-col V/M · ${got.counterCells}-up counters · ` +
          `${got.teamCards}-up team · ${got.overlap}px overlap`,
        problems.length === 0,
        problems.join('; '),
      );
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(300);

    /* =============================================== 2. document semantics */

    const semantics = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      main: document.querySelectorAll('main').length,
      header: document.querySelectorAll('body > header, body > div > header').length,
      footer: document.querySelectorAll('footer').length,
      navs: [...document.querySelectorAll('nav')].map(
        (n) => n.getAttribute('aria-label') ?? n.getAttribute('aria-labelledby') ?? '',
      ),
      title: document.title,
    }));
    check('html carries a lang attribute', semantics.lang === 'en', semantics.lang || '(absent)');
    check(
      'landmarks — exactly one main, one banner, one contentinfo',
      semantics.main === 1 && semantics.header === 1 && semantics.footer === 1,
      `main ${semantics.main}, header ${semantics.header}, footer ${semantics.footer}`,
    );
    check(
      'every nav landmark is named',
      semantics.navs.length > 0 && semantics.navs.every(Boolean),
      semantics.navs.map((n) => n || '(unnamed)').join(', '),
    );
    check(
      'the document title names this page, not the site alone',
      /about/i.test(semantics.title),
      semantics.title,
    );

    const headings = await page.evaluate(HEADING_PROBE);
    const h1s = headings.filter((h) => h.level === 1);
    check('exactly one h1', h1s.length === 1, h1s.map((h) => h.text).join(' | ') || 'none');

    const skips = [];
    for (let i = 1; i < headings.length; i += 1) {
      const jump = headings[i].level - headings[i - 1].level;
      if (jump > 1)
        skips.push(
          `h${headings[i - 1].level} "${headings[i - 1].text}" -> h${headings[i].level} "${headings[i].text}"`,
        );
    }
    check(
      `heading hierarchy — ${headings.length} headings, no level skipped`,
      skips.length === 0,
      skips.join(' | '),
    );

    /**
     * The team card's name is a `<p>`, not an `<h3>`, and that is deliberate: an
     * `h3` under the section's `h2` would be structurally right and would put
     * four proper nouns into the document outline a screen-reader user navigates
     * by. Asserted so a later "tidy-up" to heading tags has to argue with a
     * check rather than with a comment.
     */
    const teamHeadings = await page.evaluate(
      () => document.querySelectorAll('#team h3, #team h4').length,
    );
    check('team cards use paragraphs, not headings, for names and roles', teamHeadings === 0);

    /* ==================================================== 3. keyboard order */

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.locator('body').click({ position: { x: 2, y: 2 } });
    await page.evaluate(() => document.activeElement?.blur());

    const stops = [];
    for (let i = 0; i < 24; i += 1) {
      await page.keyboard.press('Tab');
      const stop = await page.evaluate(FOCUS_PROBE);
      if (!stop) break;
      stops.push(stop);
    }
    check(`Tab reaches ${stops.length} controls from the top of the page`, stops.length >= 12);

    const invisible = stops.filter((s) => !s.visible);
    check(
      'every keyboard stop is visibly focused',
      invisible.length === 0,
      invisible
        .slice(0, 4)
        .map((s) => `${s.tag} "${s.label}" outline:${s.outline} shadow:${s.boxShadow}`)
        .join(' | '),
    );

    const outOfOrder = stops.filter((s, i) => i > 0 && s.docIndex < stops[i - 1].docIndex);
    check(
      'tab order follows document order',
      outOfOrder.length === 0,
      outOfOrder.map((s) => `${s.tag} "${s.label}"`).join(' | '),
    );

    /**
     * Vision precedes Mission for the keyboard as well as for the eye.
     *
     * The original renders Mission first in the DOM and flips the columns with
     * `row-reverse`, so its reading order and its visual order disagree. Phase 9
     * asserts that as *text* order; this asserts it as *traversal* order, which
     * is the property a reader actually experiences and the reason the original's
     * choice is a defect rather than a curiosity.
     */
    const panelOrder = await page.evaluate(() => {
      const all = [...document.querySelectorAll('[data-over-media]')].map((el) =>
        el.getAttribute('data-over-media'),
      );
      return all.filter((id) => id === 'vision' || id === 'mission');
    });
    check(
      'Vision precedes Mission in DOM traversal order, not only on screen',
      panelOrder.join(',') === 'vision,mission',
      panelOrder.join(' → '),
    );

    /* ========================================= 4a. the header's dropdown */

    /**
     * The header's ABOUT US dropdown — the original's hover menu, rebuilt so it
     * also opens without a mouse.
     *
     * Until Phase 10 the header rendered a chevron and no panel: the submenu was
     * the drawer's job at every width, which is defensible for two links and
     * wrong against the original, where hovering ABOUT US drops a panel with
     * Terra Tanganyika and FAQ's in it.
     *
     * The states are asserted as a **sequence**, because the defect found while
     * building it is only visible as one. Opening on focus reads well until
     * Escape: the handler closes the panel, returns focus to the toggle, that
     * focus event bubbles back, and the panel reopens with `aria-expanded="true"`
     * over a panel the reader had just dismissed. A check of "Escape closes it"
     * alone passes on that, because for one frame it does.
     */
    const HEADER_LABEL = 'ABOUT US';
    const headerToggle = page
      .getByRole('navigation', { name: 'Primary' })
      .getByRole('button', { name: HEADER_LABEL, exact: true });
    const headerDisclosure = async () =>
      page.evaluate((label) => {
        const button = [...document.querySelectorAll('header nav button[aria-expanded]')].find(
          (candidate) => candidate.textContent.replace(/\s+/g, ' ').trim() === label,
        );
        if (!button) return { present: false };
        const id = button.getAttribute('aria-controls');
        const panel = id ? document.getElementById(id) : null;
        return {
          present: true,
          expanded: button.getAttribute('aria-expanded'),
          resolves: Boolean(panel),
          visible: panel ? getComputedStyle(panel).visibility === 'visible' : false,
          children: panel ? [...panel.querySelectorAll('a')].map((a) => a.textContent.trim()) : [],
          focusOnToggle: document.activeElement === button,
          focusText: document.activeElement?.textContent?.trim().slice(0, 20) ?? '',
        };
      }, HEADER_LABEL);

    const atRest = await headerDisclosure();
    /* The children come from the shared navigation model, so this gate follows
       the intentional FAQ's → FAQs label correction instead of the live menu's
       stale spelling. */
    const expectedChildren = ABOUT_CHILDREN;
    check(
      'the header disclosure resolves its aria-controls and starts closed',
      atRest.present && atRest.expanded === 'false' && atRest.resolves && !atRest.visible,
      `expanded=${atRest.expanded} resolves=${atRest.resolves} visible=${atRest.visible}`,
    );

    await headerToggle.hover();
    await page.waitForTimeout(400);
    const hovered = await headerDisclosure();
    check(
      `hovering the About Us disclosure opens it with ${expectedChildren.length} shared children`,
      hovered.expanded === 'true' &&
        hovered.visible &&
        expectedChildren.length > 0 &&
        hovered.children.join('|') === expectedChildren.join('|'),
      `${hovered.children.join(', ')} vs ${expectedChildren.join(', ')}`,
    );

    /* Move the pointer off before the keyboard sequence: hover-open would keep
       the panel out and every state below would read `true` for the wrong
       reason — a test measuring the state the previous test left behind. */
    await page.mouse.move(10, 700);
    await page.waitForTimeout(400);
    const unhovered = await headerDisclosure();
    await headerToggle.focus();
    const focused = await headerDisclosure();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
    const opened = await headerDisclosure();
    await page.keyboard.press('Tab');
    const tabbedIn = await headerDisclosure();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    const escaped2 = await headerDisclosure();

    check(
      'the header dropdown closes when the pointer leaves',
      unhovered.expanded === 'false' && !unhovered.visible,
      `expanded=${unhovered.expanded} visible=${unhovered.visible}`,
    );
    check(
      'focus alone does not open the header dropdown, Enter does',
      focused.expanded === 'false' && opened.expanded === 'true' && opened.visible,
      `focus=${focused.expanded} enter=${opened.expanded}`,
    );
    check(
      'Tab from the open header dropdown lands on its first child',
      tabbedIn.expanded === 'true' && tabbedIn.focusText === expectedChildren[0],
      `focus="${tabbedIn.focusText}" expected "${expectedChildren[0]}"`,
    );
    check(
      'Escape closes the header dropdown, returns focus to the toggle, and it stays closed',
      escaped2.expanded === 'false' && !escaped2.visible && escaped2.focusOnToggle,
      `expanded=${escaped2.expanded} visible=${escaped2.visible} focusBack=${escaped2.focusOnToggle}`,
    );

    /* =============================================== 4. accessible names */

    const named = await page.evaluate(NAME_PROBE);
    const unnamed = named.filter((n) => !n.name && n.type !== 'hidden');
    check(
      `accessible names — ${named.length} controls, every one named`,
      unnamed.length === 0,
      unnamed.slice(0, 5).map((n) => n.snippet).join(' | '),
    );

    /* ==================================================== 5. the nav drawer */

    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(300);

    const burger = page.getByRole('button', { name: 'Open menu' });
    await burger.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);

    const drawerSemantics = await page.evaluate((selector) => {
      const panel = document.querySelector(selector);
      if (!panel) return { present: false };
      return {
        present: true,
        role: panel.getAttribute('role'),
        modal: panel.getAttribute('aria-modal'),
        name:
          panel.getAttribute('aria-label') ??
          document.getElementById(panel.getAttribute('aria-labelledby') ?? '')?.textContent?.trim() ??
          '',
        focusInside: panel.contains(document.activeElement),
        bodyLocked: document.body.style.overflow === 'hidden',
      };
    }, DRAWER);
    check(
      'the drawer opens from the keyboard and locks page scroll',
      drawerSemantics.present && drawerSemantics.bodyLocked,
      drawerSemantics.present ? '' : 'no drawer panel found',
    );
    check(
      'the drawer announces itself as a modal dialog',
      drawerSemantics.role === 'dialog' &&
        drawerSemantics.modal === 'true' &&
        Boolean(drawerSemantics.name),
      `role=${drawerSemantics.role} aria-modal=${drawerSemantics.modal} name="${drawerSemantics.name}"`,
    );
    check('focus moves into the drawer when it opens', drawerSemantics.focusInside === true);

    const escaped = [];
    for (let i = 0; i < 22; i += 1) {
      await page.keyboard.press('Tab');
      const stop = await page.evaluate(FOCUS_PROBE);
      if (stop && !stop.inDrawer) escaped.push(`${stop.tag} "${stop.label}"`);
    }
    check(
      'focus stays inside the open drawer (22 tabs)',
      escaped.length === 0,
      escaped.slice(0, 3).join(' | '),
    );

    /* Scoped to the drawer and checked as a set. Safaris and About Us share the
       same disclosure mechanism, so a first-match selector no longer identifies
       the About Us panel this page exercises below. */
    const submenus = await page.evaluate((selector) => {
      const root = document.querySelector(selector);
      return [...(root?.querySelectorAll('button[aria-expanded]') ?? [])].map((button) => {
        const controls = button.getAttribute('aria-controls');
        return {
          label: button.textContent.replace(/\s+/g, ' ').trim(),
          expanded: button.getAttribute('aria-expanded'),
          controls,
          resolves: controls ? Boolean(document.getElementById(controls)) : false,
        };
      });
    }, DRAWER);
    check(
      /* Two parents became four in Phase 2 — Destinations, Experiences, Travel
         With Purpose and About Us. Asserted as an ordered set rather than a
         count, so a parent that loses its children (and silently becomes a leaf)
         fails here instead of passing a `length >= 2`. */
      'all four drawer submenu toggles start closed with resolving aria-controls',
      submenus.map((submenu) => submenu.label).join('|') === 'DESTINATIONS|EXPERIENCES|TRAVEL WITH PURPOSE|ABOUT US' &&
        submenus.every((submenu) => submenu.expanded === 'false' && submenu.resolves),
      submenus
        .map(
          (submenu) =>
            `${submenu.label}: expanded=${submenu.expanded} controls=${submenu.controls ?? '(absent)'} resolves=${submenu.resolves}`,
        )
        .join(' | '),
    );

    await page.getByRole('button', { name: 'ABOUT US', exact: true }).click();
    await page.waitForTimeout(450);
    const expandedPanel = await page.evaluate(({ selector, label }) => {
      const root = document.querySelector(selector);
      const button = [...(root?.querySelectorAll('button[aria-expanded]') ?? [])].find(
        (candidate) => candidate.textContent.replace(/\s+/g, ' ').trim() === label,
      );
      const id = button?.getAttribute('aria-controls');
      const panel = id ? document.getElementById(id) : null;
      return {
        expanded: button?.getAttribute('aria-expanded'),
        panelOnScreen: panel ? panel.getBoundingClientRect().left >= 0 : false,
      };
    }, { selector: DRAWER, label: 'ABOUT US' });
    check(
      'opening the submenu flips aria-expanded and slides its panel out',
      expandedPanel.expanded === 'true' && expandedPanel.panelOnScreen,
      `expanded=${expandedPanel.expanded} onScreen=${expandedPanel.panelOnScreen}`,
    );

    /* ================================= 7a. the current page, in the drawer */

    /**
     * Measured with the submenu **open**, because a state nobody can see is not
     * a state. The attribute half of this check does not need the panel out; the
     * "distinguishable from its siblings" half does.
     */
    const marked = await page.evaluate(() => {
      const current = [...document.querySelectorAll('a[aria-current="page"]')];
      const style = (el) => {
        const cs = getComputedStyle(el);
        const after = getComputedStyle(el, '::after');
        return [cs.color, cs.fontWeight, cs.textDecorationLine, after.width, after.backgroundColor].join('|');
      };
      /* **Every** marked link, each against its own siblings — not `current[0]`.
         Two surfaces mark the current page now, and the header's comes first in
         DOM order, so a first-only check silently became a check of the header
         while calling itself a check of the drawer. Proved by mutation: setting
         the drawer's current colour to white left it green. */
      const rows = current.map((el) => {
        const sibling = [...(el.closest('ul')?.querySelectorAll('a') ?? [])].find((a) => a !== el);
        return {
          label: el.textContent.trim(),
          surface: el.closest('[role="dialog"]') ? 'drawer' : el.closest('header') ? 'header' : 'page',
          distinguishable: sibling ? style(el) !== style(sibling) : null,
          currentStyle: style(el),
          siblingStyle: sibling ? style(sibling) : null,
        };
      });
      return {
        hrefs: current.map((a) => new URL(a.getAttribute('href'), location.href).pathname),
        labels: current.map((a) => a.textContent.trim()),
        rows,
        surfaces: [...new Set(rows.map((r) => r.surface))],
        undistinguished: rows.filter((r) => r.distinguishable !== true),
      };
    });
    const liveCurrent = currentPageHrefs();
    check(
      `the current page is marked aria-current="page" on the links pointing at it — the live site marks ${[...liveCurrent].join(', ')}`,
      marked.hrefs.length > 0 && marked.hrefs.every((h) => liveCurrent.has(h)),
      marked.hrefs.length ? marked.hrefs.join(', ') : 'nothing carries aria-current',
    );
    check(
      `the current nav item is visually distinguishable from its siblings, in all ${marked.surfaces.length} surfaces that mark it`,
      marked.rows.length > 0 &&
        marked.surfaces.includes('drawer') &&
        marked.surfaces.includes('header') &&
        marked.undistinguished.length === 0,
      marked.undistinguished.length
        ? marked.undistinguished
            .map((r) => `${r.surface} "${r.label}" ${r.currentStyle} vs ${r.siblingStyle}`)
            .join(' | ')
        : `${marked.surfaces.join(' + ')} — ${marked.rows.map((r) => `${r.surface}:${r.currentStyle.split('|')[0]}`).join(', ')}`,
    );

    /**
     * The open drawer, measured — including the colour the check above only
     * proved was *different*.
     *
     * "Distinguishable from its siblings" is satisfied by any change at all,
     * including one nobody can read. The drawer's two panels are flat dark
     * grounds, so the DOM probe resolves them and the current item's gold has a
     * real number: the level-2 ground is `brown`, where gold is 3.64:1 against
     * the 3:1 that 24px display type needs, and there is no margin left to spend
     * on a lighter ground. Nothing has measured this subtree open on a *page*
     * before — Phase 3 measured it on the gallery route, where the drawer is
     * mounted open and the page behind it is not this one.
     */
    const drawerPairings = await page.evaluate(CONTRAST_PROBE);
    const drawerFailures = drawerPairings.filter((p) => p.ratio < p.min);
    /* The gold run **of the current item**, by its label — not "any gold on the
       page". `CONTRAST_PROBE` walks the whole document, and this page has gold
       in the counter strip and the team monograms, so a bare colour filter is
       satisfied whether or not the drawer marks anything at all. The floor
       exists to prove the current item was measured; it has to name it. */
    const drawerCurrent = marked.rows.find((r) => r.surface === 'drawer')?.label ?? '';
    const goldRuns = drawerPairings.filter(
      (p) => p.colour === 'rgb(199, 140, 0)' && p.text === drawerCurrent,
    );
    check(
      `the open drawer's ${drawerPairings.length} text pairings all clear their threshold, current item included`,
      drawerPairings.length > 0 && drawerFailures.length === 0 && goldRuns.length > 0,
      drawerFailures.length
        ? drawerFailures.map((f) => `"${f.text}" ${f.ratio}:1 needs ${f.min}`).join(' | ')
        : goldRuns.length === 0
          ? 'no gold run resolved — the current item was measured by neither probe'
          : `current item at ${goldRuns.map((r) => `${r.ratio}:1`).join(', ')}`,
    );

    /**
     * The drawer at the size its own docblock claims — 24px display serif.
     *
     * It was 16px, on every page, since Phase 3. `NavDrawer` composes its item
     * class through `cn()`, so `text-h3` met `text-white` and `tailwind-merge`
     * dropped the size; the label still rendered, in the inherited body size, in
     * the right face and the right colour. **Phase 5 tabbed through this exact
     * component and passed**, because every question it asked — focus, trap,
     * restore, contrast — is answered the same way at either size.
     *
     * Measured against `--text-h3` from `globals.css` rather than against 24, so
     * a deliberate change to the scale moves the expectation with it and an
     * accidental one still fails.
     */
    /* Searched from the dialog **element**, not by composing a descendant
       selector onto `DRAWER`. `DRAWER` carries a comma, so `${DRAWER} a`
       expands to `[role=dialog][aria-modal=true], div[class*=z-[100005]] a` —
       the drawer div itself, plus anchors in the level-1 panel only. The first
       version of this check did exactly that, reported "9 items at 24px" and
       failed on a floor: the two level-2 links, which are the ones carrying the
       current-page colour, were never in it. Both levels are asserted below so
       the same silence cannot return. */
    const drawerType = await page.evaluate((selector) => {
      const panel = document.querySelector(selector);
      if (!panel) return [];
      return [...panel.querySelectorAll('a, button')]
        .filter((el) => el.textContent.trim() && String(el.className).includes('font-display'))
        .map((el) => ({
          text: el.textContent.trim().slice(0, 20),
          size: parseFloat(getComputedStyle(el).fontSize),
          level: el.closest('[id^="nav-submenu"]') ? 2 : 1,
        }));
    }, DRAWER);
    const wantH3 = scaleTokens.get('h3');
    const wrongSize = drawerType.filter((l) => Math.abs(l.size - wantH3) > 0.5);
    const levels = new Set(drawerType.map((l) => l.level));
    check(
      `the drawer's ${drawerType.length} nav items render at --text-h3 (${wantH3}px), not the inherited body size`,
      drawerType.length >= 11 && levels.has(1) && levels.has(2) && wrongSize.length === 0,
      wrongSize.length
        ? wrongSize.map((l) => `"${l.text}" ${l.size}px`).join(' | ')
        : `${drawerType.length} items at ${wantH3}px across levels ${[...levels].join(' + ')}`,
    );

    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
    const afterEscape = await page.evaluate(() => ({
      unlocked: document.body.style.overflow !== 'hidden',
      focusOnTrigger: document.activeElement?.getAttribute('aria-label') === 'Open menu',
      focused: document.activeElement?.tagName?.toLowerCase() ?? 'none',
    }));
    check('Escape closes the drawer and restores scroll', afterEscape.unlocked);
    check(
      'closing the drawer returns focus to the button that opened it',
      afterEscape.focusOnTrigger,
      `focus landed on <${afterEscape.focused}>`,
    );

    /* ================================================= 6. the enquiry modal */

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(300);
    const enquire = page.locator('header').getByRole('button', { name: 'PLAN MY JOURNEY' });
    await enquire.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);

    const modal = await page.evaluate(() => {
      const d = document.querySelector('dialog');
      return {
        open: Boolean(d?.open),
        labelled: Boolean(d?.getAttribute('aria-labelledby')),
        labelResolves: Boolean(document.getElementById(d?.getAttribute('aria-labelledby') ?? '')),
        focusInside: Boolean(d && d.contains(document.activeElement)),
        fields: d?.querySelectorAll('input, textarea').length ?? 0,
      };
    });
    check(
      'the enquiry modal opens from the keyboard, labelled and focused',
      modal.open && modal.labelled && modal.labelResolves && modal.focusInside,
      `open=${modal.open} labelled=${modal.labelResolves} focusInside=${modal.focusInside}`,
    );

    const escapedModal = [];
    for (let i = 0; i < 10; i += 1) {
      await page.keyboard.press('Tab');
      const stop = await page.evaluate(FOCUS_PROBE);
      if (stop && !stop.inDialog) escapedModal.push(`${stop.tag} "${stop.label}"`);
    }
    check(
      'focus stays inside the modal (10 tabs)',
      escapedModal.length === 0,
      escapedModal.slice(0, 3).join(' | '),
    );

    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    const afterModal = await page.evaluate(() => ({
      closed: !document.querySelector('dialog')?.open,
      focusOnTrigger: document.activeElement?.textContent?.trim() === 'PLAN MY JOURNEY',
      focused: document.activeElement?.textContent?.trim().slice(0, 24) ?? 'none',
    }));
    check('Escape closes the modal', afterModal.closed);
    check(
      'closing the modal returns focus to the CTA that opened it',
      afterModal.focusOnTrigger,
      `focus landed on "${afterModal.focused}"`,
    );

    /* ============================================ 8. contrast, on this page */

    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.waitForTimeout(400);
      const pairings = await page.evaluate(CONTRAST_PROBE);
      const failures = pairings.filter((p) => p.ratio < p.min);
      check(
        `rendered text contrast at ${width}px — ${pairings.length} pairings off the real page`,
        pairings.length > 0 && failures.length === 0,
        `${failures.length} below threshold`,
      );
      for (const f of failures) {
        console.log(
          `         "${f.text}" · ${f.colour} at ${f.size}px · ` +
            `${f.ratio}:1 needs ${f.min}${f.large ? ' (large)' : ''}`,
        );
      }
    }

    const report = (f) =>
      console.log(
        `         "${f.text}" · rgba(${f.rgba.join(',')}) at ${f.size}px · ` +
          `p5 ${f.ratio}:1 needs ${f.min} (worst pixel ${f.worst}:1)`,
      );

    /**
     * Text over photography, at both widths — and the two widths are not a
     * formality. Every one of these images is `object-cover`, so a 390px
     * viewport crops a *different region* of the same photograph: the banner's
     * scrim was derived in Phase 8 against a wide band of `image-30.jpg`, and
     * the tall crop shown at 390 contains sky the wide one does not.
     *
     * The gate asserts **which** runs were measured, not only that none failed.
     * "0 below threshold" is equally true of a working scrim and of a selector
     * that matched nothing — Phase 7's walker returned 23 strings where the
     * content held 26 and every check passed. `measureOverMedia` returns its
     * sampled runs for exactly this reason.
     */
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.waitForTimeout(400);

      const overMedia = await measureOverMedia(page);
      /* `data-over-media` with no value is JSX shorthand for `="true"`, which is
         what `SiteHeader`'s nav and `CtaBand` both carry. Named for the report
         only — the selector matches on the attribute, not on its value. */
      const zones = new Set(
        await page.evaluate(() =>
          [...document.querySelectorAll('[data-over-media]')]
            .filter((el) => el.getClientRects().length > 0)
            .map((el) => {
              const value = el.getAttribute('data-over-media');
              return value && value !== 'true' ? value : `(${el.tagName.toLowerCase()})`;
            }),
        ),
      );

      check(
        `contrast over photography at ${width}px — ${overMedia.measured} runs in ${overMedia.sections} declared subtrees, 5th percentile`,
        overMedia.measured >= 4 && overMedia.failures.length === 0,
        `${overMedia.failures.length} below threshold`,
      );
      overMedia.failures.forEach(report);

      /* The banner, both Vision/Mission panels and the CTA band all declare
         themselves as sitting on photography. Each must actually contribute a
         run, or the check above is measuring three sections and reporting four. */
      const wanted = ['banner', 'vision', 'mission'].filter((z) => zones.has(z));
      const bannerRuns = overMedia.runs.filter((r) => r.text.includes('About Us'));
      const ctaRuns = overMedia.runs.filter((r) => /Help me plan|Contact Us|ready to embark/.test(r.text));
      const vmRuns = overMedia.runs.filter((r) => /leading provider|unforgettable and personalized|Vision|Mission/.test(r.text));
      check(
        `over-photography coverage at ${width}px — the banner h1, both Vision/Mission panels and the CTA band were each sampled`,
        bannerRuns.length > 0 && vmRuns.length >= 4 && ctaRuns.length > 0 && wanted.length === 3,
        `banner ${bannerRuns.length} · vision/mission ${vmRuns.length} · cta ${ctaRuns.length} · zones ${[...zones].join(',')}`,
      );

      /**
       * The nav labels, and only at the widths where they exist.
       *
       * `PageBanner`'s docblock says its scrim floor (0.51) is set by these seven
       * 12px labels rather than by its own `h1` (0.32), because decision D
       * leaves the header transparent and this is the first section on the page.
       * That is a derivation. This is the measurement, on the assembled page,
       * against the photograph the page actually ships — which is not the one
       * Phase 5 measured the same labels against.
       */
      if (width >= 1241) {
        const navRuns = overMedia.runs.filter(
          (run) => run.inHeader && TOP_LEVEL_NAV_LABELS.has(run.text.toUpperCase()),
        );
        const measuredNavLabels = new Set(navRuns.map((run) => run.text.toUpperCase()));
        const missingNavLabels = [...TOP_LEVEL_NAV_LABELS].filter(
          (label) => !measuredNavLabels.has(label),
        );
        const navFailures = navRuns.filter((r) => r.ratio < r.min);
        check(
          `the header nav's 12px labels over the banner photograph — ${navRuns.length} sampled, worst p5 ${navRuns.length ? Math.min(...navRuns.map((r) => r.ratio)) : 'n/a'}:1`,
          navRuns.length === sharedHeader.nav.length && navFailures.length === 0,
          navFailures.map((r) => `"${r.text}" ${r.ratio}:1`).join(' | ') ||
            (navRuns.length !== sharedHeader.nav.length
              ? `${navRuns.length}/${sharedHeader.nav.length} shared labels were measured; missing ${missingNavLabels.join(', ') || '(none)'}; sampled ${navRuns.map((run) => run.text).join(', ')}`
              : ''),
        );
        navFailures.forEach(report);
      }
    }

    /* ==================================================== 9. the counters */

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.reload({ waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(600);

    const truths = await page.evaluate(
      (selector) =>
        [...document.querySelectorAll(`${selector} .sr-only`)].map((s) => s.textContent.trim()),
      COUNTERS,
    );

    /**
     * Before the strip is scrolled to, the client has already taken over and
     * zeroed the numerals — `setProgress(0)` runs on mount, the
     * `IntersectionObserver` only starts the clock. So this is the check that
     * the count-up is really gated on visibility rather than on load: if it
     * fired on mount, the numbers below the fold would already have arrived.
     */
    const atTop = await page.evaluate(NUMERALS, COUNTERS);
    check(
      'counters — below the fold the numerals sit at zero, so the count-up waits for the strip to be seen',
      atTop.length === 4 && atTop.every((n) => /^0\+?$/.test(n)),
      atTop.join(', '),
    );

    /* Scroll it into view and watch. Sampled rather than waited out: a check
       that only compares the end state cannot tell a count-up from a component
       that renders its final value and never animates at all. */
    await page.evaluate(
      (selector) =>
        document.querySelector(selector)?.scrollIntoView({ block: 'center', behavior: 'instant' }),
      COUNTERS,
    );

    const frames = [];
    for (let i = 0; i < 16; i += 1) {
      frames.push(await page.evaluate(NUMERALS, COUNTERS));
      await page.waitForTimeout(100);
    }
    await page.waitForTimeout(600);
    const settled = await page.evaluate(NUMERALS, COUNTERS);

    /* The third counter is 60+, the largest, so it has the most intermediate
       states to show. Read as numbers, since the suffix is part of the text. */
    const series = frames.map((f) => parseInt(f[2] ?? '0', 10));
    const distinct = new Set(series).size;
    const monotonic = series.every((v, i) => i === 0 || v >= series[i - 1]);
    check(
      `counters — the figures count up on scroll (${distinct} distinct values across 1.6s, monotonic)`,
      distinct >= 3 && monotonic,
      series.join(' → '),
    );
    check(
      'counters — the count settles on the true figures',
      settled.length === 4 && settled.join('|') === truths.join('|'),
      `${settled.join(', ')} vs ${truths.join(', ')}`,
    );

    /* The animating numeral is `aria-hidden` with the truth beside it in an
       `sr-only` span: a reader landing mid-count must never be read a number
       that is false. */
    const srShape = await page.evaluate((selector) => {
      const cells = [...document.querySelectorAll(`${selector} li`)];
      return cells.map((li) => ({
        hidden: Boolean(li.querySelector('span[aria-hidden]')),
        sr: li.querySelector('.sr-only')?.textContent.trim() ?? null,
      }));
    }, COUNTERS);
    check(
      'counters — every animating numeral is aria-hidden with the true figure beside it',
      srShape.length === 4 && srShape.every((c) => c.hidden && c.sr),
      JSON.stringify(srShape),
    );

    /**
     * The counters at both of their sizes — and the small one is the point.
     *
     * `CounterStrip` sets `text-h2-sm tablet:text-h2` through `cn()` alongside a
     * colour. `tailwind-merge` dropped the **base** token and kept the variant,
     * because a `tablet:` class is its own group: above 769px the numerals were
     * 48px and correct, below it they were 16px — body text where the section's
     * entire subject is a number. Every check in section 9 above passed
     * throughout, since a numeral counts up identically at any size.
     *
     * So this measures at 390 as well as 1440. A single-width type assertion
     * here would have been green while the mobile layout was broken, which is
     * the responsive-sweep lesson arriving inside a component.
     */
    for (const [width, token] of [
      [1440, 'h2'],
      [390, 'h2-sm'],
    ]) {
      await page.setViewportSize({ width, height: 900 });
      await page.reload({ waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      const seen = await page.evaluate((selector) => {
        const cells = [...document.querySelectorAll(`${selector} li`)];
        return cells.map((li) => {
          const numeral = li.querySelector('span[aria-hidden]');
          /* The **second** paragraph. The numeral lives in a `<p>` of its own —
             Phase 8 put it there and then had to add the `opsz` escape hatch by
             hand — so `querySelector('p')` returns the figure, and a label check
             written that way compares the numeral against itself. */
          const label = li.querySelectorAll('p')[1];
          return {
            numeral: numeral ? parseFloat(getComputedStyle(numeral).fontSize) : null,
            label: label ? parseFloat(getComputedStyle(label).fontSize) : null,
            labelText: label ? label.textContent.trim().slice(0, 20) : null,
          };
        });
      }, COUNTERS);
      const wantNumeral = scaleTokens.get(token);
      const wantLabel = scaleTokens.get('small');
      const bad = seen.filter(
        (c) =>
          c.numeral === null ||
          Math.abs(c.numeral - wantNumeral) > 0.5 ||
          c.label === null ||
          Math.abs(c.label - wantLabel) > 0.5,
      );
      check(
        `counters at ${width}px — numerals at --text-${token} (${wantNumeral}px), labels at --text-small (${wantLabel}px)`,
        seen.length === 4 && bad.length === 0,
        bad.length ? JSON.stringify(bad) : `4 cells at ${wantNumeral}px / ${wantLabel}px`,
      );
    }

    /* ============================================ 10. behaviour on the page */

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.reload({ waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(400);
    const headerTop = await page.evaluate(
      () => getComputedStyle(document.querySelector('header')).backgroundColor,
    );
    await page.evaluate(() => window.scrollTo({ top: 600, behavior: 'instant' }));
    await page.waitForTimeout(500);
    const headerScrolled = await page.evaluate(
      () => getComputedStyle(document.querySelector('header')).backgroundColor,
    );
    check(
      'scroll — the header goes transparent to slate #242B30 (decision D)',
      headerTop === 'rgba(0, 0, 0, 0)' && headerScrolled === 'rgb(36, 43, 48)',
      `${headerTop} -> ${headerScrolled}`,
    );

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(300);

    /* Hover has to *do* something. Every target is pinned to something visible
       at 1440 — `.first()` on a bare `header button` resolves to the `nav:hidden`
       hamburger, and Playwright then waits 30s for an element that will never be
       visible. */
    const HOVERS = [
      ['header nav a:visible', 'nav link'],
      ['header button:visible', 'header CTA'],
      ['main a[href]:visible', 'CTA band button'],
      ['footer a[href^="mailto"]:visible', 'footer contact link'],
    ];
    const inert = [];
    for (const [selector, name] of HOVERS) {
      const target = page.locator(selector).first();
      if ((await target.count()) === 0) {
        inert.push(`${name}: no visible match`);
        continue;
      }
      const snapshot = () =>
        target.evaluate((el) => {
          const cs = getComputedStyle(el);
          const after = getComputedStyle(el, '::after');
          return [cs.color, cs.backgroundColor, cs.borderColor, cs.opacity, cs.transform, after.width].join('|');
        });
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await target.scrollIntoViewIfNeeded().catch(() => {});
      const before = await snapshot();
      await target.hover();
      await page.waitForTimeout(450);
      const after = await snapshot();
      if (before === after) inert.push(`${name}: ${before}`);
      await page.mouse.move(0, 0);
      await page.waitForTimeout(200);
    }
    check(
      `hover — ${HOVERS.length} sampled affordances all give feedback`,
      inert.length === 0,
      inert.join(' | '),
    );

    const newsletterResidue = await page.evaluate(() => ({
      sections: document.querySelectorAll('[data-home-section="newsletter"]').length,
      forms: document.querySelectorAll('main form').length,
      copy: /newsletter|subscribe/i.test(document.querySelector('main')?.innerText ?? ''),
    }));
    check(
      'the homepage renders no newsletter section, form, or copy',
      newsletterResidue.sections === 0 &&
        newsletterResidue.forms === 0 &&
        newsletterResidue.copy === false,
      JSON.stringify(newsletterResidue),
    );

    /* ================================================== 9b. reduced motion */

    /**
     * `prefers-reduced-motion` stops the count outright — not slower, off. The
     * numerals must read the true figures at every moment, including the moment
     * the strip comes into view, which is precisely when the observer would
     * otherwise fire.
     */
    const reduced = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    });
    const reducedPage = await reduced.newPage();
    await reducedPage.goto(`${BASE}${PATH}`, { waitUntil: 'networkidle' });
    await reducedPage.waitForTimeout(500);

    const reducedSamples = [await reducedPage.evaluate(NUMERALS, COUNTERS)];
    await reducedPage.evaluate(
      (selector) =>
        document.querySelector(selector)?.scrollIntoView({ block: 'center', behavior: 'instant' }),
      COUNTERS,
    );
    for (let i = 0; i < 8; i += 1) {
      reducedSamples.push(await reducedPage.evaluate(NUMERALS, COUNTERS));
      await reducedPage.waitForTimeout(120);
    }
    const drifted = reducedSamples.filter((s) => s.join('|') !== truths.join('|'));
    check(
      `reduced motion — the counters never leave their true figures (${reducedSamples.length} samples, before and after the strip comes into view)`,
      drifted.length === 0,
      drifted.slice(0, 3).map((s) => s.join(', ')).join(' | '),
    );

    /* Nothing else on this page animates on its own — no hero, no carousel — so
       the assertion is that nothing acquired one. */
    const animating = await reducedPage.evaluate(() =>
      [...document.querySelectorAll('*')]
        .filter((el) => {
          const name = getComputedStyle(el).animationName;
          return name && name !== 'none';
        })
        .map((el) => `${el.tagName.toLowerCase()}.${el.className}`.slice(0, 60)),
    );
    check(
      'reduced motion — no element is running a CSS animation',
      animating.length === 0,
      animating.slice(0, 3).join(' | '),
    );
    await reduced.close();

    /* ====================================================== 11. the network */

    check('no third-party requests', thirdParty.length === 0, thirdParty.slice(0, 5).join(' | '));
    check(
      'no failed or 4xx/5xx requests',
      failedRequests.length === 0,
      failedRequests.slice(0, 5).join(' | '),
    );

    /* ============================================================ reference */

    await page.setViewportSize({ width: 390, height: 844 });
    /* `behavior: 'instant'` because `html` is `scroll-behavior: smooth` and a
       bare `scrollTo` animates: the sweep would chase the page without reaching
       the bottom, and the screenshot would show unloaded lazy images. */
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) {
        window.scrollTo({ top: y, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(400);
    await page.screenshot({
      path: 'docs/design-references/terratanganyikasafaris.com/phase10-about-390.png',
      fullPage: true,
      animations: 'disabled',
    });

    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }

  const failed = results.filter((r) => !r.pass);
  console.log('');
  if (failed.length) {
    console.error(`PHASE 10 GATE: FAIL — ${failed.length}/${results.length} checks failed`);
    for (const f of failed) console.error(`  · ${f.name}${f.detail ? ` — ${f.detail}` : ''}`);
    process.exit(1);
  }
  console.log(`PHASE 10 GATE: PASS — ${results.length} checks`);
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
