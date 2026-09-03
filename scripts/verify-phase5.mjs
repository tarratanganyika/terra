#!/usr/bin/env node
/**
 * Phase 5 gate — QA. Drives the built homepage (`/`) with Playwright and asks
 * whether the assembled page is *operable*, which is the one question the first
 * four phases never put to it.
 *
 * Phase 3 proved each component works on the `/components` gallery. Phase 4
 * proved the page says the right words. Both are necessary and neither asks
 * whether someone can use the page with a keyboard, or whether a breakpoint
 * fires at the width it claims to. Three subjects here are structurally new:
 *
 *   - focus management, which lives in `SiteChrome`'s page-level state and so
 *     could not exist on the gallery route
 *   - heading hierarchy and landmarks, which are properties of the assembled
 *     document rather than of any component
 *   - breakpoint **edges**. Every earlier sweep sampled 390 / 768 / 1440 — the
 *     middle of three bands. Not one of them sits within 100px of a declared
 *     breakpoint, so a rule firing 50px early was invisible to all of them.
 *
 * Checks:
 *    1. responsive — 11 widths, each measured breakpoint visited at n-1 and n:
 *       the type ladder, header height, nav mode, cards per view, § 3's stack
 *       and its card row, and no horizontal overflow at any of them
 *    2. document semantics — lang, landmarks, one h1, no skipped heading levels
 *    3. keyboard — tab order follows DOM order and every stop is visibly focused
 *    4. accessible names on every interactive element
 *    5. the nav drawer — opens from the keyboard, announces itself as a dialog,
 *       traps focus, closes on Escape, returns focus to its trigger
 *    6. the enquiry modal — the same four, from the native `<dialog>`
 *    7. the carousels — focusable track, arrow-key paging, named controls,
 *       edge disabling, `aria-current` on the dots
 *    8. contrast re-audit on the real page, at 1440 and 390
 *    9. behaviour — header on scroll, the hero holding still,
 *       hover feedback, every link's destination, forms that do not navigate
 *   10. reduced motion is honoured
 *
 * Usage: node scripts/verify-phase5.mjs   (run `npm run build` first)
 *
 * ⚠ Run it alone. Phase 4 lost 28 minutes to a hang that turned out to be
 * chromium being OOM-killed under WSL2 while `sharp` decoded screenshots beside
 * it, with Playwright then awaiting a promise that could never settle.
 */
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { CONTRAST_PROBE, measureOverMedia } from './lib/contrast-probe.mjs';
import { loadContentModule } from './lib/load-content.mjs';
import { withServer } from './lib/server.mjs';
import { rawDir } from './lib/paths.mjs';

const PORT = 3115;
const RESEARCH = rawDir();
const ORIGIN = 'https://terratanganyikasafaris.com';
const { header: sharedHeader } = await loadContentModule('site');
const SHARED_NAV_PATHS = new Set(
  sharedHeader.nav.flatMap((item) =>
    item.children?.length
      ? item.children.map((child) => child.href).filter(Boolean)
      : item.href
        ? [item.href]
        : [],
  ),
);

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

/* -------------------------------------------------------------------------- */
/* What the design system says should happen, derived rather than tabulated    */
/* -------------------------------------------------------------------------- */

/**
 * The four breakpoints from `globals.css`, each visited at `n-1` and `n`. 1024 and
 * 1440 are in the list only because they are the widths every earlier sweep used,
 * so a regression there stays visible.
 */
const WIDTHS = [390, 540, 541, 768, 769, 1024, 1240, 1241, 1440, 1799, 1800];

/** `html { font-size: 120% }` at and above 1800px carries the rem display scale.
    Body, small and label are pinned in px above 1800 and do not ride it. */
const scale = (w) => (w >= 1800 ? 1.2 : 1);

