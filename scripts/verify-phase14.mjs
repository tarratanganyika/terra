#!/usr/bin/env node
/**
 * Phase 14 gate: `/faqs/` is assembled, complete and reachable.
 *
 * Phase 13 measured the components in the gallery. This measures the **page**:
 * every string the live site renders is on it, every image decodes, every link
 * resolves, and the route answers at the URL the nav has been pointing at since
 * Phase 4.
 *
 * Four things this gate does that a naive one would not:
 *
 *   1. **Expected strings are derived from `raw/faqs/content.json` at run time.**
 *      Comparing the page against `src/content/faqs.ts` would only prove React
 *      works — the module and the page would agree while both drifted from the
 *      live site. Phase 12 asserts the module against the extraction; this
 *      asserts the rendered page against the same file, independently.
 *   2. **The hidden-container set is derived from `dom.html` at run time**, not
 *      inherited. The extraction's `renders` flag is per *top-level section*,
 *      and the extractor un-hides disabled containers to read them — so a
 *      hidden container nested inside a rendering one is indistinguishable from
 *      content. Phase 9 found this the hard way and the homepage gate still
 *      passes over it by coincidence.
 *   3. **Page identity is asserted on something this page alone has.** Shared
 *      CTA and footer copy cannot distinguish this route, so the gate uses the
 *      FAQ heading and accordion.
 *   4. **Images are checked after scrolling the page through.** Every photograph
 *      below the banner is `loading="lazy"`; `naturalWidth > 0` measured at the
 *      top of a long page reports on images the browser has not been asked for.
 *
 * Usage: node scripts/verify-phase14.mjs   (run `npm run build` first)
 */
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { loadContentModule } from './lib/load-content.mjs';
import { rawDir } from './lib/paths.mjs';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3123;
const BASE = `http://127.0.0.1:${PORT}`;
const PATH = '/faqs/';
const RESEARCH = rawDir('faqs');

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

/**
 * Every widget id inside a container the live site hides at all three
 * breakpoints. Derived from `dom.html`, per the Phase 9 operating note — see
 * `verify-phase9.mjs` for why the extraction cannot answer this itself.
 */
