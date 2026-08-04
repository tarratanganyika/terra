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
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
// Already present as a Next.js dependency; used here to decode screenshot PNGs
// to raw pixels for the over-photography contrast probe.
import sharp from 'sharp';

const PORT = 3113;
const BASE = `http://127.0.0.1:${PORT}`;

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

/** Every component the gallery mounts, with a string only it renders. */
const COMPONENTS = [
  ['HeroSlider', 'Remarkable Safari Territory'],
  ['TrustLogoStrip', 'Working under known regulatories'],
  ['MediaTextSection', 'Commitment to Conservation'],
  ['MediaTextSection-right', 'Tailored Experiences'],
  ['ExperienceCarousel', 'Hot Air Balloon Safari'],
  ['ItineraryCarousel', 'Great Migration Safari'],
  ['SignatureMosaic', 'Kilimanjaro Climb & Safari'],
  ['ReviewsCarousel', 'Trip Advisor Reviews here'],
  ['CtaBand', 'Help me plan My next safari'],
  ['NewsletterBand', 'Subscribe to Our Newsletter'],
  ['SiteFooter', 'Get In Touch'],
];

const waitForServer = async (url, timeoutMs = 60000) => {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(2000) });
      if (res.ok) return true;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  return false;
};

/**
 * Walks every text node, resolves the colour it is painted in against the first
 * non-transparent background behind it, and returns the WCAG ratio.
 *
 * Deliberately measured from the DOM rather than from the token table: the
 * palette audit already proves the *colours* pair safely, and proved nothing
 * about whether a component reached for the wrong one. Phase 3 wrote `text-gold`
 * on a light ground three times before this existed.
 *
 * Text over a photograph is skipped — a scrim over a varying image has no single
 * background colour to measure, and those four sections are checked by eye.
 */
const CONTRAST_PROBE = () => {
  const lum = (rgb) => {
    const [r, g, b] = rgb.map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const parse = (s) => {
    const m = s.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const parts = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return { rgb: parts.slice(0, 3), a: parts.length > 3 ? parts[3] : 1 };
  };
  const over = (fg, bg) => fg.rgb.map((c, i) => c * fg.a + bg[i] * (1 - fg.a));

  const groundOf = (el) => {
    let node = el;
    const stack = [];
    while (node && node !== document.documentElement) {
      const cs = getComputedStyle(node);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return null; // photo/gradient
      const bg = parse(cs.backgroundColor);
      if (bg && bg.a > 0) {
        stack.push(bg);
        if (bg.a === 1) break;
      }
      node = node.parentElement;
    }
    let ground = [255, 255, 255];
    for (const layer of stack.reverse()) ground = over(layer, ground);
    return ground;
  };

  const out = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.textContent.trim();
    if (!text) continue;
    const el = n.parentElement;
    if (!el || seen.has(el)) continue;
    seen.add(el);
    // Gallery scaffolding is not a component. `[data-over-media]` subtrees are
    // measured by the pixel probe below instead.
    if (el.closest('[data-gallery-label], [data-over-media]')) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.opacity === '0') continue;

    const ground = groundOf(el);
    if (!ground) continue; // over imagery — see the note above

    const fg = parse(cs.color);
    if (!fg) continue;
    const colour = over(fg, ground);
    const l1 = lum(colour);
    const l2 = lum(ground);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

    const size = parseFloat(cs.fontSize);
    const bold = parseInt(cs.fontWeight, 10) >= 700;
    const large = size >= 24 || (size >= 18.66 && bold);

    out.push({
      text: text.slice(0, 42),
      ratio: Math.round(ratio * 100) / 100,
      min: large ? 3 : 4.5,
      large,
      colour: cs.color,
      size,
      component: el.closest('[data-component]')?.getAttribute('data-component') ?? '?',
    });
  }
  return out;
};

