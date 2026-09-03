#!/usr/bin/env node
/**
 * Solves for the scrim alpha each photographic section needs, instead of picking
 * one by eye and hoping the gate agrees.
 *
 * Phase 5 is why this exists. The hero's scrim was set at 45% because it looked
 * right, and it failed on two of the four background slides — at the 5th
 * percentile the 12px eyebrow measured 3.19 and 3.38 against a 4.5 requirement.
 * The fix was solved for: 45% slate over blown-out cloud lands near 156/255,
 * 4.5:1 against white type needs a ground at or below ~119/255, which puts the
 * alpha at >=0.56, and 60% carried margin on every slide. Same arithmetic here,
 * done before the component is written rather than after the gate fails.
 *
 * ## Method — deliberately the pixel probe's, not a cleaner one
 *
 * For each candidate alpha this composites the scrim over **every pixel** of the
 * region the copy crosses, paints the glyph colour (with its own alpha) over the
 * result, and takes the **5th percentile** of the ratio distribution. Those are
 * the three things `scripts/lib/contrast-probe.mjs` does, and matching them is
 * the point: a derivation that used a cleaner statistic than the check would
 * produce a number the check then rejects.
 *
 * It is still only an argument. `verify-phase8.mjs` measures the rendered page,
 * where the type sits over the part of the frame the layout actually put it on
 * rather than over the whole band. Both numbers are reported.
 *
 * ## What "the region" means
 *
 * `object-cover` never shows the whole file. A full-bleed band 1440x490 over a
 * 1521x1011 image scales to width and crops the vertical middle — so the top and
 * bottom of the file are not on screen, and including them measures pixels no
 * reader ever sees. Each entry below declares the band it actually shows, and
 * the whole file is measured alongside it so the difference is visible.
 *
 * Usage: node scripts/derive-scrim.mjs
 */
import sharp from 'sharp';

const srgb = (v) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const lum = (r, g, b) => 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b);

const hex = (h) => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];

const SLATE = hex('#242B30');
const BROWN = hex('#523A14');
const BROWN_DEEP = hex('#2B1E0A');

/**
 * Each section, with the copy that has to survive on it. `min` follows WCAG:
 * 3:1 once the type is >=24px, 4.5:1 below that. The smallest run is the one
 * that sets the scrim — Phase 5's finding was that the h1 and the tagline passed
 * throughout while the 12px eyebrow failed, so measuring the biggest text is
 * measuring nothing.
 */
