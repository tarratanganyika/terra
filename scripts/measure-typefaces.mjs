#!/usr/bin/env node
/**
 * Phase 3 (typography): measure the incoming faces against the outgoing ones.
 *
 * The type scale in `globals.css` was measured against **Bodoni Moda as
 * size-adjusted to 102.3%** — a value originally calibrated to match PP
 * Fragment, a face Terra never shipped. Replacing the display face makes that
 * number describe nothing.
 *
 * Two ways forward, and the choice is not obvious:
 *
 *   (a) size-adjust: 100% on the new face, then re-derive every rem step in
 *       `globals.css` so the headings look right again.
 *   (b) derive a size-adjust that makes the new face render at the *same
 *       optical size* as the outgoing one, so the measured rem scale stays
 *       valid and only the face changes.
 *
 * (b) is far less disruptive and is exactly what `size-adjust` is for, but it
 * is only honest if the ratio is measured rather than eyeballed. This script
 * measures it: x-height and cap-height are what the eye reads as "size", not
 * the em box, so the ratio is taken from those.
 *
 * Everything is measured in a real browser against the **self-hosted woff2 in
 * `src/app/fonts/`** — not a CDN copy — so the numbers describe the files that
 * actually ship. The network is blocked outright to guarantee it.
 *
 * Usage: node scripts/measure-typefaces.mjs
 */
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FONT_DIR = path.join(HERE, '..', 'src', 'app', 'fonts');

/** The faces, in outgoing → incoming pairs. `adjust` is what ships today. */
const FACES = [
  { role: 'display', name: 'Bodoni Moda', file: 'BodoniModa-Variable.woff2', adjust: 102.3, state: 'outgoing' },
  { role: 'display', name: 'Petrona', file: 'Petrona-Variable.woff2', adjust: 100, state: 'incoming' },
  { role: 'body', name: 'Open Sans', file: 'OpenSans-Variable.woff2', adjust: 100, state: 'outgoing' },
  { role: 'body', name: 'Montserrat', file: 'Montserrat-Variable.woff2', adjust: 100, state: 'incoming' },
];

/* A real Terra heading, so the width comparison describes copy that ships. */
const SPECIMEN = 'Beyond Serengeti and Zanzibar';

/**
 * Measured in-page. `size-adjust` is deliberately NOT applied here — we want
 * each face's intrinsic metrics, then compute the adjustment from them.
 */
const PROBE = ({ faces, specimen }) => {
  const out = [];
  for (const f of faces) {
    const probe = document.createElement('span');
    probe.style.cssText =
      `font-family:"${f.key}";font-size:100px;line-height:normal;` +
      `position:absolute;visibility:hidden;white-space:nowrap;font-weight:400`;
    probe.textContent = specimen;
    document.body.appendChild(probe);

    /* x-height and cap-height via the font-relative units the browser resolves
       from the font's own metrics — more reliable than rasterising glyphs. */
    const unit = (u) => {
      const el = document.createElement('div');
      el.style.cssText = `font-family:"${f.key}";font-size:100px;height:1${u};position:absolute;visibility:hidden`;
      document.body.appendChild(el);
      const v = el.getBoundingClientRect().height;
      el.remove();
      return v;
    };

    out.push({
      name: f.name,
      role: f.role,
      state: f.state,
      shippedAdjust: f.adjust,
      xHeight: +unit('ex').toFixed(2),
      capHeight: +unit('cap').toFixed(2),
      width: +probe.getBoundingClientRect().width.toFixed(2),
      height: +probe.getBoundingClientRect().height.toFixed(2),
    });
    probe.remove();
  }
  return out;
};

/**
 * The faces are inlined as data: URIs rather than linked.
 *
 * The first version of this script linked them as `file://` URLs from a
 * `setContent` document. Chromium refuses file:// subresources from a
 * non-file:// origin, so all four faces silently fell back to the default
 * serif — and the script reported four *identical* metric sets with total
 * confidence. Inlining removes the request, so there is nothing left to block
 * and the bytes measured are provably the bytes in `src/app/fonts/`.
 */
const faceCss = async (f) => {
  const b64 = (await readFile(path.join(FONT_DIR, f.file))).toString('base64');
  return `
@font-face {
  font-family: "${f.name}";
  src: url(data:font/woff2;base64,${b64}) format("woff2");
  font-weight: 300 700;
  font-display: block;
}`;
};

const browser = await chromium.launch();
const page = await browser.newPage();

const css = (await Promise.all(FACES.map(faceCss))).join('\n');
await page.setContent(
  `<!doctype html><meta charset="utf-8"><style>${css}</style><body></body>`
);
await page.evaluate(async () => {
  await document.fonts.ready;
});

/* Force each face to actually load — `fonts.ready` resolves happily when
   nothing has requested a face yet. */
await page.evaluate(
  async (names) => {
    await Promise.all(names.map((n) => document.fonts.load(`400 100px "${n}"`)));
    await document.fonts.ready;
  },
  FACES.map((f) => f.name)
);