/** h1: 52 (<=540) -> 60 (541-768) -> 72 (>=769). h2: 40 (<=768) -> 52 (>=769). */
const expected = (w) => ({
  /* The editorial scale (homepage refinement Phase 2), not the original's.
     The small steps sit below the brief's bands on purpose: 64px h1 clips real
     words in the 351px container a 390px viewport gives. See globals.css. */
  h1: (w <= 540 ? 52 : w <= 768 ? 60 : 72) * scale(w),
  h2: (w <= 768 ? 40 : 52) * scale(w),
  /* `h-[60px] nav:h-[77px]` — arbitrary px, so the 1800px root scale does not
     reach it. */
  header: w >= 1241 ? 77 : 60,
  navInline: w >= 1241,
  /* Was `perView` off `CarouselItem`'s `basis-full tablet:basis-1/2
     nav:basis-1/3`. Phase 6 of the editorial refinement replaced the itinerary
     carousel with `JourneyGallery`, so the same ladder is now read off a plain
     grid: `grid-cols-1 phone:grid-cols-2 nav:grid-cols-3`. The property is
     unchanged — how many journeys a reader sees at once — and it is now a fact
     about the layout rather than about a scroll position. */
  journeyColumns: w >= 1241 ? 3 : w >= 541 ? 2 : 1,
  /**
   * **The subject moved in Phase 4, and moved to a stronger one.**
   *
   * This measured `#welcome`, the live site's § 3, which is `layout: 'stacked'`
   * — copy, then image, then cards, each spanning the container. It never split
   * at any width, so the expectation was the constant `false`: a two-column
   * assertion that could not distinguish a working breakpoint from a missing
   * one. The welcome block is gone, replaced by the manifesto, and the probe
   * now measures `#beyond-the-iconic` — the same component in its **other**
   * shape, `layout: 'split'`, which does put the image beside the copy at
   * `tablet:`. So the value is no longer constant and the check finally proves
   * the breakpoint fires where it claims to.
   */
  twoColumn: w >= 769,
  /* And the card row is now `ChapterMosaic`'s first row, which has **one**
     breakpoint rather than the destination grid's two — `grid-cols-2` becomes
     `nav:grid-cols-12` at 1241, which `WIDTHS` straddles at 1240/1241.

     The values changed direction as well as position. Under `grid-cols-1
     phone:grid-cols-2 nav:grid-cols-4` the first row went 1 -> 2 -> 4 with the
     viewport. A mosaic's first row is not "how many fit": below `nav` it is The
     North alone across both columns, and above it The North beside The South.
     So the ladder is 1 -> 2, and the *wide* end is the small number. */
  chapterRowOne: w <= 1240 ? 1 : 2,
  /* The header's phone number is `hidden wide:flex`. */
  headerContacts: w >= 1800,
});

/** Every destination the live site links to, as paths. The gate derives them
 *  from the extraction so a typo in `home.ts` cannot pass by being plausible. */
const linkTargets = () => {
  const content = JSON.parse(readFileSync(`${RESEARCH}/content.json`, 'utf8'));
  const paths = new Set(['/']);
  const tels = new Set();
  const mails = new Set();
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) return node.forEach(walk);
    for (const [key, value] of Object.entries(node)) {
      if ((key === 'href' || key === 'url' || key === 'link') && typeof value === 'string') {
        if (value.startsWith(`${ORIGIN}/`)) {
          const path = value.slice(ORIGIN.length);
          if (!path.startsWith('/wp-content/') && !path.startsWith('/#')) paths.add(path);
        } else if (value.startsWith('tel:')) {
          tels.add(value.replace(/%20|\s/g, ''));
        } else if (value.startsWith('mailto:')) {
          mails.add(value);
        }
      } else {
        walk(value);
      }
    }
  };
  walk(content);
  return { paths, tels, mails };
};

/* -------------------------------------------------------------------------- */
/* Browser-side probes                                                        */
/* -------------------------------------------------------------------------- */

/**
 * Everything below finds its subject through the **accessible interface** —
 * `aria-label`, `role`, `aria-roledescription` — rather than through a
 * `data-testid` bolted on for the gate. Two reasons, and the second is the real
 * one: no markup exists solely to be tested, and a gate that locates a control
 * the way a screen reader does fails when the control stops being findable that
 * way. Phase 3 keyed off `data-component` because the gallery route puts those
 * wrappers there; the homepage has no such scaffolding and should not grow any.
 *
 * The drawer's second selector is its z-index class, which is what Phase 3 used.
 * It is here so that "the drawer opens" and "the drawer says it is a dialog" stay
 * two separate findings rather than one cascade.
 */
