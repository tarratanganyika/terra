#!/usr/bin/env node
/**
 * Phase 3 gate. Drives the built `/components` gallery with Playwright and
 * checks that each component does what Phase 3 claims.
 *
 * The Phase 2 lesson, restated because it keeps being true: a green build proves
 * the code compiles. It does not prove a token resolved, a face loaded, a header
 * changed colour, or a carousel moved. `--color-ink-muted` passed a build, a lint
 * and a screenshot while being entirely absent. Everything below asserts a
 * computed value or an observed state change.
 *
 * Checks:
 *   1. every component renders with non-zero height and its expected copy
 *   2. decision D — the header is transparent at rest and slate #242B30 scrolled,
 *      with the white wordmark legible in both states
 *   3. the nav drawer opens, locks body scroll, opens its submenu, closes on Esc
 *   4. the enquiry modal opens from the header CTA and closes on Esc
 *   5. the carousels page by arrow, by keyboard, and disable at both ends
 *   6. rendered contrast — every text/background pairing on the page measured
 *      from the DOM, not from the palette
 *   7. the palette collapses are visually distinct (gold/ink buttons, brown step)
 *   8. no horizontal overflow at 390 / 768 / 1440
 *   9. no failed or 4xx/5xx requests
 *
 * Usage: node scripts/verify-phase3.mjs   (run `npm run build` first)
 */
import { chromium } from 'playwright';
/* Both probes moved to scripts/lib/ in Phase 5, which needs the same two
   measurements against `/` rather than against this gallery. Re-implementing
   them there would have re-implemented the two bugs this file paid for — an
   `oklab()` parse that reported white-on-white as 1:1, and an unalpha'd glyph
   colour. Behaviour here is unchanged; this gate was re-run to prove it. */
import { CONTRAST_PROBE, measureOverMedia } from './lib/contrast-probe.mjs';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3113;
const BASE = `http://127.0.0.1:${PORT}`;

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

/** Every component the gallery mounts, with a string only it renders. */
const COMPONENTS = [
  ['Hero', 'Tanzania. The Whole Book.'],
  ['TrustLogoStrip', 'Working under known regulatories'],
  ['MediaTextSection', 'Commitment to Conservation'],
  ['MediaTextSection-right', 'Tailored Experiences'],
  ['ExperienceCarousel', 'Hot Air Balloon Safari'],
  ['JourneyGallery', 'The Great Migration'],
  ['SignatureMosaic', 'Kilimanjaro Climb & Safari'],
  /* ⚠ `['ReviewsCarousel', 'Trip Advisor Reviews here']` was here. The component
     was deleted in Phase 8 along with the section it rendered and the fixture it
     rendered against — decision AH. Deleted outright rather than kept for a
     verified review arriving later, because 8A's structure for one is a single
     pull quote with attribution: "no review carousel unless multiple verified
     testimonials later justify it". Resurrecting a carousel would be building
     the wrong thing from a file that happened to survive. */
  ['CtaBand', 'Help me plan My next safari'],
  ['SiteFooter', 'Get In Touch'],
];

