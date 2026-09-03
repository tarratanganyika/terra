/**
 * Phase 10 regression gate: one homepage-body frame at wide desktop sizes,
 * preserved narrow-screen composition, and explicit Hero/Footer exceptions.
 *
 * Run `npm run build` first. This gate serves and measures the static export.
 */
import { chromium } from 'playwright';
import { withServer } from './lib/server.mjs';

const PORT = 3261;
const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
  { width: 1800, height: 1000 },
];

const results = [];
const check = (ok, label, detail = '') => {
  results.push({ ok: Boolean(ok), label, detail });
  console.log(`${ok ? '✓' : '✗'} ${label}${detail ? ` — ${detail}` : ''}`);
};
const near = (actual, expected, tolerance = 1.1) =>
  actual != null && Math.abs(actual - expected) <= tolerance;
const aligned = (actual, expected) =>
  actual && near(actual.left, expected.left) && near(actual.right, expected.right);

const probe = () => {
  const one = (value) => +value.toFixed(1);
  const box = (element) => {
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    return {
      left: one(rect.left),
      right: one(rect.right),
      width: one(rect.width),
      height: one(rect.height),
      top: one(rect.top + window.scrollY),
    };
  };
  const contentBox = (element) => {
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const left = rect.left + parseFloat(style.paddingLeft || '0');
    const right = rect.right - parseFloat(style.paddingRight || '0');
    return { left: one(left), right: one(right), width: one(right - left) };
  };
  const moment = (name) => document.querySelector(`[data-home-section="${name}"]`);
  const section = (name) => moment(name)?.querySelector('section') || null;
  const child = (name) => section(name)?.firstElementChild || null;

  const manifesto = section('manifesto');
  const manifestoChildren = manifesto ? [...manifesto.children] : [];
  const manifestoTop = manifestoChildren[0] || null;
  const natron = manifesto?.querySelector('figure') || null;
  const manifestoBottom = manifestoChildren.at(-1) || null;

  const beyond = section('beyond-iconic');
  const beyondGrid = beyond?.firstElementChild || null;
  const beyondFigure = beyond?.querySelector('figure') || null;
  const beyondCopy = beyondGrid
    ? [...beyondGrid.children].find((item) => item !== beyondFigure) || null
    : null;

  const purpose = section('travel-purpose');
  const purposeContent = purpose?.querySelector('[data-over-media="purpose"]') || null;
  const trust = child('trust');
  const plan = child('plan');
  const mosaic = section('destinations')?.querySelector('[data-chapter-gallery]') || null;
  const tiles = mosaic
    ? [...mosaic.querySelectorAll('[data-chapter]')].map((tile) => ({
        id: tile.getAttribute('data-chapter'),
        ...box(tile),
      }))
    : [];
  const experiences = section('experiences');
  const stories = experiences
    ? [...experiences.querySelectorAll('[data-experience]')].map((story) => {
        const figure = story.querySelector('figure');
        const body = story.querySelector('[data-experience-body]');
        const copy = body?.parentElement || null;
        return {
          id: story.getAttribute('data-experience'),
          figure: box(figure),
          copy: box(copy),
          side:
            figure && copy
              ? figure.getBoundingClientRect().left < copy.getBoundingClientRect().left
                ? 'left'
                : 'right'
              : null,
        };
      })
    : [];

  const hero = section('hero');
  const heroImage = hero?.querySelector('img') || null;
  const heroHeading = hero?.querySelector('h1') || null;
  const footer = document.querySelector('footer');
  const natronImage = natron?.querySelector('img') || null;
  const tileRows = new Set(tiles.map((tile) => tile.top)).size;
  const tileAreas = tiles
    .map((tile) => ({ id: tile.id, area: tile.width * tile.height }))
    .sort((a, b) => b.area - a.area);

  return {
    viewport: { width: window.innerWidth, height: window.innerHeight },
    frames: {
      manifestoTop: { border: box(manifestoTop), content: contentBox(manifestoTop) },
      natron: box(natron),
      manifestoBottom: { border: box(manifestoBottom), content: contentBox(manifestoBottom) },
      beyond: box(beyondGrid),
      beyondFigure: box(beyondFigure),
      beyondCopyContent: contentBox(beyondCopy),
      destinations: box(child('destinations')),
      experiences: box(child('experiences')),
      itineraries: box(child('itineraries')),
      reasons: box(child('reasons')),
      purpose: box(purposeContent),
      trust: { border: box(trust), content: contentBox(trust) },
      plan: { border: box(plan), content: contentBox(plan) },
    },
    preserve: {
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      hero: {
        box: box(hero),
        heading: heroHeading?.textContent?.trim().replace(/\s+/g, ' ') || null,
        image: box(heroImage),
        objectPosition: heroImage ? getComputedStyle(heroImage).objectPosition : null,
      },
      footer: box(footer),
      natronObjectPosition: natronImage ? getComputedStyle(natronImage).objectPosition : null,
      natronAspect: natronImage ? getComputedStyle(natronImage).aspectRatio : null,
      purpose: box(purpose),
      mosaic: {
        count: tiles.length,
        rows: tileRows,
        dominantId: tileAreas[0]?.id || null,
        dominance: tileAreas.length > 1 ? one(tileAreas[0].area / tileAreas[1].area) : null,
      },
      experiences: stories,
    },
  };
};

async function measure() {
  const widths = {};
  await withServer(PORT, async (base) => {
    const browser = await chromium.launch();
    try {
      for (const viewport of VIEWPORTS) {
        const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
        await page.goto(`${base}/`, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready.then(() => true));
        widths[viewport.width] = await page.evaluate(probe);
        await page.close();
      }
    } finally {
      await browser.close();
    }
  });
  return widths;
}

