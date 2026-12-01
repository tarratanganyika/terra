#!/usr/bin/env node
/**
 * Site-wide contrast gate: every shipped route, measured against **nomad's**
 * floor rather than WCAG's.
 *
 * The existing gates ask "does this clear AA". At the historical uplift
 * baseline, 0 of 178 runs sat below their own WCAG minimum and the site still
 * read flat beside nomad-tanzania.com, because nomad does not use AA as a
 * target. It paints a 14px copyright line at the same 12.57:1 as a 42px heading
 * and has no muted tier at all. Current evidence totals are reported dynamically
 * below; the floors are nomad's own measurements, taken by
 * `scripts/measure-nomad.mjs` with this same probe.
 *
 * `contrast-audit.mjs` cannot do this job. It proves the *palette* pairs safely
 * and is blind to which token a component actually reached for — it passed 27
 * pairings while three components painted gold on a light ground. This gate
 * measures the rendered page.
 *
 * Run: node scripts/verify-contrast.mjs [--runs]
 */
import { chromium } from 'playwright';
import { CONTRAST_PROBE, measureOverMedia } from './lib/contrast-probe.mjs';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3141;
const BASE = `http://127.0.0.1:${PORT}`;
const ROUTES = ['/', '/itineraries/', '/itineraries/katavi-gombe/', '/parks/kitulo/', '/when-to-go/', '/travel-information/', '/terra-tanganyika/'];
const PAPER_RGB = 'rgb(252, 246, 236)';
const HOME_PAPER_ROOTS = [
  ['destinations ground', '[data-home-section="destinations"] > section'],
  ['itineraries ground', '[data-home-section="itineraries"] > section'],
  ['reasons ground', '[data-home-section="reasons"] > section'],
  ['trust ground', '[data-home-section="trust"] > section'],
];

/* ------------------------------------------------------------------ floors */
/** All measured from the archived nomad homepage. See findings.md. */
const FLOOR = {
  /** #20373b on #fff — nomad's one and only text colour on light grounds. */
  primary: 12.57,
  /** #b2191a link text, and the same ratio white-on-red gives its filled button. */
  accent: 6.89,
  /** white on rgba(32,55,59,.9) over the worst-case photograph. */
  reversed: 9.22,
  /** nomad's flat rgba(0,0,0,.45) CTA scrim, worst case. Display copy only. */
  display: 3.35,
  /** nomad's own header sits over a rgba(0,0,0,.4) hero gradient. */
  header: 2.85,
};

/** Below this the ground is dark and the copy is reversed. */
const DARK_GROUND_LUM = 0.18;
/** At or above this, copy is display-scale and answers to the display floor. */
const DISPLAY_PX = 40;

/**
 * `data-over-media` subtrees that are display blocks end to end.
 *
 * The hero's eyebrow is 12px and its banner's subtitle is 20px, so a font-size
 * rule alone files both as body copy and demands 9.22:1 over an unscrimmed
 * photograph. They are neither: each is one line of furniture set with the h1 it
 * belongs to, over the same image. nomad's counterparts measure 2.85-3.35:1;
 * Terra's measure 4.6-5.7. Holding them to the read-heavy floor would mean
 * darkening the two photographs the page is built around to beat a number the
 * source of truth does not reach — which is exactly what the approved scope
 * excluded. Named explicitly, one subtree at a time, so nothing else drifts into
 * the exemption.
 */
const DISPLAY_BLOCKS = new Set(['hero', 'banner']);

const srgb = (v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lumOf = ([r, g, b]) => 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b);
const rgbOf = (s) => (s.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);

/**
 * The gold family — Terra's accent, in either role.
 *
 * A run answers to nomad's accent floor (6.89) whenever the accent colour is
 * involved, as the fill *or* as the ink. nomad's own accent `#b2191a` measures
 * 6.89:1 both ways: as link text on white, and as the filled button behind white
 * copy. Holding either to the 12.57 primary floor would demand a contrast
 * nomad's own accent does not have anywhere on its page.
 *
 * This started as a ground-only test, which mis-tiered the counter numerals:
 * gold on a dark ground is not reversed body copy, it is the accent doing what
 * an accent does. 6.89 still condemns it — gold on ink is 5.98:1 — but for the
 * right reason and against the right number.
 */
const GOLD = new Set(['rgb(199, 140, 0)', 'rgb(217, 162, 26)']);

function floorFor(run) {
  if (GOLD.has(run.ground) || GOLD.has(run.colour)) return { min: FLOOR.accent, tier: 'accent' };
  return lumOf(rgbOf(run.ground)) < DARK_GROUND_LUM
    ? { min: FLOOR.reversed, tier: 'reversed' }
    : { min: FLOOR.primary, tier: 'primary' };
}

