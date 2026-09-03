#!/usr/bin/env node
/**
 * Intake route 2 — the five photographs the user supplied directly, converted
 * out of `.planning/2026-08-27-homepage-nav-redesign/assets/` and into
 * `public/assets/`.
 *
 * `copy-assets.mjs` owns route 1: files already inside Terra's own WordPress
 * export, where a copy is a copy. These five arrived by hand as PNGs, and three
 * things have to happen on the way in that a `copyFile` cannot do — so they get
 * their own script rather than a special case inside that one.
 *
 * ## Why this script exists at all
 *
 * **Decision K held all five out of the build** from 2026-08-28 until the user
 * cleared it the same day: metadata stripped, no known source, and one file
 * carrying a visible © glyph. An unproven licence is the same class of risk as
 * an unproven claim and the one with legal exposure, so nothing was converted,
 * renamed or moved while the question was open. It is now answered — the user
 * confirmed source and licence — and this is the one-command intake the
 * contract was written to make possible. `src/content/pending-assets.ts` named
 * every destination path in advance; those names are reproduced verbatim below,
 * so the content contract needs no edit beyond dropping the `pending` module.
 *
 * ## The three things a copy could not do
 *
 * 1. **PNG → JPEG.** All five arrived as PNGs at web-display dimensions. Every
 *    photograph already in `public/assets/` is JPEG; a PNG of a photograph is
 *    3–5× the bytes for no visible gain (`udzungwa.png` alone is 5.1 MB). The
 *    logos stay PNG because flat artwork is what PNG is for. These are not that.
 *
 * 2. **One crop, on one file.** `mahale chimpanzee.png` carries a circled-C
 *    burned into its top-left corner — measured at x 13–23, y 12–22 with faint
 *    speckle out to x 24, y 23. It is removed by taking the frame from
 *    (48, 27), which clears the mark by roughly twice its own size and lands on
 *    **1552×873 — exactly 16:9**, so the crop costs geometry rather than
 *    creating an odd aspect. This is a licensing artefact on a file whose
 *    licence is now established, not an attribution being stripped from a
 *    third party's work; it is recorded here, in the manifest entry, and in the
 *    plan, so the decision is auditable rather than invisible.
 *
 * 3. **Re-measure after the transform.** A crop changes the dimensions a
 *    component reserves space with. Every entry below is measured from the file
 *    that actually landed, never carried over from the source — the same rule
 *    `copy-assets.mjs` follows, and for the same reason: a conversion is a
 *    place for a claim to go stale.
 *
 * ## The manifest is merged, not rewritten
 *
 * `copy-assets.mjs` regenerates `public-assets.json` wholesale from the
 * WordPress manifest. If this script did the same, each would delete the
 * other's entries and whichever ran last would win — silently, because a
 * shorter manifest reads exactly like a correct one. Both scripts now merge:
 * each replaces only the entries carrying its own `intake` tag and preserves
 * the rest. `verify-phase4` checks `home.ts` against this file, so a dropped
 * entry would surface as a copy failure a long way from its cause.
 *
 * Requires `sharp`, as `scripts/derive-scrim.mjs` already does. It is an
 * optional dependency of `next` rather than one this project declares, which is
 * worth knowing: this is a one-time intake whose products are committed, so if
 * the dependency is absent on some future machine the files it would produce are
 * already in `public/assets/` and gated by `verify-homepage-assets.mjs`.
 *
 * Usage: node scripts/intake-supplied.mjs
 */
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { imageSize } from './lib/image-size.mjs';
import { rawDir } from './lib/paths.mjs';

const RAW = rawDir();
const SRC_DIR = '.planning/2026-08-27-homepage-nav-redesign/assets';
const OUT_DIR = 'public/assets';

/** Tag on every entry this script owns, so the merge knows what to replace. */
const INTAKE = 'supplied';

/**
 * JPEG quality for the conversion.
 *
 * 82 with mozjpeg's trellis quantisation lands these five between 0.10 and 0.18
 * bytes per pixel, which is inside the band the archive photographs already
 * occupy (`kilimanjaro-ascent.jpg` 0.14, `mafia-8.jpg` 0.19,
 * `lion-at-ruaha.jpg` 0.25). Chroma subsampling is left at JPEG's 4:2:0
 * default: every one of these is a photograph, not type or line art.
 */
const QUALITY = 82;

/**
 * The five, with the destination names `pending-assets.ts` declared.
 *
 * `alt` was carried from that module and then **checked against the converted
 * file**, not trusted. Two of the five did not survive that check: the Mahale
 * frame holds two chimpanzees rather than one, and the Katavi frame holds no
 * zebra at all. Both are corrected inline below with the discrepancy named.
 *
 * That is the same rule that exists because the first Mahale asset was filed as
 * Mahale and turned out to be a hippo — and the second time it has caught a
 * subject claim that had already been written down as verified.
 */
