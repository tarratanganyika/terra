#!/usr/bin/env node
/**
 * Renders `assets/baseline.json` into the markdown tables Phase 0 owes
 * `findings.md`. Kept separate from `measure-baseline.mjs` so the report can be
 * re-cut without re-driving a browser.
 *
 * Usage: node scripts/report-baseline.mjs [> findings fragment]
 */
import { readFileSync } from 'node:fs';

const REC = JSON.parse(
  readFileSync('.planning/2026-08-31-Final-Premium-Polish/assets/baseline.json', 'utf8'),
);
const W = [390, 768, 1440, 1800];
const at = (w) => REC.widths[w];
const sec = (w, name) => at(w).sections.find((s) => s.name === name);
const NAMES = at(1440).sections.map((s) => s.name);
const out = [];
const say = (s = '') => out.push(s);

/* ── page totals ───────────────────────────────────────────────────────── */
say('### Page totals\n');
say('| Width | Page height | In viewports | Horizontal overflow |');
say('|---|---:|---:|---:|');
for (const w of W) {
  const d = at(w);
  say(
    `| ${w}px | ${d.documentHeight}px | ${(d.documentHeight / d.viewport.h).toFixed(2)}vh | ${d.horizontalOverflow}px |`,
  );
}

/* ── moment heights ────────────────────────────────────────────────────── */
say('\n### Rendered height of each moment\n');
say('| # | Moment | 390 | 768 | 1440 | 1800 | 1440 in vh |');
say('|---:|---|---:|---:|---:|---:|---:|');
NAMES.forEach((n, i) => {
  const cells = W.map((w) => sec(w, n)?.heightPx ?? '—');
  say(`| ${i + 1} | \`${n}\` | ${cells.join('px | ')}px | ${sec(1440, n).heightVh} |`);
});

/* ── headings ──────────────────────────────────────────────────────────── */
say('\n### Heading sizes (1440px, with 390px in brackets)\n');
say('| Moment | Tag | Text | 1440 px | [390] | Weight | Family | Lines @1440 |');
say('|---|---|---|---:|---:|---:|---|---:|');
for (const n of NAMES) {
  const big = sec(1440, n).headings;
  const small = sec(390, n).headings;
  big.forEach((h, i) => {
    const m = small[i];
    say(
      `| \`${n}\` | ${h.tag} | ${h.text} | **${h.fontPx}** | ${m ? m.fontPx : '—'} | ${h.weight} | ${h.family} | ${h.renderedLines ?? '—'} |`,
    );
  });
}

/* ── eyebrows and body ─────────────────────────────────────────────────── */
say('\n### Eyebrows (1440px)\n');
say('| Moment | Text | px | Tracking | Weight |');
say('|---|---|---:|---|---:|');
for (const n of NAMES) {
  const seen = new Set();
  for (const e of sec(1440, n).eyebrows) {
    if (seen.has(e.text)) continue;
    seen.add(e.text);
    say(`| \`${n}\` | ${e.text} | ${e.fontPx} | ${e.tracking} | ${e.weight} |`);
  }
}

say('\n### Body copy — size and measure (1440px)\n');
say('| Moment | px | Width | ≈ characters | Sample |');
say('|---|---:|---:|---:|---|');
for (const n of NAMES) {
  for (const p of sec(1440, n).bodyParas) {
    say(`| \`${n}\` | ${p.fontPx} | ${p.widthPx}px | ${p.approxCh} | ${p.text}… |`);
  }
}

/* ── images ────────────────────────────────────────────────────────────── */
say('\n### Images — dimensions and share of their moment (1440px)\n');
say('| Moment | File | Natural | Rendered | Width share | Area share | Fit |');
say('|---|---|---|---|---:|---:|---|');
for (const n of NAMES) {
  for (const im of sec(1440, n).images) {
    say(
      `| \`${n}\` | ${im.file} | ${im.natural} | ${im.rendered} | ${im.widthShare}% | ${im.areaShare}% | ${im.fit} |`,
    );
  }
}