const CASES = [
  {
    name: 'PageBanner — Cultural candidate',
    file: 'old/wp-content/uploads/2024/09/maasai-at-ngorongoro.jpg',
    scrim: SLATE,
    // Aspect ratio of the rendered band — 1440x460 at the widest layout.
    band: 1440 / 460,
    runs: [
      // The h1 is large and easy. The constraint is the header: this is the
      // first section on the page and decision D leaves the header transparent
      // at rest, so the nav's nine 12px labels sit on this photograph.
      { label: 'nav label 12px', colour: [255, 255, 255], alpha: 1, min: 4.5 },
      { label: 'h1 56px', colour: [255, 255, 255], alpha: 1, min: 3 },
    ],
  },
  {
    // The original tints this band warm rather than neutral, and a warm scrim is
    // worth keeping — but `brown` is the *lighter* of the two warm tokens
    // (L 0.049 against brown-deep's 0.015), so it has to be laid on thick before
    // it darkens anything. Both are measured; the one that meets the requirement
    // while leaving the most photograph visible wins.
    name: 'VisionMission (brown)',
    file: 'public/assets/open-vehicle-safari.jpg',
    scrim: BROWN,
    band: 1440 / 520,
    runs: [
      // 16px body at 85% white — the token name says white and the paint is not:
      // 85% white over a sunlit sky lands far closer to the ground than "white"
      // suggests. Both are measured because the difference is what decides
      // whether this section can keep the site's usual body treatment.
      { label: 'body 16px white/85', colour: [255, 255, 255], alpha: 0.85, min: 4.5, compare: true },
      { label: 'body 16px white', colour: [255, 255, 255], alpha: 1, min: 4.5 },
      { label: 'h2 48px white', colour: [255, 255, 255], alpha: 1, min: 3 },
    ],
  },
  {
    /**
     * Phase C. **Derived, not copied from the About banner** — the photograph is
     * different, and a scrim is a property of the picture under it. The original
     * ships slate at **0.3**; About's derived floor for the same constraint was
     * 0.51, so the original is expected to fail.
     *
     * The constraint is the same one Phase 8 found and it is still not in this
     * component: the header is transparent at rest (decision D), so the nav's
     * nine 12px labels sit on this photograph. The `h1` is easy; the subtitle is
     * new and lands between the two, measured at both weights so the choice
     * between white and white/85 is made on a number.
     */
    name: 'PageBanner — FAQs',
    file: 'public/assets/cheetar-from-serengeti.jpg',
    scrim: SLATE,
    // Taller than About's band: this one carries a subtitle under the h1. A
    // taller band crops *less*, so it measures more of the frame, which is the
    // conservative direction.
    band: 1440 / 520,
    runs: [
      { label: 'nav label 12px', colour: [255, 255, 255], alpha: 1, min: 4.5 },
      { label: 'subtitle 20px white/85', colour: [255, 255, 255], alpha: 0.85, min: 4.5, compare: true },
      { label: 'subtitle 20px white', colour: [255, 255, 255], alpha: 1, min: 4.5 },
      { label: 'h1 56px', colour: [255, 255, 255], alpha: 1, min: 3 },
    ],
  },
  {
    /**
     * The FAQs page's CTA band. `CtaBand` ships a fixed `bg-slate/65`, derived
     * in Phase 8 against About's `vehicle-with-elephants.jpg`. This page puts a
     * **different photograph** behind the same component, so whether 0.65 still
     * holds is a question with an answer rather than an assumption — and if it
     * does not, the scrim has to become content rather than a constant.
     */
    name: 'CtaBand — FAQs',
    file: 'public/assets/mkomazi-rhino-2.jpg',
    scrim: SLATE,
    band: 1440 / 520,
    runs: [
      { label: 'body 16px white/85', colour: [255, 255, 255], alpha: 0.85, min: 4.5, compare: true },
      { label: 'body 16px white', colour: [255, 255, 255], alpha: 1, min: 4.5 },
      { label: 'h2 48px white', colour: [255, 255, 255], alpha: 1, min: 3 },
    ],
  },
  {
    /**
     * About's CTA band, added in Phase 13 as the **control** for the FAQs one
     * above. `CtaBand`'s `bg-slate/65` was chosen in Phase 8 by analogy with the
     * hero rather than derived, so "does 0.65 still hold for a new photograph"
     * is only answerable next to what it held for the old one.
     */
    name: 'CtaBand — About (control)',
    file: 'public/assets/vehicle-with-elephants.jpg',
    scrim: SLATE,
    band: 1440 / 520,
    runs: [
      { label: 'body 16px white/85', colour: [255, 255, 255], alpha: 0.85, min: 4.5, compare: true },
      { label: 'body 16px white', colour: [255, 255, 255], alpha: 1, min: 4.5 },
      { label: 'h2 48px white', colour: [255, 255, 255], alpha: 1, min: 3 },
    ],
  },
  {
    name: 'VisionMission (brown-deep)',
    file: 'public/assets/open-vehicle-safari.jpg',
    scrim: BROWN_DEEP,
    band: 1440 / 520,
    runs: [
      { label: 'body 16px white/85', colour: [255, 255, 255], alpha: 0.85, min: 4.5, compare: true },
      { label: 'body 16px white', colour: [255, 255, 255], alpha: 1, min: 4.5 },
      { label: 'h2 48px white', colour: [255, 255, 255], alpha: 1, min: 3 },
    ],
  },
];

/**
 * Every Nth pixel, as flat RGB triples.
 *
 * A stride sample rather than a `sharp` resize, and the difference is the whole
 * point of the exercise: resizing *averages*, so a blown-out highlight one pixel
 * across is gone by the time it is measured — and the highlight is exactly what
 * the scrim exists to cover. Sampling drops pixels but never invents one, so the
 * distribution the percentile is taken from is the real distribution.
 *
 * ~50k samples puts the sampling error on a 5th percentile well under a tenth of
 * a ratio point, against a full scan that was still running after two minutes
 * for one image.
 */
