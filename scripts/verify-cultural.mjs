#!/usr/bin/env node
/**
 * Contract gate for the source-grounded Cultural Experiences page.
 *
 * Unlike the homepage/About gates, cultural copy cannot be compared to a live
 * extraction: the local WordPress archive has media but no page database, and
 * the live route was unavailable during reconstruction. The approved design
 * spec is therefore the source for copy and order, while the page-specific
 * public-assets manifest is the source for image facts.
 *
 * Usage: npm run build && node scripts/verify-cultural.mjs
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { chromium } from 'playwright';
import { CONTRAST_PROBE, measureOverMedia } from './lib/contrast-probe.mjs';
import { imageSize } from './lib/image-size.mjs';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3121;
const BASE = `http://127.0.0.1:${PORT}`;
const PATH = '/cultural/';
const ROUTE_PATH = 'src/app/cultural/page.tsx';
const MANIFEST_PATH =
  'docs/research/terratanganyikasafaris.com/raw/cultural/public-assets.json';

const EXPECTED_COPY = [
  'Cultural Experiences',
  'Every landscape carries a living story',
  'See the highlands through local knowledge',
  'Make time to listen and learn',
  'Travel with curiosity and respect',
  'Add culture to your safari',
  'Start planning',
];

const EXPECTED_SECTIONS = [
  'cultural-introduction',
  'ngorongoro',
  'lake-eyasi',
  'travel-principles',
];

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

const norm = (value) => value.replace(/\s+/g, ' ').trim();

/** Authored visible text, without RSC payloads in scripts. */
const visibleSourceText = () => {
  const skip = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE']);
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) =>
      skip.has(node.parentElement?.tagName ?? '')
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT,
  });
  const parts = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    parts.push(node.textContent ?? '');
  }
  return parts.join(' ');
};

async function checkManifest() {
  check('assets — cultural manifest exists', existsSync(MANIFEST_PATH), MANIFEST_PATH);
  if (!existsSync(MANIFEST_PATH)) return null;

  const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
  const expected = [
    'hadzabe.jpg',
    'image-69.jpg',
    'maasai-2-at-ngorongoro.jpg',
    'maasai-at-ngorongoro.jpg',
  ];
  const names = Object.keys(manifest.assets ?? {}).sort();
  check(
    'assets — manifest pins exactly four cultural files',
    JSON.stringify(names) === JSON.stringify(expected),
    names.join(', '),
  );

  for (const name of expected) {
    const asset = manifest.assets?.[name];
    if (!asset) continue;
    const file = `public${asset.src}`;
    const size = existsSync(file) ? await imageSize(file) : null;
    const bytes = existsSync(file) ? statSync(file).size : null;
    check(
      `assets — ${name} matches its manifest`,
      Boolean(size) &&
        size.w === asset.width &&
        size.h === asset.height &&
        bytes === asset.bytes,
      size ? `${size.w}x${size.h}, ${bytes} bytes` : 'missing or undecodable',
    );
  }
  return manifest;
}