/* ── actions ───────────────────────────────────────────────────────────── */
say('\n### Every action on the page (1440px), classified by computed fill\n');
const kinds = {};
say('| Moment | Kind | Label | Fill | Border | Href |');
say('|---|---|---|---|---|---|');
for (const n of NAMES) {
  for (const a of sec(1440, n).actions) {
    kinds[a.kind] = (kinds[a.kind] ?? 0) + 1;
    say(
      `| \`${n}\` | **${a.kind}** | ${a.label || '—'} | ${a.fillToken ? `${a.fillToken} \`${a.fill}\`` : a.fill ?? '—'} | ${a.border ?? '—'} | ${a.href ?? '—'} |`,
    );
  }
}
say('\n**Totals:** ' + Object.entries(kinds).map(([k, v]) => `${k} × ${v}`).join(' · '));

/* ── grounds ───────────────────────────────────────────────────────────── */
say('\n### Section grounds — is any of them a neutral grey? (1440px)\n');
say('| Moment | Ground | Token | Lab a* | Lab b* | Verdict |');
say('|---|---|---|---:|---:|---|');
for (const n of NAMES) {
  const s = sec(1440, n);
  const lab = s.groundLab;
  const neutral = lab && Math.abs(lab.a) < 1.5 && Math.abs(lab.b) < 1.5;
  say(
    `| \`${n}\` | \`${s.ground}\` | ${s.groundToken ?? '**unnamed**'} | ${lab?.a ?? '—'} | ${lab?.b ?? '—'} | ${neutral ? '⚠ neutral grey' : 'warm / dark'} |`,
  );
}

/* ── dead space ────────────────────────────────────────────────────────── */
say('\n### Vertical dead space per moment (1440px)\n');
say('Padding above and below the union of everything the moment renders.\n');
say('| Moment | Height | Pad top | Pad bottom | Dead space |');
say('|---|---:|---:|---:|---:|');
[...NAMES]
  .map((n) => sec(1440, n))
  .sort((a, b) => (b.deadSpacePct ?? 0) - (a.deadSpacePct ?? 0))
  .forEach((s) => {
    say(
      `| \`${s.name}\` | ${s.heightPx}px | ${s.padTop}px | ${s.padBottom}px | ${s.deadSpacePct}% |`,
    );
  });

/* ── image vs copy ─────────────────────────────────────────────────────── */
say('\n### Image against copy block (1440px)\n');
say('Ratio of the largest image\'s area to the area of the moment\'s prose block.\n');
say('| Moment | Largest image | Copy block | Ratio | Verdict |');
say('|---|---:|---:|---:|---|');
[...NAMES]
  .map((n) => sec(1440, n))
  .filter((s) => s.biggestImageArea && s.copyArea)
  .sort((a, b) => a.imageVsCopy - b.imageVsCopy)
  .forEach((s) => {
    say(
      `| \`${s.name}\` | ${Math.round(s.biggestImageArea / 1000)}k px² | ${Math.round(s.copyArea / 1000)}k px² | ${s.imageVsCopy}× | ${s.imageVsCopy < 1 ? '⚠ image smaller than its copy' : 'image dominates'} |`,
    );
  });

/* ── duplicate photography ─────────────────────────────────────────────── */
say('\n### Photography reuse\n');
const byFile = new Map();
NAMES.forEach((n, i) => {
  for (const im of sec(1440, n).images) {
    if (!byFile.has(im.file)) byFile.set(im.file, []);
    const list = byFile.get(im.file);
    if (!list.some((e) => e.i === i)) list.push({ i, n });
  }
});
const dupes = [...byFile.entries()].filter(([, v]) => v.length > 1);
if (!dupes.length) {
  say('No photograph appears in more than one moment.');
} else {
  say('| File | Moments | Neighbouring? |');
  say('|---|---|---|');
  for (const [file, uses] of dupes) {
    const adjacent = uses.some((u, k) => k > 0 && u.i - uses[k - 1].i === 1);
    say(
      `| ${file} | ${uses.map((u) => `${u.i + 1} \`${u.n}\``).join(', ')} | ${adjacent ? '⚠ **yes — adjacent**' : 'no' } |`,
    );
  }
}

console.log(out.join('\n'));
