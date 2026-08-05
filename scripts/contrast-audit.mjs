#!/usr/bin/env node
/**
 * Phase 2 gate: WCAG 2.1 contrast audit on the Terra palette.
 *
 * The spec calls this out as a required gate because Terra's accent is a
 * mid-lightness gold (#C78C00) and the page background is near-white (#F1F1F1)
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
/** Mirrors the @theme block in src/app/globals.css. Keep in sync. */
const C = {
  cream: '#F1F1F1',
  sand: '#DEDEDE',
  sandDark: '#B1A7A6',
  white: '#FFFFFF',
  gold: '#C78C00',
  goldHover: '#D9A21A',
  ink: '#161A1D',
  slate: '#242B30',
  brown: '#523A14',
  brownDeep: '#2B1E0A',
  mutedInk: '#7A7A7A',
};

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
  { role: 'body text on page background', fg: C.ink, bg: C.cream, min: 4.5 },
  { role: 'body text on sand', fg: C.ink, bg: C.sand, min: 4.5 },
  { role: 'heading (slate) on page background', fg: C.slate, bg: C.cream, min: 4.5 },
  { role: 'heading (slate) on white card', fg: C.slate, bg: C.white, min: 4.5 },

  /* --- the gold accent -------------------------------------------------- */
  {
    role: "Terra's own body grey on page background",
    fg: C.mutedInk,
    bg: C.cream,
    min: 4.5,
    expect: 'fail',
    note: "the live site's paragraph colour. Not adopted as a text default; --color-ink is.",
  },
  {
    role: 'gold text on page background',
    fg: C.gold,
    bg: C.cream,
    min: 4.5,
    expect: 'fail',
    note: 'gold is never a body-text colour on light. Eyebrows on light use ink or slate.',
  },
  {
    role: 'gold as a non-text mark on page background (rules, icons, borders)',
    fg: C.gold,
    bg: C.cream,
    min: 3.0,
    expect: 'fail',
    note: 'gold rules/icons on cream are decorative only — never the sole carrier of meaning.',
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
  { role: 'outline button on cream — ink label', fg: C.ink, bg: C.cream, min: 4.5 },
  { role: 'outline button border (sand-dark) on cream', fg: C.sandDark, bg: C.cream, min: 3.0, expect: 'fail', note: 'a decorative hairline; the label carries the affordance. Focus ring uses gold on dark / ink on light.' },

  /* --- the dark surfaces ------------------------------------------------ */
  { role: 'white text on ink', fg: C.white, bg: C.ink, min: 4.5 },
  { role: 'white text on slate', fg: C.white, bg: C.slate, min: 4.5 },
  { role: 'white text on brown', fg: C.white, bg: C.brown, min: 4.5 },
  { role: 'white text on brown-deep (copyright bar)', fg: C.white, bg: C.brownDeep, min: 4.5 },
  { role: 'sand text on brown', fg: C.sand, bg: C.brown, min: 4.5 },
  { role: 'sand-dark text on brown', fg: C.sandDark, bg: C.brown, min: 4.5 },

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
