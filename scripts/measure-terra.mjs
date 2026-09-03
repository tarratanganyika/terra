#!/usr/bin/env node
/**
 * Contrast-uplift Phase 1: the **Terra** side of the comparison.
 *
 * Runs the same `CONTRAST_PROBE` as `measure-nomad.mjs` across all four shipped
 * routes and reports every text run by component, so the gap against nomad's
 * measured floor is read off two tables produced by one measurer.
 *
 * Deliberately *not* a gate. It asserts nothing and exits 0 on any result — the
 * gates that assert the floor come in Phase 3, once the floor is agreed. A
 * measurement tool that also fails builds gets run less often.
 */
import { chromium } from 'playwright';
import { CONTRAST_PROBE, measureOverMedia } from './lib/contrast-probe.mjs';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3131;
const BASE = `http://127.0.0.1:${PORT}`;
const ROUTES = ['/', '/terra-tanganyika/', '/faqs/', '/cultural/'];

/* nomad's measured floor, from findings.md. Reported alongside, not enforced. */
const NOMAD = { primary: 12.57, accent: 6.89, reversedWashed: 9.22 };

async function main() {
  const server = await startStaticServer(PORT);
  const browser = await chromium.launch();
  const all = [];
  const media = [];

  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    for (const route of ROUTES) {
      await page.goto(BASE + route, { waitUntil: 'networkidle' });
      /* `data-component` is only present on the /components gallery route, so
         on the real pages the probe reports every run as '?'. Tag each section
         with its id — or, for the ones with no id, its ground class — so a
         shortfall points at a place on the page instead of a colour in the
         abstract. */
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
      const runs = await page.evaluate(CONTRAST_PROBE);
      for (const r of runs) all.push({ ...r, route });
      const m = await measureOverMedia(page);
      media.push({ route, ...m });
    }
  } finally {
    await browser.close();
    await server.close();
  }

  /* Group by the colour actually painted, not by component: the question is
     which *tokens* fall short, and one token failing in nine components is one
     fix, not nine. */
  const byColour = new Map();
  for (const r of all) {
    const k = `${r.colour}`;
    if (!byColour.has(k)) byColour.set(k, []);
    byColour.get(k).push(r);
  }

  const rows = [...byColour.entries()]
    .map(([colour, rs]) => {
      const ratios = rs.map((r) => r.ratio).sort((a, b) => a - b);
      return {
        colour,
        runs: rs.length,
        min: ratios[0],
        max: ratios[ratios.length - 1],
        components: [...new Set(rs.map((r) => r.component))].slice(0, 4).join(', '),
      };
    })
    .sort((a, b) => a.min - b.min);

  const w = Math.max(...rows.map((r) => r.colour.length), 6);
  console.log(`Terra — measured contrast on CSS grounds, all four routes, 1440px`);
  console.log(`nomad floor: primary ${NOMAD.primary}:1 · accent ${NOMAD.accent}:1 ` +
    `· reversed-on-wash ${NOMAD.reversedWashed}:1\n`);
  console.log(`  ${'painted colour'.padEnd(w)}  runs    min     max  vs nomad  components`);
  for (const r of rows) {
    const tier = r.min >= NOMAD.primary ? 'primary ok'
      : r.min >= NOMAD.accent ? 'accent only'
      : r.min >= 4.5 ? 'BELOW accent'
      : 'BELOW AA';
    console.log(
      `  ${r.colour.padEnd(w)}  ${String(r.runs).padStart(4)}  ` +
      `${r.min.toFixed(2).padStart(5)}  ${r.max.toFixed(2).padStart(6)}  ` +
      `${tier.padStart(12)}  ${r.components}`,
    );
  }

  const short = all.filter((r) => r.ratio < NOMAD.primary);
  console.log(`\n  ${all.length} runs measured across ${ROUTES.length} routes; ` +
    `${short.length} below nomad's primary tier, ` +
    `${all.filter((r) => r.ratio < r.min).length} below their own WCAG minimum.`);

  console.log('\nText over photography (pixel-sampled, 5th percentile):');
  for (const m of media) {
    console.log(`  ${m.route.padEnd(22)}  sections ${m.sections}  measured ${m.measured}  ` +
      `failures ${m.failures.length}`);
    /* nomad's read-heavy bands wash the photograph out to 8.45-9.22:1 worst
       case. Anything here below that floor is a band relying on a mid-strength
       scrim to carry copy nomad would not have asked a scrim to carry. */
    const low = (m.runs ?? [])
      .filter((r) => (r.p5 ?? r.ratio) < NOMAD.reversedWashed)
      .sort((a, b) => (a.p5 ?? a.ratio) - (b.p5 ?? b.ratio));
    for (const r of low) {
      console.log(
        `  ${' '.repeat(22)}  p5 ${(r.p5 ?? r.ratio).toFixed(2).padStart(5)}:1  ` +
        `${String(Math.round(r.size ?? 0)).padStart(3)}px  ${JSON.stringify((r.text ?? '').slice(0, 44))}`,
      );
    }
  }

  if (process.argv.includes('--runs')) {
    console.log('\nevery run below nomad primary, dimmest first:\n');
    for (const r of short.sort((a, b) => a.ratio - b.ratio)) {
      console.log(
        `  ${r.ratio.toFixed(2).padStart(6)}:1  min ${r.min}  ${String(Math.round(r.size)).padStart(3)}px  ` +
        `${r.colour.padEnd(22)}  ${r.route.padEnd(20)}  ${r.component.padEnd(20)}  ${JSON.stringify(r.text)}`,
      );
    }
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
