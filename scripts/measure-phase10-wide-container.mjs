/**
 * Phase 10 wide-container baseline and after-state instrument.
 *
 * Measures the real static export at 390 / 768 / 1440 / 1800. It deliberately
 * records both border and content boxes: several current homepage containers
 * carry percentage padding, and treating their border edge as the editorial
 * edge is the exact arithmetic mistake this phase is correcting.
 *
 * Usage:
 *   node scripts/measure-phase10-wide-container.mjs --out baseline
 *   node scripts/measure-phase10-wide-container.mjs --out final
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { withServer } from './lib/server.mjs';

const PORT = 3260;
const OUT_DIR = path.resolve('.planning/2026-09-01-shared-wide-container/assets');
const OUT_NAME = (() => {
  const index = process.argv.indexOf('--out');
  return index >= 0 && process.argv[index + 1] ? process.argv[index + 1] : 'measurement';
})();

const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
  { width: 1800, height: 1000 },
];

const evaluateGeometry = () => {
  const round = (value) => +value.toFixed(1);
  const box = (element) => {
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    return {
      left: round(rect.left),
      right: round(rect.right),
      width: round(rect.width),
      top: round(rect.top + window.scrollY),
      bottom: round(rect.bottom + window.scrollY),
      height: round(rect.height),
      widthPctVw: round((rect.width / window.innerWidth) * 100),
      gutterLeft: round(rect.left),
      gutterRight: round(window.innerWidth - rect.right),
    };
  };

  const contentBox = (element) => {
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const left = rect.left + parseFloat(style.paddingLeft || '0');
    const right = rect.right - parseFloat(style.paddingRight || '0');
    return {
      left: round(left),
      right: round(right),
      width: round(right - left),
      widthPctVw: round(((right - left) / window.innerWidth) * 100),
      gutterLeft: round(left),
      gutterRight: round(window.innerWidth - right),
      paddingLeft: style.paddingLeft,
      paddingRight: style.paddingRight,
      maxWidth: style.maxWidth,
    };
  };

  const union = (...boxes) => {
    const present = boxes.filter(Boolean);
    if (!present.length) return null;
    const left = Math.min(...present.map((item) => item.left));
    const right = Math.max(...present.map((item) => item.right));
    return {
      left: round(left),
      right: round(right),
      width: round(right - left),
      widthPctVw: round(((right - left) / window.innerWidth) * 100),
      gutterLeft: round(left),
      gutterRight: round(window.innerWidth - right),
    };
  };

  const moment = (name) => document.querySelector(`[data-home-section="${name}"]`);
  const section = (name) => moment(name)?.querySelector('section') || null;
  const firstChild = (name) => section(name)?.firstElementChild || null;

  const manifesto = section('manifesto');
  const manifestoChildren = manifesto ? [...manifesto.children] : [];
  const manifestoTop = manifestoChildren[0] || null;
  const natronFigure = manifesto?.querySelector('figure') || null;
  const manifestoBottom = manifestoChildren.at(-1) || null;

  const beyond = section('beyond-iconic');
  const beyondGrid = beyond?.firstElementChild || null;
  const beyondFigure = beyond?.querySelector('figure') || null;
  const beyondCopy = beyondGrid
    ? [...beyondGrid.children].find((child) => child !== beyondFigure) || null
    : null;
  const beyondFigureBox = box(beyondFigure);
  const beyondCopyContent = contentBox(beyondCopy);

  const travel = section('travel-purpose');
  const purposeContent = travel?.querySelector('[data-over-media="purpose"]') || null;
  const trust = firstChild('trust');
  const plan = firstChild('plan');

  const frame = (name) => {
    const element = firstChild(name);
    return { border: box(element), content: contentBox(element) };
  };

  const natronImage = natronFigure?.querySelector('img') || null;
  const natronStyle = natronImage ? getComputedStyle(natronImage) : null;
  const mosaic = section('destinations')?.querySelector('[data-chapter-gallery]') || null;
  const mosaicTiles = mosaic
    ? [...mosaic.querySelectorAll('[data-chapter]')].map((tile) => ({
        id: tile.getAttribute('data-chapter'),
        ...box(tile),
      }))
    : [];
  const experienceStories = section('experiences')
    ? [...section('experiences').querySelectorAll('[data-experience]')].map((story) => {
        const figure = story.querySelector('figure');
        const body = story.querySelector('[data-experience-body]');
        const copy = body?.parentElement || null;
        return {
          id: story.getAttribute('data-experience'),
          frame: box(story),
          figure: box(figure),
          copy: box(copy),
          imageSide:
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

  return {
    viewport: { width: window.innerWidth, height: window.innerHeight },
    overflow: {
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      pixels: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    },
    reference: {
      section: box(beyond),
      grid: box(beyondGrid),
      figure: beyondFigureBox,
      copyBorder: box(beyondCopy),
      copyContent: beyondCopyContent,
      meaningfulUnion: union(beyondFigureBox, beyondCopyContent),
      templateColumns: beyondGrid ? getComputedStyle(beyondGrid).gridTemplateColumns : null,
    },
    frames: {
      manifesto: {
        topBorder: box(manifestoTop),
        topContent: contentBox(manifestoTop),
        image: box(natronFigure),
        bottomBorder: box(manifestoBottom),
        bottomContent: contentBox(manifestoBottom),
      },
      destinations: frame('destinations'),
      experiences: frame('experiences'),
      itineraries: frame('itineraries'),
      reasons: frame('reasons'),
      travelPurpose: {
        section: box(travel),
        content: box(purposeContent),
      },
      trust: { border: box(trust), content: contentBox(trust) },
      plan: { border: box(plan), content: contentBox(plan) },
    },
    preservation: {
      hero: {
        section: box(hero),
        heading: heroHeading?.textContent?.trim().replace(/\s+/g, ' ') || null,
        headingBox: box(heroHeading),
        image: box(heroImage),
        imageFile: heroImage ? (heroImage.currentSrc || heroImage.src).split('/').pop() : null,
        objectPosition: heroImage ? getComputedStyle(heroImage).objectPosition : null,
      },
      footer: {
        box: box(footer),
        background: footer ? getComputedStyle(footer).backgroundColor : null,
        text: footer?.textContent?.trim().replace(/\s+/g, ' ') || null,
      },
      natron: {
        figure: box(natronFigure),
        image: box(natronImage),
        objectFit: natronStyle?.objectFit || null,
        objectPosition: natronStyle?.objectPosition || null,
        aspectRatio: natronStyle?.aspectRatio || null,
      },
      mosaic: {
        box: box(mosaic),
        aspectRatio: mosaic ? getComputedStyle(mosaic).aspectRatio : null,
        tiles: mosaicTiles,
      },
      experiences: experienceStories,
      purposeHeight: box(travel)?.height || null,
    },
  };
};

async function warmPage(page) {
  await page.evaluate(async () => {
    const images = [...document.querySelectorAll('img')];
    for (const image of images) {
      image.loading = 'eager';
      image.fetchPriority = 'high';
    }
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight * 0.8) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 35));
    }
    window.scrollTo(0, 0);
    const deadline = Date.now() + 30_000;
    while (images.some((image) => !image.complete) && Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    await document.fonts.ready;
  });
  await page.waitForTimeout(250);
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const report = { measuredAt: new Date().toISOString(), widths: {} };

  await withServer(PORT, async (base) => {
    const browser = await chromium.launch();
    try {
      for (const viewport of VIEWPORTS) {
        const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
        await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
        await page.waitForLoadState('networkidle').catch(() => {});
        await warmPage(page);

        report.widths[viewport.width] = await page.evaluate(evaluateGeometry);

        await page.locator('[data-home-section="hero"]').screenshot({
          path: path.join(OUT_DIR, `${OUT_NAME}-hero-${viewport.width}.png`),
        });

        // A fixed header is composited at a scrolled offset by full-page capture.
        // Pin it to the document top for an honest whole-page reference, then
        // restore its inline style before closing the page.
        const headerStyle = await page.evaluate(() => {
          const header = document.querySelector('header');
          if (!header) return null;
          const previous = header.getAttribute('style');
          header.style.position = 'absolute';
          header.style.top = '0';
          header.style.left = '0';
          header.style.right = '0';
          return previous;
        });
        await page.screenshot({
          path: path.join(OUT_DIR, `${OUT_NAME}-full-${viewport.width}.png`),
          fullPage: true,
        });
        await page.evaluate((previous) => {
          const header = document.querySelector('header');
          if (!header) return;
          if (previous == null) header.removeAttribute('style');
          else header.setAttribute('style', previous);
        }, headerStyle);

        const width = report.widths[viewport.width];
        console.log(
          `${viewport.width}px  Beyond figure ${width.reference.figure.left}..${width.reference.figure.right}` +
            ` (${width.reference.figure.width})  meaningful ${width.reference.meaningfulUnion.left}..${width.reference.meaningfulUnion.right}` +
            `  mosaic ${width.frames.destinations.border.left}..${width.frames.destinations.border.right}` +
            `  close ${width.frames.plan.border.left}..${width.frames.plan.border.right}` +
            `  overflow ${width.overflow.pixels}`,
        );

        await page.close();
      }
    } finally {
      await browser.close();
    }
  });

  const output = path.join(OUT_DIR, `${OUT_NAME}.json`);
  writeFileSync(output, `${JSON.stringify(report, null, 2)}\n`);
  console.log(`wrote ${path.relative(process.cwd(), output)}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
