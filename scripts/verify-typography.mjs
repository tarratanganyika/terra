#!/usr/bin/env node
/**
 * Phase 3 gate — typography.
 *
 * Phase 3 replaced both text faces: Bodoni Moda → Petrona, Open Sans →
 * Montserrat, with Sacramento kept as an accent. Every claim that swap rests on
 * is a *measurement*, and a measurement that nothing re-runs decays into a
 * comment. This is what re-runs them.
 *
 * Checks:
 *   1. zero external requests — the self-host invariant, which a single
 *      `fonts.googleapis.com` link would break silently and invisibly
 *   2. the faces served are the faces named; the outgoing two ship nowhere
 *   3. all three really render, measured against a forced fallback rather than
 *      by asking whether a stylesheet exists
 *   4. **every `font-variation-settings` axis declared anywhere exists in the
 *      face that renders it** — see below
 *   5. the two `size-adjust` values do what they were derived to do, measured
 *      as x-height on the page
 *   6. the script face is an accent: short runs, never at reading size, never
 *      the whole of a heading
 *
 * ### Why check 4 exists
 *
 * `globals.css` bound `font-variation-settings: "opsz" 11` to every heading, and
 * `verify-phase8` §8b and `verify-phase13` both asserted it. That was correct
 * for Bodoni Moda, whose `fvar` carries `opsz 6…11…96` and whose optical cuts go
 * thin at heading sizes.
 *
 * **Petrona has no `opsz` axis.** `getComputedStyle` returns the *declared*
 * string, not a resolved axis, so both assertions would have gone on passing
 * against a face where the declaration means nothing — a gate whose subject left
 * while the check stayed green. The declaration is removed and the coverage
 * moved here, generalised: the axes are read out of the `fvar` table of the
 * woff2 files that actually ship, and any declared axis missing from the
 * rendering face fails. That catches the original bug class and this one.
 * Findings §56.
 *
 * Usage: node scripts/verify-typography.mjs   (run `npm run build` first)
 */
import { readFile, readdir } from 'node:fs/promises';
import { brotliDecompressSync } from 'node:zlib';
import { chromium } from 'playwright';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3196;
const ROUTES = ['/', '/terra-tanganyika/', '/cultural/', '/faqs/', '/foundation/'];

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

/**
 * The faces this build is supposed to ship, keyed by the family name
 * `next/font` generates from the `variable` in `fonts.ts`.
 *
 * `xHeight` is the value the `size-adjust` in `fonts.ts` was derived to hit,
 * measured at 100px on the page. Petrona's 106.2% matches the outgoing Bodoni's
 * x-height (48); Montserrat's 102% matches Open Sans's (54). Sacramento's
 * adjustment is inherited and its face is unchanged, so it carries no target.
 * Findings §29, §57.
 */
const FACES = {
  displaySerif: { file: 'Petrona-Variable.woff2', xHeight: 47, tolerance: 1.5, name: 'Petrona', probe: 'face-serif' },
  bodySans: { file: 'Montserrat-Variable.woff2', xHeight: 54, tolerance: 1.5, name: 'Montserrat', probe: 'face-sans' },
  displayScript: { file: 'Sacramento-Regular.woff2', xHeight: null, name: 'Sacramento', probe: 'face-script' },
};

/** Faces that were replaced. Serving one means `fonts.ts` did not land. */
const RETIRED = ['BodoniModa', 'OpenSans'];

/** The same two as a reader would see them written, for the specimen labels. */
const RETIRED_NAMES = ['Bodoni', 'Open Sans'];

/**
 * Variable-font axes, read from the `fvar` table of a woff2.
 *
 * woff2 is one brotli stream holding every table back to back, in the order the
 * table directory lists them, so an offset is the sum of the preceding lengths.
 * Doing it here rather than adding a font-parsing dependency keeps the gate
 * reading the same bytes the browser does.
 */
const KNOWN_TAGS = [
  'cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm',
  'glyf', 'loca', 'prep', 'CFF ', 'VORG', 'EBDT', 'EBLC', 'gasp', 'hdmx', 'kern',
  'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE', 'GDEF', 'GPOS', 'GSUB', 'EBSC',
  'JSTF', 'MATH', 'CBDT', 'CBLC', 'COLR', 'CPAL', 'SVG ', 'sbix', 'acnt', 'avar',
  'bdat', 'bloc', 'bsln', 'cvar', 'fdsc', 'feat', 'fmtx', 'fvar', 'gvar', 'hsty',
  'just', 'lcar', 'mort', 'morx', 'opbd', 'prop', 'trak', 'Zapf', 'Silf', 'Glat',
  'Gloc', 'Feat', 'Sill',
];