const DRAWER = '[role="dialog"][aria-modal="true"], div[class*="z-[100005]"]';
/* The slideshow's dots. Kept, and now asserted **absent**: the editorial
   refinement's Phase 3 replaced the four-slide hero with one photograph, and a
   selector that used to prove the controls worked is the cheapest way to prove
   they are gone. */
const HERO_DOT = 'button[aria-label^="Go to slide"]';
/* ⚠ **`track()` and the `CAROUSELS` list were here.** Both described the
   homepage's one remaining carousel, `safari itineraries`. Phase 6 of the
   editorial refinement replaced it with `JourneyGallery` — the moment's mode in
   the approved rhythm is Gallery, and a carousel shows one or two of three — so
   the homepage now has no carousel at all and the selector had nothing to
   resolve against. What used to be driven through its paging is asserted as
   absent instead, further down. */

/**
 * Accessible name, near enough for a gate: the four sources that actually appear
 * in this codebase, in specification order. Not a full accname implementation —
 * it does not need to be, because every control here is either labelled or is
 * not, with nothing in between.
 */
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
    /* An icon-only control whose only content is an <img> takes its name from the
       alt text — the header and drawer logo links are exactly this shape. */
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
    /* A labelled form control takes its name from the <label>, which the probe
       above cannot see because the text is a sibling, not a descendant. */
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
  /* Tailwind v4's `ring-*` compiles to a box-shadow, so a component that sets
     `outline-none focus-visible:ring-2` — the carousel track does — is still
     visibly focused. Both count. */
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

/* -------------------------------------------------------------------------- */