const widths = await measure();

for (const viewport of VIEWPORTS) {
  const measured = widths[viewport.width];
  const hero = measured.preserve.hero;
  check(measured.preserve.overflow === 0, `${viewport.width}: no horizontal overflow`);
  check(near(hero.box?.width, viewport.width), `${viewport.width}: Hero remains full width`);
  check(near(hero.box?.height, viewport.height), `${viewport.width}: Hero remains one viewport high`);
  check(hero.heading === 'Remarkable Safaris', `${viewport.width}: Hero copy is unchanged`);
  check(
    hero.objectPosition === '30% 50%',
    `${viewport.width}: Hero crop is unchanged`,
    String(hero.objectPosition),
  );
  check(
    near(measured.preserve.footer?.width, viewport.width),
    `${viewport.width}: Footer remains full width`,
  );
  /* **At least one viewport, not exactly one — decision D-2, 2026-09-03.**
     `CinematicScreen` is `min-h-screen` with its copy in normal flow, and that
     is deliberate: the section is meant to GROW when the copy outgrows the
     screen, because the alternative is `overflow-hidden` clipping the copy the
     way the hero's shape does. Equality held only while the moment carried 25
     words and happened to fit.

     It carries 56 now, and at 390 the section measures 1052px against an 844px
     viewport — the growth this component was built to do, arriving for the first
     time. Asserting equality would have made correct behaviour a gate failure
     and the fix would have been to cut the copy, which is exactly backwards.

     ⚠ **The floor is still asserted.** A section SHORTER than the viewport is a
     real defect — it means `min-h-screen` stopped applying and the moment has
     lost the screen it is supposed to command. */
  check(
    (measured.preserve.purpose?.height ?? 0) >= viewport.height - 1.1,
    `${viewport.width}: Travel With Purpose fills at least one viewport`,
    `${measured.preserve.purpose?.height}px of ${viewport.height}px`,
  );
  check(
    /100%|bottom/.test(measured.preserve.natronObjectPosition || ''),
    `${viewport.width}: Natron keeps its bottom crop`,
    String(measured.preserve.natronObjectPosition),
  );
  check(measured.preserve.mosaic.count === 4, `${viewport.width}: mosaic keeps four tiles`);
  check(
    measured.preserve.mosaic.dominantId === 'north' && measured.preserve.mosaic.dominance >= 1.5,
    `${viewport.width}: North remains dominant`,
    `${measured.preserve.mosaic.dominantId} ${measured.preserve.mosaic.dominance}x`,
  );
}

for (const viewport of VIEWPORTS.filter(({ width }) => width < 1241)) {
  const measured = widths[viewport.width];
  const page = { left: 0, right: viewport.width };
  const inset = { left: viewport.width * 0.05, right: viewport.width * 0.95 };
  for (const [name, frame] of [
    ['manifesto copy', measured.frames.manifestoTop.content],
    ['manifesto statement', measured.frames.manifestoBottom.content],
    ['destinations', measured.frames.destinations],
    ['experiences', measured.frames.experiences],
    ['journeys', measured.frames.itineraries],
    ['why travel with us', measured.frames.reasons],
    ['purpose copy', measured.frames.purpose],
    ['recognition', measured.frames.trust.content],
    ['final CTA', measured.frames.plan.content],
  ]) {
    check(aligned(frame, inset), `${viewport.width}: ${name} keeps its narrow-screen inset`);
  }
  check(aligned(measured.frames.natron, page), `${viewport.width}: Natron remains edge to edge`);
  check(aligned(measured.frames.beyond, page), `${viewport.width}: Beyond remains edge to edge`);
  check(
    aligned(measured.frames.beyondCopyContent, inset),
    `${viewport.width}: Beyond copy keeps its narrow-screen inset`,
  );
}

for (const viewport of VIEWPORTS.filter(({ width }) => width >= 1241)) {
  const measured = widths[viewport.width];
  const width = Math.min(viewport.width * 0.9, 1440);
  const expected = { left: (viewport.width - width) / 2, right: (viewport.width + width) / 2 };
  for (const [name, frame] of [
    ['manifesto lead', measured.frames.manifestoTop.border],
    ['Natron image', measured.frames.natron],
    ['manifesto statement', measured.frames.manifestoBottom.border],
    ['Beyond the Iconic', measured.frames.beyond],
    ['Four Tanzanias', measured.frames.destinations],
    ['Experiences', measured.frames.experiences],
    ['Journeys', measured.frames.itineraries],
    ['Why Travel With Us', measured.frames.reasons],
    ['Travel With Purpose copy', measured.frames.purpose],
    ['Recognition', measured.frames.trust.border],
    ['Plan My Journey', measured.frames.plan.border],
  ]) {
    check(
      aligned(frame, expected),
      `${viewport.width}: ${name} uses the shared frame`,
      frame ? `${frame.left}..${frame.right}; expected ${expected.left}..${expected.right}` : 'missing',
    );
  }
  check(
    near(measured.frames.beyondFigure?.width, width * 0.6),
    `${viewport.width}: Beyond preserves the 60/40 split`,
    `${measured.frames.beyondFigure?.width}; expected ${(width * 0.6).toFixed(1)}`,
  );
  check(measured.preserve.mosaic.rows === 2, `${viewport.width}: mosaic keeps two rows`);
  check(
    measured.preserve.experiences.map((story) => story.side).join(',') === 'left,right,left',
    `${viewport.width}: experience rows keep alternating`,
    measured.preserve.experiences.map((story) => story.side).join(','),
  );
}

const failed = results.filter((result) => !result.ok);
console.log(`\n${failed.length ? 'FAIL' : 'PASS'}: ${results.length - failed.length}/${results.length} checks`);
if (failed.length) process.exit(1);