const main = async () => {
  // Was a local `next start` lifecycle carrying a known process-group leak,
  // deliberately left alone while it was green. `output: "export"` then made
  // `next start` refuse to run, so it was no longer green — it was unrunnable.
  // Both the leak and the refusal are gone with the child process itself.
  const server = await startStaticServer(PORT);

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const failedRequests = [];
    page.on('requestfailed', (r) => failedRequests.push(r.url()));
    page.on('response', (r) => {
      if (r.status() >= 400) failedRequests.push(`${r.status()} ${r.url()}`);
    });

    await page.goto(`${BASE}/components`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    /* --------------------------------------------- 1. every component renders */
    for (const [name, needle] of COMPONENTS) {
      const found = await page.evaluate(
        ([n, text]) => {
          const el = document.querySelector(`[data-component="${n}"]`);
          if (!el) return { present: false };
          return {
            present: true,
            height: Math.round(el.getBoundingClientRect().height),
            hasText: el.textContent.includes(text),
          };
        },
        [name, needle],
      );
      check(
        `${name} renders`,
        found.present && found.height > 40 && found.hasText,
        found.present ? `${found.height}px, copy ${found.hasText ? 'present' : 'MISSING'}` : 'absent',
      );
    }

    const newsletterResidue = await page.evaluate(() => ({
      components: document.querySelectorAll('[data-component="NewsletterBand"]').length,
      forms: document.querySelectorAll('main form').length,
      copy: /newsletter|subscribe/i.test(document.querySelector('main')?.innerText ?? ''),
    }));
    check(
      'NewsletterBand is absent from the component gallery',
      newsletterResidue.components === 0 &&
        newsletterResidue.forms === 0 &&
        newsletterResidue.copy === false,
      JSON.stringify(newsletterResidue),
    );

    /* ------------------------------------- 1b. the hero is static, not a slider */
    /**
     * This gate used to assert `HeroSlider renders`, so the editorial
     * refinement's Phase 3 — which deleted the slider — reported a success as a
     * failure. A gate that pins a component has to be rewritten every time the
     * composition changes; one that pins a property does not. So the replacement
     * asserts what the phase actually gates on: one photograph, two CTAs, and
     * none of the furniture a slideshow needs.
     */
    const heroShape = await page.evaluate(() => {
      const el = document.querySelector('[data-component="Hero"]');
      if (!el) return null;
      const labelled = (re) =>
        [...el.querySelectorAll('[aria-label]')].filter((n) =>
          re.test(n.getAttribute('aria-label') ?? ''),
        ).length;
      return {
        images: el.querySelectorAll('img').length,
        ctas: el.querySelectorAll('a[href], button').length,
        slideControls: labelled(/go to slide|pause|play|resume/i),
      };
    });
    check(
      'Hero is one photograph, two CTAs and no slideshow furniture',
      heroShape !== null &&
        heroShape.images === 1 &&
        heroShape.ctas === 2 &&
        heroShape.slideControls === 0,
      heroShape
        ? `${heroShape.images} img, ${heroShape.ctas} CTAs, ${heroShape.slideControls} slide controls`
        : 'section absent',
    );

    /* ------------------------------------------------- 2. decision D — header */
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    const atTop = await page.evaluate(() => {
      const h = document.querySelector('header');
      const img = h.querySelector('img');
      return {
        bg: getComputedStyle(h).backgroundColor,
        logoWidth: Math.round(img.getBoundingClientRect().width),
        logoVisible: img.getBoundingClientRect().height > 0,
      };
    });
    check(
      'header is transparent over the hero',
      atTop.bg === 'rgba(0, 0, 0, 0)',
      atTop.bg,
    );

    await page.evaluate(() => window.scrollTo(0, 600));
    await page.waitForTimeout(500);
    const scrolled = await page.evaluate(() => {
      const h = document.querySelector('header');
      const img = h.querySelector('img');
      return {
        bg: getComputedStyle(h).backgroundColor,
        logoWidth: Math.round(img.getBoundingClientRect().width),
        logoVisible: img.getBoundingClientRect().height > 0,
      };
    });
    check(
      'header fills slate #242B30 once scrolled (decision D)',
      scrolled.bg === 'rgb(36, 43, 48)',
      `${scrolled.bg} — NOT white, which would erase the wordmark`,
    );
    check(
      'the same logo asset is used in both states',
      atTop.logoVisible && scrolled.logoVisible && atTop.logoWidth === scrolled.logoWidth,
      `${atTop.logoWidth}px at rest, ${scrolled.logoWidth}px scrolled`,
    );

    /* The desktop nav must sit on one line at every width that shows it. Nine
       items, a logo, a contact strip and a CTA do not all fit at 1440, and the
       first cut wrapped the nav to two rows — invisible to every other check
       here, since a wrapped nav still renders, still contrasts and still fits
       the viewport. Measured as row count, not as pixels. */
    for (const width of [1241, 1440, 1800]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(250);
      const nav = await page.evaluate(() => {
        const list = document.querySelector('header nav ul');
        if (!list) return null;
        /* `:scope > li` — this check exists because the bar silently wrapped to
           two rows at 1440, and Phase 10 then gave ABOUT US a dropdown whose two
           items are `li` in this same list, parked below the bar on purpose. A
           descendant query turned "does the bar wrap" into "is anything below
           anything" and reported 11 items on 3 rows. */
        const items = [...list.querySelectorAll(':scope > li')];
        const tops = new Set(items.map((li) => Math.round(li.getBoundingClientRect().top)));
        return { rows: tops.size, items: items.length };
      });
      check(
        `desktop nav is one row at ${width}px`,
        nav !== null && nav.rows === 1,
        nav ? `${nav.items} items over ${nav.rows} row(s)` : 'nav not found',
      );
    }

    /* ------------------------------------------------------ 3. the nav drawer */
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);

    await page.getByRole('button', { name: 'Open menu' }).click();
    await page.waitForTimeout(450);
    const drawer = await page.evaluate(() => {
      const panel = [...document.querySelectorAll('div')].find(
        (d) => d.className.includes('z-[100005]') && d.getBoundingClientRect().left > -1,
      );
      return {
        open: Boolean(panel),
        items: panel ? panel.querySelectorAll('ul > li').length : 0,
        bodyLocked: document.body.style.overflow === 'hidden',
        ctaVisible: panel
          ? [...panel.querySelectorAll('a,button')].some(
              (el) =>
                el.textContent.trim().toUpperCase() === 'ENQUIRE' &&
                el.getBoundingClientRect().bottom <= window.innerHeight + 1 &&
                el.getBoundingClientRect().height > 0,
            )
          : false,
      };
    });
    check('nav drawer opens at 390px', drawer.open, `${drawer.items} top-level items`);
    check('nav drawer locks body scroll', drawer.bodyLocked);
    check(
      'drawer CTA is on screen (asilia clipped its own)',
      drawer.ctaVisible,
      'the deliberate divergence from the ported original',
    );

    const aboutToggle = page
      .getByRole('dialog', { name: 'Site menu' })
      .getByRole('button', { name: 'ABOUT US', exact: true });
    await aboutToggle.click();
    await page.waitForTimeout(450);
    const controls = await aboutToggle.getAttribute('aria-controls');
    const submenu = controls
      ? await page.locator(`#${controls}`).evaluate((panel) => {
          const bounds = panel.getBoundingClientRect();
          return {
            intersectsViewport: bounds.left < window.innerWidth && bounds.right > 0,
            hasChild: panel.textContent.includes('Terra Tanganyika'),
            focusInside: panel.contains(document.activeElement),
          };
        })
      : null;
    check(
      'drawer submenu slides into the viewport and receives focus',
      (await aboutToggle.getAttribute('aria-expanded')) === 'true' &&
        submenu?.intersectsViewport === true &&
        submenu.hasChild &&
        submenu.focusInside,
      JSON.stringify(submenu),
    );

    await page.keyboard.press('Escape');
    await page.waitForTimeout(450);
    const closed = await page.evaluate(() => document.body.style.overflow !== 'hidden');
    check('Escape closes the drawer and restores scroll', closed);

    /* --------------------------------------------------- 4. the enquiry modal */
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(200);
    /* `Enquire`, not the site header's `PLAN MY JOURNEY`. This gate drives
       `/components`, whose header comes from `src/app/components/fixtures.ts` —
       deliberately independent scaffolding that still carries the archived
       11-item menu, because its subject is component behaviour under realistic
       strings rather than the shipping content. Phase 2 relabelled the CTA in
       `site.ts` and this needle was briefly changed with it; the gate then timed
       out looking for a button that only exists on the real pages. */
    await page.locator('header').getByRole('button', { name: 'Enquire' }).click();
    await page.waitForTimeout(300);
    const modal = await page.evaluate(() => {
      const d = document.querySelector('dialog');
      return {
        open: Boolean(d?.open),
        heading: d?.querySelector('h2')?.textContent ?? '',
        fields: d?.querySelectorAll('input, textarea').length ?? 0,
        focusInside: Boolean(d && d.contains(document.activeElement)),
      };
    });
    check(
      'header CTA opens the enquiry modal',
      modal.open && modal.fields === 3,
      `${modal.fields} fields — "${modal.heading}"`,
    );
    check('focus moves into the modal', modal.focusInside);

    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    check(
      'Escape closes the modal',
      await page.evaluate(() => !document.querySelector('dialog')?.open),
    );

    /* ------------------------------------------------------- 5. the carousels */
    const carouselState = async (component) =>
      page.evaluate((c) => {
        const root = document.querySelector(`[data-component="${c}"]`);
        const track = root.querySelector('ul[aria-roledescription="carousel"]');
        const buttons = [...root.querySelectorAll('button')];
        const prev = buttons.find((b) => b.getAttribute('aria-label')?.startsWith('Previous'));
        const next = buttons.find((b) => b.getAttribute('aria-label')?.startsWith('Next'));
        return {
          scrollLeft: Math.round(track.scrollLeft),
          scrollWidth: Math.round(track.scrollWidth),
          clientWidth: Math.round(track.clientWidth),
          slides: track.querySelectorAll('li').length,
          hasControls: Boolean(prev && next),
          prevDisabled: prev?.disabled ?? null,
          nextDisabled: next?.disabled ?? null,
        };
      }, component);

    /* ⚠ **Five carousel-behaviour checks used to live here**, driving
       `ItineraryCarousel` through Next, its disabled end state and ArrowLeft
       paging. Phase 6 of the editorial refinement deleted that component:
       moment 6's mode in the approved rhythm is **Gallery**, and a carousel is
       not one, because a carousel shows one or two of three.

       They are replaced rather than removed, and by the opposite assertion — the
       journeys render as a plain row with **no paging furniture at all**. The
       `Carousel` primitive itself is still exercised below by
       `ExperienceCarousel`, which is the other consumer it was built for, so
       what is lost here is coverage of a component rather than of a behaviour. */
    const journeys = await page.evaluate(() => {
      const root = document.querySelector('[data-component="JourneyGallery"]');
      if (!root) return null;
      return {
        cards: root.querySelectorAll('[data-journey]').length,
        carousel: Boolean(root.querySelector('[aria-roledescription="carousel"]')),
        buttons: root.querySelectorAll('button').length,
        /* A row that scrolls is a carousel wearing a different name. */
        scrolls: [...root.querySelectorAll('ul')].some((ul) => ul.scrollWidth - ul.clientWidth > 1),
      };
    });
    check(
      'JourneyGallery renders three cards with no paging furniture',
      journeys !== null &&
        journeys.cards === 3 &&
        !journeys.carousel &&
        journeys.buttons === 0 &&
        !journeys.scrolls,
      JSON.stringify(journeys),
    );

    // 3 experiences, 3 per view at 1440 -> 1 page, so controls must be absent.
    const exp = await carouselState('ExperienceCarousel');
    check(
      'ExperienceCarousel hides controls when everything fits',
      !exp.hasControls && exp.slides === 3,
      `${exp.slides} slides, track ${exp.scrollWidth}px in ${exp.clientWidth}px`,
    );

    // ...and shows them once the viewport can no longer hold three.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(400);
    const expNarrow = await carouselState('ExperienceCarousel');
    check(
      'ExperienceCarousel shows controls at 390px',
      expNarrow.hasControls,
      `track ${expNarrow.scrollWidth}px in ${expNarrow.clientWidth}px`,
    );

    /* ------------------------------------------- 8. no horizontal overflow */
    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(300);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      check(`no horizontal overflow at ${width}px`, overflow <= 1, `${overflow}px past the viewport`);
    }

    /* ------------------------------------------------ 6/7. rendered contrast */
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(300);
    const pairings = await page.evaluate(CONTRAST_PROBE);
    const failures = pairings.filter((p) => p.ratio < p.min);
    check(
      `rendered text contrast — ${pairings.length} pairings measured off the DOM`,
      failures.length === 0,
      `${failures.length} below threshold`,
    );
    for (const f of failures) {
      console.log(
        `         ${f.component} · "${f.text}" · ${f.colour} at ${f.size}px · ` +
          `${f.ratio}:1 needs ${f.min}${f.large ? ' (large)' : ''}`,
      );
    }

    /* ------------------------------ 6b. contrast over photography, by pixel */
    // The DOM probe above skips anything sitting on imagery: a scrim over a
    // varying photograph has no single CSS background colour to resolve. Four
    // sections rely on exactly that scrim for legibility, and each one's docblock
    // claims it is what makes the section pass — so it gets measured rather than
    // asserted. Method and threshold live in scripts/lib/contrast-probe.mjs.
    const overMedia = await measureOverMedia(page);
    check(
      'sections over photography are declared',
      overMedia.sections >= 4,
      `${overMedia.sections} found`,
    );

    const overMediaFailures = overMedia.failures;
    check(
      `contrast over photography — ${overMedia.measured} runs sampled pixel-by-pixel, 5th percentile`,
      overMediaFailures.length === 0,
      `${overMediaFailures.length} below threshold`,
    );
    for (const f of overMediaFailures) {
      console.log(
        `         ${f.component} · "${f.text}" · rgba(${f.rgba.join(',')}) at ${f.size}px · ` +
          `p5 ${f.ratio}:1 needs ${f.min} (single worst pixel ${f.worst}:1)`,
      );
    }

    const collapses = await page.evaluate(() => {
      /* `gold-hover` #D9A21A, not `gold` #C78C00. The contrast uplift moved the
         filled button's ground: ink on gold measures 5.98:1, which clears AA but
         sits under nomad's accent floor of 6.89:1 (its own filled button is
         white on #b2191a). Ink on gold-hover is 7.61:1. The check below is
         unchanged in intent — the label must still be ink, never white. */
      const btn = [...document.querySelectorAll('a, button')].find((el) =>
        getComputedStyle(el).backgroundColor === 'rgb(217, 162, 26)',
      );
      const bar = [...document.querySelectorAll('div')].find(
        (d) => getComputedStyle(d).backgroundColor === 'rgb(43, 30, 10)',
      );
      const footer = document.querySelector('footer');
      return {
        goldButtonLabel: btn ? getComputedStyle(btn).color : null,
        copyrightBar: bar ? getComputedStyle(bar).backgroundColor : null,
        footerBg: footer ? getComputedStyle(footer).backgroundColor : null,
      };
    });
    check(
      'gold buttons take an ink label, never white (terracotta -> gold collapse)',
      collapses.goldButtonLabel === 'rgb(22, 26, 29)',
      `${collapses.goldButtonLabel} — white on gold-hover is 2.76:1; ink is 7.61:1`,
    );
    check(
      'copyright bar steps darker than the footer (forest/teal -> brown collapse)',
      collapses.copyrightBar === 'rgb(43, 30, 10)' && collapses.footerBg !== collapses.copyrightBar,
      `${collapses.footerBg} footer vs ${collapses.copyrightBar} bar`,
    );

    /* ------------------------------------------------------- 9. the network */
    check(
      'no failed or 4xx/5xx requests',
      failedRequests.length === 0,
      failedRequests.slice(0, 5).join(' | '),
    );

    await page.setViewportSize({ width: 1440, height: 1200 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await page.screenshot({
      path: 'docs/design-references/terratanganyikasafaris.com/phase3-components.png',
      fullPage: true,
    });
  } finally {
    await browser.close();
    await server.close();
  }

  const failed = results.filter((r) => !r.pass);
  console.log('');
  if (failed.length) {
    console.error(`PHASE 3 GATE: FAIL — ${failed.length}/${results.length} checks failed`);
    process.exit(1);
  }
  console.log(`PHASE 3 GATE: PASS — ${results.length} checks`);
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
