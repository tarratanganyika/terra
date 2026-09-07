#!/usr/bin/env node
/**
 * Gate for `/destinations/southern-tanzania/`.
 *
 * The page is an argument, not a layout, so this measures the things that would
 * quietly stop it being one. Three of its checks exist because the defect they
 * catch actually happened during the build and was found by looking at a
 * screenshot rather than by any gate:
 *
 * - **`ch` on a wrapper.** `max-w-[26ch]` written on a `div` resolves against
 *   18px Montserrat, not the display face it was meant for, so a 72px heading
 *   was set 250px wide and ran six words tall. Nothing failed; it just looked
 *   wrong. Check 4 measures rendered heading widths against their container.
 * - **A cropped map.** `preserveAspectRatio="slice"` scaled a river system 1.3
 *   times wider than its band until three unreadable diagonals were left.
 *   Check 7 asserts every drawn path and label sits inside the `viewBox`.
 * - **Grounds colliding.** Adjacent sections sharing a background put 3,000px of
 *   one flat colour on screen, which is the defect `lib/section.ts` was written
 *   for. Check 6 walks the rendered backgrounds in order.
 *
 * The rest guard the things the brief was most insistent about: the banned copy
 * register, one heading level at a time, alt text on every photograph, no
 * photograph used twice, and no horizontal scroll at any width.
 *
 * Run: node scripts/verify-southern-circuit.mjs
 */
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3178;
const ROUTE = '/destinations/southern-tanzania/';
const VIEWPORTS = [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1800, height: 1000 },
];

const PAGE_HEIGHT_CAPS = new Map([
  [360, 14_500],
  [390, 14_000],
  [430, 13_800],
  [768, 13_200],
  [1024, 12_600],
  [1280, 11_000],
  [1440, 11_200],
]);

/**
 * The register the brief bans outright, plus the close it names. Matched
 * case-insensitively against the rendered text of the page.
 *
 * ⚠ TANAPA's own brochures — the source for most of this page's facts — use
 * "unforgettable experience" and "absolutely pristine". Quoting a park
 * authority's numbers is not a licence to borrow its marketing voice, and this
 * list is what keeps the two separate.
 */
const BANNED = [
  'hidden gem',
  'bucket list',
  'bucket-list',
  'breathtaking',
  'unforgettable',
  'pristine',
  'paradise',
  'once-in-a-lifetime',
  'once in a lifetime',
  'something for everyone',
  'where adventure meets',
  'immerse yourself',
  'untouched',
  "nature's masterpiece",
  'discover the magic',
  'experience like never before',
  'ready for your next adventure',
];

/** Figures printed on the page that must also appear in the source record. */
const SOURCED_FIGURES = [
  '30,893',
  '2019',
  '440',
  '20,226',
  '1,990',
  '1992',
  '170',
  '11',
  '3,230',
  '1964',
  '3–5',
  '400',
  '1891',
  '1898',
  '380',
  '108',
  '625',
];

const EXPECTED_STORY_IMAGES = [
  'lion-at-ruaha.jpg',
  'udzungwa.jpg',
  'zebra-at-mikumi.jpg',
];

const results = [];
const check = (ok, name, detail = '') => results.push({ ok, name, detail });

const server = await startStaticServer(PORT);
const browser = await chromium.launch();