const axesOf = async (file) => {
  const buf = await readFile(`src/app/fonts/${file}`);
  let o = 48; // woff2 header
  const numTables = buf.readUInt16BE(12);
  const uintBase128 = () => {
    let v = 0;
    let b;
    do {
      b = buf[o++];
      v = (v << 7) | (b & 0x7f);
    } while (b & 0x80);
    return v >>> 0;
  };
  const tables = [];
  for (let i = 0; i < numTables; i += 1) {
    const flags = buf[o++];
    const idx = flags & 0x3f;
    let tag;
    if (idx === 0x3f) {
      tag = buf.toString('ascii', o, o + 4);
      o += 4;
    } else tag = KNOWN_TAGS[idx];
    const origLength = uintBase128();
    const transform = (flags >> 6) & 0x03;
    const transformed = tag === 'glyf' || tag === 'loca' ? transform !== 3 : transform !== 0;
    tables.push({ tag, length: transformed ? uintBase128() : origLength });
  }
  const data = brotliDecompressSync(buf.subarray(o));
  let offset = 0;
  let fvar = null;
  for (const t of tables) {
    if (t.tag === 'fvar') fvar = offset;
    offset += t.length;
  }
  if (fvar === null) return []; // a static face has no axes, which is not a fault
  const axisArrayOffset = data.readUInt16BE(fvar + 4);
  const axisCount = data.readUInt16BE(fvar + 8);
  const axisSize = data.readUInt16BE(fvar + 10);
  const axes = [];
  for (let i = 0, a = fvar + axisArrayOffset; i < axisCount; i += 1, a += axisSize) {
    axes.push(data.toString('ascii', a, a + 4));
  }
  return axes;
};