function mediaFloorFor(run) {
  /* The header rides the hero photograph, which is what nomad's header does too
     — over a gradient reaching rgba(0,0,0,.4), measuring 2.85:1 worst case.
     Terra sits well above that, so this is a floor it clears, not a waiver. */
  if (run.inHeader) return { min: FLOOR.header, tier: 'header-over-hero' };
  /* A banner's subtitle is part of its display block, not body copy that happens
     to be small: it is one line restating the h1 over the same photograph. The
     approved scope excludes raising hero and banner scrims — Terra already
     measures 4.6-5.7 where nomad measures 2.85-3.35 — so the subtitle answers to
     the display floor with its heading rather than pulling the whole band
     darker on a font-size technicality. */
  if (DISPLAY_BLOCKS.has(run.marker)) return { min: FLOOR.display, tier: 'display-over-photo' };
  return (run.size ?? 0) >= DISPLAY_PX
    ? { min: FLOOR.display, tier: 'display-over-photo' }
    : { min: FLOOR.reversed, tier: 'read-over-photo' };
}

async function main() {
  const server = await startStaticServer(PORT);
  let browser = null;
  const contrastFailures = [];
  const paperRootFailures = [];
  const routeFailures = [];
  const routeEvidence = [];
  let measured = 0;

  try {
    browser = await chromium.launch();
    for (const route of ROUTES) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      const diagnostics = { requestFailed: [], http: [], pageErrors: [] };
      page.on('requestfailed', (request) => {
        diagnostics.requestFailed.push(
          `${request.method()} ${request.url()} (${request.failure()?.errorText ?? 'unknown error'})`,
        );
      });
      page.on('response', (response) => {
        if (response.status() >= 400) {
          diagnostics.http.push(`${response.status()} ${response.request().method()} ${response.url()}`);
        }
      });
      page.on('pageerror', (error) => diagnostics.pageErrors.push(error.stack ?? error.message));

      let navigationStatus = null;
      let flatRuns = 0;
      let mediaRuns = 0;
      let mediaMeasured = 0;
      let paperRootsPassing = route === '/' ? 0 : null;
      let operationError = null;

      try {
        const response = await page.goto(BASE + route, { waitUntil: 'networkidle' });
        navigationStatus = response?.status() ?? null;

        if (route === '/') {
          const roots = await page.evaluate((specs) => specs.map(([name, selector]) => {
            const matches = [...document.querySelectorAll(selector)];
            return {
              name,
              selector,
              backgrounds: matches.map((element) => getComputedStyle(element).backgroundColor),
            };
          }), HOME_PAPER_ROOTS);

          for (const root of roots) {
            const pass = root.backgrounds.length > 0 &&
              root.backgrounds.every((background) => background === PAPER_RGB);
            if (pass) {
              paperRootsPassing += 1;
            } else {
              paperRootFailures.push({
                route,
                name: root.name,
                detail: root.backgrounds.length === 0
                  ? `${root.selector} is missing; expected computed background ${PAPER_RGB}`
                  : `${root.selector} computed ${root.backgrounds.join(', ')}; expected ${PAPER_RGB}`,
              });
            }
          }
        }

        /* Real routes carry no [data-component]; tag by section id so a failure
           names a place on the page. */
        await page.evaluate(() => {
          for (const el of document.querySelectorAll('section')) {
            if (el.hasAttribute('data-component')) continue;
            const cls = [...el.classList].find((c) => c.startsWith('bg-')) ?? 'section';
            el.setAttribute('data-component', el.id || cls);
          }
          for (const [sel, name] of [['header', 'site header'], ['footer', 'site footer']]) {
            for (const el of document.querySelectorAll(sel)) el.setAttribute('data-component', name);
          }
        });

        const flat = await page.evaluate(CONTRAST_PROBE);
        flatRuns = flat.length;
        for (const run of flat) {
          measured += 1;
          const { min, tier } = floorFor(run);
          if (run.ratio < min) {
            contrastFailures.push({ ...run, route, min, tier, kind: 'css-ground' });
          }
        }

        const media = await measureOverMedia(page);
        mediaRuns = media.runs?.length ?? 0;
        mediaMeasured = media.measured ?? 0;
        for (const run of media.runs ?? []) {
          measured += 1;
          const ratio = run.p5 ?? run.ratio;
          const { min, tier } = mediaFloorFor(run);
          if (ratio < min) {
            contrastFailures.push({ ...run, ratio, route, min, tier, kind: 'over-photo' });
          }
        }
      } catch (error) {
        operationError = error.stack ?? error.message ?? String(error);
      } finally {
        if (navigationStatus !== 200) {
          routeFailures.push({
            route,
            kind: 'main navigation',
            detail: `expected HTTP 200, received ${navigationStatus ?? 'no response'}`,
          });
        }
        if (flatRuns < 1) {
          routeFailures.push({
            route,
            kind: 'flat-ground evidence',
            detail: `CONTRAST_PROBE returned ${flatRuns} runs; expected at least 1`,
          });
        }
        if (mediaMeasured < 1 || mediaRuns < 1) {
          routeFailures.push({
            route,
            kind: 'over-media evidence',
            detail: `measureOverMedia returned measured=${mediaMeasured}, runs=${mediaRuns}; expected both at least 1`,
          });
        }
        for (const detail of diagnostics.requestFailed) {
          routeFailures.push({ route, kind: 'request failed', detail });
        }
        for (const detail of diagnostics.http) {
          routeFailures.push({ route, kind: 'HTTP error response', detail });
        }
        for (const detail of diagnostics.pageErrors) {
          routeFailures.push({ route, kind: 'page error', detail });
        }
        if (operationError) {
          routeFailures.push({ route, kind: 'route execution', detail: operationError });
        }

        const healthy = navigationStatus === 200 &&
          flatRuns > 0 &&
          mediaMeasured > 0 &&
          mediaRuns > 0 &&
          diagnostics.requestFailed.length === 0 &&
          diagnostics.http.length === 0 &&
          diagnostics.pageErrors.length === 0 &&
          !operationError &&
          (route !== '/' || paperRootsPassing === HOME_PAPER_ROOTS.length);
        routeEvidence.push({
          route,
          navigationStatus,
          flatRuns,
          mediaRuns,
          paperRootsPassing,
          healthy,
        });
        await page.close();
      }
    }
  } finally {
    try {
      if (browser) await browser.close();
    } finally {
      await server.close();
    }
  }

  console.log('Contrast gate — nomad floor, all shipped routes at 1440px\n');
  console.log(`  primary ${FLOOR.primary}:1 · accent ${FLOOR.accent}:1 · reversed ${FLOOR.reversed}:1 ` +
    `· display-over-photo ${FLOOR.display}:1 · header-over-hero ${FLOOR.header}:1\n`);

  if (paperRootFailures.length) {
    console.log('  Homepage paper-root failures:');
    for (const failure of paperRootFailures) {
      console.log(`   FAIL ${failure.name} — ${failure.detail}`);
    }
    console.log('');
  }

  if (routeFailures.length) {
    console.log('  Route/probe coverage failures:');
    for (const failure of routeFailures) {
      console.log(`   FAIL ${failure.route} ${failure.kind} — ${failure.detail}`);
    }
    console.log('');
  }

  if (contrastFailures.length) {
    const byTier = new Map();
    for (const f of contrastFailures) byTier.set(f.tier, (byTier.get(f.tier) ?? 0) + 1);
    for (const [tier, n] of byTier) console.log(`  ${String(n).padStart(4)} below the ${tier} floor`);
    console.log('');
    const show = process.argv.includes('--runs') ? contrastFailures : contrastFailures.slice(0, 25);
    for (const f of show.sort((a, b) => a.ratio - b.ratio)) {
      console.log(
        `  ${f.ratio.toFixed(2).padStart(6)}:1 < ${String(f.min).padEnd(5)} ${f.tier.padEnd(18)} ` +
        `${String(Math.round(f.size ?? 0)).padStart(3)}px  ${f.route.padEnd(20)} ` +
        `${(f.component ?? '?').padEnd(22)} ${JSON.stringify((f.text ?? '').slice(0, 38))}`,
      );
    }
    if (show.length < contrastFailures.length) {
      console.log(`  … ${contrastFailures.length - show.length} more (pass --runs for all)`);
    }
  }

  if (paperRootFailures.length || routeFailures.length || contrastFailures.length) {
    console.error(
      `\nCONTRAST GATE: FAIL — ${paperRootFailures.length} paper-root, ` +
      `${routeFailures.length} route/probe diagnostic entries, and ` +
      `${contrastFailures.length} of ${measured} contrast-run failures.`,
    );
    process.exit(1);
  }

  const verifiedRoutes = routeEvidence.filter((evidence) => evidence.healthy);
  const evidence = verifiedRoutes
    .map(({ route, flatRuns, mediaRuns }) => `${route}: ${flatRuns} flat + ${mediaRuns} media`)
    .join('; ');
  console.log(`CONTRAST GATE: PASS — ${measured} runs across ${verifiedRoutes.length} verified routes ` +
    `(${evidence}), all at or above nomad's measured floor.`);
}

main().catch((e) => { console.error(e); process.exit(1); });