const loaded = await page.evaluate(
  (names) => names.map((n) => document.fonts.check(`400 100px "${n}"`)),
  FACES.map((f) => f.name)
);
const missing = FACES.filter((f, i) => !loaded[i]).map((f) => f.name);
if (missing.length) {
  await browser.close();
  throw new Error(`these faces did not load: ${missing.join(', ')}`);
}

const rows = await page.evaluate(PROBE, {
  faces: FACES.map((f) => ({ ...f, key: f.name })),
  specimen: SPECIMEN,
});
await browser.close();

/* Guard the failure this script already shipped once: if the faces fall back,
   every row comes back identical and the numbers look authoritative. Distinct
   typefaces do not share metrics to the hundredth. */
const sig = (r) => `${r.xHeight}/${r.capHeight}/${r.width}`;
if (new Set(rows.map(sig)).size < rows.length) {
  const dupes = rows.map((r) => `${r.name} -> ${sig(r)}`).join('\n  ');
  throw new Error(
    `identical metrics across distinct faces - the fonts did not load:\n  ${dupes}`
  );
}

const find = (role, state) => rows.find((r) => r.role === role && r.state === state);

const pct = (n) => `${n.toFixed(1)}%`;
const bar = (label, v) => `  ${label.padEnd(22)} ${String(v).padStart(8)}`;

console.log(`\nMeasured at font-size:100px, weight 400, from the self-hosted woff2.`);
console.log(`Specimen: "${SPECIMEN}"\n`);

for (const role of ['display', 'body']) {
  const out = find(role, 'outgoing');
  const inc = find(role, 'incoming');

  /* The outgoing display face ships size-adjusted; its *effective* metrics are
     what the rem scale was measured against, so scale them before comparing. */
  const k = out.shippedAdjust / 100;
  const effX = out.xHeight * k;
  const effCap = out.capHeight * k;
  const effW = out.width * k;

  console.log(`── ${role.toUpperCase()} ─────────────────────────────────────────`);
  console.log(`  ${out.name} (outgoing, ships at size-adjust ${out.shippedAdjust}%)`);
  console.log(bar('x-height', out.xHeight) + `   effective ${effX.toFixed(2)}`);
  console.log(bar('cap-height', out.capHeight) + `   effective ${effCap.toFixed(2)}`);
  console.log(bar('specimen width', out.width) + `   effective ${effW.toFixed(2)}`);
  console.log(`\n  ${inc.name} (incoming, unadjusted)`);
  console.log(bar('x-height', inc.xHeight));
  console.log(bar('cap-height', inc.capHeight));
  console.log(bar('specimen width', inc.width));

  const byX = (effX / inc.xHeight) * 100;
  const byCap = (effCap / inc.capHeight) * 100;

  /* Width the specimen sets at a given adjustment, vs what it sets today. */
  const widthAt = (adj) => ((inc.width * (adj / 100)) / effW - 1) * 100;
  const sign = (n) => `${n >= 0 ? '+' : ''}${n.toFixed(1)}%`;

  /* x-height : cap-height. Two faces with different ratios cannot both be
     matched by one scalar, and that is a design decision, not a rounding
     problem — so it is reported rather than averaged away. */
  const ratioOut = out.xHeight / out.capHeight;
  const ratioIn = inc.xHeight / inc.capHeight;
  const spread = Math.abs(byX - byCap);

  console.log(`\n  proportion (x-height : cap-height)`);
  console.log(bar(out.name, ratioOut.toFixed(3)));
  console.log(bar(inc.name, ratioIn.toFixed(3)));

  console.log(`\n  size-adjust candidates, and what each costs:`);
  console.log(
    `    match x-height    ${pct(byX).padStart(6)}   specimen ${sign(widthAt(byX))} wide` +
      `   capitals read ${byCap > byX ? 'smaller' : 'larger'} than today`
  );
  console.log(
    `    match cap-height  ${pct(byCap).padStart(6)}   specimen ${sign(widthAt(byCap))} wide` +
      `   lowercase reads ${byX > byCap ? 'smaller' : 'larger'} than today`
  );

  if (spread > 3) {
    console.log(
      `\n  ⚠ the two targets disagree by ${spread.toFixed(1)} points, so no single\n` +
        `    size-adjust preserves the old scale. The faces are differently\n` +
        `    proportioned; the scale needs re-deriving against the real page\n` +
        `    rather than being carried over behind an adjustment.`
    );
    const pick = Math.abs(widthAt(byX)) <= Math.abs(widthAt(byCap)) ? byX : byCap;
    const why = pick === byX ? 'x-height' : 'cap-height';
    console.log(
      `\n    Least-disruptive starting point: ${pct(pick)} (match ${why}) —\n` +
        `    it moves line length by ${sign(widthAt(pick))}. Verify on the page.`
    );
  } else {
    const mean = (byX + byCap) / 2;
    console.log(
      `\n  the targets agree to within ${spread.toFixed(1)} points, so ${pct(mean)}\n` +
        `  preserves vertical size cleanly.`
    );
    const w = widthAt(mean);
    console.log(
      `  At that adjustment the specimen sets ${sign(w)} wider than today —\n  ${
        Math.abs(w) < 2
          ? 'negligible; line lengths hold.'
          : 'a real change: re-check measure, paragraph widths and the 541/768px step-downs.'
      }`
    );
  }
  console.log('');
}