const main = async () => {
  try {
    const res = await fetch(BASE, { signal: AbortSignal.timeout(1500) });
    if (res.ok || res.status < 500) {
      console.error(
        `something is already listening on ${BASE}. It will be serving a stale build.\n` +
          `Stop it first:  fuser -k ${PORT}/tcp`,
      );
      process.exit(1);
    }
  } catch {
    /* nothing there — good */
  }

  const server = spawn('npx', ['next', 'start', '-p', String(PORT)], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let serverLog = '';
  server.stdout.on('data', (d) => (serverLog += d));
  server.stderr.on('data', (d) => (serverLog += d));

  const browser = await chromium.launch();
  try {
    if (!(await waitForServer(BASE))) {
      console.error('server never came up:\n' + serverLog);
      process.exit(1);
    }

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
        const tops = new Set(
          [...list.querySelectorAll('li')].map((li) => Math.round(li.getBoundingClientRect().top)),
        );
        return { rows: tops.size, items: list.querySelectorAll('li').length };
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

    await page.getByRole('button', { name: 'ABOUT US' }).click();
    await page.waitForTimeout(450);
    const submenu = await page.evaluate(() =>
      [...document.querySelectorAll('div')].some(
        (d) =>
          d.className.includes('z-[100004]') &&
          d.getBoundingClientRect().left >= 0 &&
          d.textContent.includes('Terra Tanganyika'),
      ),
    );
    check('drawer submenu slides out', submenu);

    await page.keyboard.press('Escape');
    await page.waitForTimeout(450);
    const closed = await page.evaluate(() => document.body.style.overflow !== 'hidden');
    check('Escape closes the drawer and restores scroll', closed);

    /* --------------------------------------------------- 4. the enquiry modal */
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(200);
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

    // 6 itineraries, 3 per view at 1440 -> 2 pages, so controls must be present.
    let itin = await carouselState('ItineraryCarousel');
    check(
      'ItineraryCarousel shows controls when it overflows',
      itin.hasControls && itin.slides === 6,
      `${itin.slides} slides, track ${itin.scrollWidth}px in ${itin.clientWidth}px`,
    );
    check('ItineraryCarousel prev is disabled at the start', itin.prevDisabled === true);

    await page
      .locator('[data-component="ItineraryCarousel"]')
      .getByRole('button', { name: /^Next/ })
      .click();
    await page.waitForTimeout(700);
    const advanced = await carouselState('ItineraryCarousel');
    check(
      'ItineraryCarousel advances a full page on Next',
      advanced.scrollLeft > itin.scrollLeft,
      `${itin.scrollLeft}px -> ${advanced.scrollLeft}px (page = ${itin.clientWidth}px)`,
    );
    check(
      'ItineraryCarousel next disables at the end',
      advanced.nextDisabled === true,
      `at ${advanced.scrollLeft} of ${advanced.scrollWidth - advanced.clientWidth}`,
    );

    // Keyboard: the track is focusable and Arrow keys page it.
    await page.locator('[data-component="ItineraryCarousel"] ul[aria-roledescription="carousel"]').focus();
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(700);
    const byKeyboard = await carouselState('ItineraryCarousel');
    check(
      'ItineraryCarousel pages on ArrowLeft',
      byKeyboard.scrollLeft < advanced.scrollLeft,
      `${advanced.scrollLeft}px -> ${byKeyboard.scrollLeft}px`,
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
    // asserted. Method: hide the copy, screenshot the box it occupied, and take
    // the *lightest* pixel behind it as the worst case for white text.
    const sections = await page.$$('[data-over-media]');
    check('sections over photography are declared', sections.length >= 4, `${sections.length} found`);

    const srgb = (v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    const lum = (r, g, b) => 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b);

    const overMediaFailures = [];
    let overMediaMeasured = 0;

    for (const section of sections) {
      const runs = await section.$$('p, h1, h2, h3, blockquote, li');
      for (const run of runs) {
        const info = await run.evaluate((el) => {
          const cs = getComputedStyle(el);
          const size = parseFloat(cs.fontSize);
          const bold = parseInt(cs.fontWeight, 10) >= 700;
          /* Tailwind's `/85` opacity syntax computes to `oklab(... / 0.85)`, not
             to `rgba()`. Scraping numbers out of that string with a regex reads
             oklab components as if they were 0-255 sRGB and produces nonsense —
             it reported white text as 1:1 against white. Painting the colour into
             a canvas and reading the pixel back makes the browser do the
             conversion, whatever colour syntax it computed to. */
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = 1;
          const ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, 1, 1);
          ctx.fillStyle = cs.color;
          ctx.fillRect(0, 0, 1, 1);
          const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
          // Only leaf runs — a wrapper's box spans its children and would sample
          // background the wrapper's own text never sits on.
          const ownText = [...el.childNodes]
            .filter((n) => n.nodeType === 3)
            .map((n) => n.textContent.trim())
            .join('');
          return {
            text: ownText.slice(0, 42),
            colour: cs.color,
            rgba: [r, g, b, a / 255],
            size,
            min: size >= 24 || (size >= 18.66 && bold) ? 3 : 4.5,
            component: el.closest('[data-component]')?.getAttribute('data-component') ?? '?',
          };
        });
        if (!info.text) continue;

        /* `page.screenshot({clip})` clips against the *viewport*, so a run further
           down the document produces "clipped area outside the resulting image".
           Scroll to it first, then re-read the box in the new scroll position.

           A plain `scrollIntoView`, deliberately not Playwright's
           `scrollIntoViewIfNeeded`: that one runs actionability checks and waits
           for the element to be *stable*, and the hero's ken-burns animation is
           `infinite alternate`, so nothing on this page is ever stable and the
           call blocks until the suite times out. Cost one seven-minute hang. */
        await run.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await page.waitForTimeout(150);
        const box = await run.boundingBox();
        if (!box || box.width < 4 || box.height < 4) continue;

        const viewport = page.viewportSize();
        const clip = {
          x: Math.max(0, Math.round(box.x)),
          y: Math.max(0, Math.round(box.y)),
          width: Math.round(Math.min(box.width, viewport.width - Math.max(0, box.x))),
          height: Math.round(Math.min(box.height, viewport.height - Math.max(0, box.y))),
        };
        if (clip.width < 4 || clip.height < 4) continue;

        // Hide only this run, so the sample is the ground it actually sits on.
        await run.evaluate((el) => (el.style.visibility = 'hidden'));
        // `animations: 'disabled'` freezes the hero cross-fade so the sample is
        // deterministic rather than whichever slide happened to be mid-fade.
        const shot = await page.screenshot({ clip, animations: 'disabled' });
        await run.evaluate((el) => (el.style.visibility = ''));

        const { data, info: meta } = await sharp(shot)
          .raw()
          .toBuffer({ resolveWithObject: true });

        const [fr, fg_, fb, fa] = info.rgba;

        /* Composite the glyph colour over each background pixel before
           measuring. `text-white/85` is not white — it is 85% white over
           whatever is behind it, and against a pale sky that lands far closer to
           the ground than the token name suggests. */
        const ratios = [];
        for (let i = 0; i < data.length; i += meta.channels) {
          const [br, bg_, bb] = [data[i], data[i + 1], data[i + 2]];
          const painted = lum(
            fr * fa + br * (1 - fa),
            fg_ * fa + bg_ * (1 - fa),
            fb * fa + bb * (1 - fa),
          );
          const ground = lum(br, bg_, bb);
          ratios.push(
            (Math.max(painted, ground) + 0.05) / (Math.min(painted, ground) + 0.05),
          );
        }
        ratios.sort((a, b) => a - b);

        /* WCAG defines no method for text over imagery, so the threshold is
           stated rather than implied: the worst 5% of the text's box may fall
           below, everything else must clear. A single blown-out pixel in a
           400x60 box is not a legibility failure and a strict minimum would
           reject every photographic band on the site; a 5th percentile is a real
           bound on how much of the run can be washed out. Both numbers are
           reported so the margin is visible, not just the verdict. */
        const worst = ratios[0];
        const p5 = ratios[Math.floor(ratios.length * 0.05)];

        overMediaMeasured += 1;
        if (p5 < info.min) {
          overMediaFailures.push({
            ...info,
            ratio: Math.round(p5 * 100) / 100,
            worst: Math.round(worst * 100) / 100,
          });
        }
      }
    }

    check(
      `contrast over photography — ${overMediaMeasured} runs sampled pixel-by-pixel, 5th percentile`,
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
      const btn = [...document.querySelectorAll('a, button')].find((el) =>
        getComputedStyle(el).backgroundColor === 'rgb(199, 140, 0)',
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
      `${collapses.goldButtonLabel} — white on gold is 2.92:1`,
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
    server.kill('SIGTERM');
    await Promise.race([
      new Promise((r) => server.once('exit', r)),
      new Promise((r) => setTimeout(() => (server.kill('SIGKILL'), r()), 5000)),
    ]);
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