async function main() {
  const manifest = await checkManifest();
  check('route source — cultural page exists', existsSync(ROUTE_PATH), ROUTE_PATH);

  /* RED can be established without serving an export while unrelated source is
     changing concurrently. Once the route exists, this guard falls through to
     the complete browser contract below; it never lets a built page pass. */
  if (!existsSync(ROUTE_PATH)) {
    const failures = results.filter((result) => !result.pass);
    console.log(`\n${results.length - failures.length}/${results.length} checks passed`);
    process.exit(1);
  }

  const server = await startStaticServer(PORT);
  const browser = await chromium.launch();

  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const failedRequests = [];
    const thirdParty = [];

    page.on('requestfailed', (request) => failedRequests.push(request.url()));
    page.on('response', (response) => {
      if (response.status() >= 400 && response.url() !== `${BASE}${PATH}`) {
        failedRequests.push(`${response.status()} ${response.url()}`);
      }
    });
    page.on('request', (request) => {
      if (!request.url().startsWith(BASE) && !request.url().startsWith('data:')) {
        thirdParty.push(request.url());
      }
    });

    const response = await page.goto(`${BASE}${PATH}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready).catch(() => {});

    check('route — /cultural/ returns 200', response?.status() === 200, `${response?.status()}`);

    const h1s = await page.locator('main h1').allTextContents();
    check(
      'identity — exactly one h1 reads "Cultural Experiences"',
      h1s.length === 1 && norm(h1s[0]) === 'Cultural Experiences',
      h1s.map(norm).join(' | ') || '(none)',
    );

    const sourceText = norm(await page.evaluate(visibleSourceText));
    const missingCopy = EXPECTED_COPY.filter((value) => !sourceText.includes(value));
    check(
      `copy — all ${EXPECTED_COPY.length} required runs render`,
      missingCopy.length === 0,
      missingCopy.join(' | '),
    );

    const sectionIds = await page.locator('main > section[id]').evaluateAll((sections) =>
      sections.map((section) => section.id),
    );
    const positions = EXPECTED_SECTIONS.map((id) => sectionIds.indexOf(id));
    check(
      'structure — cultural sections render in approved order',
      positions.every((position) => position >= 0) &&
        positions.every((position, index) => index === 0 || position > positions[index - 1]),
      sectionIds.join(' → '),
    );

    const headings = await page.locator('main h1, main h2, main h3, main h4, main h5, main h6')
      .evaluateAll((elements) =>
        elements
          .filter((element) => element.getClientRects().length > 0)
          .map((element) => ({
            level: Number(element.tagName.slice(1)),
            text: element.textContent?.replace(/\s+/g, ' ').trim() ?? '',
          })),
      );
    const skips = headings.filter(
      (heading, index) => index > 0 && heading.level > headings[index - 1].level + 1,
    );
    check(
      'accessibility — heading hierarchy has no skipped levels',
      headings[0]?.level === 1 && skips.length === 0,
      skips.map((heading) => `h${heading.level} ${heading.text}`).join(' | '),
    );

    await page.evaluate(async () => {
      const step = window.innerHeight * 0.8;
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 80));
      }
      window.scrollTo(0, 0);
    });

    if (manifest) {
      for (const [name, asset] of Object.entries(manifest.assets ?? {})) {
        const rendered = await page.locator(`img[src$="${asset.src}"]`).evaluateAll((images) =>
          images.map((image) => ({
            alt: image.getAttribute('alt'),
            width: image.naturalWidth,
            height: image.naturalHeight,
          })),
        );
        check(
          `images — ${name} renders and decodes`,
          rendered.length > 0 && rendered.every((image) => image.width > 0 && image.height > 0),
          JSON.stringify(rendered),
        );
        check(
          `images — ${name} uses its declared accessibility role`,
          asset.decorative
            ? rendered.length > 0 && rendered.every((image) => image.alt === '')
            : rendered.length > 0 && rendered.every((image) => image.alt === asset.alt),
          rendered.map((image) => JSON.stringify(image.alt)).join(', '),
        );
      }
    }

    const planningButton = page.getByRole('button', { name: 'Start planning', exact: true });
    check(
      'enquiry — Start planning is one button, not a link',
      (await planningButton.count()) === 1 &&
        (await page.getByRole('link', { name: 'Start planning', exact: true }).count()) === 0,
    );
    check(
      'enquiry — main adds no dead contacts link',
      (await page.locator('main a[href="/contacts/"]').count()) === 0,
    );

    if ((await planningButton.count()) === 1) {
      await planningButton.scrollIntoViewIfNeeded();
      await planningButton.focus();
      await planningButton.click();
      const dialog = page.getByRole('dialog', { name: /Make your booking today with us\./i });
      check('enquiry — cultural CTA opens the shared modal', await dialog.isVisible().catch(() => false));
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'hidden' }).catch(() => {});
      const focusText = await page.evaluate(() => document.activeElement?.textContent?.trim() ?? '');
      check(
        'enquiry — Escape closes the modal and restores CTA focus',
        !(await dialog.isVisible().catch(() => false)) && focusText === 'Start planning',
        focusText || '(no focused text)',
      );
    }

    const layout = [];
    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.waitForTimeout(250);

      const measurement = await page.evaluate(() => {
        const box = (element) => {
          if (!element) return null;
          const rect = element.getBoundingClientRect();
          return {
            left: Math.round(rect.left),
            right: Math.round(rect.right),
            top: Math.round(rect.top + window.scrollY),
            bottom: Math.round(rect.bottom + window.scrollY),
          };
        };
        const sections = ['ngorongoro', 'lake-eyasi'].map((id) => {
          const section = document.getElementById(id);
          const figure = box(section?.querySelector('figure'));
          const copy = box(section?.querySelector('figure + div'));
          return { id, figure, copy };
        });
        return {
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          sections,
        };
      });
      layout.push({ width, ...measurement });

      check(
        `responsive — no horizontal overflow at ${width}px`,
        measurement.overflow <= 1,
        `${measurement.overflow}px`,
      );

      const correct = measurement.sections.every(({ figure, copy }) => {
        if (!figure || !copy) return false;
        if (width < 769) return figure.bottom <= copy.top + 1;
        return (
          Math.abs(figure.top - copy.top) <= 2 &&
          (figure.right <= copy.left + 1 || copy.right <= figure.left + 1)
        );
      });
      check(
        `responsive — media sections ${width < 769 ? 'stack' : 'split'} at ${width}px`,
        correct,
        JSON.stringify(measurement.sections),
      );
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(250);

    const flatContrast = await page.evaluate(CONTRAST_PROBE);
    const flatFailures = flatContrast.filter((run) => run.ratio < run.min);
    check(
      'contrast — flat-ground probe samples text and finds no failures',
      flatContrast.length > 0 && flatFailures.length === 0,
      flatFailures.map((run) => `${run.text} ${run.ratio}:${run.min}`).join(' | '),
    );

    const mediaContrast = await measureOverMedia(page);
    check(
      'contrast — every declared media zone is sampled',
      mediaContrast.sections >= 3 && mediaContrast.measured > 0,
      `${mediaContrast.sections} zones, ${mediaContrast.measured} runs`,
    );
    check(
      'contrast — over-media probe finds no failures',
      mediaContrast.failures.length === 0,
      mediaContrast.failures
        .map((run) => `${run.text} ${run.ratio}:${run.min}`)
        .join(' | '),
    );

    check('network — no third-party requests', thirdParty.length === 0, thirdParty.join(' | '));
    check(
      'network — no failed or error asset requests',
      failedRequests.length === 0,
      failedRequests.join(' | '),
    );
  } finally {
    await browser.close();
    await server.close();
  }

  const failures = results.filter((result) => !result.pass);
  console.log(`\n${results.length - failures.length}/${results.length} checks passed`);
  if (failures.length) process.exit(1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
