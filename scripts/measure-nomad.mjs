#!/usr/bin/env node
/**
 * Contrast-uplift Phase 1: measure **nomad's** per-role contrast floor.
 *
 * The user's instruction for this work is "nomad is the source of truth", with
 * Terra's palette preserved. That makes nomad's *measured* ratios the target,
 * so they have to be measured rather than eyeballed off a screenshot.
 *
 * Deliberately reuses `CONTRAST_PROBE` from `scripts/lib/contrast-probe.mjs`
 * — the same probe the Terra gates run. Two measurers of one property is two
 * chances to be wrong, and a nomad-specific reimplementation would inherit none
 * of the corrections that probe has already paid for (the `color-mix` hole, the
 * `inert` subtree skip, the premultiplied-alpha unwind).
 *
 * The archived `home.html` links its stylesheet from www.nomad-tanzania.com. We
 * rewrite that one href to the local `theme.min.css`, drop remote fonts and
 * scripts, and block the network outright — so this measures the archive, never
 * the live site, and produces the same numbers offline next month.
 *
 * Text over photography returns no CSS ground and is skipped by the probe (on
 * both sides). Nomad's scrim alphas are reported separately by
 * `--scrims`, straight from the stylesheet, because for those bands the scrim
 * strength *is* the contrast decision.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { CONTRAST_PROBE } from './lib/contrast-probe.mjs';
/* repo root, resolved from this file rather than cwd, so the script runs from anywhere. */
const REPO_ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

const NOMAD = path.join(REPO_ROOT, 'docs/research/nomad-tanzania.com');
const WORK = process.env.NOMAD_WORKDIR
  ?? path.join(process.env.TMPDIR ?? '/tmp', 'nomad-contrast');

/**
 * Section class -> the Terra role it is the counterpart of. Only the mapping is
 * a judgement call; every ratio below it is measured.
 */
const ROLE = [
  ['home-banner', 'hero'],
  ['intro-block', 'intro / statement'],
  ['our-safaris-slider', 'itinerary carousel'],
  ['text-cta-bg-image', 'CTA band (over photo)'],
  ['camps-slider', 'signature mosaic / camps'],
  ['accommodation-slider', 'accommodation cards'],
  ['experiences-slider', 'experience carousel (light-grey ground)'],
  ['blogs-latest', 'blog band (over photo)'],
  ['reviews-slider-section', 'reviews carousel'],
  ['social-feed', 'social feed'],
  ['newsletter', 'newsletter band'],
  ['footer-logos', 'trust logo strip'],
];

