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
  'Time with Maasai and Hadzabe hosts, woven into a tailor-made safari.',
  'Every landscape carries a living story',
  'See the highlands through local eyes',
  'Make time to listen and learn',
  'Travel with curiosity and respect',
  'Local Expertise',
  'Tailored Experiences',
  'Responsible Tourism',
  'PLAN WITH US',
  'Add culture to your safari',
  'Start planning',
];

const EXPECTED_PRINCIPLES = [
  'Local Expertise',
  'Tailored Experiences',
  'Responsible Tourism',
];

const EXPECTED_SECTIONS = [
  'cultural-introduction',
  'ngorongoro',
  'lake-eyasi',
  'travel-principles',
];

/**
 * The grounds, in order. Both shared section components hard-coded `bg-paper`,
 * which put four consecutive sections — 59% of the page — on one unbroken
 * 2,907px field of `#F1F1F1` — now `#FCF6EC`, the warm off-white the homepage
 * refinement moved `--color-paper` to. No other page runs more than two.
 * Pinned as a sequence rather than per section: the property that matters is
 * that no two adjacent editorial sections share a ground, and asserting the
 * literal colours alone would pass a page that had them all white.
 */
const EXPECTED_GROUNDS = {
  'cultural-introduction': 'rgb(252, 246, 236)',
  ngorongoro: 'rgb(255, 255, 255)',
  'lake-eyasi': 'rgb(252, 246, 236)',
  'travel-principles': 'rgb(255, 255, 255)',
};

/**
 * Desktop section padding, in px. 72, down from the 96 that shipped — a 25% cut
 * the user asked for after measuring 212/231/239px gaps between the editorial
 * sections on the assembled page. Pinned here because `py-16 tablet:py-24` was
 * an idiom repeated in nine places across nine components rather than a value
 * with a home, and the next such request should not have to find all nine.
 */
const SECTION_PADDING_DESKTOP = 72;

/** The banner's subtitle, which the page shipped without. */
const EXPECTED_SUBTITLE =
  'Time with Maasai and Hadzabe hosts, woven into a tailor-made safari.';

/**
 * `object-position` on the CTA band's photograph. The shipped centre crop cut
 * the adumu dancers off at the neck; 15% keeps every head in frame down to a
 * 2560px viewport. `derive-scrim.mjs` measures the cost: the reframed window
 * needs alpha 0.40 against the centre crop's 0.37, and the band ships 0.72.
 */
