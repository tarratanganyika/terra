#!/usr/bin/env node
/**
 * Phase 2 gate: WCAG 2.1 contrast audit on the Terra palette.
 *
 * The spec calls this out as a required gate because Terra's accent is a
 * mid-lightness gold (#C78C00) and the current paper is near-white (#FCF6EC)
 * — a light-on-light pairing that fails silently if nobody measures it.
 *
 * Every pairing the design actually uses is listed below with the minimum ratio
 * its role requires. A pairing that is *known* to fail is listed with
 * `expect: 'fail'` and a note saying what we do instead; that way the audit
 * documents the constraint instead of hiding it, and the script still exits 0
 * only when reality matches what we claim.
 *
 *   AA normal text          4.5:1
 *   AA large text (>=24px, or >=18.66px bold)   3.0:1
 *   AA non-text (UI borders, focus rings, icons) 3.0:1
 */

/* ---------------------------------------------------------------- palette */
/**
 * Read from `src/app/globals.css` rather than mirrored by hand.
 *
 * It *was* a hand copy, and it had already drifted: it named `cream` and `sand`
 * long after the stylesheet renamed those tokens to `--color-paper` and
 * `--color-stone`. The values still happened to match, so the audit was correct
 * by luck — a gate reading colours the stylesheet no longer defines is a gate
 * measuring something that does not ship, and it reports that state as PASS.
 * The contrast uplift moves tokens, which is exactly when luck runs out.
 *
 * `--color-gold-hover` arrives as `goldHover`, so the pairings below read the
 * same as they did.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';

const REPO_ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const GLOBALS = path.join(REPO_ROOT, 'src/app/globals.css');

function readPalette() {
  const css = readFileSync(GLOBALS, 'utf8');
  const theme = css.match(/@theme static\s*\{([\s\S]*?)\n\}/);
  if (!theme) throw new Error(`no "@theme static" block found in ${GLOBALS}`);
  const out = { white: '#FFFFFF' }; // not a token: the literal the design uses
  for (const m of theme[1].matchAll(/--color-([a-z-]+):\s*(#[0-9a-fA-F]{3,8})\s*;/g)) {
    const name = m[1].replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    out[name] = m[2];
  }
  const required = ['paper', 'stone', 'stoneDark', 'gold', 'goldHover', 'ink',
    'inkMuted', 'slate', 'brown', 'brownDeep'];
  const missing = required.filter((k) => !out[k]);
  if (missing.length) {
    throw new Error(
      `globals.css is missing colour token(s) this audit measures: ${missing.join(', ')}.\n` +
      `A renamed token must be renamed here too — that is the drift this loader exists to catch.`,
    );
  }
  return out;
}

const C = readPalette();

/* ------------------------------------------------------------ WCAG maths */
function srgbToLinear(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) throw new Error(`not a 6-digit hex colour: ${hex}`);
  const n = parseInt(m[1], 16);
  const r = srgbToLinear((n >> 16) & 0xff);
  const g = srgbToLinear((n >> 8) & 0xff);
  const b = srgbToLinear(n & 0xff);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg, bg) {
  const a = relativeLuminance(fg);
  const b = relativeLuminance(bg);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

/* -------------------------------------------------------------- pairings */
/**
 * `min` is the threshold the role requires.
 * `expect: 'fail'` marks a pairing we have measured as failing and deliberately
 * do not ship — the `note` records what replaces it.
 */
const PAIRINGS = [
  /* --- body and heading text on the light surfaces --------------------- */
  { role: 'body text on page background', fg: C.ink, bg: C.paper, min: 4.5 },
  { role: 'body text on stone', fg: C.ink, bg: C.stone, min: 4.5 },
  { role: 'heading (slate) on page background', fg: C.slate, bg: C.paper, min: 4.5 },
  { role: 'heading (slate) on white card', fg: C.slate, bg: C.white, min: 4.5 },

  /* --- the gold accent -------------------------------------------------- */
  {
    role: "Terra's own body grey on page background",
    fg: C.inkMuted,
    bg: C.paper,
    min: 4.5,
    expect: 'fail',
    note: "the live site's paragraph colour. Not adopted as a text default; --color-ink is.",
  },
  {
    role: 'gold text on page background',
    fg: C.gold,
    bg: C.paper,
    min: 4.5,
    expect: 'fail',
    note: 'gold is never a body-text colour on light. Eyebrows on light use ink or slate.',
  },
  {
    role: 'gold as a non-text mark on page background (rules, icons, borders)',
    fg: C.gold,
    bg: C.paper,
    min: 3.0,
    expect: 'fail',
    note: 'gold rules/icons on paper are decorative only — never the sole carrier of meaning.',
  },
  { role: 'gold text on ink', fg: C.gold, bg: C.ink, min: 4.5 },
  { role: 'gold text on slate', fg: C.gold, bg: C.slate, min: 4.5 },
  {
    role: 'gold text on brown — LARGE only (>=24px / >=18.66px bold)',
    fg: C.gold,
    bg: C.brown,
    min: 3.0,
    note:
      'measures 3.64:1 — AA-large only, never body size. Inherited from the design language, ' +
      'not introduced by the palette collapse: asilia shipped gold #c88c3d on forest #164d45 at 3.33:1, ' +
      'which is worse. For gold at body size on brown use --color-gold-hover (below).',
  },
  {
    role: 'gold-hover as body-size gold on brown',
    fg: C.goldHover,
    bg: C.brown,
    min: 4.5,
    note: 'the escape hatch for the row above: the lighter gold clears AA at normal text size on brown.',
  },
  { role: 'gold text on brown-deep', fg: C.gold, bg: C.brownDeep, min: 4.5 },

  /* --- buttons ---------------------------------------------------------- */
  { role: 'gold-filled button — ink label', fg: C.ink, bg: C.gold, min: 4.5 },
  {
    role: 'gold-filled button — white label',
    fg: C.white,
    bg: C.gold,
    min: 4.5,
    expect: 'fail',
    note: 'why the spec pins gold buttons to an ink label. Do not use white on gold.',
  },
  { role: 'gold-filled button hover — ink label', fg: C.ink, bg: C.goldHover, min: 4.5 },
  { role: 'ink-filled button — white label', fg: C.white, bg: C.ink, min: 4.5 },
  { role: 'brown-filled button — white label', fg: C.white, bg: C.brown, min: 4.5 },
  { role: 'outline button on paper — ink label', fg: C.ink, bg: C.paper, min: 4.5 },
  { role: 'outline button border (stone-dark) on paper', fg: C.stoneDark, bg: C.paper, min: 3.0, expect: 'fail', note: 'a decorative hairline; the label carries the affordance. Focus ring uses gold on dark / ink on light.' },

  /* --- the dark surfaces ------------------------------------------------ */
  { role: 'white text on ink', fg: C.white, bg: C.ink, min: 4.5 },
  { role: 'white text on slate', fg: C.white, bg: C.slate, min: 4.5 },
  { role: 'white text on brown', fg: C.white, bg: C.brown, min: 4.5 },
  { role: 'white text on brown-deep (copyright bar)', fg: C.white, bg: C.brownDeep, min: 4.5 },
  { role: 'stone text on brown', fg: C.stone, bg: C.brown, min: 4.5 },
  { role: 'stone-dark text on brown', fg: C.stoneDark, bg: C.brown, min: 4.5 },

  /* --- nomad's measured floor ------------------------------------------
     The contrast uplift adopts nomad-tanzania.com's *measured* ratios as the
     target. These rows use Terra's current executable palette; the floors come
     from `scripts/measure-nomad.mjs`:

       primary text on a light ground     12.57:1   (#20373b on #fff)
       link / accent text on light         6.89:1   (#b2191a on #fff)
       reversed copy on a washed ground    9.22:1   (white on rgba(32,55,59,.9))

     These rows pin the *palette pairings the uplift relies on*. They cannot
     catch a component reaching for the wrong token — that is what
     `scripts/verify-contrast.mjs` measures on the rendered page, and this file
     has been wrong about exactly that before. What they do catch is a token
     moving out from under the uplift afterwards. */
  { role: 'NOMAD primary — ink on paper', fg: C.ink, bg: C.paper, min: 12.57 },
  { role: 'NOMAD primary — ink on white', fg: C.ink, bg: C.white, min: 12.57 },
  { role: 'NOMAD primary — ink on stone', fg: C.ink, bg: C.stone, min: 12.57 },
  { role: 'NOMAD primary — slate heading on paper', fg: C.slate, bg: C.paper, min: 12.57 },
  { role: 'NOMAD primary — slate heading on white', fg: C.slate, bg: C.white, min: 12.57 },
  {
    role: 'NOMAD primary — brown-deep numerals/labels on paper',
    fg: C.brownDeep,
    bg: C.paper,
    min: 12.57,
    note: 'replaces gold on current paper (2.72:1) for counter numerals, team initials and FAQ numerals.',
  },
  {
    role: 'NOMAD primary — slate heading on stone',
    fg: C.slate,
    bg: C.stone,
    min: 12.57,
    expect: 'fail',
    note:
      'current stone #ebe2d9 measures 11.22:1. Retired stone #dedede measured 10.67:1, ' +
      'and Trust used to consume that pairing on the homepage. Trust now uses paper; ' +
      'this row remains a documented dead end for structural stone bands: do not put ' +
      'a slate heading on stone.',
  },
  {
    role: 'NOMAD accent — ink label on gold-hover (the filled button)',
    fg: C.ink,
    bg: C.goldHover,
    min: 6.89,
    note: 'why the filled button ground moves from gold (5.98:1) to gold-hover (7.61:1).',
  },
  {
    role: 'NOMAD accent — ink label on gold (the ground being replaced)',
    fg: C.ink,
    bg: C.gold,
    min: 6.89,
    expect: 'fail',
    note: '5.98:1 — clears AA but sits under nomad\'s accent tier. This is the row that moved the button.',
  },
  {
    role: 'NOMAD accent — gold-hover text on ink',
    fg: C.goldHover,
    bg: C.ink,
    min: 6.89,
    note: 'the accent-on-dark pairing that clears the floor; plain gold on ink is 5.98:1.',
  },
  { role: 'NOMAD reversed — white on brown', fg: C.white, bg: C.brown, min: 9.22 },
  { role: 'NOMAD reversed — white on brown-deep', fg: C.white, bg: C.brownDeep, min: 9.22 },
  { role: 'NOMAD reversed — white on slate', fg: C.white, bg: C.slate, min: 9.22 },
  {
    role: 'NOMAD reversed — stone text on brown',
    fg: C.stone,
    bg: C.brown,
    min: 9.22,
    expect: 'fail',
    note:
      'current stone measures 8.31:1; retired stone #dedede measured 7.91:1. A deliberate ' +
      'hold: nomad has no muted tier at all, so the honest fix is to stop de-emphasising ' +
      'with colour on dark grounds too. Out of the approved scope for this pass; recorded ' +
      'as the next thing to take.',
  },
  {
    role: 'NOMAD reversed — stone-dark text on brown',
    fg: C.stoneDark,
    bg: C.brown,
    min: 9.22,
    expect: 'fail',
    note: 'measures 4.53:1 — the dark-ground twin of --color-ink-muted. Same hold, same reason.',
  },

  /* --- the two surfaces that must read as different --------------------- */
  {
    role: 'brown vs brown-deep — the lightness step replacing asilia forest/teal-deep',
    fg: C.brown,
    bg: C.brownDeep,
    min: 1.45,
    kind: 'separation',
    note: 'brown-deep #2B1E0A is derived, not from the kit: chosen so this step matches the 1.49:1 asilia had between forest and teal-deep.',
  },
  {
    role: 'slate vs ink — replaces asilia navy/navy-deep',
    fg: C.slate,
    bg: C.ink,
    min: 1.2,
    kind: 'separation',
    note: "both come straight from Terra's kit and separate better than asilia's originals did (navy/navy-deep was 1.02:1, effectively one colour).",
  },
];

/* ----------------------------------------------------------------- report */
let failures = 0;
let surprises = 0;

const rows = PAIRINGS.map((p) => {
  const ratio = contrast(p.fg, p.bg);
  const passes = ratio >= p.min;
  const expectedFail = p.expect === 'fail';
  const asExpected = expectedFail ? !passes : passes;
  if (!asExpected) surprises += 1;
  if (!passes && !expectedFail) failures += 1;
  return { ...p, ratio, passes, asExpected };
});

const w = Math.max(...rows.map((r) => r.role.length));
console.log('WCAG contrast audit — Terra palette\n');
for (const r of rows) {
  const verdict = r.kind === 'separation'
    ? (r.passes ? 'distinct' : 'TOO CLOSE')
    : r.passes
      ? 'pass'
      : r.expect === 'fail'
        ? 'fail (known)'
        : 'FAIL';
  const flag = r.asExpected ? ' ' : '!';
  console.log(
    `${flag} ${r.role.padEnd(w)}  ${r.fg} on ${r.bg}  ${r.ratio.toFixed(2).padStart(5)}:1  (min ${r.min})  ${verdict}`,
  );
  if (r.note) console.log(`  ${' '.repeat(w)}  -> ${r.note}`);
}

console.log('');
if (surprises) {
  console.error(
    `CONTRAST AUDIT: FAIL — ${surprises} pairing(s) did not match the documented expectation (marked "!" above).`,
  );
  process.exit(1);
}
console.log(
  `CONTRAST AUDIT: PASS — ${rows.length} pairings measured, ` +
    `${rows.filter((r) => r.expect === 'fail').length} documented as deliberately unused, ` +
    `${failures} undocumented failures.`,
);