try {
  const base = `http://127.0.0.1:${PORT}`;
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  const consoleErrors = [];
  page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()));
  page.on('pageerror', (e) => consoleErrors.push(String(e)));

  const response = await page.goto(base + ROUTE, { waitUntil: 'networkidle' });
  check(response?.status() === 200, 'the route resolves', `status ${response?.status()}`);

  // Settle every reveal. `globals.css` sets `scroll-behavior: smooth`, so a
  // scripted scroll animates and a loop outruns it — the page never reaches the
  // bottom and no IntersectionObserver fires. Instant scrolling is not a
  // convenience here; without it this gate measures a page that never revealed.
  await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight / 2) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 40)));
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  await page.waitForTimeout(1200);

  /* 1 — heading outline ---------------------------------------------------- */
  const headings = await page.evaluate(() =>
    [...document.querySelectorAll('main h1, main h2, main h3, main h4')].map((h) => ({
      level: Number(h.tagName[1]),
      text: h.textContent.trim().slice(0, 48),
    })),
  );
  const h1s = headings.filter((h) => h.level === 1);
  check(h1s.length === 1, 'exactly one h1', `${h1s.length} found`);

  let skip = null;
  for (let i = 1; i < headings.length; i += 1) {
    if (headings[i].level > headings[i - 1].level + 1) {
      skip = `h${headings[i - 1].level} → h${headings[i].level} at "${headings[i].text}"`;
      break;
    }
  }
  check(!skip, 'heading levels never skip a rank', skip ?? `${headings.length} headings`);

  /* 2 — the banned register ------------------------------------------------ */
  const prose = (await page.evaluate(() => document.querySelector('main').innerText)).toLowerCase();
  const found = BANNED.filter((word) => prose.includes(word));
  check(found.length === 0, 'no banned tourism register', found.join(', ') || 'clean');

  /* 3 — every figure on the page is in the source record -------------------- */
  const sources = await readFile('docs/research/southern-circuit/SOURCES.md', 'utf8');
  const unsourced = SOURCED_FIGURES.filter((f) => prose.includes(f) && !sources.includes(f));
  check(
    unsourced.length === 0,
    'printed figures appear in SOURCES.md',
    unsourced.join(', ') || `${SOURCED_FIGURES.length} checked`,
  );

  /* 4 — headings are not strangled by a `ch` cap on the wrong element ------- */
  const narrow = await page.evaluate(() =>
    [...document.querySelectorAll('main h1, main h2')]
      .map((h) => {
        const parent = h.parentElement.getBoundingClientRect().width;
        const own = h.getBoundingClientRect().width;
        const lines = Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight));
        return { text: h.textContent.trim().slice(0, 40), ratio: own / parent, lines };
      })
      // A display heading rendering more than three lines while using under a
      // third of the room available to it is the `ch`-on-a-wrapper signature.
      .filter((h) => h.lines > 3 && h.ratio < 0.34),
  );
  check(
    narrow.length === 0,
    'no display heading is strangled in its container',
    narrow.map((n) => `"${n.text}" ${n.lines} lines at ${(n.ratio * 100).toFixed(0)}%`).join('; ') ||
      'all clear',
  );

  /* 5 — every photograph carries alt text and appears once ------------------ */
  const media = await page.evaluate(() => ({
    imagesWithoutAlt: [...document.querySelectorAll('main img')].filter(
      (i) => !i.getAttribute('alt')?.trim(),
    ).length,
    images: document.querySelectorAll('main img').length,
    sources: [...document.querySelectorAll('main img')].map((image) => image.currentSrc),
  }));
  check(media.imagesWithoutAlt === 0, 'every photograph carries alt text', `${media.images} images`);
  const duplicateSources = media.sources.filter((source, index) => media.sources.indexOf(source) !== index);
  check(
    duplicateSources.length === 0,
    'each photograph appears once in the story',
    duplicateSources.map((source) => source.split('/').at(-1)).join(', ') || 'no repeats',
  );
  const storyImageNames = media.sources
    .map((source) => new URL(source).pathname.split('/').at(-1))
    .sort();
  const expectedStoryImageNames = [...EXPECTED_STORY_IMAGES].sort();
  check(
    JSON.stringify(storyImageNames) === JSON.stringify(expectedStoryImageNames),
    'the story uses only its three place-specific photographs',
    storyImageNames.join(', '),
  );

  /* 5b — first-draft visual machinery stays out of the published page ------- */
  const editing = await page.evaluate(() => {
    const textOf = (element) => element?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
    const cta = [...document.querySelectorAll('header a, header button')].find((element) =>
      /plan my journey/i.test(textOf(element)),
    );
    const closeCta = [...document.querySelectorAll('#south-close a, #south-close button')].find(
      (element) => /plan my journey/i.test(textOf(element)),
    );
    const close = document.querySelector('#south-close p');
    return {
      briefs: document.querySelectorAll('[data-image-brief]').length,
      chapterIndexes: document.querySelectorAll('main nav[aria-label="Chapters"]').length,
      gradients: [...document.querySelectorAll('main *')].filter((element) =>
        /gradient\(/i.test(getComputedStyle(element).backgroundImage),
      ).length,
      reveals: document.querySelectorAll('main [data-reveal]').length,
      waysImages: document.querySelectorAll('#ways-to-travel img').length,
      ctaRadius: cta ? parseFloat(getComputedStyle(cta).borderTopLeftRadius) : null,
      closeCtaRadius: closeCta
        ? parseFloat(getComputedStyle(closeCta).borderTopLeftRadius)
        : null,
      clientProxyClasses: document.querySelectorAll('[class*="Attempted to call"]').length,
      closeWords: textOf(close).split(/\s+/).filter(Boolean).length,
    };
  });
  check(editing.briefs === 0, 'no production briefs are exposed to visitors', `${editing.briefs} found`);
  check(editing.chapterIndexes === 0, 'the hero has no generic chapter index', `${editing.chapterIndexes} found`);
  check(editing.gradients === 0, 'the story uses no decorative gradients', `${editing.gradients} found`);
  check(editing.reveals <= 1, 'motion is reserved for one explanatory moment', `${editing.reveals} reveals`);
  check(editing.waysImages === 0, 'travel modes avoid a repeated image grid', `${editing.waysImages} images`);
  check(
    editing.ctaRadius !== null &&
      editing.ctaRadius <= 6 &&
      editing.closeCtaRadius !== null &&
      editing.closeCtaRadius <= 6 &&
      editing.clientProxyClasses === 0,
    'the destination CTAs are squared without client-proxy classes',
    `header ${editing.ctaRadius ?? 'missing'}px, close ${editing.closeCtaRadius ?? 'missing'}px, proxies ${editing.clientProxyClasses}`,
  );
  check(editing.closeWords <= 32, 'the close stays editorially concise', `${editing.closeWords} words`);

  /* 6 — grounds alternate --------------------------------------------------- */
  const grounds = await page.evaluate(() =>
    [...document.querySelectorAll('main > section, main > div > section')].map((s) => ({
      id: s.id || '(unnamed)',
      bg: getComputedStyle(s).backgroundColor,
    })),
  );
  const collisions = grounds
    .map((g, i) => (i > 0 && g.bg === grounds[i - 1].bg ? `${grounds[i - 1].id} → ${g.id}` : null))
    .filter(Boolean);
  check(
    collisions.length === 0,
    'no two adjacent sections share a ground',
    collisions.join(', ') || `${grounds.length} sections`,
  );

  /* 7 — the map is drawn, not cropped -------------------------------------- */
  const map = await page.evaluate(() => {
    const svg = document.querySelector('#understand-the-south svg[role="img"]');
    if (!svg) return null;
    const [vx, vy, vw, vh] = svg.getAttribute('viewBox').split(/\s+/).map(Number);
    const outside = [];
    for (const el of svg.querySelectorAll('path, text, circle')) {
      const b = el.getBBox();
      if (b.x < vx - 0.5 || b.y < vy - 0.5 || b.x + b.width > vx + vw + 0.5 || b.y + b.height > vy + vh + 0.5) {
        outside.push(el.textContent || el.tagName);
      }
    }
    return {
      fits: svg.getAttribute('preserveAspectRatio')?.includes('meet'),
      outside,
      rivers: svg.querySelectorAll('path[pathLength]').length,
      labels: svg.querySelectorAll('text').length,
    };
  });
  check(Boolean(map), 'the atlas map renders', map ? `${map.rivers} rivers` : 'missing');
  check(map?.fits === true, 'the map fits rather than crops', map?.fits ? 'meet' : 'slice');
  check(
    map?.outside.length === 0,
    'nothing on the map is clipped by its viewBox',
    map?.outside.join(', ') || `${map?.labels} labels inside`,
  );

  /* 8 — anchors clear the fixed header ------------------------------------- */
  const anchors = await page.evaluate(() =>
    ['nyerere', 'ruaha', 'udzungwa', 'mikumi'].map((id) => {
      const target = document.getElementById(id);
      return {
        id,
        exists: Boolean(target),
        scrollMargin: target ? parseFloat(getComputedStyle(target).scrollMarginTop) : 0,
      };
    }),
  );
  check(
    anchors.every((a) => a.exists && a.scrollMargin >= 60),
    'anchored chapters clear the fixed header',
    anchors.map((a) => `#${a.id}:${a.scrollMargin}`).join(' '),
  );

  /* 9 — reduced motion drops the movement ---------------------------------- */
  const reduced = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  const rmPage = await reduced.newPage();
  await rmPage.goto(base + ROUTE, { waitUntil: 'networkidle' });
  await rmPage.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
  await rmPage.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight / 2) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30)));
    }
  });
  await rmPage.waitForTimeout(600);
  const motion = await rmPage.evaluate(() => {
    /* ⚠ Sample a river **inside a settled reveal**, and read the *duration*.
       The first version of this check queried `.river-draw` anywhere and
       asserted `transitionProperty !== 'all'` — which fails on a correct page
       for two reasons at once. The first match is the hero's map, which is not
       inside a `Reveal` at all and so never had a transition to drop; and the
       CSS default for `transition-property` is `all` on every element that
       declares no transition, so "all" is what a *stopped* animation reports.
       The honest question is whether the settled state still animates, and the
       answer to that is a duration. */
    const shown = document.querySelector('[data-reveal="shown"] .river-draw');
    const probe = document.createElement('div');
    probe.className = 'reveal';
    probe.dataset.reveal = 'hidden';
    document.body.append(probe);
    const translate = getComputedStyle(probe).translate;
    probe.remove();
    return {
      sampled: Boolean(shown),
      riverDuration: shown ? getComputedStyle(shown).transitionDuration : null,
      riverOffset: shown ? getComputedStyle(shown).strokeDashoffset : '0px',
      revealTranslate: translate,
    };
  });
  check(
    motion.sampled && /^0s(,\s*0s)*$/.test(motion.riverDuration ?? ''),
    'reduced motion stops the river drawing itself',
    motion.sampled ? `duration ${motion.riverDuration}` : 'no settled river sampled',
  );
  check(
    parseFloat(motion.riverOffset) === 0,
    'reduced motion still shows the finished map',
    `offset ${motion.riverOffset}`,
  );
  check(
    motion.revealTranslate === 'none',
    'reduced motion drops the reveal travel',
    motion.revealTranslate,
  );
  await reduced.close();

  /* 10 — no horizontal scroll at any width --------------------------------- */
  const responsive = [];
  for (const viewport of VIEWPORTS) {
    const c = await browser.newContext({ viewport });
    const p = await c.newPage();
    await p.goto(base + ROUTE, { waitUntil: 'networkidle' });
    responsive.push(await p.evaluate(({ width, height }) => {
      const h1 = document.querySelector('main > section:first-child h1');
      const lines = h1
        ? Math.round(h1.getBoundingClientRect().height / parseFloat(getComputedStyle(h1).lineHeight))
        : 0;
      const ratioOf = (selector) => {
        const image = document.querySelector(selector);
        if (!image) return null;
        const box = image.getBoundingClientRect();
        return box.width / box.height;
      };
      const mapLabelBoxes = [...document.querySelectorAll('#understand-the-south svg text')].map(
        (label) => {
          const box = label.getBoundingClientRect();
          return {
            text: label.textContent?.trim() ?? '',
            left: box.left,
            top: box.top,
            right: box.right,
            bottom: box.bottom,
            height: box.height,
          };
        },
      );
      const mapLabelOverlaps = [];
      for (let a = 0; a < mapLabelBoxes.length; a += 1) {
        for (let b = a + 1; b < mapLabelBoxes.length; b += 1) {
          const x =
            Math.min(mapLabelBoxes[a].right, mapLabelBoxes[b].right) -
            Math.max(mapLabelBoxes[a].left, mapLabelBoxes[b].left);
          const y =
            Math.min(mapLabelBoxes[a].bottom, mapLabelBoxes[b].bottom) -
            Math.max(mapLabelBoxes[a].top, mapLabelBoxes[b].top);
          if (x > 1 && y > 1) {
            mapLabelOverlaps.push(`${mapLabelBoxes[a].text}/${mapLabelBoxes[b].text}`);
          }
        }
      }
      const logo = document.querySelector('header img');
      const logoBox = logo?.getBoundingClientRect();
      return {
        width,
        height,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        pageHeight: document.documentElement.scrollHeight,
        heroLines: lines,
        ruahaRatio: ratioOf('#ruaha img'),
        mikumiRatio: ratioOf('#mikumi img'),
        smallestMapLabel: mapLabelBoxes.length
          ? Math.min(...mapLabelBoxes.map((label) => label.height))
          : 0,
        mapLabelOverlaps,
        mapLabelsOutside: mapLabelBoxes
          .filter((label) => label.left < -0.5 || label.right > window.innerWidth + 0.5)
          .map((label) => label.text),
        logoRatio: logoBox && logoBox.height ? logoBox.width / logoBox.height : 0,
        logoNaturalRatio:
          logo && logo.naturalHeight ? logo.naturalWidth / logo.naturalHeight : 0,
      };
    }, viewport));
    await c.close();
  }
  const overflows = responsive.filter((item) => item.overflow > 0);
  check(
    overflows.length === 0,
    'no horizontal scroll at any width',
    overflows.map((item) => `${item.width}px:+${item.overflow}`).join(' ') ||
      VIEWPORTS.map((item) => item.width).join(', '),
  );
  const narrowHeroFailures = responsive.filter((item) => item.width <= 430 && item.heroLines > 4);
  check(
    narrowHeroFailures.length === 0,
    'the narrow hero never exceeds four lines',
    narrowHeroFailures.map((item) => `${item.width}px:${item.heroLines}`).join(' ') || '360–430px clear',
  );
  const cropFailures = responsive.filter(
    (item) =>
      item.width <= 1024 &&
      ((item.ruahaRatio ?? 0) < 1.3 || (item.mikumiRatio ?? 0) < 1.3),
  );
  check(
    cropFailures.length === 0,
    'Ruaha and Mikumi use landscape crops through tablet',
    cropFailures
      .map((item) => `${item.width}px:${item.ruahaRatio?.toFixed(2)}/${item.mikumiRatio?.toFixed(2)}`)
      .join(' ') || 'all at least 1.3:1',
  );
  const mapLabelFailures = responsive.filter(
    (item) => item.width <= 430 && item.smallestMapLabel < 8,
  );
  check(
    mapLabelFailures.length === 0,
    'mobile atlas labels remain legible at rendered scale',
    mapLabelFailures
      .map((item) => `${item.width}px:${item.smallestMapLabel.toFixed(1)}px`)
      .join(' ') || 'smallest label at least 8px high',
  );
  const mapCompositionFailures = responsive.filter(
    (item) =>
      item.width <= 430 &&
      (item.mapLabelOverlaps.length > 0 || item.mapLabelsOutside.length > 0),
  );
  check(
    mapCompositionFailures.length === 0,
    'mobile atlas labels neither collide nor leave the viewport',
    mapCompositionFailures
      .map(
        (item) =>
          `${item.width}px overlaps:${item.mapLabelOverlaps.join('|') || 'none'} outside:${item.mapLabelsOutside.join('|') || 'none'}`,
      )
      .join(' ') || '360–430px clear',
  );
  const logoFailures = responsive.filter(
    (item) =>
      !item.logoRatio ||
      !item.logoNaturalRatio ||
      Math.abs(item.logoRatio / item.logoNaturalRatio - 1) > 0.02,
  );
  check(
    logoFailures.length === 0,
    'the header wordmark keeps its intrinsic proportions',
    logoFailures
      .map((item) => `${item.width}px:${item.logoRatio.toFixed(2)}/${item.logoNaturalRatio.toFixed(2)}`)
      .join(' ') || 'all target widths within 2%',
  );
  const heightFailures = responsive.filter((item) => {
    const cap = PAGE_HEIGHT_CAPS.get(item.width);
    return cap !== undefined && item.pageHeight > cap;
  });
  check(
    heightFailures.length === 0,
    'the edit stays within its breakpoint length budgets',
    heightFailures
      .map((item) => `${item.width}px:${item.pageHeight}/${PAGE_HEIGHT_CAPS.get(item.width)}`)
      .join(' ') || 'all target widths under cap',
  );

  /* 11 — nothing threw ------------------------------------------------------ */
  check(consoleErrors.length === 0, 'no console errors', consoleErrors.join(' | ') || 'clean');
} finally {
  await browser.close();
  await server.close();
}

const failed = results.filter((r) => !r.ok);
console.log('\nSouthern Circuit gate\n');
for (const r of results) {
  console.log(`  ${r.ok ? 'ok  ' : 'FAIL'}  ${r.name}${r.detail ? ` — ${r.detail}` : ''}`);
}
console.log(
  `\nSOUTHERN CIRCUIT GATE: ${failed.length ? 'FAIL' : 'PASS'} — ${results.length - failed.length}/${results.length} checks\n`,
);
process.exit(failed.length ? 1 : 0);