function sample(pixels, channels, target = 50_000) {
  const count = Math.floor(pixels.length / channels);
  const stride = Math.max(1, Math.floor(count / target));
  const out = [];
  for (let i = 0; i < count; i += stride) {
    const p = i * channels;
    out.push(pixels[p], pixels[p + 1], pixels[p + 2]);
  }
  return out;
}

/** p5 of the ratio distribution for one glyph colour over one scrimmed region. */
function p5Ratio(rgb, scrim, alpha, run) {
  const [sr, sg, sb] = scrim;
  const [fr, fg, fb] = run.colour;
  const fa = run.alpha;
  const ratios = [];
  for (let i = 0; i < rgb.length; i += 3) {
    // 1. the scrim over the photograph
    const br = sr * alpha + rgb[i] * (1 - alpha);
    const bg = sg * alpha + rgb[i + 1] * (1 - alpha);
    const bb = sb * alpha + rgb[i + 2] * (1 - alpha);
    // 2. the glyph, with its own alpha, over that
    const painted = lum(fr * fa + br * (1 - fa), fg * fa + bg * (1 - fa), fb * fa + bb * (1 - fa));
    const ground = lum(br, bg, bb);
    ratios.push((Math.max(painted, ground) + 0.05) / (Math.min(painted, ground) + 0.05));
  }
  ratios.sort((a, b) => a - b);
  return ratios[Math.floor(ratios.length * 0.05)];
}

async function region(file, bandAspect) {
  const full = await sharp(file).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = full.info;

  // `object-cover` at an aspect wider than the file's: scale to width, crop the
  // vertical middle. Height shown, in source pixels:
  const shown = Math.min(height, Math.round(width / bandAspect));
  const top = Math.round((height - shown) / 2);
  const band = await sharp(file)
    .extract({ left: 0, top, width, height: shown })
    .raw()
    .toBuffer({ resolveWithObject: true });

  return {
    whole: sample(full.data, channels),
    band: sample(band.data, band.info.channels),
    shown,
    of: height,
  };
}

const main = async () => {
  /** Smallest alpha in 0.01 steps that clears the run's requirement. */
  const solve = (rgb, scrim, run) => {
    for (let a = 0; a <= 0.95; a += 0.01) {
      if (p5Ratio(rgb, scrim, a, run) >= run.min) return Math.round(a * 100) / 100;
    }
    return null;
  };

  for (const c of CASES) {
    const { whole, band, shown, of } = await region(c.file, c.band);
    console.log(`\n${c.name}  —  ${c.file}`);
    console.log(`  scrim rgb(${c.scrim.join(', ')}) · band shows ${shown} of ${of} source rows`);

    let worst = 0;
    for (const run of c.runs) {
      const solved = solve(band, c.scrim, run);
      const wholeSolved = solve(whole, c.scrim, run);
      // `compare` runs are measured for the record but are not what ships, so
      // they do not get to set the section's number.
      if (!run.compare) worst = Math.max(worst, solved ?? 0.95);
      console.log(
        `  ${(run.compare ? `[compare] ${run.label}` : run.label).padEnd(30)} needs ${run.min}:1  ->  alpha ` +
          `${solved === null ? 'UNREACHABLE' : solved.toFixed(2)}` +
          `   (whole file: ${wholeSolved === null ? 'UNREACHABLE' : wholeSolved.toFixed(2)})`,
      );
    }
    console.log(`  => the section's scrim is set by its smallest text: alpha ${worst.toFixed(2)}`);

    // What each candidate actually buys, so the margin is visible rather than
    // implied — Phase 5's 60% was picked for margin, not for the bare solution.
    for (const chosen of [worst, Math.min(0.95, worst + 0.05), Math.min(0.95, worst + 0.1)]) {
      const line = c.runs
        .map((run) => `${run.label.split(' ')[0]} ${p5Ratio(band, c.scrim, chosen, run).toFixed(2)}`)
        .join('  ');
      console.log(`     at ${chosen.toFixed(2)}: p5  ${line}`);
    }
  }
  console.log('');
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