const SUPPLIED = [
  {
    source: 'lake natron.png',
    name: 'flamingos-at-lake-natron.jpg',
    alt: 'A dense flock of flamingos on the shallows of Lake Natron, grey juveniles among the adults and one bird in flight',
    note: 'Supplied by the user, re-supplied 2026-08-28 at 2048px. Decision K cleared — source and licence confirmed.',
  },
  {
    source: 'mahale chimpanzee.png',
    name: 'chimpanzee-at-mahale.jpg',
    /* ⚠ `pending-assets.ts` described this as "A chimpanzee", singular. The
       file shows **two**, sitting together. Corrected here after opening the
       converted file — see the katavi note; two of the five declared subjects
       did not survive a second look. */
    alt: 'Two chimpanzees sitting together in green undergrowth in the forest at Mahale Mountains National Park',
    /* The one crop. See the header: the © glyph occupies the top-left 26×26px
       and (48, 27) clears it at exactly 16:9. */
    crop: { left: 48, top: 27, width: 1552, height: 873 },
    note:
      'Supplied by the user. Decision K cleared — source and licence confirmed. ' +
      'Cropped from (48,27) of the 1600×900 original to remove a burned-in © glyph ' +
      'measured at x 13–23, y 12–22; the crop lands on exactly 16:9. ' +
      'Smallest of the supplied set and the only one without retina headroom — keep it out of a full-bleed band. ' +
      'Replaces hipo-at-mahale.jpg in every chimpanzee context; that file stays correct where it is genuinely a hippo.',
  },
  {
    source: 'udzungwa.png',
    name: 'udzungwa.jpg',
    alt: 'The forested escarpment of the Udzungwa Mountains falling away into cloud, a waterfall breaking through the canopy',
    note: 'Supplied by the user. Decision K cleared — source and licence confirmed. Largest photograph in the project and the only true full-bleed statement.',
  },
  {
    source: 'lake tanganyika.png',
    name: 'lake-tanganyika.jpg',
    alt: 'Forested escarpment falling to a sand shoreline on Lake Tanganyika, deep blue water and cloud over the ridge',
    note: 'Supplied by the user, re-supplied 2026-08-28 at 2048px — replaces an earlier satellite composite. Decision K cleared. Squarest of the set at 1.364: wants a tall band, not a thin cinematic strip.',
  },
  {
    source: 'katavi.png',
    name: 'katavi.jpg',
    /* ⚠ `pending-assets.ts` described this as "Zebra and giraffe together on
       the open floodplain". There is **no zebra in the frame**: the dark
       shapes between the two giraffes are their own tails, and the low forms
       behind them are rocks. Two giraffes on grassland under doum palms.
       Alt text is content a reader cannot check, so a plausible description
       of an absent animal is worse than none. */
    alt: 'Two giraffes standing tail to tail in long grass at Katavi, doum palms and green woodland behind them',
    note: 'Supplied by the user. Decision K cleared. Arrives at exact 16:9 and needs no crop. Not placed in any homepage section yet — available, not orphaned.',
  },
];

const main = async () => {
  await mkdir(OUT_DIR, { recursive: true });

  const manifestPath = path.join(RAW, 'public-assets.json');
  const record = JSON.parse(await readFile(manifestPath, 'utf8'));

  const problems = [];
  const written = [];

  for (const item of SUPPLIED) {
    const src = path.join(SRC_DIR, item.source);
    const dest = path.join(OUT_DIR, item.name);

    if (!existsSync(src)) {
      problems.push(`missing source: ${src}`);
      continue;
    }

    const before = await sharp(src).metadata();

    let pipeline = sharp(src);
    if (item.crop) pipeline = pipeline.extract(item.crop);
    await pipeline.jpeg({ quality: QUALITY, mozjpeg: true }).toFile(dest);

    /* Measured from what landed, with the project's own parser rather than
       sharp's — the manifest is read by gates that use `imageSize`, so the two
       have to agree on the file, not merely on the intent. */
    const size = await imageSize(dest);
    const { size: bytes } = await stat(dest);
    if (!size) problems.push(`could not read dimensions of ${dest}`);

    if (item.crop && (size?.w !== item.crop.width || size?.h !== item.crop.height)) {
      problems.push(
        `${item.name}: crop asked for ${item.crop.width}x${item.crop.height}, got ${size?.w}x${size?.h}`,
      );
    }

    record.assets[item.name] = {
      src: `/assets/${item.name}`,
      alt: item.alt,
      decorative: false,
      width: size?.w ?? null,
      height: size?.h ?? null,
      bytes,
      source: `${SRC_DIR}/${item.source}`,
      resolvedVia: 'supplied',
      intake: INTAKE,
      referencedBy: ['phase-4 editorial redesign'],
      note: item.note,
    };

    written.push({
      name: item.name,
      from: `${before.width}x${before.height} ${before.format}`,
      to: `${size?.w}x${size?.h} jpeg`,
      bytes,
      bpp: bytes / ((size?.w ?? 1) * (size?.h ?? 1)),
      cropped: Boolean(item.crop),
    });
  }

  record.assets = Object.fromEntries(
    Object.entries(record.assets).sort(([a], [b]) => a.localeCompare(b)),
  );
  record.generatedAt = new Date().toISOString();
  record.generatedBy = 'scripts/copy-assets.mjs + scripts/intake-supplied.mjs';
  record.totals = {
    ...record.totals,
    suppliedAdditions: SUPPLIED.length,
    filesWritten: Object.keys(record.assets).length,
    bytes: Object.values(record.assets).reduce((n, a) => n + a.bytes, 0),
  };

  await writeFile(manifestPath, JSON.stringify(record, null, 2) + '\n', 'utf8');

  for (const w of written) {
    console.log(
      `  ${w.name.padEnd(30)} ${w.from} → ${w.to}  ` +
        `${(w.bytes / 1024).toFixed(0)} KB  ${w.bpp.toFixed(3)} B/px${w.cropped ? '  (cropped)' : ''}`,
    );
  }
  console.log(
    `\nintake: ${written.length} supplied files → ${OUT_DIR}/, ` +
      `manifest now ${Object.keys(record.assets).length} assets`,
  );

  if (problems.length) {
    console.error(`\n${problems.length} problem(s):`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
};

main();