async function buildPage() {
  const html = await readFile(path.join(NOMAD, 'home.html'), 'utf8');
  const patched = html
    // the one stylesheet we care about -> the archived copy next to home.html
    .replace(
      /https:\/\/www\.nomad-tanzania\.com\/assets\/css\/theme\.min\.css[^"]*/g,
      pathToFileURL(path.join(NOMAD, 'theme.min.css')).href,
    )
    // remote fonts and scripts: blocked at the route level anyway, but removing
    // them keeps the console clean and the load deterministic.
    .replace(/<link[^>]*fonts\.(googleapis|gstatic)\.com[^>]*>/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/\son(load|click)="[^"]*"/gi, '');

  await mkdir(WORK, { recursive: true });
  const out = path.join(WORK, 'home.local.html');
  await writeFile(out, patched);
  return out;
}

/**
 * Tags nomad's sections so the shared probe reports a role instead of '?', and
 * marks the photo grounds so they are *excluded* rather than mismeasured.
 *
 * Nomad applies section photography from a `data-source` attribute via JS onto
 * `.backgrounds` elements. Scripts are stripped here and the network is blocked,
 * so those elements render with no background-image and the probe resolves white
 * text against the white page — a fabricated 1.00:1 that is not a finding about
 * nomad, it is a finding about the archive. `.backgrounds` is nomad's own marker
 * for "a photograph goes here", so it maps exactly onto Terra's
 * `[data-over-media]`, which this probe already skips.
 *
 * The header is marked too: it is transparent and sits over the hero.
 */
const TAG_ROLES = (roles) => {
  for (const [cls, role] of roles) {
    for (const el of document.querySelectorAll(`section.${cls}`)) {
      el.setAttribute('data-component', role);
    }
  }
  const header = document.querySelector('header#header');
  if (header) header.setAttribute('data-component', 'site header');
  const footer = document.querySelector('footer#footer');
  if (footer) footer.setAttribute('data-component', 'site footer');

  let overMedia = 0;
  for (const el of document.querySelectorAll('.backgrounds[data-source], .with-bg-image')) {
    /* Scope matters, and getting it wrong in either direction ruins the run.
       Marking the whole enclosing section excluded the slider card captions,
       which sit on white *below* their photograph, not over it — 37 sections
       swallowed, 40 runs left. Marking only the element misses the copy in the
       bands where the scrim is painted on the section itself.
       The distinction is whether the photo-bearing element IS the section. */
    const isSectionGround = el.matches('section') || el.classList.contains('with-bg-image');
    const scope = isSectionGround ? (el.closest('section') ?? el) : el;
    scope.setAttribute('data-over-media', '');
    overMedia += 1;
  }
  if (header) header.setAttribute('data-over-media', '');
  return overMedia;
};

/**
 * The overlay each photographic band paints between its photograph and its copy,
 * pulled per section rather than tallied globally. The global tally said "black
 * at 0.2/0.4/0.5" and hid the actual doctrine: nomad's *read-heavy* bands do not
 * use a black scrim at all, they wash the photograph out almost completely in a
 * brand colour. That distinction is the whole finding, and a frequency count
 * cannot see it.
 */
const COPY_ON_BAND = {
  'hero (home-banner)': ['#fff', [255, 255, 255]],
  'CTA over photo (text-cta-bg-image)': ['#fff', [255, 255, 255]],
  'blog band (blogs-latest.with-bg-image)': ['#fff', [255, 255, 255]],
  /* dark teal — this band washes the photograph out to near-white instead. */
  'reviews band (reviews-slider-section)': ['#20373b', [32, 55, 59]],
};

const SCRIM_RULES = [
  ['hero (home-banner)', 'components/css/hero.css', /\.home-banner:(?:after|before)\s*\{[^}]*\}/g],
  ['CTA over photo (text-cta-bg-image)', 'components/css/textcta.css', /\.text-cta-bg-image:before\s*\{[^}]*\}/g],
  ['blog band (blogs-latest.with-bg-image)', 'components/css/blogs.css', /\.blogs-latest\.with-bg-image:before\s*\{[^}]*\}/g],
  ['reviews band (reviews-slider-section)', 'components/css/reviews.css', /\.reviews-slider-section:after\s*\{[^}]*\}/g],
];

/** WCAG maths, duplicated from nothing — the probe's copy runs in the browser. */
const srgbC = (v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lumOf = ([r, g, b]) => 0.2126 * srgbC(r) + 0.7152 * srgbC(g) + 0.0722 * srgbC(b);
const ratioOf = (a, b) => {
  const [hi, lo] = lumOf(a) > lumOf(b) ? [lumOf(a), lumOf(b)] : [lumOf(b), lumOf(a)];
  return (hi + 0.05) / (lo + 0.05);
};
const composite = (overlay, alpha, photo) => overlay.map((c, i) => c * alpha + photo[i] * (1 - alpha));

async function scrims() {
  const out = [];
  for (const [name, file, re] of SCRIM_RULES) {
    let css;
    try { css = await readFile(path.join(NOMAD, file), 'utf8'); } catch { continue; }
    const decls = [...css.matchAll(re)].map((m) => m[0]);
    if (!decls.length) { out.push({ name, raw: '(rule not found)' }); continue; }
    const colour = decls
      .join(' ')
      .match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*(\.?\d+)\s*\)/g) ?? [];
    /* The strongest stop is what governs legibility: a gradient that reaches
       .4 at the edge is a .4 scrim where the copy sits. */
    let best = null;
    for (const c of colour) {
      const [r, g, b, a] = c.match(/[\d.]+/g).map(Number);
      if (!best || a > best.a) best = { rgb: [r, g, b], a };
    }
    out.push({ name, raw: colour.join(' '), best });
  }
  return out;
}

