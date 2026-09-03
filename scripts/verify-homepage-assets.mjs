#!/usr/bin/env node
/**
 * Phase 4 asset-intake gate: both routes landed, and landed correctly.
 *
 * ## What this gate used to say, and why it says the opposite now
 *
 * It shipped asserting that the four archive photographs were present **and that
 * the five supplied ones were absent** — "Decision K keeps X out of
 * `public/assets`". That was the right check while the decision stood: an
 * unproven licence is the same class of risk as an unproven claim, and the one
 * with legal exposure, so a file appearing in `public/` was the failure.
 *
 * The user cleared decision K on 2026-08-28 with source and licence confirmed.
 * The five went through `scripts/intake-supplied.mjs`, and the five checks
 * guarding their absence went red — correctly, and for a reason that is a
 * decision rather than a defect. Flipping them to "is present" is not weakening
 * the gate: the subject is unchanged (these five files, individually named) and
 * what is asserted about each is stricter than it was, because a file that
 * exists can be wrong in ways a file that does not exist cannot.
 *
 * ## The four things asserted about a landed file
 *
 * 1. **It is on disk at the dimensions the content contract declares.** A crop
 *    or a re-export that changed the geometry would leave every component
 *    reserving the wrong box.
 * 2. **It is a JPEG.** All five arrived as PNGs; `udzungwa.png` alone is 5.1 MB.
 *    A PNG that slipped through the conversion would ship 3–5× the bytes and
 *    nothing else would notice.
 * 3. **The © crop actually happened.** This is the check worth having. The
 *    Mahale frame carried a circled-C in its top-left corner; the intake takes
 *    the frame from (48, 27) to remove it. Dimensions alone are weak evidence —
 *    they would also pass for a crop taken from the *other* corner — so this
 *    measures the corner itself: peak luminance in the top-left 32×32 block is
 *    **214.9** in the source (the glyph's white ring) and **129.1** in the
 *    shipped file (foliage). Restoring the uncropped file fails this check.
 * 4. **The manifest agrees with the disk.** `public-assets.json` is written by
 *    two scripts now — `copy-assets.mjs` for the archive route and
 *    `intake-supplied.mjs` for the supplied one — and each preserves only the
 *    entries tagged with the other's `intake`. A merge that dropped entries
 *    would surface far away, as a `verify-phase4` image failure with nothing
 *    obviously to do with intake. It surfaces here instead.
 *
 * Usage: node scripts/verify-homepage-assets.mjs
 */
import { existsSync, readFileSync } from 'node:fs';
import { imageSize } from './lib/image-size.mjs';
import { rawDir } from './lib/paths.mjs';

/** Route 1 — Terra's own WordPress export. Never blocked by a decision. */
const ARCHIVE = {
  'lion-at-ruaha.jpg': [1524, 933],
  'mafia-8.jpg': [2133, 1423],
  'kilimanjaro-ascent.jpg': [1920, 1280],
  'kilimanjaro-forest.jpg': [1600, 900],
};

/**
 * Route 2 — supplied by hand, held by decision K until it was cleared.
 *
 * `chimpanzee-at-mahale.jpg` is **1552×873, not the source's 1600×900**, and the
 * difference is the © crop. Pinning the cropped geometry here means a re-run of
 * the intake that lost the crop fails on dimensions before it even reaches the
 * corner check.
 */
const SUPPLIED = {
  'flamingos-at-lake-natron.jpg': [2048, 1366],
  'chimpanzee-at-mahale.jpg': [1552, 873],
  'udzungwa.jpg': [2333, 1360],
  'lake-tanganyika.jpg': [2048, 1502],
  'katavi.jpg': [1920, 1080],
};

/** Peak luminance in the top-left 32×32: 214.9 with the glyph, 129.1 without. */
const GLYPH_CORNER_MAX = 160;

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

const jpegMagic = (path) => {
  const head = readFileSync(path).subarray(0, 3);
  return head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
};

/** Peak relative luminance over the top-left `n`×`n` pixels of a JPEG. */
const cornerPeak = async (path, n = 32) => {
  const sharp = (await import('sharp')).default;
  const { data, info } = await sharp(path)
    .extract({ left: 0, top: 0, width: n, height: n })
    .raw()
    .toBuffer({ resolveWithObject: true });
  let max = 0;
  for (let i = 0; i < data.length; i += info.channels) {
    const l = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    if (l > max) max = l;
  }
  return max;
};

for (const [name, expected] of Object.entries(ARCHIVE)) {
  const path = `public/assets/${name}`;
  const size = existsSync(path) ? await imageSize(path) : null;
  check(
    `${name} lands from Terra's archive at its measured dimensions`,
    size?.w === expected[0] && size?.h === expected[1],
    size ? `${size.w}×${size.h}` : 'missing',
  );
}

for (const [name, expected] of Object.entries(SUPPLIED)) {
  const path = `public/assets/${name}`;
  const size = existsSync(path) ? await imageSize(path) : null;
  check(
    `${name} landed at its measured dimensions — decision K cleared`,
    size?.w === expected[0] && size?.h === expected[1],
    size ? `${size.w}×${size.h}` : 'missing',
  );
  check(
    `${name} converted to JPEG, not shipped as the supplied PNG`,
    existsSync(path) && jpegMagic(path),
    existsSync(path) ? '' : 'missing',
  );
}

/* The © crop, measured on the corner rather than inferred from the geometry. */
{
  const path = 'public/assets/chimpanzee-at-mahale.jpg';
  const peak = existsSync(path) ? await cornerPeak(path) : null;
  check(
    'the © glyph is gone from chimpanzee-at-mahale.jpg — top-left corner is photograph, not mark',
    peak !== null && peak < GLYPH_CORNER_MAX,
    peak === null ? 'missing' : `peak luminance ${peak.toFixed(1)} < ${GLYPH_CORNER_MAX} (source: 214.9)`,
  );
}

/* The manifest is written by two scripts; neither may drop the other's work. */
{
  const manifest = JSON.parse(readFileSync(`${rawDir()}/public-assets.json`, 'utf8')).assets;
  const drifted = [];
  for (const [name, expected] of Object.entries({ ...ARCHIVE, ...SUPPLIED })) {
    const entry = manifest[name];
    if (!entry) drifted.push(`${name}: absent from the manifest`);
    else if (entry.width !== expected[0] || entry.height !== expected[1]) {
      drifted.push(`${name}: manifest says ${entry.width}×${entry.height}`);
    }
  }
  check(
    'the manifest carries all nine intake files at the dimensions on disk',
    drifted.length === 0,
    drifted.join(' · '),
  );
}

/* The module that existed only to hold not-yet-landed paths is retired. */
{
  const orphan = existsSync('src/content/pending-assets.ts');
  check(
    'pending-assets.ts is retired — both intake routes have run',
    !orphan,
    orphan ? 'still present, but every file it declared is on disk' : '',
  );
}

const failures = results.filter((result) => !result.pass);
console.log(
  `\nHOMEPAGE ASSET GATE: ${failures.length ? `FAIL — ${failures.length} of ${results.length}` : `PASS — ${results.length} checks`}`,
);
if (failures.length) process.exitCode = 1;