function hiddenWidgetIds() {
  const html = readFileSync(`${RESEARCH}/dom.html`, 'utf8');
  const ids = new Set();
  const containers = [
    ...html.matchAll(/<div[^>]*class="([^"]*)"[^>]*data-id="([^"]+)"[^>]*>/g),
  ].filter(([, cls]) =>
    ['desktop', 'tablet', 'mobile'].every((bp) => cls.includes(`elementor-hidden-${bp}`)),
  );
  for (const match of containers) {
    let depth = 0;
    const i = match.index;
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
 * Strings the live site hides but this design deliberately revives — the same
 * two the About page revives, moved into the nav drawer in Phase 3. Excluded
 * from the derived required set (the live site does not show them), so they are
 * asserted by name here instead; without this the exclusion would quietly drop
 * two real strings from the gate's coverage.
 */
const REVIVED = ['+39 371 176 4350', 'info@terratanganyikasafaris.com'];

/** Internal destinations this build still does not ship. See `verify-phase9`.
 * Approved shared-nav leaves are folded in so future routes remain explicit
 * 404 pins until their pages land instead of being mistaken for shipped pages. */
const { header: sharedHeader } = await loadContentModule('site');
/* Routes this build actually ships, so they are not pinned as future 404s.
   `/cultural/` joins the list in Phase 2: it landed from another branch of work
   and the new `EXPERIENCES` submenu links to it, so deriving the pins from the
   nav without excluding it made this gate report a stale pin — which is exactly
   what the de-tautologised pin is for, working as intended. */
const SHIPPED_NAV_PATHS = new Set(['/', '/terra-tanganyika/', '/faqs/', '/cultural/']);
const futureNavPaths = sharedHeader.nav
  .flatMap((item) =>
    item.children?.length
      ? item.children.map((child) => child.href).filter(Boolean)
      : item.href
        ? [item.href]
        : [],
  )
  .filter((href) => !SHIPPED_NAV_PATHS.has(href));
const NOT_BUILT_YET = new Set([
  '/wildlife/',
  '/mt-trekking/',
  '/zanzibar/',
  '/articles/',
  '/gallery/',
  '/contacts/',
  ...futureNavPaths,
]);

/** Decision L strips these; the page must not render them. */
const ORDINAL = /^\d+\.\s+/;

const main = async () => {
  const raw = JSON.parse(await readFile(`${RESEARCH}/content.json`, 'utf8'));
  const widgets = [raw.header, ...raw.sections, raw.footer]
    .filter(Boolean)
    .flatMap((s) => s.widgets ?? []);

  const server = await startStaticServer(PORT);
  const browser = await chromium.launch();
  const thirdParty = [];

  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    page.on('request', (r) => {
      const url = new URL(r.url());
      if (url.hostname !== '127.0.0.1' && url.hostname !== 'localhost') thirdParty.push(r.url());
    });
    const failedRequests = [];
    page.on('response', (r) => {
      if (r.status() >= 400) failedRequests.push(`${r.status()} ${r.url()}`);
    });

    /* ------------------------------------------------ 1. the route answers */

    /* With the trailing slash, deliberately. Phase 9's 404 came from exactly
       this: `/terra-tanganyika` without the slash is a different path against a
       static export, and `trailingSlash: true` is what makes the slashed form
       the one that exists. */
    const withSlash = await fetch(`${BASE}${PATH}`);
    check(`the route answers 200 at "${PATH}" — the form every link uses`, withSlash.status === 200, `${withSlash.status}`);

    const response = await page.goto(`${BASE}${PATH}`, { waitUntil: 'networkidle' });
    check('the page loads without an error status', response.status() === 200, `${response.status()}`);

    /* ------------------------------------------ 2. it is *this* page */

    /**
     * Three of the six sections are shared copy, and two of them are the same
     * Elementor ids as the homepage's. So identity is asserted on the `h1`,
     * which no other page in this build has, plus the accordion, which nothing
     * else renders.
     */
    const h1s = await page.locator('main h1').allTextContents();
    check(
      'page identity — exactly one h1, and it reads "FAQs"',
      h1s.length === 1 && h1s[0].trim() === 'FAQs',
      h1s.join(' | '),
    );
    /**
     * Scoped to `h3 > button`, not to every `button[aria-controls]` on the page.
     * The header and drawer each render both shared navigation disclosures too,
     * so an unscoped selector includes four chrome controls. The exact total is
     * content-dependent and not the FAQ structure this assertion cares about.
     * The heading wrapper is also the structural claim worth making: these are
     * an outline, the chrome's two are not.
     */
    const accordionCount = await page.locator('h3 > button[aria-controls]').count();
    const chromeDisclosures = await page.locator('button[aria-controls]').count();
    check(
      'page identity — 16 disclosures inside headings, which no other page in this build has',
      accordionCount === 16,
      `${accordionCount} in h3, ${chromeDisclosures} disclosures on the page in total`,
    );

    /* ------------------------------------------- 3. every string is present */

    const bodyText = await page.evaluate(() => document.body.textContent.replace(/\s+/g, ' '));

    /**
     * Every copy string the live site renders, from the extraction, minus what
     * sits inside a hidden container and minus the departures this build makes
     * on purpose.
     */
    const required = [];
    const push = (v, eid) => {
      if (typeof v === 'string' && v.trim() && !HIDDEN.has(eid)) required.push({ text: v, eid });
    };
    for (const w of widgets) {
      if (HIDDEN.has(w.eid)) continue;
      push(w.textSource ?? w.text, w.eid);
      push(w.titleSource ?? w.title, w.eid);
      push(w.descriptionSource ?? w.description, w.eid);
      for (const p of w.paragraphs ?? []) push(p, w.eid);
      for (const f of w.fields ?? []) push(f.placeholder ?? f.label, w.eid);
      push(w.submitText, w.eid);
      /* The accordion's questions, with decision L's strip applied — the page
         renders the index separately, so the digits must not be in the copy. */
      for (const item of w.items ?? []) {
        if (item.question) push(item.question.replace(ORDINAL, ''), w.eid);
      }
    }

    /**
     * The departures, each named with the decision behind it. Anything else
     * missing from the page is a dropped section, not a decision.
     */
    const DEPARTURES = new Map([
      ['Safari Questions that we mostly reeceive', 'fixed to "receive" — precedent of decisions F and H'],
      ['Copyright © 2024 Terra Tanganyika, All rights reserved.', 'decision F — the build ships 2026'],
      ['Enquire', 'Phase 2 — the header CTA is relabelled `PLAN MY JOURNEY`; one verb for one action, and the modal it opens is unchanged (popup 842)'],
      ['Subscribe to Our Newsletter for the Latest Safaris Updates and Offers', 'Phase 8 — the newsletter is removed site-wide'],
      ['Enter Your Email Address', 'Phase 8 — the newsletter is removed site-wide'],
      ['Subscribe', 'Phase 8 — the newsletter is removed site-wide'],
    ]);

    const missing = required.filter(
      (r) => !DEPARTURES.has(r.text) && !bodyText.includes(r.text.replace(/\s+/g, ' ')),
    );
    check(
      `content — all ${required.length} rendered strings from the extraction are on the page`,
      missing.length === 0,
      missing.slice(0, 4).map((m) => `${m.eid}: ${JSON.stringify(m.text.slice(0, 50))}`).join(' | '),
    );
    /* A floor: "0 missing" is also what an empty required set reports. */
    check(
      'content — the required set is large enough to be a measurement',
      required.length >= 40,
      `${required.length} strings derived from the extraction`,
    );

    /* Both directions on every departure, as everywhere else in this build. */
    for (const [text, why] of DEPARTURES) {
      check(
        `departure — "${text.slice(0, 42)}…" is not on the page (${why})`,
        !bodyText.includes(text),
        '',
      );
    }
    const stripped = await page
      .locator('button[aria-controls] > span:nth-child(2)')
      .allTextContents();
    check(
      'decision L — no rendered question carries an ordinal',
      stripped.length === 16 && !stripped.some((t) => ORDINAL.test(t.trim())),
      stripped.filter((t) => ORDINAL.test(t.trim())).join(' | '),
    );

    check(
      `chrome — the ${REVIVED.length} contact details this design revives from the hidden strip are on the page`,
      REVIVED.every((t) => bodyText.includes(t)),
      REVIVED.filter((t) => !bodyText.includes(t)).join(' | '),
    );
    check(
      'hidden containers — the derived set is non-empty, so the exclusion is real',
      HIDDEN.size > 0,
      `${HIDDEN.size} widget ids inside containers the live site hides at every breakpoint`,
    );

    /* --------------------------------------- 4. no strings in the route file */

    /* The route is a layout, not a document. Every string on it comes from
       `src/content/faqs.ts`; a literal here is copy that no verbatim gate sees. */
    const routeSrc = readFileSync('src/app/faqs/page.tsx', 'utf8');
    /* Comments stripped first. The first version scanned the raw source and
       reported three "literals" that were all prose inside this file's own
       docblock — a check that fails on its own explanation is not a check. */
    const routeCode = routeSrc
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '');
    const literals = [...routeCode.matchAll(/['"`]([^'"`\n]{12,})['"`]/g)]
      .map((m) => m[1])
      .filter(
        (v) =>
          !v.startsWith('@/') &&
          !v.startsWith('./') &&
          !v.startsWith('next') &&
          !/^[a-z-]+$/.test(v),
      );
    /* `metadata` is the one place a route legitimately holds strings: a title
       and a description are page-level, not section copy, and the original has
       neither to carry. Named so the exemption is visible. */
    const metadataBlock = routeCode.slice(
      routeCode.indexOf('export const metadata'),
      routeCode.indexOf('export default'),
    );
    const outsideMetadata = literals.filter((v) => !metadataBlock.includes(v));

    /**
     * ⚠ **Quoted literals are not how copy gets into a route file.** The first
     * version of this check only scanned for strings in quotes, and a mutation
     * that added a bare `<p>Frequently asked questions about safaris</p>` to the
     * JSX **passed** — which is the more likely mistake by some distance, and
     * the one a reviewer skimming a diff would also miss.
     *
     * So the JSX body is scanned for text children too: anything between `>` and
     * `<` that holds two or more consecutive letters and is not an expression.
     */
    const jsxBody = routeCode.slice(routeCode.indexOf('export default'));
    const jsxText = [...jsxBody.matchAll(/>([^<>{}]*[A-Za-z]{2,}[^<>{}]*)</g)]
      .map((m) => m[1].trim())
      .filter(Boolean);

    check(
      'the route file holds no copy outside `metadata` — neither quoted nor as JSX text',
      outsideMetadata.length === 0 && jsxText.length === 0,
      [
        ...outsideMetadata.map((v) => `literal ${JSON.stringify(v.slice(0, 40))}`),
        ...jsxText.map((v) => `JSX text ${JSON.stringify(v.slice(0, 40))}`),
      ]
        .slice(0, 3)
        .join(' | '),
    );

    /* ------------------------------------------------------- 5. the images */

    /* Scrolled through first. Everything below the banner is `loading="lazy"`,
       so measuring at the top of the page reports on images the browser was
       never asked for — and reports them as broken. */
    await page.evaluate(async () => {
      const step = window.innerHeight;
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(600);

    const imgs = await page.evaluate(() =>
      [...document.querySelectorAll('img')].map((i) => ({
        src: i.getAttribute('src'),
        alt: i.getAttribute('alt'),
        loaded: i.complete && i.naturalWidth > 0,
      })),
    );
    check(
      `images — all ${imgs.length} decode after the page is scrolled through`,
      imgs.length > 0 && imgs.every((i) => i.loaded),
      imgs.filter((i) => !i.loaded).map((i) => i.src).join(' | '),
    );
    check(
      'images — every img carries an alt attribute',
      imgs.every((i) => i.alt !== null),
      `${imgs.filter((i) => i.alt === null).length} without`,
    );

    /* ------------------------------------------------------- 6. the links */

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

    /* The same de-tautologised pin Phase 14 fixed in `verify-phase9.mjs`: each
       pinned destination is *requested*, so a page landing forces an edit here
       rather than passing silently. */
    const stalePins = [];
    for (const href of NOT_BUILT_YET) {
      if ((await fetch(`${BASE}${href}`)).status === 200) stalePins.push(href);
    }
    check(
      `links — all ${NOT_BUILT_YET.size} pinned destinations really do 404`,
      stalePins.length === 0,
      stalePins.length ? `NOW RESOLVING, un-pin them: ${stalePins.join(', ')}` : '',
    );

    /* The nav's own link to this page, in the slashed form. */
    check(
      'links — the nav points at this page, and the href is the slashed form',
      hrefs.includes(PATH),
      hrefs.filter((h) => h.includes('faq')).join(', ') || 'no /faqs/ link found',
    );

    /* ------------------------------------------------- 7. the network */

    check('no third-party requests', thirdParty.length === 0, thirdParty.slice(0, 5).join(' | '));
    check('no failed or 4xx/5xx requests', failedRequests.length === 0, failedRequests.slice(0, 5).join(' | '));

    /* ------------------------------------------------- 8. no overflow */

    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(300);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      check(`no horizontal overflow at ${width}px`, overflow <= 1, `${overflow}px past the viewport`);
    }
  } finally {
    await browser.close();
    await server.close();
  }

  const failed = results.filter((r) => !r.pass);
  console.log(
    `\nPHASE 14 GATE: ${failed.length ? `FAIL — ${failed.length}/${results.length} checks failed` : `PASS — ${results.length} checks`}`,
  );
  process.exit(failed.length ? 1 : 0);
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