async function main() {
  const file = await buildPage();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });

  // Hard network block: nothing outside the archive may influence a number.
  await page.route('**/*', (route) =>
    route.request().url().startsWith('file:') ? route.continue() : route.abort());

  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(pathToFileURL(file).href, { waitUntil: 'load' });
  const overMedia = await page.evaluate(TAG_ROLES, ROLE);
  const runs = await page.evaluate(CONTRAST_PROBE);
  await browser.close();

  // Aggregate per role.
  const byRole = new Map();
  for (const r of runs) {
    const k = r.component;
    if (!byRole.has(k)) byRole.set(k, []);
    byRole.get(k).push(r);
  }

  const rows = [...byRole.entries()]
    .map(([role, rs]) => {
      const ratios = rs.map((r) => r.ratio).sort((a, b) => a - b);
      const p5 = ratios[Math.floor(ratios.length * 0.05)];
      return {
        role,
        runs: rs.length,
        min: ratios[0],
        p5,
        median: ratios[Math.floor(ratios.length / 2)],
        max: ratios[ratios.length - 1],
      };
    })
    .sort((a, b) => a.min - b.min);

  const w = Math.max(...rows.map((r) => r.role.length), 4);
  console.log('nomad-tanzania.com — measured contrast by role (archived home.html, 1440px)\n');
  console.log(`  ${'role'.padEnd(w)}  runs    min     p5  median     max`);
  for (const r of rows) {
    console.log(
      `  ${r.role.padEnd(w)}  ${String(r.runs).padStart(4)}  ` +
      `${r.min.toFixed(2).padStart(5)}  ${r.p5.toFixed(2).padStart(5)}  ` +
      `${r.median.toFixed(2).padStart(6)}  ${r.max.toFixed(2).padStart(6)}`,
    );
  }

  /* Every run, on request. The aggregate says "two tiers"; only the runs say
     which colour each tier is, and that is what Terra has to match. */
  if (process.argv.includes('--runs')) {
    console.log('\nevery measured run, dimmest first:\n');
    for (const r of [...runs].sort((a, b) => a.ratio - b.ratio)) {
      console.log(
        `  ${r.ratio.toFixed(2).padStart(6)}:1  min ${r.min}  ${String(Math.round(r.size)).padStart(3)}px  ` +
        `${r.colour.padEnd(22)}  ${r.component.padEnd(26)}  ${JSON.stringify(r.text)}`,
      );
    }
  }

  console.log(`\n  total runs measured: ${runs.length}  (photo-ground sections excluded: ${overMedia})`);
  if (errors.length) console.log(`  page errors (ignored): ${errors.length}`);

  console.log('\nOverlay between photograph and copy, per band:\n');
  /* Worst case for light copy is the brightest photograph, best case the
     darkest, so both bounds are reported. A near-opaque overlay collapses the
     two, which is exactly why nomad uses one on its read-heavy bands. */
  const WHITE = [255, 255, 255];
  const BLACK = [0, 0, 0];
  for (const s of await scrims()) {
    if (!s.best) { console.log(`  ${s.name}: ${s.raw}`); continue; }
    const { rgb, a } = s.best;
    const [copyName, copy] = COPY_ON_BAND[s.name] ?? ['#fff', WHITE];
    const onWhite = composite(rgb, a, WHITE);
    const onBlack = composite(rgb, a, BLACK);
    const r1 = ratioOf(copy, onWhite);
    const r2 = ratioOf(copy, onBlack);
    const [lo, hi] = r1 < r2 ? [r1, r2] : [r2, r1];
    console.log(
      `  ${s.name}\n` +
      `    overlay rgba(${rgb.join(',')},${a})  copy ${copyName}\n` +
      `    -> reads ${lo.toFixed(2)}:1 worst case, ${hi.toFixed(2)}:1 best case ` +
      `(spread ${(hi - lo).toFixed(2)})`,
    );
  }

  if (runs.length === 0) {
    console.error('\nMEASURE-NOMAD: FAIL — probe resolved 0 runs; the page did not render.');
    process.exit(1);
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