const EXPECTED_CTA_FOCAL = '50% 15%';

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

    /* `main section[id]`, not `main > section[id]`. The animation pass wraps each
       revealed section in a `Reveal` div, which is the shape the homepage has
       always had — its ten moments sit inside `[data-home-section]` wrappers —
       so a direct-child selector was pinning an arrangement peculiar to this
       route rather than a contract of the site. The assertion is unchanged:
       these ids, in this order. Verified to still fail on a reordered page. */
    const sectionIds = await page.locator('main section[id]').evaluateAll((sections) =>
      sections.map((section) => section.id),
    );
    const positions = EXPECTED_SECTIONS.map((id) => sectionIds.indexOf(id));
    check(
      'structure — cultural sections render in approved order',
      positions.every((position) => position >= 0) &&
        positions.every((position, index) => index === 0 || position > positions[index - 1]),
      sectionIds.join(' → '),
    );

    const principleHeadings = await page.locator('#travel-principles h3').allTextContents();
    check(
      'structure — all three cultural principles render as feature headings',
      JSON.stringify(principleHeadings.map(norm)) === JSON.stringify(EXPECTED_PRINCIPLES),
      principleHeadings.map(norm).join(' | '),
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
            naturalWidth: image.naturalWidth,
            naturalHeight: image.naturalHeight,
            declaredWidth: Number(image.getAttribute('width')),
            declaredHeight: Number(image.getAttribute('height')),
          })),
        );
        check(
          `images — ${name} renders and decodes`,
          rendered.length > 0 &&
            rendered.every((image) => image.naturalWidth > 0 && image.naturalHeight > 0),
          JSON.stringify(rendered),
        );
        check(
          `images — ${name} declares its manifest dimensions`,
          rendered.length > 0 &&
            rendered.every(
              (image) =>
                image.declaredWidth === asset.width && image.declaredHeight === asset.height,
            ),
          rendered
            .map((image) => `${image.declaredWidth}x${image.declaredHeight}`)
            .join(', '),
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
        const figureCenter = (figure.top + figure.bottom) / 2;
        const copyCenter = (copy.top + copy.bottom) / 2;
        return (
          Math.abs(figureCenter - copyCenter) <= 2 &&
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

    /* ---------------------------------------------------------------------- */
    /* Arrangement — the review of the assembled page                          */
    /* ---------------------------------------------------------------------- */

    const arrangement = await page.evaluate((ids) => {
      /**
       * How many **visual lines** a run of text sets in.
       *
       * Not `new Set(rects.map(r => r.top)).size`, which is what this counted
       * first and which is wrong on exactly the headings it exists to measure.
       * A `SplitHeading` puts a serif run and a script `<em>` on one line; the
       * two faces have different metrics, so their rects start 5px apart while
       * sitting on the same line box. That reported a two-line heading as three.
       *
       * Rects are clustered by centre instead, with the computed `line-height`
       * as the tolerance: anything within half a line of an existing cluster is
       * on that line.
       */
      const rowsOf = (element) => {
        if (!element) return null;
        const lineHeight = parseFloat(getComputedStyle(element).lineHeight) || 0;
        if (!lineHeight) return null;
        const range = document.createRange();
        range.selectNodeContents(element);
        const centres = [...range.getClientRects()]
          .filter((rect) => rect.width > 0 && rect.height > 0)
          .map((rect) => rect.top + rect.height / 2)
          .sort((a, b) => a - b);
        const lines = [];
        for (const centre of centres) {
          if (!lines.length || centre - lines[lines.length - 1] > lineHeight * 0.5) {
            lines.push(centre);
          }
        }
        return lines.length;
      };

      const sections = ids.map((id) => {
        const section = document.getElementById(id);
        const inner = section?.firstElementChild;
        const style = section ? getComputedStyle(section) : null;
        const innerStyle = inner ? getComputedStyle(inner) : null;
        return {
          id,
          ground: style?.backgroundColor ?? null,
          padTop: innerStyle ? Math.round(parseFloat(innerStyle.paddingTop)) : null,
          padBottom: innerStyle ? Math.round(parseFloat(innerStyle.paddingBottom)) : null,
        };
      });

      const principles = document.getElementById('travel-principles');
      const items = [...(principles?.querySelectorAll('ul > li') ?? [])];
      const cardRows = new Set(items.map((li) => Math.round(li.getBoundingClientRect().top)));

      const banner = document.querySelector('main > section:first-child');
      const subtitle = banner?.querySelector('[data-over-media] p');

      /* The CTA band carries no id — it is the only section on the page whose
         copy is the CTA heading. Matching on the heading rather than on position
         keeps this assertion honest if the order ever changes, and it is why the
         descendant selector here loses nothing: the band is found by what it
         says, and the reveal wrapper only changed what it is nested in. */
      const ctaBand = [...document.querySelectorAll('main section')].find((section) =>
        section.querySelector('h2')?.textContent?.includes('Add culture to'),
      );
      const ctaImage = ctaBand?.querySelector('img') ?? null;

      return {
        sections,
        cardCount: items.length,
        cardRows: cardRows.size,
        subtitle: subtitle?.textContent?.trim() ?? null,
        ctaFocal: ctaImage ? getComputedStyle(ctaImage).objectPosition : null,
        ngorongoroHeadingRows: rowsOf(document.querySelector('#ngorongoro h2')),
      };
    }, EXPECTED_SECTIONS);

    for (const section of arrangement.sections) {
      check(
        `arrangement — ${section.id} sits on its approved ground`,
        section.ground === EXPECTED_GROUNDS[section.id],
        `${section.ground} (want ${EXPECTED_GROUNDS[section.id]})`,
      );
    }

    const adjacentSameGround = arrangement.sections
      .slice(1)
      .map((section, i) => [arrangement.sections[i].id, section.id, section.ground])
      .filter(([, , ground], i) => arrangement.sections[i].ground === ground);
    check(
      'arrangement — no two adjacent editorial sections share a ground',
      adjacentSameGround.length === 0,
      adjacentSameGround.map(([a, b]) => `${a}/${b}`).join(' | '),
    );

    const badPadding = arrangement.sections.filter(
      (section) =>
        section.padTop !== SECTION_PADDING_DESKTOP ||
        section.padBottom !== SECTION_PADDING_DESKTOP,
    );
    check(
      `arrangement — editorial sections pad ${SECTION_PADDING_DESKTOP}px at 1440`,
      badPadding.length === 0,
      badPadding.map((s) => `${s.id} ${s.padTop}/${s.padBottom}`).join(' | '),
    );

    check(
      'arrangement — the three principles cards read as one row of three',
      arrangement.cardCount === 3 && arrangement.cardRows === 1,
      `${arrangement.cardCount} cards over ${arrangement.cardRows} row(s)`,
    );

    check(
      'arrangement — the banner carries its subtitle',
      arrangement.subtitle === EXPECTED_SUBTITLE,
      String(arrangement.subtitle),
    );

    check(
      'arrangement — the CTA photograph is reframed off centre',
      arrangement.ctaFocal === EXPECTED_CTA_FOCAL,
      `${arrangement.ctaFocal} (want ${EXPECTED_CTA_FOCAL})`,
    );

    check(
      'arrangement — the Ngorongoro heading sets in at most two lines at 1440',
      arrangement.ngorongoroHeadingRows !== null && arrangement.ngorongoroHeadingRows <= 2,
      `${arrangement.ngorongoroHeadingRows} lines`,
    );

    /* The same heading again above the 1800px type step, and this is the
       measurement that matters. `globals.css` scales the root x1.2 at >=1800px,
       so `text-h2` grows from 48px to 57.6px while its column keeps the same
       pixel width — fewer characters per line on a wider screen. The heading
       this gate was written for set in two lines at 1440 and three at 1912, so
       measuring only at 1440 would have passed the defect that prompted it.
       Nothing else in this gate looked above 1440 either. */
    await page.setViewportSize({ width: 1920, height: 1000 });
    await page.waitForTimeout(250);

    const wide = await page.evaluate(() => {
      const h2 = document.querySelector('#ngorongoro h2');
      const lineHeight = parseFloat(getComputedStyle(h2).lineHeight) || 0;
      const range = document.createRange();
      range.selectNodeContents(h2);
      const centres = [...range.getClientRects()]
        .filter((rect) => rect.width > 0 && rect.height > 0)
        .map((rect) => rect.top + rect.height / 2)
        .sort((a, b) => a - b);
      const lines = [];
      for (const centre of centres) {
        if (!lines.length || centre - lines[lines.length - 1] > lineHeight * 0.5) {
          lines.push(centre);
        }
      }
      return {
        rows: lines.length,
        fontSize: getComputedStyle(h2).fontSize,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    });

    check(
      'arrangement — the wide type step is actually in force at 1920',
      parseFloat(wide.fontSize) > 48,
      `h2 ${wide.fontSize} (48px below the step)`,
    );
    check(
      'arrangement — the Ngorongoro heading still sets in at most two lines at 1920',
      wide.rows <= 2,
      `${wide.rows} lines at ${wide.fontSize}`,
    );
    check(
      'responsive — no horizontal overflow at 1920px',
      wide.overflow <= 1,
      `${wide.overflow}px`,
    );

    await page.setViewportSize({ width: 1440, height: 900 });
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