const main = async () => {
  const browser = await chromium.launch();

  await withServer(PORT, async (BASE) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    const failedRequests = [];
    page.on('requestfailed', (r) => failedRequests.push(r.url()));
    page.on('response', (r) => {
      if (r.status() >= 400) failedRequests.push(`${r.status()} ${r.url()}`);
    });

    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    /* ================================================== 1. responsive sweep */

    /* Media queries resolve against the layout viewport, which excludes a
       classic scrollbar. If one intrudes, every band shifts by ~15px and an edge
       test at `n` is really a test at `n-15` — so this is asserted once rather
       than silently absorbed into eleven expectations. */
    const effective = await page.evaluate(() => document.documentElement.clientWidth);
    check(
      'the layout viewport equals the requested width (no scrollbar inset)',
      effective === 1440,
      `${effective}px for a 1440px viewport`,
    );

    const sweep = [];
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(260);

      const want = expected(width);
      const got = await page.evaluate(() => {
        const px = (el) => (el ? parseFloat(getComputedStyle(el).fontSize) : null);
        const header = document.querySelector('header');
        const navList = document.querySelector('header nav ul');
        const navVisible = navList ? navList.getBoundingClientRect().width > 0 : false;
        const burger = [...document.querySelectorAll('header button')].find(
          (b) => b.getAttribute('aria-label') === 'Open menu',
        );

        /* Distinct left edges among the journey cards is the column count, and
           it does not depend on a track width the way `perView` did. */
        const journeyColumns = new Set(
          [...document.querySelectorAll('[data-home-section="itineraries"] [data-journey]')].map(
            (el) => Math.round(el.getBoundingClientRect().left),
          ),
        ).size;

        /* Two columns or one, measured as boxes rather than read off a class:
           the question is whether the image and the copy sit side by side. */
        const welcome = document.querySelector('#beyond-the-iconic');
        const image = welcome?.querySelector('img');
        const copy = welcome?.querySelector('p');
        let sideBySide = null;
        if (image && copy) {
          const a = image.getBoundingClientRect();
          const b = copy.getBoundingClientRect();
          sideBySide = a.right <= b.left + 1 || b.right <= a.left + 1;
        }

        /* Tiles in the mosaic's first row, counted the same way — by box, not by
           class. The items sharing the first item's top edge are the first row. */
        const cardItems = [
          ...document.querySelectorAll('[data-home-section="destinations"] [data-chapter]'),
        ];
        const firstTop = cardItems.length
          ? Math.round(cardItems[0].getBoundingClientRect().top)
          : null;
        const chapterRowOne = cardItems.length
          ? cardItems.filter((li) => Math.round(li.getBoundingClientRect().top) === firstTop).length
          : null;

        /* `hidden` is `display: none`, which removes the box and leaves the text
           in the DOM. A `textContent` test therefore reports the header's phone
           number present at 390px, where nobody can see it — the same class of
           error as Phase 4's `textContent` reading the RSC payload. Ask for a
           box, not for a string. */
        const contacts = [...document.querySelectorAll('header li')].some(
          (li) => /\+39/.test(li.textContent ?? '') && li.getClientRects().length > 0,
        );

        return {
          root: parseFloat(getComputedStyle(document.documentElement).fontSize),
          h1: px(document.querySelector('h1')),
          /* `#welcome`, not `main h2`. The trust strip's heading is now an `h2`
             held at `text-h3` — that was Phase 5's own fix for a skipped heading
             level — and it is the *first* h2 in `main`, so the loose selector
             measured 24px and reported the whole ladder broken at eleven widths.
             The subject is the h2 ladder, so the probe has to name an h2 that
             actually rides it. */
          h2: px(document.querySelector('#beyond-the-iconic h2')),
          header: header ? Math.round(header.getBoundingClientRect().height) : null,
          navVisible,
          burgerVisible: burger ? burger.getBoundingClientRect().width > 0 : false,
          /* `:scope > li` — Phase 10 gave ABOUT US a header dropdown, whose two
             items are `li` inside this same list and sit below the bar by
             design. This check's subject is whether the top-level bar wraps, and
             a descendant query answers a different question. See the same note
             in `verify-phase10.mjs`. */
          navRows: navVisible
            ? new Set(
                [...navList.querySelectorAll(':scope > li')].map((li) =>
                  Math.round(li.getBoundingClientRect().top),
                ),
              ).size
            : 0,
          journeyColumns,
          sideBySide,
          chapterRowOne,
          headerContacts: contacts,
          overflow:
            document.documentElement.scrollWidth - document.documentElement.clientWidth,
          clientWidth: document.documentElement.clientWidth,
        };
      });

      const near = (a, b) => a !== null && Math.abs(a - b) < 0.6;
      const problems = [];
      if (!near(got.h1, want.h1)) problems.push(`h1 ${got.h1} want ${want.h1}`);
      if (!near(got.h2, want.h2)) problems.push(`h2 ${got.h2} want ${want.h2}`);
      if (got.header !== want.header) problems.push(`header ${got.header} want ${want.header}`);
      if (got.navVisible !== want.navInline)
        problems.push(`inline nav ${got.navVisible} want ${want.navInline}`);
      if (got.burgerVisible === want.navInline)
        problems.push(`burger ${got.burgerVisible} at inline-nav ${want.navInline}`);
      if (want.navInline && got.navRows !== 1) problems.push(`nav on ${got.navRows} rows`);
      if (got.journeyColumns !== want.journeyColumns)
        problems.push(`${got.journeyColumns} journey columns, want ${want.journeyColumns}`);
      if (got.sideBySide !== want.twoColumn)
        problems.push(`sideBySide ${got.sideBySide} want ${want.twoColumn}`);
      if (got.chapterRowOne !== want.chapterRowOne)
        problems.push(`${got.chapterRowOne} chapters in row 1, want ${want.chapterRowOne}`);
      if (got.headerContacts !== want.headerContacts)
        problems.push(`header contacts ${got.headerContacts} want ${want.headerContacts}`);
      if (got.overflow > 1) problems.push(`${got.overflow}px horizontal overflow`);
      if (got.clientWidth !== width) problems.push(`layout viewport ${got.clientWidth}px`);

      sweep.push({ width, problems });
      check(
        `${width}px — h1 ${got.h1} · h2 ${got.h2} · header ${got.header} · ` +
          `${want.navInline ? 'inline nav' : 'drawer'} · ${got.journeyColumns}-up · ` +
          `${got.sideBySide ? 'two-col' : 'stacked'} · ${got.chapterRowOne} chapters/row 1`,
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

    /* ==================================================== 3. keyboard order */

    await page.evaluate(() => window.scrollTo(0, 0));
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
    await page.evaluate(() => window.scrollTo(0, 0));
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
      'the drawer opens from the keyboard',
      drawerSemantics.present && drawerSemantics.bodyLocked,
      drawerSemantics.present ? '' : 'no [data-drawer] panel found',
    );
    check(
      'the drawer announces itself as a modal dialog',
      drawerSemantics.role === 'dialog' && drawerSemantics.modal === 'true' && Boolean(drawerSemantics.name),
      `role=${drawerSemantics.role} aria-modal=${drawerSemantics.modal} name="${drawerSemantics.name}"`,
    );
    check('focus moves into the drawer when it opens', drawerSemantics.focusInside === true);

    /* A dimmed, scroll-locked panel is modal whether or not it says so, and
       focus escaping it puts a keyboard user on links they cannot see behind an
       overlay they cannot dismiss. Tab further than the drawer holds. */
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

    /* Scoped to the drawer and checked as a set. The shared navigation now has
       two disclosure parents, so a first-match selector would exercise Safaris
       while the click below opens About Us. */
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
    /* 450ms here was 250ms of drawer transition plus margin, and the animation
       pass took the panel to a deliberate 500ms — the top of the 200-500ms band,
       which is where a sheet travelling its own full width belongs. At 450ms the
       panel is still in flight, so `left >= 0` below reported a false negative on
       a drawer that arrives correctly. The assertion is "it ends on screen", not
       "it arrives inside 450ms"; the wait has to clear the transition for that
       to be what gets measured. Coupled to `--ease-drawer`'s 500ms in
       `NavDrawer.tsx` — move one and this moves with it. */
    await page.waitForTimeout(750);
    const expanded = await page.evaluate(({ selector, label }) => {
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
      expanded.expanded === 'true' && expanded.panelOnScreen,
      `expanded=${expanded.expanded} onScreen=${expanded.panelOnScreen}`,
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

    /* ===================================================== 7. the carousels */

    /* Reload first. The drawer's focus-escape check above tabbed 22 times, and
       tabbing to a link *inside* a scroll container scrolls that container — so
       the itinerary track arrived here already on its last page, and the first
       run read "prev disabled=false" as a defect when it was the previous test's
       side effect. The carousel's starting state has to be the page's starting
       state. */
    await page.reload({ waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);

    /* ⚠ **Nine carousel checks used to run here, and they crashed rather than
       failed when their subject went away.**

       `CAROUSELS` held one entry, `safari itineraries`, and the block below it
       drove that carousel through its labels, its dots, `ArrowRight`,
       `ArrowLeft` and its disabled end states at two widths. Phase 6 of the
       editorial refinement replaced `ItineraryCarousel` with `JourneyGallery`,
       so `carousel('safari itineraries')` returned `null` and the first property
       read off it threw — taking every later check in this gate with it, which
       is the *second* time this exact gate has failed that way (findings §29,
       and now §39).

       What replaces them is the assertion that the carousel is **gone**: three
       journeys, laid out, with nothing to page and nothing that scrolls. The
       `Carousel` primitive is still covered by `verify-phase3`, which drives
       `ExperienceCarousel` — the consumer that still exists. */
    const journeys = await page.evaluate(() => {
      const section = document.querySelector('[data-home-section="itineraries"]');
      if (!section) return null;
      return {
        cards: section.querySelectorAll('[data-journey]').length,
        carousels: section.querySelectorAll(
          '[role="region"][aria-roledescription="carousel"], [data-carousel]',
        ).length,
        scrollers: [...section.querySelectorAll('*')].filter((el) => {
          const overflow = getComputedStyle(el).overflowX;
          return overflow === 'auto' || overflow === 'scroll';
        }).length,
        /* No dots, no prev/next — and no buttons at all, because the card is the
           link and the section's one action is a text-arrow anchor. */
        buttons: section.querySelectorAll('button').length,
      };
    });
    check(
      'journeys — three laid-out cards, with nothing to page and nothing that scrolls',
      journeys?.cards === 3 &&
        journeys.carousels === 0 &&
        journeys.scrollers === 0 &&
        journeys.buttons === 0,
      journeys
        ? `${journeys.cards} cards, ${journeys.carousels} carousels, ${journeys.scrollers} scrollers, ${journeys.buttons} buttons`
        : 'section not found',
    );

    /* What replaced the experiences carousel, asserted as itself. The brief's
       objection was that photography behind arrows is decoration; the answer was
       six stories in a static editorial rhythm, and Phase 6 of the editorial
       refinement made it **three** — the six-item grid was itself a card wall,
       one objection down from the carousel. A sequence that quietly became a
       carousel again would pass a check that only counted items. */
    const expGrid = await page.evaluate(() => {
      const section = document.querySelector('[data-home-section="experiences"]');
      if (!section) return null;
      const items = section.querySelectorAll('[data-experience]');
      return {
        items: items.length,
        carousels: section.querySelectorAll('[role="region"][aria-roledescription="carousel"], [data-carousel]').length,
        scrollers: [...section.querySelectorAll('*')].filter(
          (el) => getComputedStyle(el).overflowX === 'auto' || getComputedStyle(el).overflowX === 'scroll',
        ).length,
      };
    });
    check(
      'experiences — three static editorial stories, not a carousel',
      expGrid?.items === 3 && expGrid.carousels === 0 && expGrid.scrollers === 0,
      expGrid
        ? `${expGrid.items} items, ${expGrid.carousels} carousels, ${expGrid.scrollers} scrollers`
        : 'section not found',
    );

    /* =============================================== 8. contrast, on `/` */

    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(400);
      const pairings = await page.evaluate(CONTRAST_PROBE);
      const failures = pairings.filter((p) => p.ratio < p.min);
      check(
        `rendered text contrast at ${width}px — ${pairings.length} pairings off the real page`,
        failures.length === 0,
        `${failures.length} below threshold`,
      );
      for (const f of failures) {
        console.log(
          `         "${f.text}" · ${f.colour} at ${f.size}px · ` +
            `${f.ratio}:1 needs ${f.min}${f.large ? ' (large)' : ''}`,
        );
      }
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(300);

    const report = (f) =>
      console.log(
        `         "${f.text}" · rgba(${f.rgba.join(',')}) at ${f.size}px · ` +
          `p5 ${f.ratio}:1 needs ${f.min} (worst pixel ${f.worst}:1)`,
      );

    const overMedia = await measureOverMedia(page, '[data-over-media]:not([data-over-media="hero"])');
    check(
      `contrast over photography — ${overMedia.measured} runs in ${overMedia.sections} sections, 5th percentile`,
      overMedia.sections >= 6 && overMedia.failures.length === 0,
      `${overMedia.failures.length} below threshold`,
    );
    overMedia.failures.forEach(report);

    /**
     * The hero used to be measured against **every** slide. Four photographs — a
     * night sky, a dawn plain, a hazy Kilimanjaro and a river crossing — and
     * sampling whichever one the autoplay had reached would have been a single
     * observation standing in for a set. Phase 3 of the editorial refinement
     * made the set one photograph, so the loop is gone and the measurement is
     * direct. What did not change is that it is measured pixel-by-pixel against
     * the real photograph under the real scrim, not asserted from the token the
     * scrim was solved with.
     */
    const heroContrast = await measureOverMedia(page, '[data-over-media="hero"]');
    check(
      `hero contrast — ${heroContrast.measured} runs against the one background photograph, 5th percentile`,
      heroContrast.measured > 0 && heroContrast.failures.length === 0,
      `${heroContrast.failures.length} below threshold`,
    );
    heroContrast.failures.forEach(report);

    /* ================================================== 9. behaviour sweep */

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    const headerTop = await page.evaluate(
      () => getComputedStyle(document.querySelector('header')).backgroundColor,
    );
    await page.evaluate(() => window.scrollTo(0, 600));
    await page.waitForTimeout(500);
    const headerScrolled = await page.evaluate(
      () => getComputedStyle(document.querySelector('header')).backgroundColor,
    );
    check(
      'scroll — the header goes transparent to slate #242B30 (decision D)',
      headerTop === 'rgba(0, 0, 0, 0)' && headerScrolled === 'rgb(36, 43, 48)',
      `${headerTop} -> ${headerScrolled}`,
    );

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);

    /**
     * The hero used to advance itself on a 5000ms cycle (3500 dwell + 1500 fade)
     * taken from the original's own `data-settings`, and three checks rode on
     * it: it advances, a dot jumps to its slide, and — WCAG 2.2.2 — it can be
     * paused. Phase 3 replaced the cross-fade with one still photograph, which
     * weakens none of them. 2.2.2 governs content that moves, starts by itself
     * and runs longer than five seconds; its two compliant answers are a pause
     * control or no motion, and this asserts the second. It asserts it by
     * watching the same full cycle plus slack, rather than by inferring quiet
     * from a deleted component — the whole reason the old checks were watched
     * rather than read off the constant.
     */
    const heroDotCount = await page.locator(HERO_DOT).count();
    const heroImage = () =>
      page.evaluate(() => {
        const img = document.querySelector('[data-home-section="hero"] img');
        return img ? img.currentSrc || img.src : 'none';
      });
    const heroBefore = await heroImage();
    await page.waitForTimeout(6200);
    const heroAfter = await heroImage();
    check(
      'hero — one photograph, with no slideshow controls to carry a slide',
      heroDotCount === 0 && heroBefore !== 'none',
      `${heroDotCount} slide controls, photograph ${heroBefore === 'none' ? 'MISSING' : 'present'}`,
    );
    check(
      'hero — nothing advances on its own over a full former cycle (WCAG 2.2.2)',
      heroBefore !== 'none' && heroBefore === heroAfter,
      heroBefore === heroAfter ? 'src unchanged over 6200ms' : `${heroBefore} -> ${heroAfter}`,
    );

    /* Hover has to *do* something. Sampled across the three button variants, a
       nav link and a card, since each has its own hover rule. */
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);

    /* `.first()` on a bare `header button` resolves to the hamburger, which is
       `nav:hidden` at 1440 — Playwright then waits 30s for an element that is
       never going to be visible and the run dies. Every target here is pinned to
       something visible at this width, and `visible=true` says so rather than
       leaving it to selector order. */
    const HOVERS = [
      ['header nav a:visible', 'nav link'],
      ['header button:visible', 'header CTA'],
      /* Was `${track('safari itineraries')} a:visible`, which resolved through
         the carousel Phase 6 removed. The journey card is the link now, so the
         sample is the card itself — and it is still the right sample for this
         check, because a whole-card target is exactly the kind that can lose its
         hover feedback without anyone noticing. */
      ['[data-journey] a:visible', 'journey card link'],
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
      await page.evaluate(() => window.scrollTo(0, 0));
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

    /* Every destination on the page, checked against either the historical
       extraction or the approved shared navigation. Several nav routes are
       intentionally declared before their pages exist; everything else remains
       pinned to the extracted site's known destinations. */
    const { paths, tels, mails } = linkTargets();
    /* The ids come back with the links because a fragment is only a destination
       if something on the page answers to it. Phase 3 of the editorial
       refinement gave the hero its `#explore-tanzania` primary — the first
       in-page link the homepage has ever carried — and this check had no rule
       for one, so it read a working anchor as off-site. Resolving the target is
       the stronger rule anyway: it fails a bare `#`, as before, and now also a
       `#chapters` that survives the section it pointed at. */
    const { hrefs, anchorIds } = await page.evaluate(() => ({
      hrefs: [...document.querySelectorAll('a[href]')].map((a) => ({
        href: a.getAttribute('href'),
        text: (a.textContent ?? '').trim().slice(0, 30),
      })),
      anchorIds: [...document.querySelectorAll('[id]')].map((el) => el.id),
    }));
    const ids = new Set(anchorIds);
    const badLinks = [];
    for (const { href, text } of hrefs) {
      if (!href || href === '#') {
        badLinks.push(`"${text}" -> ${href || '(empty)'}`);
      } else if (href.startsWith('#')) {
        if (!ids.has(href.slice(1))) badLinks.push(`"${text}" -> ${href} (no such id)`);
      } else if (href.startsWith('tel:')) {
        if (!tels.has(href.replace(/%20|\s/g, ''))) badLinks.push(`"${text}" -> ${href}`);
      } else if (href.startsWith('mailto:')) {
        if (!mails.has(href)) badLinks.push(`"${text}" -> ${href}`);
      } else if (href.startsWith('/')) {
        if (!paths.has(href) && !SHARED_NAV_PATHS.has(href)) {
          badLinks.push(`"${text}" -> ${href}`);
        }
      } else {
        badLinks.push(`"${text}" -> ${href} (off-site)`);
      }
    }
    check(
      `links — ${hrefs.length} destinations, all approved or extracted and none a "#"`,
      badLinks.length === 0,
      badLinks.slice(0, 5).join(' | '),
    );

    /* An enquiry CTA does not navigate, so it must not read as a link. */
    const enquiryTriggers = await page.evaluate(() =>
      [...document.querySelectorAll('a, button')]
        .filter((el) => (el.textContent ?? '').trim() === 'PLAN MY JOURNEY')
        .map((el) => el.tagName.toLowerCase()),
    );
    check(
      `enquiry CTAs are buttons, not links — ${enquiryTriggers.length} found`,
      enquiryTriggers.length > 0 && enquiryTriggers.every((t) => t === 'button'),
      enquiryTriggers.join(', '),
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

    /* ================================================== 10. reduced motion */

    const reduced = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    });
    const reducedPage = await reduced.newPage();
    await reducedPage.goto(BASE, { waitUntil: 'networkidle' });
    await reducedPage.waitForTimeout(400);
    const motion = await reducedPage.evaluate(() => {
      const hero = document.querySelector('[data-home-section="hero"]');
      return {
        kenBurns: [...document.querySelectorAll('section div')].some((d) =>
          getComputedStyle(d).animationName.includes('ken-burns'),
        ),
        heroAnimations: hero
          ? [...hero.querySelectorAll('*')]
              .map((el) => getComputedStyle(el).animationName)
              .filter((name) => name && name !== 'none')
          : null,
      };
    });
    check(
      'reduced motion — the Ken Burns drift does not run',
      motion.kenBurns === false,
      `ken-burns animating: ${motion.kenBurns}`,
    );

    /* This replaces "the hero does not auto-advance", which read the slideshow's
       own dots and so could only ever be as honest as the slideshow. With one
       still photograph there is no advance left to suppress, and the property
       worth asserting under `prefers-reduced-motion` is the stronger one:
       nothing inside the hero is running an animation at all. */
    check(
      'reduced motion — nothing in the hero animates',
      Array.isArray(motion.heroAnimations) && motion.heroAnimations.length === 0,
      motion.heroAnimations === null
        ? 'hero section absent'
        : motion.heroAnimations.join(', ') || 'no running animations',
    );
    await reduced.close();

    /* ====================================================== the network */

    check(
      'no failed or 4xx/5xx requests',
      failedRequests.length === 0,
      failedRequests.slice(0, 5).join(' | '),
    );

    await page.setViewportSize({ width: 390, height: 844 });
    /* `behavior: 'instant'` because `html` is `scroll-behavior: smooth` and a
       bare `scrollTo` animates: the sweep would chase the page without reaching
       the bottom, and the screenshot would show unloaded lazy images. Phase 4
       carries the full account. */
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
      path: 'docs/design-references/terratanganyikasafaris.com/phase5-mobile-390.png',
      fullPage: true,
      animations: 'disabled',
    });

    await context.close();
  });

  await browser.close();

  const failed = results.filter((r) => !r.pass);
  console.log('');
  if (failed.length) {
    console.error(`PHASE 5 GATE: FAIL — ${failed.length}/${results.length} checks failed`);
    for (const f of failed) console.error(`  · ${f.name}${f.detail ? ` — ${f.detail}` : ''}`);
    process.exit(1);
  }
  console.log(`PHASE 5 GATE: PASS — ${results.length} checks`);
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
