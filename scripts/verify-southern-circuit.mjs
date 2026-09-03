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
 * register, one heading level at a time, alt text on every photograph, a
 * commissioning brief on every frame that has no photograph, and no horizontal
 * scroll at any width.
 *
 * Run: node scripts/verify-southern-circuit.mjs
 */
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3178;
const ROUTE = '/destinations/southern-tanzania/';
const WIDTHS = [360, 390, 768, 1024, 1440, 1800];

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
const SOURCED_FIGURES = ['30,893', '20,226', '1,990', '3,230', '170', '440', '2,500'];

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

  /* 5 — pictures and the briefs that stand in for them ---------------------- */
  const media = await page.evaluate(() => ({
    imagesWithoutAlt: [...document.querySelectorAll('main img')].filter(
      (i) => !i.getAttribute('alt')?.trim(),
    ).length,
    images: document.querySelectorAll('main img').length,
    briefs: [...document.querySelectorAll('[data-image-brief]')].map((f) => ({
      hasPlace: /minimum [\d,]+ px wide/i.test(f.innerText),
      ratio: getComputedStyle(f).aspectRatio,
      overflows: f.scrollHeight > f.clientHeight + 1,
    })),
  }));
  check(media.imagesWithoutAlt === 0, 'every photograph carries alt text', `${media.images} images`);
  check(
    media.briefs.length > 0 && media.briefs.every((b) => b.hasPlace),
    'every image brief states its place and minimum width',
    `${media.briefs.length} briefs`,
  );
  check(
    media.briefs.every((b) => b.ratio !== 'auto'),
    'every brief reserves its space before it is filled',
    'no unsized frames',
  );
  check(
    media.briefs.every((b) => !b.overflows),
    'no brief overruns its own frame',
    `${media.briefs.filter((b) => b.overflows).length} overflowing`,
  );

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
  const anchors = await page.evaluate(() => {
    const links = [...document.querySelectorAll('nav[aria-label="Chapters"] a')];
    return links.map((a) => {
      const target = document.querySelector(a.getAttribute('href'));
      return {
        href: a.getAttribute('href'),
        exists: Boolean(target),
        scrollMargin: target ? parseFloat(getComputedStyle(target).scrollMarginTop) : 0,
      };
    });
  });
  check(
    anchors.length === 4 && anchors.every((a) => a.exists),
    'every chapter link in the hero index has a target',
    `${anchors.filter((a) => a.exists).length}/${anchors.length}`,
  );
  check(
    anchors.every((a) => a.scrollMargin >= 60),
    'anchored chapters clear the fixed header',
    anchors.map((a) => `${a.href}:${a.scrollMargin}`).join(' '),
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
  const overflows = [];
  for (const width of WIDTHS) {
    const c = await browser.newContext({ viewport: { width, height: 900 } });
    const p = await c.newPage();
    await p.goto(base + ROUTE, { waitUntil: 'networkidle' });
    const over = await p.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    if (over > 0) overflows.push(`${width}px:+${over}`);
    await c.close();
  }
  check(overflows.length === 0, 'no horizontal scroll at any width', overflows.join(' ') || WIDTHS.join(', '));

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