const main = async () => {
  /* ------------------------------------------------ 0. what is on disk */
  const onDisk = await readdir('src/app/fonts');
  const axesByFile = Object.fromEntries(
    await Promise.all(onDisk.filter((f) => f.endsWith('.woff2')).map(async (f) => [f, await axesOf(f)])),
  );
  const axesByFamily = Object.fromEntries(
    Object.entries(FACES).map(([family, f]) => [family, axesByFile[f.file] ?? []]),
  );

  const fontsSource = await readFile('src/app/fonts.ts', 'utf8');
  check(
    'fonts.ts points at the three shipped faces',
    Object.values(FACES).every((f) => fontsSource.includes(f.file)),
    Object.values(FACES).map((f) => f.file).join(', '),
  );
  check(
    'fonts.ts references neither retired face',
    RETIRED.every((r) => !fontsSource.includes(r)),
    RETIRED.join(' / '),
  );

  const server = await startStaticServer(PORT);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1200 } });

    const external = [];
    const failed = [];
    const fontFiles = new Set();
    page.on('request', (r) => {
      const url = new URL(r.url());
      if (url.origin !== server.base) external.push(r.url());
    });
    page.on('requestfailed', (r) => failed.push(r.url()));
    page.on('response', (r) => {
      if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`);
      if (/\.woff2?(\?|$)/.test(r.url())) fontFiles.add(new URL(r.url()).pathname.split('/').pop());
    });

    const scriptRuns = [];
    const axisViolations = [];
    let axisChecked = 0;
    const faceProbes = {};

    for (const route of ROUTES) {
      await page.goto(`${server.base}${route}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      /* A swapped face has not necessarily repainted when `fonts.ready`
         resolves — measure-nav-fit.mjs paid for that lesson twice. */
      await page.waitForTimeout(300);

      const probe = await page.evaluate((axes) => {
        const families = Object.keys(axes);
        const familyOf = (cs) => families.find((f) => cs.fontFamily.startsWith(f)) ?? null;

        /* ---- 4. declared axes against the axes the face actually has */
        const violations = [];
        let checked = 0;
        for (const el of document.querySelectorAll('body *')) {
          const cs = getComputedStyle(el);
          const settings = cs.fontVariationSettings;
          if (!settings || settings === 'normal') continue;
          if (!el.textContent.trim() || el.getClientRects().length === 0) continue;
          const family = familyOf(cs);
          if (!family) continue;
          checked += 1;
          for (const [, tag] of settings.matchAll(/["']([a-zA-Z0-9 ]{4})["']/g)) {
            if (!axes[family].includes(tag)) {
              violations.push(
                `<${el.tagName.toLowerCase()}> "${el.textContent.trim().slice(0, 24)}" declares "${tag}" — ${family} has ${axes[family].join('/') || 'no axes'}`,
              );
            }
          }
        }

        /* ---- 3 & 5. does each face render, and at the adjusted size */
        const measure = (family) => {
          const el = [...document.querySelectorAll('body *')].find((n) => {
            const cs = getComputedStyle(n);
            return cs.fontFamily.startsWith(family) && n.textContent.trim() && n.getClientRects().length;
          });
          if (!el) return null;
          const cs = getComputedStyle(el);
          const ctx = document.createElement('canvas').getContext('2d');
          const stack = cs.fontFamily.split(',').map((f) => f.trim());

          /**
           * Three metrics, not one.
           *
           * A single advance width can collide by accident: Montserrat sets
           * "Beyond Serengeti and Zanzibar" at 1582px and this container's
           * fallback stack sets it at 1581px, so a width-only test read a
           * correctly loaded face as a silent fallback. The specimen is the one
           * `verify-phase2` uses — mixed case with digits, which separates a
           * geometric sans from Arial far better — and x-height and cap-height
           * are measured alongside it. The face has to be indistinguishable on
           * **all three** before this reports a fallback.
           */
          const probe = (fontStack) => {
            ctx.font = `${cs.fontStyle} 400 100px ${fontStack}`;
            return {
              specimen: ctx.measureText('Handgloves 0123 Remarkable Safari').width,
              xHeight: ctx.measureText('x').actualBoundingBoxAscent,
              capHeight: ctx.measureText('H').actualBoundingBoxAscent,
            };
          };
          const withFace = probe(stack.join(', '));
          // The same strings with the webfont stripped out of the stack.
          const fallback = probe(stack.slice(1).join(', '));
          const round = (v) => Math.round(v * 10) / 10;
          return {
            xHeight: round(withFace.xHeight),
            capHeight: round(withFace.capHeight),
            withFace: round(withFace.specimen),
            fallbackOnly: round(fallback.specimen),
            // Registered *and* distinct. `document.fonts` proves the file
            // loaded; the metrics prove this element is actually using it.
            registered: [...document.fonts]
              .filter((f) => f.status === 'loaded')
              .some((f) => f.family.replace(/^["']|["']$/g, '') === stack[0].replace(/^["']|["']$/g, '')),
            distinct:
              Math.abs(withFace.specimen - fallback.specimen) > 1 ||
              Math.abs(withFace.xHeight - fallback.xHeight) > 1 ||
              Math.abs(withFace.capHeight - fallback.capHeight) > 1,
          };
        };

        /* ---- 6. the script face as an accent */
        const runs = [];
        for (const el of document.querySelectorAll('body *')) {
          const cs = getComputedStyle(el);
          if (!cs.fontFamily.startsWith('displayScript')) continue;
          if (!el.textContent.trim() || el.getClientRects().length === 0) continue;
          // Innermost only, so a wrapper does not report the same run twice.
          if ([...el.children].some((c) => getComputedStyle(c).fontFamily.startsWith('displayScript'))) continue;
          const heading = el.closest('h1, h2, h3, h4');
          const text = el.textContent.trim().replace(/\s+/g, ' ');
          runs.push({
            text,
            size: Math.round(parseFloat(cs.fontSize) * 10) / 10,
            words: text.split(/\s+/).length,
            // A heading whose every word is script is not an accent, it is a
            // reading face in disguise. Outside a heading (the hero tagline, a
            // reviewer's name) a whole-element run is the accent's proper use.
            wholeHeading: heading ? heading.textContent.trim().replace(text, '').trim() === '' : false,
          });
        }

        return {
          violations,
          checked,
          faces: Object.fromEntries(families.map((f) => [f, measure(f)])),
          runs,
        };
      }, axesByFamily);

      axisViolations.push(...probe.violations.map((v) => `${route} ${v}`));
      axisChecked += probe.checked;
      scriptRuns.push(...probe.runs.map((r) => ({ ...r, route })));
      for (const [family, m] of Object.entries(probe.faces)) {
        if (m && !faceProbes[family]) faceProbes[family] = m;
      }
    }

    /* -------------------------------------------------- 1. self-hosted */
    check(
      'zero external requests — every byte is same-origin',
      external.length === 0,
      external.slice(0, 4).join(' | ') || 'no third-party host, font or otherwise',
    );
    check('no failed or 4xx/5xx requests', failed.length === 0, failed.slice(0, 4).join(' | '));

    /* --------------------------------------- 2. the faces that shipped */
    const served = [...fontFiles];
    for (const [family, f] of Object.entries(FACES)) {
      const stem = f.file.replace(/-.*/, '');
      check(
        `${family} ships as ${f.file}`,
        served.some((s) => s.startsWith(stem)),
        served.join(', '),
      );
    }
    check(
      'neither retired face is served on any route',
      RETIRED.every((r) => !served.some((s) => s.startsWith(r))),
      `${RETIRED.join(' / ')} absent from ${served.length} font responses`,
    );

    /* ------------------------------------- 3. the faces really render */
    for (const family of Object.keys(FACES)) {
      const m = faceProbes[family];
      check(
        `${family} renders, not its fallback`,
        !!m && m.registered && m.distinct,
        m
          ? `${m.withFace}px vs ${m.fallbackOnly}px fallback, x${m.xHeight} cap${m.capHeight}` +
            `${m.registered ? '' : ', NOT registered in document.fonts'}`
          : 'no element renders in this face',
      );
    }

    /* ----------------------------------- 4. declared axes vs real axes */
    check(
      `every declared font-variation axis exists in its face — ${axisChecked} runs`,
      axisViolations.length === 0,
      axisViolations.slice(0, 4).join(' | ') ||
        (axisChecked === 0 ? 'nothing declares one, which is also correct' : 'all resolve'),
    );

    /* ----------------------------- 5. the size-adjust hits its target */
    for (const [family, f] of Object.entries(FACES)) {
      if (f.xHeight === null) continue;
      const m = faceProbes[family];
      const hit = !!m && Math.abs(m.xHeight - f.xHeight) <= f.tolerance;
      check(
        `${family} renders at its derived x-height (${f.xHeight} ±${f.tolerance})`,
        hit,
        m ? `${m.xHeight} at 100px` : 'not measured',
      );
    }

    /* ------------------------- 5b. the specimen page names what it renders */
    /* `/foundation` exists to make a silent fallback visible, and it labels each
       specimen with the face's name in hard-coded copy. After the swap those
       labels still read "Bodoni Moda" and "Open Sans" over type that was
       demonstrably Petrona and Montserrat — the one page whose entire job is to
       tell the truth about the faces, telling the wrong one. Caught by eye,
       which is exactly why it is checked here now. */
    await page.goto(`${server.base}/foundation/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const labels = await page.evaluate(() =>
      Object.fromEntries(
        [...document.querySelectorAll('[data-probe^="face-"]')].map((el) => [
          el.dataset.probe,
          el.textContent.trim(),
        ]),
      ),
    );
    for (const [family, f] of Object.entries(FACES)) {
      const label = labels[f.probe];
      check(
        `the /foundation specimen for ${family} names ${f.name}`,
        !!label && label.includes(f.name) && !RETIRED_NAMES.some((r) => label.includes(r)),
        label ?? 'no probe element on /foundation',
      );
    }

    /* ------------------------------------- 6. the script face is rare */
    const tooLong = scriptRuns.filter((r) => r.words > 6);
    const tooSmall = scriptRuns.filter((r) => r.size < 24);
    const wholeHeadings = scriptRuns.filter((r) => r.wholeHeading);
    const distinct = new Set(scriptRuns.map((r) => `${r.route}|${r.text}`)).size;
    check(
      `no script run runs long — ${distinct} runs across ${ROUTES.length} routes`,
      tooLong.length === 0,
      tooLong.slice(0, 3).map((r) => `"${r.text}" ${r.words}w`).join(' | ') || 'longest is within six words',
    );
    check(
      'the script face never renders at reading size',
      tooSmall.length === 0,
      tooSmall.slice(0, 3).map((r) => `"${r.text}" ${r.size}px`).join(' | ') ||
        `smallest is ${Math.min(...scriptRuns.map((r) => r.size))}px`,
    );
    check(
      'no heading is entirely script',
      wholeHeadings.length === 0,
      wholeHeadings.slice(0, 3).map((r) => `"${r.text}"`).join(' | ') ||
        'every heading pairs a serif run with the accent',
    );
  } finally {
    await browser.close();
    await server.close();
  }

  const failedChecks = results.filter((r) => !r.pass);
  console.log('');
  if (failedChecks.length) {
    console.error(`TYPOGRAPHY GATE: FAIL — ${failedChecks.length}/${results.length} checks failed`);
    process.exit(1);
  }
  console.log(`TYPOGRAPHY GATE: PASS — ${results.length} checks`);
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
