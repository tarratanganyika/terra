#!/usr/bin/env node
/**
 * Phase 6 instrument for the Final Premium Polish plan — the **reasons strip**
 * (`reasons`, "Three reasons, and none of them is the price") and the
 * **cinematic purpose screen** (`travel-purpose`, "Save the Mountains").
 *
 * ## Why a seventh instrument, and why one file for two sections
 *
 * The same argument `measure-sequence.mjs` makes, with the opposite shape. Its
 * two sections shared eleven of nineteen questions; these two share **none** —
 * 6A is an unphotographed strip on paper and 6B is a full-screen photograph on
 * brown-deep, and there is not one item on the checklist that applies to both.
 * They are one file because they are one *moment pair* in the rhythm: 6A is the
 * page's last quiet beat and 6B is the loudest thing on the page, and the item
 * that decides whether either works — "*without competing with the destination
 * or experience photography*" — is a comparison between them. Two records that
 * have to be joined by hand to answer the phase's own gate is the failure mode
 * this avoids.
 *
 * What has no measurement today, and is the reason this file exists:
 *
 *   - **"Increase principle-heading size" (6A).** The strip's three principle
 *     titles render at `text-body` — the same 18px as their own body copy — so
 *     "heading" is currently a font-weight and nothing else. Recorded as the
 *     full run inventory per principle plus the **page heading ladder** (every
 *     h1/h2/h3 on the page with its computed size), because the item is a
 *     question about *rank*: the number that matters is not what the title
 *     measures but where it sits between the body it leads and the h3 above it.
 *     ⚠ D-1 lives here. `findings` §6 records `reasons` at 24px as one of the
 *     two headings outside the plan's own 48–64 band, owned by this phase.
 *   - **"Increase horizontal/vertical spacing" (6A).** Three different numbers
 *     that a `gap` class conflates: the **resolved** row and column gap, the
 *     **measured** gap between adjacent principle boxes (which differs from the
 *     resolved one the moment a grid row is taller than its content), and the
 *     strip's own padding. Plus `container.contentWidth` — W11's **fourth**
 *     occurrence is in this component, un-repaired, and "increase horizontal
 *     spacing" is exactly the change that makes it visible.
 *   - **"Use subtle separators if needed" (6A).** A separator is only subtle
 *     against a ground, so every border in the strip is recorded with its
 *     computed colour **composited over the section ground** and the resulting
 *     contrast ratio. A rule nobody can see and a rule that reads as a box are
 *     the same class name with different alpha.
 *   - **"Do not add decorative icons" / "Do not turn the three principles into
 *     boxed cards" (6A).** Two prohibitions, and a prohibition needs an
 *     enumeration rather than a lookup: every `svg`, `img`, and non-empty
 *     `::before`/`::after` in the subtree, and per principle the four
 *     properties that make a box — own fill, border, radius, shadow.
 *   - **"Keep this as a supporting editorial strip beneath journeys" (6A).**
 *     Adjacency measured rather than assumed: the rendered gap to `itineraries`
 *     above and `travel-purpose` below, both grounds, and the strip's height as
 *     a share of the journeys it is attached to.
 *   - **"Reduce overlay copy to approximately 2–3 short lines" (6B) — RETIRED
 *     by decision D-2, 2026-09-03.** The item said *lines*, and lines are not
 *     paragraphs or words: the same 46 words was two lines at 1800 and eight at
 *     390. It is still counted from **rendered ink rows** per width, and the
 *     count is still reported — but it is no longer a budget, and nothing here
 *     fails on it.
 *
 *     ⚠ **It was never really about lines.** 6B asked for short copy because
 *     under a gradient every rendered line is another band of frame the scrim
 *     has to darken, so the line count was a *proxy for scrim area* — for how
 *     much mountain the copy cost. D-2 moved the copy onto a panel, and a panel
 *     pays for its own ground once regardless of how many lines sit on it. The
 *     proxy now measures nothing: the page ships ~72 words and the photograph is
 *     no darker for it.
 *
 *     What replaces it is the question the panel can actually fail. A panel that
 *     outgrows its frame is a real defect where a five-line paragraph is not, so
 *     this instrument now watches **overflow at 390** — `bodyInkBottomFrac`
 *     against the section floor, and whether the section grew rather than
 *     clipped. `CinematicScreen` is `min-h-screen` with the copy in normal flow
 *     precisely so that it grows; the fixture route exists to prove it does.
 *   - **"Re-check the gradient so it supports text without muddying the whole
 *     photograph" / "Maintain strong mountain visibility" (6B).** The two halves
 *     of one measurement, and the reason this instrument shoots the section
 *     twice. A **scrim profile**: the section sampled in horizontal bands with
 *     the overlay copy hidden, once as delivered and once with the scrim itself
 *     at `display: none`. That gives, per band, the raw photograph's luminance,
 *     the delivered luminance, and the **percentage of the photograph the scrim
 *     removes** — which is what "muddying" is, and what no single alpha value
 *     can tell you. "Supports text" is the p5 contrast in the bands the copy ink
 *     actually crosses; "mountain visibility" is the darkening in the bands
 *     above it.
 *     ⚠ `derive-scrim.mjs` solves the *minimum* alpha for a band. It cannot say
 *     whether the band is in the right place or whether it is bigger than it
 *     needs to be, because it never looks at where the ink landed. This does.
 *   - **"Keep one Kilimanjaro photograph" / "Keep the cinematic full-width
 *     treatment" (6B).** Image inventory and the rendered share of the viewport,
 *     plus the resolved `object-fit: cover` window written to disk as a JPEG —
 *     the property that made W10 undeniable in Phase 2. The crop is the only
 *     evidence for "which part of the mountain a reader is actually shown".
 *   - **"Keep exactly one text-arrow action" (6B) / "no gold pills".** Every
 *     action in both moments classified by computed fill **and** by gold
 *     specifically, the two-question classifier Phase 4 had to grow.
 *   - **"Do not imply community photography/activity that the image does not
 *     show" / "Preserve all existing evidence/credibility rules" (6B).** Not
 *     measurable as geometry. The rendered overlay text is recorded verbatim
 *     with the three credibility markers R1/R3 probed by string, so the record
 *     shows what a reader is shown rather than what the content module intends.
 *
 * ## The budgets this phase is spending
 *
 * Phase 5 re-derived both under D-8 and left the headroom on purpose:
 *
 *   journeys + reasons   1.2vh   993px at 1440x900   was 1.1
 *   reasons alone       0.35vh   315px at 1440x900   **not raised** — 309 used
 *
 * So 6A's first item hits the second one within 6px. Both are recorded at every
 * width, with headroom, because `verify-homepage-journey` measures at 1440 only
 * and the strip is a three-column grid there and a stack at 390.
 *
 * ## Inherited practice, carried rather than rediscovered
 *
 * Four fixes that each cost an earlier phase a run, and one from Phase 5:
 *
 *   - the Tab walk runs **before** the pixel samplers (findings §9.1);
 *   - the action classifier asks *gold*, not *filled* (§9.1);
 *   - element screenshots with the header at `display: none`, never
 *     `visibility: hidden` (§8.7), and never `fullPage` (§7.3);
 *   - `blur()` before a composition capture;
 *   - and **`loading = 'eager'` rather than the scroll-then-poll warm-up**,
 *     which does not load the page (§10.8). `kilimanjaro-ascent.jpg` is one of
 *     the ten images that never decoded under the old warm-up, and it is this
 *     phase's subject — so this instrument could not have been written against
 *     it.
 *
 * It asserts nothing.
 *
 * Usage:  node scripts/measure-purpose.mjs             (run `npm run build` first)
 *         node scripts/measure-purpose.mjs --out purpose-before
 *
 * ⚠ Run it alone — same WSL2/chromium constraint as the other six instruments.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { withServer } from './lib/server.mjs';

const PORT = 3247;
const OUT_DIR = path.resolve('.planning/2026-08-31-Final-Premium-Polish/assets');

/** `--out <name>` writes `<name>.json`, for a before/after pair. */
const OUT_NAME = (() => {
  const i = process.argv.indexOf('--out');
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : 'purpose';
})();

/** The four plan widths, at the heights every instrument since `measure-hero.mjs` has used. */
const VIEWPORTS = [
  { width: 390, height: 844, label: 'phone' },
  { width: 768, height: 1024, label: 'tablet' },
  { width: 1440, height: 900, label: 'laptop' },
  { width: 1800, height: 1000, label: 'desktop' },
];

const MOMENTS = [
  'hero',
  'manifesto',
  'beyond-iconic',
  'destinations',
  'experiences',
  'itineraries',
  'reasons',
  'travel-purpose',
  'reviews',
  'trust',
  'plan',
];

/** How many horizontal bands the scrim profile cuts the section into. */
const PROFILE_BANDS = 24;

/**
 * The floor the overlay answers to.
 *
 * `travel-purpose` is **not** in `verify-contrast`'s `DISPLAY_BLOCKS`, so its
 * 12px eyebrow and 18px body take the full `read-over-photo` floor rather than
 * the relaxed large-text one. `CinematicScreen`'s own docblock derives 0.83
 * against this number.
 */
const READ_OVER_PHOTO = 9.22;

const srgb = (v) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const lum = (r, g, b) => 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b);

/**
 * Resolve `object-fit: cover` to the source rect the container shows.
 *
 * The fifth copy of this resolver in `scripts/`, and deliberately so — see
 * `measure-editorial.mjs`, which says why: each instrument is evidence for a
 * different phase, and an edit made for one must not silently move another's
 * recorded numbers.
 */
function coverWindow({ nw, nh, cw, ch, px, py }) {
  const scale = Math.max(cw / nw, ch / nh);
  const sw = nw * scale;
  const sh = nh * scale;
  return {
    scale: +scale.toFixed(4),
    window: {
      x: Math.round(((sw - cw) * px) / scale),
      y: Math.round(((sh - ch) * py) / scale),
      w: Math.round(cw / scale),
      h: Math.round(ch / scale),
    },
    sharePct: +((100 * (cw / scale) * (ch / scale)) / (nw * nh)).toFixed(1),
  };
}

const positionFractions = (value) =>
  value.split(/\s+/).map((v) => {
    if (v.endsWith('%')) return parseFloat(v) / 100;
    if (v === 'left' || v === 'top') return 0;
    if (v === 'right' || v === 'bottom') return 1;
    return 0.5;
  });

/* -------------------------------------------------------------------------- */
/* In-page probes                                                             */
/* -------------------------------------------------------------------------- */

/**
 * The whole-page moment inventory — the gate's denominator, byte-for-byte the
 * probe `measure-mosaic.mjs` established and `measure-sequence.mjs` carried.
 *
 * Copied rather than imported for the reason `coverWindow` is.
 */
const MOMENTS_PROBE = (names) => {
  const out = {};
  for (const name of names) {
    const el = document.querySelector(`[data-home-section="${name}"]`);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    const imgs = [...el.querySelectorAll('img')].map((img) => {
      const ir = img.getBoundingClientRect();
      return {
        file: (img.currentSrc || img.src).split('/').pop().split('?')[0],
        w: Math.round(ir.width),
        h: Math.round(ir.height),
        area: Math.round(ir.width * ir.height),
        opacity: +getComputedStyle(img).opacity,
        visible: +getComputedStyle(img).opacity > 0.5,
      };
    });
    const shown = imgs.filter((i) => i.visible);
    const total = shown.reduce((n, i) => n + i.area, 0);
    out[name] = {
      height: Math.round(r.height),
      heightVh: +(r.height / window.innerHeight).toFixed(2),
      top: Math.round(r.top + window.scrollY),
      images: imgs.length,
      imagesVisible: shown.length,
      imageArea: total,
      largestImageArea: shown.reduce((m, i) => Math.max(m, i.area), 0),
      imageScreenfuls: +(total / (window.innerWidth * window.innerHeight)).toFixed(2),
      imageShareOfMoment: r.width * r.height ? +((100 * total) / (r.width * r.height)).toFixed(1) : 0,
      ground: getComputedStyle(el.querySelector('section') || el).backgroundColor,
    };
  }
  return out;
};

/**
 * Every heading on the page with its computed size — the ladder 6A's first item
 * is a question about.
 *
 * "Increase principle-heading size" has no target of its own in the plan. What
 * it has is a *place*: the strip's titles have to outrank their own body and sit
 * below the h3 that leads them, and the h3 has to sit below the page's h2s. A
 * size in isolation cannot show that; the ladder can.
 */
const LADDER_PROBE = () =>
  [...document.querySelectorAll('h1, h2, h3, h4')]
    .filter((el) => el.textContent.trim())
    .map((el) => {
      const cs = getComputedStyle(el);
      const moment = el.closest('[data-home-section]');
      return {
        tag: el.tagName.toLowerCase(),
        moment: moment ? moment.getAttribute('data-home-section') : null,
        text: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 44),
        fontPx: +parseFloat(cs.fontSize).toFixed(1),
        weight: cs.fontWeight,
        family: cs.fontFamily.split(',')[0].replace(/["']/g, ''),
      };
    })
    .sort((a, b) => b.fontPx - a.fontPx);

/**
 * The helpers both section probes need, as source text.
 *
 * `page.evaluate` serialises the function it is given, so a probe cannot close
 * over a helper defined beside it in this module. Same construction, and same
 * reasoning, as `measure-sequence.mjs`'s `sequenceProbeSource`.
 */
const purposeProbeSource = `
  const r1 = (n) => +n.toFixed(1);

  const rgba = (s) => {
    const m = s.match(/rgba?\\(([^)]+)\\)/);
    if (!m) return null;
    const p = m[1].split(/[,\\s/]+/).filter(Boolean).map(parseFloat);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };

  const pageGround = getComputedStyle(document.body).backgroundColor;

  const SRGB = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const relLum = (c) => 0.2126 * SRGB(c.r) + 0.7152 * SRGB(c.g) + 0.0722 * SRGB(c.b);
  const ratioOf = (a, b) => {
    const la = relLum(a);
    const lb = relLum(b);
    return +(((Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05))).toFixed(2);
  };
  /* A separator's colour is a lie until it is composited: 'rgb(90,99,104)' at
     alpha 0.15 over linen is not a 4.5:1 rule, it is a 1.4:1 one. Every border
     recorded here is flattened against the ground it is painted on.

     ⚠ **Composited by the canvas, not by arithmetic** — and this instrument's
     first run is why. Tailwind v4 resolves 'border-slate/15' to
     'oklab(0.284377 -0.00691736 -0.0115621 / 0.15)', and every 'rgba()' string
     parser in 'scripts/' returns null for it. The strip's one separator came
     back 'ratioAgainstGround: null' at all four widths, which the summary line
     then printed as the sentinel pair '99-0' — a rule reported as simultaneously
     the subtlest and the loudest on the page.

     'ctx.fillStyle' takes any CSS Color 4 string the browser can parse and
     'getImageData' hands back the painted sRGB bytes, so the ground is painted,
     the border painted over it, and the result read. That is the same
     compositing the reader's screen does, rather than an alpha-blend that
     assumes the colour was sRGB to begin with. 'parsed' records whether the
     browser accepted the string at all, so an unparsed colour is visible as
     itself instead of arriving as a plausible number. */
  const paintCtx = (() => {
    const c = document.createElement('canvas');
    c.width = 1;
    c.height = 1;
    return c.getContext('2d', { willReadFrequently: true });
  })();

  const compositeOver = (colorStr, groundStr) => {
    if (!colorStr || !groundStr) return null;
    paintCtx.clearRect(0, 0, 1, 1);
    paintCtx.fillStyle = '#000000';
    paintCtx.fillStyle = groundStr;
    const groundOk = paintCtx.fillStyle !== '#000000' || /^(#000000|black|rgb\(0, 0, 0\))$/i.test(groundStr);
    paintCtx.fillRect(0, 0, 1, 1);
    paintCtx.fillStyle = '#000000';
    paintCtx.fillStyle = colorStr;
    const colorOk = paintCtx.fillStyle !== '#000000' || /^(#000000|black|rgb\(0, 0, 0\))$/i.test(colorStr);
    paintCtx.fillRect(0, 0, 1, 1);
    const d = paintCtx.getImageData(0, 0, 1, 1).data;
    return { r: d[0], g: d[1], b: d[2], a: 1, parsed: groundOk && colorOk };
  };

  const decorationOf = (el) => {
    const cs = getComputedStyle(el);
    const bg = rgba(cs.backgroundColor);
    const pg = rgba(pageGround);
    const sameGround =
      !bg || bg.a < 0.02 || (pg && bg.r === pg.r && bg.g === pg.g && bg.b === pg.b);
    return {
      background: cs.backgroundColor,
      /* The four properties that turn a column of type into a card. 6A forbids
         the result, not any one of them, so all four are recorded and the
         judgement is made from the set. */
      ownFill: !sameGround,
      border:
        cs.borderTopWidth === '0px' &&
        cs.borderBottomWidth === '0px' &&
        cs.borderLeftWidth === '0px' &&
        cs.borderRightWidth === '0px'
          ? null
          : {
              top: cs.borderTopWidth + ' ' + cs.borderTopStyle + ' ' + cs.borderTopColor,
              bottom: cs.borderBottomWidth + ' ' + cs.borderBottomStyle + ' ' + cs.borderBottomColor,
              left: cs.borderLeftWidth + ' ' + cs.borderLeftStyle + ' ' + cs.borderLeftColor,
              right: cs.borderRightWidth + ' ' + cs.borderRightStyle + ' ' + cs.borderRightColor,
            },
      radius: cs.borderRadius === '0px' ? null : cs.borderRadius,
      shadow: cs.boxShadow === 'none' ? null : cs.boxShadow,
      padding: cs.paddingTop + ' ' + cs.paddingRight + ' ' + cs.paddingBottom + ' ' + cs.paddingLeft,
      display: cs.display,
      isBoxed: Boolean(
        !sameGround ||
          cs.boxShadow !== 'none' ||
          (cs.borderRadius !== '0px' && cs.borderRadius !== '') ||
          (cs.borderTopWidth !== '0px' &&
            cs.borderBottomWidth !== '0px' &&
            cs.borderLeftWidth !== '0px' &&
            cs.borderRightWidth !== '0px'),
      ),
    };
  };

  /* Ink extents from a Range, not the box — a block's box carries its line-box
     leading, so "how many lines of overlay copy" measured from boxes is wrong by
     the leading of every run in it. Same helper as measure-editorial.mjs. */
  const inkOf = (el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = [...range.getClientRects()].filter((r) => r.height > 1 && r.width > 0);
    if (!rects.length) return null;
    const tops = [...new Set(rects.map((r) => Math.round(r.top)))].sort((a, b) => a - b);
    return {
      top: Math.round(Math.min(...rects.map((r) => r.top))),
      bottom: Math.round(Math.max(...rects.map((r) => r.bottom))),
      left: Math.round(Math.min(...rects.map((r) => r.left))),
      right: Math.round(Math.max(...rects.map((r) => r.right))),
      lines: tops.filter((t, i) => i === 0 || t - tops[i - 1] > 4).length,
    };
  };

  const sentencesIn = (text) => {
    const t = text.replace(/\\u2026|\\.\\.\\./g, '\\u2026').trim();
    if (!t) return 0;
    const m = t.match(/[.!?](\\s+[\\u201C"'(\\[]?[A-Z0-9]|$)/g);
    return m ? m.length : 1;
  };

  const runOf = (el, role) => {
    if (!el) return null;
    const cs = getComputedStyle(el);
    const ink = inkOf(el);
    const text = el.textContent.trim().replace(/\\s+/g, ' ');
    return {
      role,
      tag: el.tagName.toLowerCase(),
      text: text.length > 110 ? text.slice(0, 107) + '...' : text,
      chars: text.length,
      words: text.split(/\\s+/).filter(Boolean).length,
      sentences: sentencesIn(text),
      fontPx: r1(parseFloat(cs.fontSize)),
      lineHeightPx: r1(parseFloat(cs.lineHeight)),
      weight: cs.fontWeight,
      family: cs.fontFamily.split(',')[0].replace(/["']/g, ''),
      color: cs.color,
      transform: cs.textTransform,
      letterSpacing: cs.letterSpacing,
      maxWidth: cs.maxWidth,
      lines: ink ? ink.lines : 0,
      inkWidth: ink ? ink.right - ink.left : 0,
      inkHeight: ink ? ink.bottom - ink.top : 0,
      ink,
    };
  };

  /* Every text run in a subtree, not the ones that are expected. 'Remove
     secondary explanations' is a claim about the *absence* of everything else,
     so the probe enumerates rather than looks up. Leaf runs only. */
  const runsIn = (root) =>
    [...root.querySelectorAll('p, h1, h2, h3, h4, h5, h6, span, li, div')]
      .filter(
        (el) =>
          el.textContent.trim() &&
          !el.querySelector('p, h1, h2, h3, h4, h5, h6, span, li, div'),
      )
      .map((el, i) => runOf(el, el.tagName.toLowerCase() + '-' + i))
      .filter(Boolean);

  const actionOf = (el) => {
    const cs = getComputedStyle(el);
    const bg = rgba(cs.backgroundColor);
    const r = el.getBoundingClientRect();
    return {
      label: el.textContent.trim().replace(/\\s+/g, ' ').slice(0, 60),
      tag: el.tagName.toLowerCase(),
      href: el.getAttribute('href'),
      background: cs.backgroundColor,
      color: cs.color,
      fontPx: r1(parseFloat(cs.fontSize)),
      box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
      kind: bg && bg.a > 0.05 ? 'filled' : cs.borderTopWidth !== '0px' ? 'outlined' : 'text-arrow',
      /* ⚠ 'filled' is not the answer to 'no gold CTA pills' — measure-mosaic's
         first run reported four filled buttons in a mosaic with no button in it,
         because a whole-item <a> carrying bg-ink computes as filled. */
      goldFill: Boolean(
        bg &&
          bg.a > 0.05 &&
          Math.abs(bg.r - 199) < 40 &&
          Math.abs(bg.g - 154) < 40 &&
          Math.abs(bg.b - 59) < 40,
      ),
    };
  };

  /* Everything that could be a decorative icon, enumerated. An empty result is
     the finding; a lookup for a class name would only ever confirm the one
     shape someone thought to forbid. */
  const iconsIn = (root) => {
    const marks = [...root.querySelectorAll('svg, img, picture, canvas, [role="img"]')].map((el) => ({
      tag: el.tagName.toLowerCase(),
      className: typeof el.className === 'string' ? el.className : el.getAttribute('class'),
      box: (() => {
        const r = el.getBoundingClientRect();
        return { w: Math.round(r.width), h: Math.round(r.height) };
      })(),
    }));
    /* A ::before carrying a glyph is an icon that no element query finds. */
    const pseudo = [];
    for (const el of root.querySelectorAll('*')) {
      for (const which of ['::before', '::after']) {
        const c = getComputedStyle(el, which).content;
        if (c && c !== 'none' && c !== 'normal' && c !== '""' && c !== "''") {
          pseudo.push({ tag: el.tagName.toLowerCase(), which, content: c.slice(0, 24) });
        }
      }
    }
    return { marks, pseudo };
  };

  /* Every border in a subtree, flattened over the ground it is painted on, with
     the contrast ratio that decides whether 'subtle' is true. */
  const separatorsIn = (root, ground) => {
    const g = rgba(ground) || rgba(pageGround);
    const out = [];
    for (const el of [root, ...root.querySelectorAll('*')]) {
      const cs = getComputedStyle(el);
      for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
        const w = parseFloat(cs['border' + side + 'Width']);
        if (!w || cs['border' + side + 'Style'] === 'none') continue;
        const raw = cs['border' + side + 'Color'];
        const c = rgba(raw);
        const flat = compositeOver(raw, ground || pageGround);
        const r = el.getBoundingClientRect();
        out.push({
          tag: el.tagName.toLowerCase(),
          side: side.toLowerCase(),
          widthPx: r1(w),
          color: raw,
          /* null where the colour is not an rgb()/rgba() string — an oklab()
             alpha is in the string but not in this field, which is why the
             ratio comes from the canvas and not from here. */
          alpha: c ? c.a : null,
          parsedByCanvas: flat ? flat.parsed : false,
          composited: flat ? 'rgb(' + flat.r + ', ' + flat.g + ', ' + flat.b + ')' : null,
          ratioAgainstGround: flat && g ? ratioOf(flat, g) : null,
          lengthPx: Math.round(side === 'Top' || side === 'Bottom' ? r.width : r.height),
        });
      }
    }
    return out;
  };

  /* Container, section and heading block — the three boxes every spacing item
     needs separated. contentWidth is W11: the px-[5%] trap narrows it as the
     viewport widens. */
  const framesOf = (wrapper) => {
    const section = wrapper.querySelector('section') || wrapper;
    const sr = section.getBoundingClientRect();
    const scs = getComputedStyle(section);
    const container = section.firstElementChild;
    const cr = container.getBoundingClientRect();
    const ccs = getComputedStyle(container);
    const head = section.querySelector('h2, h3');
    const headBlock = head ? head.closest('div') : null;
    const hr = headBlock ? headBlock.getBoundingClientRect() : null;
    return {
      section: {
        box: { x: Math.round(sr.x), y: Math.round(sr.y), w: Math.round(sr.width), h: Math.round(sr.height) },
        heightVh: +(sr.height / window.innerHeight).toFixed(3),
        ground: scs.backgroundColor,
        padTop: r1(parseFloat(scs.paddingTop)),
        padBottom: r1(parseFloat(scs.paddingBottom)),
        minHeight: scs.minHeight,
        pageGround,
      },
      container: {
        box: { x: Math.round(cr.x), y: Math.round(cr.y), w: Math.round(cr.width), h: Math.round(cr.height) },
        /* The number findings §9.11 is about. Anything that rises with the
           viewport is the repair; anything that falls is W11. */
        contentWidth: Math.round(cr.width - parseFloat(ccs.paddingLeft) - parseFloat(ccs.paddingRight)),
        maxWidth: ccs.maxWidth,
        width: ccs.width,
        padding: ccs.paddingTop + ' ' + ccs.paddingRight + ' ' + ccs.paddingBottom + ' ' + ccs.paddingLeft,
        contentWidthPctOfViewport: r1(
          (100 * (cr.width - parseFloat(ccs.paddingLeft) - parseFloat(ccs.paddingRight))) /
            window.innerWidth,
        ),
      },
      headBlock: hr
        ? {
            box: { x: Math.round(hr.x), y: Math.round(hr.y), w: Math.round(hr.width), h: Math.round(hr.height) },
            maxWidth: getComputedStyle(headBlock).maxWidth,
            runs: runsIn(headBlock),
          }
        : null,
    };
  };

  const imageOf = (img) => {
    if (!img) return null;
    const ir = img.getBoundingClientRect();
    const ics = getComputedStyle(img);
    return {
      src: img.getAttribute('src'),
      file: (img.currentSrc || img.src).split('/').pop().split('?')[0],
      alt: img.getAttribute('alt'),
      natural: { w: img.naturalWidth, h: img.naturalHeight },
      rendered: { w: Math.round(ir.width), h: Math.round(ir.height) },
      box: { x: Math.round(ir.x), y: Math.round(ir.y) },
      area: Math.round(ir.width * ir.height),
      aspect: ir.height ? +(ir.width / ir.height).toFixed(3) : null,
      objectFit: ics.objectFit,
      objectPosition: ics.objectPosition,
      sizes: img.getAttribute('sizes'),
      loading: img.getAttribute('loading'),
      complete: img.complete,
      viewportShare: +(
        (ir.width * ir.height) /
        (window.innerWidth * window.innerHeight)
      ).toFixed(3),
      widthPctOfViewport: r1((100 * ir.width) / window.innerWidth),
    };
  };

  const distinct = (values) => [...new Set(values)].length;

  /* Resolve a custom property to px.

     ⚠ 'parseFloat' is wrong here and the first run proved it: '--scrim-lead' is
     '3rem' and parseFloat('3rem') is **3**, so the flat band's overhang above
     the copy came back as 3px at all four widths instead of 48. A custom
     property's computed value is the token as written, not a used value, so the
     only way to get px out of one is to let the browser resolve it. A probe
     element sized by the property does that for any unit — rem, vh, em, calc —
     without this instrument having to know which one shipped. */
  const resolveLength = (value, context) => {
    if (!value) return null;
    const el = document.createElement('div');
    el.style.cssText =
      'position:absolute;visibility:hidden;pointer-events:none;height:0;width:' + value;
    (context || document.body).appendChild(el);
    const px = el.getBoundingClientRect().width;
    el.remove();
    return Number.isFinite(px) ? px : null;
  };
`;

/**
 * 6A — the reasons strip.
 *
 * Scoped to `[data-home-section="reasons"]` and keyed by `data-reason`, the
 * attribute `ReasonsSection` already renders, rather than by DOM order.
 */
const REASONS_PROBE = new Function(`
  ${purposeProbeSource}

  const wrapper = document.querySelector('[data-home-section="reasons"]');
  if (!wrapper) return null;
  const frames = framesOf(wrapper);
  const section = wrapper.querySelector('section') || wrapper;
  const ground = getComputedStyle(section).backgroundColor;

  const list = wrapper.querySelector('ol, ul');
  const lr = list ? list.getBoundingClientRect() : null;
  const lcs = list ? getComputedStyle(list) : null;

  const items = [...wrapper.querySelectorAll('[data-reason]')].map((li, index) => {
    const r = li.getBoundingClientRect();
    const paras = [...li.querySelectorAll('p')];
    /* The title <p> wraps the ordinal <span>, so runsIn() — leaf runs only —
       reports the span and skips the title. Both are named explicitly. */
    const titleEl = paras[0] || null;
    const bodyEl = paras.length > 1 ? paras[paras.length - 1] : null;
    const ordinalEl = li.querySelector('span');
    const ink = inkOf(li);
    return {
      index,
      id: li.getAttribute('data-reason') || li.getAttribute('data-reason-id') || String(index),
      box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
      area: Math.round(r.width * r.height),
      decoration: decorationOf(li),
      title: runOf(titleEl, 'title'),
      body: runOf(bodyEl, 'body'),
      ordinal: runOf(ordinalEl, 'ordinal'),
      runs: runsIn(li),
      ink,
      /* 'Visual density' as the strip measures it: how much of the item's box
         is type, and how many baselines the eye crosses. */
      inkHeight: ink ? ink.bottom - ink.top : 0,
      inkPctOfItem: ink && r.height ? r1((100 * (ink.bottom - ink.top)) / r.height) : null,
      lines: ink ? ink.lines : 0,
    };
  });

  /* Measured gaps, not the resolved gap class: a grid row taller than its
     content reports one number and shows another. */
  const byRow = {};
  for (const it of items) {
    const key = it.box.y;
    (byRow[key] = byRow[key] || []).push(it);
  }
  const rowKeys = Object.keys(byRow).map(Number).sort((a, b) => a - b);
  const columnGaps = [];
  for (const key of rowKeys) {
    const row = byRow[key].sort((a, b) => a.box.x - b.box.x);
    for (let i = 1; i < row.length; i += 1) {
      columnGaps.push(Math.round(row[i].box.x - (row[i - 1].box.x + row[i - 1].box.w)));
    }
  }
  const rowGaps = [];
  for (let i = 1; i < rowKeys.length; i += 1) {
    const prev = byRow[rowKeys[i - 1]].reduce((m, it) => Math.max(m, it.box.y + it.box.h), 0);
    rowGaps.push(Math.round(rowKeys[i] - prev));
  }

  /* Adjacency — 'keep this as a supporting editorial strip beneath journeys' is
     a claim about what is above and below it, so both are measured. */
  const neighbourOf = (name) => {
    const el = document.querySelector('[data-home-section="' + name + '"]');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const s = el.querySelector('section') || el;
    return {
      name,
      box: { y: Math.round(r.y), h: Math.round(r.height) },
      ground: getComputedStyle(s).backgroundColor,
      images: el.querySelectorAll('img').length,
    };
  };
  const above = neighbourOf('itineraries');
  const below = neighbourOf('travel-purpose');
  const sr = frames.section.box;

  const allRuns = items.flatMap((i) => i.runs.concat([i.title, i.body].filter(Boolean)));
  const icons = iconsIn(wrapper);
  const separators = separatorsIn(wrapper, ground);
  const stripInk = inkOf(wrapper);

  return {
    ...frames,
    ground,
    list: lr
      ? {
          box: { x: Math.round(lr.x), y: Math.round(lr.y), w: Math.round(lr.width), h: Math.round(lr.height) },
          display: lcs.display,
          templateColumns: lcs.gridTemplateColumns,
          columns: (lcs.gridTemplateColumns.match(/px/g) || []).length || 1,
          resolvedRowGap: r1(parseFloat(lcs.rowGap) || 0),
          resolvedColumnGap: r1(parseFloat(lcs.columnGap) || 0),
          listStyle: lcs.listStyleType,
        }
      : null,
    items,
    icons,
    separators,
    adjacency: {
      above,
      below,
      gapAbove: above ? Math.round(sr.y - (above.box.y + above.box.h)) : null,
      gapBelow: below ? Math.round(below.box.y - (sr.y + sr.h)) : null,
      sameGroundAsAbove: above ? above.ground === ground : null,
      /* 'Beneath journeys' as a ratio: a strip taller than half the gallery it
         supports is not a strip. */
      heightPctOfJourneys: above && above.box.h ? r1((100 * sr.h) / above.box.h) : null,
    },
    composition: {
      itemCount: items.length,
      columns: rowKeys.length ? byRow[rowKeys[0]].length : 0,
      rows: rowKeys.length,
      measuredColumnGaps: columnGaps,
      measuredRowGaps: rowGaps,
      titleFontPx: items.map((i) => (i.title ? i.title.fontPx : null)),
      bodyFontPx: items.map((i) => (i.body ? i.body.fontPx : null)),
      /* The item in one number: a title that is the same size as its own body
         is a heading in weight only. */
      titleOverBody: items.map((i) =>
        i.title && i.body && i.body.fontPx ? +(i.title.fontPx / i.body.fontPx).toFixed(2) : null,
      ),
      leadFontPx: frames.headBlock ? frames.headBlock.runs.map((r) => r.fontPx) : [],
      distinctTitleSizes: distinct(items.map((i) => (i.title ? i.title.fontPx : null))),
      linesPerItem: items.map((i) => i.lines),
      inkHeights: items.map((i) => i.inkHeight),
      boxedItems: items.filter((i) => i.decoration.isBoxed).length,
      iconCount: icons.marks.length,
      pseudoIcons: icons.pseudo.length,
      separatorCount: separators.length,
      /* ⚠ No '|| 99' / '|| 0' sentinels. The first run's separator came back
         with a null ratio and the sentinels printed it as '99-0' — a number
         pair that looks like a measurement. Nulls are filtered and the count of
         them is reported, so an unmeasured rule reads as unmeasured. */
      separatorRatios: separators.map((s) => s.ratioAgainstGround),
      unmeasuredSeparators: separators.filter((s) => s.ratioAgainstGround === null).length,
      subtlestSeparator: (() => {
        const v = separators.map((s) => s.ratioAgainstGround).filter((x) => typeof x === 'number');
        return v.length ? Math.min(...v) : null;
      })(),
      loudestSeparator: (() => {
        const v = separators.map((s) => s.ratioAgainstGround).filter((x) => typeof x === 'number');
        return v.length ? Math.max(...v) : null;
      })(),
      images: wrapper.querySelectorAll('img').length,
      actions: [...wrapper.querySelectorAll('a[href], button')].map(actionOf),
      words: allRuns.reduce((n, r) => n + (r ? r.words : 0), 0),
      stripInk,
      inkPctOfSection: stripInk && sr.h ? r1((100 * (stripInk.bottom - stripInk.top)) / sr.h) : null,
    },
    /* The two budgets Phase 5 left headroom in, at every width rather than at
       1440 only — verify-homepage-journey measures one width and the strip is a
       different shape at the other three. */
    budgets: {
      viewportHeight: window.innerHeight,
      reasonsHeightPx: sr.h,
      reasonsVh: +(sr.h / window.innerHeight).toFixed(3),
      reasonsCapPx: Math.round(0.35 * window.innerHeight),
      reasonsHeadroomPx: Math.round(0.35 * window.innerHeight) - sr.h,
      pairHeightPx: above ? above.box.h + sr.h : null,
      pairVh: above ? +((above.box.h + sr.h) / window.innerHeight).toFixed(3) : null,
      pairCapPx: Math.round(1.2 * window.innerHeight),
      pairHeadroomPx: above ? Math.round(1.2 * window.innerHeight) - (above.box.h + sr.h) : null,
    },
  };
`);

/**
 * 6B — the cinematic purpose screen.
 *
 * Scoped to `[data-home-section="travel-purpose"]`. The overlay is found by
 * `data-over-media="purpose"` — the attribute `verify-contrast`'s pixel probe
 * already uses — so the block this measures and the block the contrast gate
 * measures cannot drift apart.
 */
const PURPOSE_PROBE = new Function(`
  ${purposeProbeSource}

  const wrapper = document.querySelector('[data-home-section="travel-purpose"]');
  if (!wrapper) return null;
  const section = wrapper.querySelector('section') || wrapper;
  const sr = section.getBoundingClientRect();
  const scs = getComputedStyle(section);

  const img = section.querySelector('img');
  const image = imageOf(img);

  /* The overlay ground is whatever element in the section paints one. Found by
     its paint rather than by class or by 'aria-hidden', for two reasons: the
     class is a 700-character arbitrary value that matching would break on, and
     the element the ground lives on is itself a thing these phases keep
     changing — a probe that assumed an aria-hidden sibling would have reported
     'no scrim' the moment the gradient moved onto the copy wrapper.

     It changed again under decision D-2 and the finder had to widen with it.
     There is no gradient any more: the copy sits on a PANEL, a flat translucent
     box on the marked element itself. So look for a gradient first, and fall
     back to a marked element carrying a non-transparent background colour.
     'groundKind' below records which was found, so a before/after pair says
     'gradient' then 'panel' rather than 'something' then 'nothing'. */
  const markedEl = section.querySelector('[data-over-media]');
  const gradientEl = [...section.querySelectorAll('*')].find((el) =>
    getComputedStyle(el).backgroundImage.includes('gradient'),
  );
  const panelEl =
    markedEl &&
    !/^(transparent$|rgba\(0, 0, 0, 0\)$)/.test(getComputedStyle(markedEl).backgroundColor)
      ? markedEl
      : null;
  const scrimEl = gradientEl || panelEl;
  const scrimCs = scrimEl ? getComputedStyle(scrimEl) : null;
  const scrimRect = scrimEl ? scrimEl.getBoundingClientRect() : null;

  const overlay = section.querySelector('[data-over-media]');
  const or = overlay ? overlay.getBoundingClientRect() : null;
  const overlayCs = overlay ? getComputedStyle(overlay) : null;
  /* The padded wrapper the overlay grid sits in — it carries the pb-[10vh] /
     pt-[18vh] that decides where on the photograph the copy lands. */
  const pad = overlay ? overlay.parentElement : null;
  const padCs = pad ? getComputedStyle(pad) : null;
  const padRect = pad ? pad.getBoundingClientRect() : null;

  const eyebrow = section.querySelector('p.label-ui') || (overlay ? overlay.querySelector('p') : null);
  const h2 = section.querySelector('h2');
  const bodyParas = overlay
    ? [...overlay.querySelectorAll('p')].filter((p) => p !== eyebrow)
    : [];
  const actions = [...section.querySelectorAll('a[href], button')].map(actionOf);

  const overlayInk = overlay ? inkOf(overlay) : null;
  const bodyRuns = bodyParas.map((p, i) => runOf(p, 'body-' + i));
  const bodyInkTop = bodyRuns.length ? Math.min(...bodyRuns.map((r) => (r.ink ? r.ink.top : Infinity))) : null;
  const bodyInkBottom = bodyRuns.length ? Math.max(...bodyRuns.map((r) => (r.ink ? r.ink.bottom : -Infinity))) : null;

  /* Where the ink sits inside the section, as a fraction of section height —
     the number the scrim band has to cover and the profile is indexed by. */
  const frac = (y) => (sr.height ? +((y - sr.top) / sr.height).toFixed(4) : null);

  const text = section.textContent.replace(/\\s+/g, ' ').trim();

  return {
    section: {
      box: { x: Math.round(sr.x), y: Math.round(sr.y), w: Math.round(sr.width), h: Math.round(sr.height) },
      heightVh: +(sr.height / window.innerHeight).toFixed(3),
      minHeight: scs.minHeight,
      ground: scs.backgroundColor,
      overflow: scs.overflow,
      /* 'Cinematic full-width': the section spans the viewport and the
         photograph fills the section. Both, separately. */
      widthPctOfViewport: r1((100 * sr.width) / window.innerWidth),
    },
    image,
    imageFillsSection:
      image && sr.width && sr.height
        ? r1((100 * image.rendered.w * image.rendered.h) / (sr.width * sr.height))
        : null,
    scrim: scrimEl
      ? {
          box: {
            x: Math.round(scrimRect.x),
            y: Math.round(scrimRect.y),
            w: Math.round(scrimRect.width),
            h: Math.round(scrimRect.height),
          },
          /* The resolved gradient, and the custom property that steps it. A
             px band under rem type is the Phase 5 badge failure; this one is
             px by decision W, so the value is recorded to be argued with. */
          backgroundImage: scrimCs.backgroundImage,
          /* Both shapes, because the phase changes which one is live: the
             shipped '--scrim-band' is a flat band measured up from the section
             floor, and the replacement is a ramp measured down from the top of
             the block the scrim serves. Recording only the one that is current
             would make the before/after pair incomparable. */
          /* Which treatment is live. See the finder above: 'gradient' is the
             pre-D-2 scrim, 'panel' is the flat ground the copy now sits on. */
          groundKind: gradientEl ? 'gradient' : 'panel',
          backgroundColor: scrimCs.backgroundColor,
          panelAlphaVar: scrimCs.getPropertyValue('--panel-alpha').trim() || null,
          bandVar: scrimCs.getPropertyValue('--scrim-band').trim() || null,
          bandPx: parseFloat(scrimCs.getPropertyValue('--scrim-band')) || null,
          padVar: scrimCs.getPropertyValue('--scrim-pad').trim() || null,
          padResolvedPx: r1(parseFloat(scrimCs.paddingTop) || 0),
          leadVar: scrimCs.getPropertyValue('--scrim-lead').trim() || null,
          leadResolvedPx: r1(resolveLength(scrimCs.getPropertyValue('--scrim-lead').trim(), scrimEl) || 0),
          /* What the reader actually gets: the painted box, as a share of the
             section. A gradient anchored to the copy block cannot reach past
             this number however its stops are written. */
          paintedBoxPctOfSection: scrimRect && sr.height
            ? r1((100 * scrimRect.height) / sr.height)
            : null,
          bandPctOfSection: sr.height
            ? r1((100 * (parseFloat(scrimCs.getPropertyValue('--scrim-band')) || 0)) / sr.height)
            : null,
          coversSection: scrimRect
            ? r1((100 * scrimRect.height) / sr.height)
            : null,
        }
      : null,
    overlay: or
      ? {
          box: { x: Math.round(or.x), y: Math.round(or.y), w: Math.round(or.width), h: Math.round(or.height) },
          gridTemplateColumns: overlayCs.gridTemplateColumns,
          columns: (overlayCs.gridTemplateColumns.match(/px/g) || []).length || 1,
          rowGap: r1(parseFloat(overlayCs.rowGap) || 0),
          columnGap: r1(parseFloat(overlayCs.columnGap) || 0),
          maxWidth: overlayCs.maxWidth,
          padding: padCs
            ? padCs.paddingTop + ' ' + padCs.paddingRight + ' ' + padCs.paddingBottom + ' ' + padCs.paddingLeft
            : null,
          padBox: padRect
            ? { y: Math.round(padRect.y), h: Math.round(padRect.height) }
            : null,
          ink: overlayInk,
          /* Where the copy block starts and ends inside the section, in
             fractions — what the scrim band has to reach. */
          inkTopFrac: overlayInk ? frac(overlayInk.top) : null,
          inkBottomFrac: overlayInk ? frac(overlayInk.bottom) : null,
          inkHeightPx: overlayInk ? overlayInk.bottom - overlayInk.top : null,
          /* Distance from the ink's top to the top of the flat scrim band.
             **Positive means ink sits above the flat band, in the ramp** — the
             390px defect this phase found. Negative is the overhang: flat band
             painted above the copy for nothing.

             Resolved from the painted box rather than from '--scrim-band',
             which no longer exists once the gradient is anchored to the block.
             Both derivations are kept: the shipped band was measured up from
             the section floor, and the replacement down from the wrapper's own
             top padding, so a before/after pair has to compute each the way its
             own version defines it. */
          inkTopAboveBandPx:
            overlayInk && scrimCs
              ? (() => {
                  const bandPx = parseFloat(scrimCs.getPropertyValue('--scrim-band'));
                  if (bandPx) return Math.round(sr.bottom - bandPx - overlayInk.top);
                  if (!scrimRect) return null;
                  const padTop = parseFloat(scrimCs.paddingTop) || 0;
                  const lead = resolveLength(scrimCs.getPropertyValue('--scrim-lead').trim(), scrimEl) || 0;
                  return Math.round(scrimRect.top + padTop - lead - overlayInk.top);
                })()
              : null,
        }
      : null,
    runs: {
      eyebrow: runOf(eyebrow, 'eyebrow'),
      heading: runOf(h2, 'heading'),
      body: bodyRuns,
      all: overlay ? runsIn(overlay) : [],
    },
    composition: {
      images: section.querySelectorAll('img').length,
      overMediaSubtrees: section.querySelectorAll('[data-over-media]').length,
      headings: section.querySelectorAll('h2').length,
      /* Recorded, not budgeted. The 6B item said LINES and 46 words was two
         lines at 1800 and eight at 390 — but under decision D-2 the copy sits on
         a panel, so line count no longer buys or costs any photograph. Kept
         because it is the before/after evidence for that decision, and because
         a sudden jump still says something about the type scale.
         NOTE: no backticks here, this is inside the probe template literal. */
      bodyLines: bodyRuns.reduce((n, r) => n + r.lines, 0),
      bodyLinesPerParagraph: bodyRuns.map((r) => r.lines),
      bodyWords: bodyRuns.reduce((n, r) => n + r.words, 0),
      bodySentences: bodyRuns.reduce((n, r) => n + r.sentences, 0),
      bodyParagraphs: bodyRuns.length,
      headingLines: h2 ? runOf(h2, 'h').lines : 0,
      totalOverlayLines:
        (eyebrow ? runOf(eyebrow, 'e').lines : 0) +
        (h2 ? runOf(h2, 'h').lines : 0) +
        bodyRuns.reduce((n, r) => n + r.lines, 0),
      bodyInkTopFrac: bodyInkTop !== null && Number.isFinite(bodyInkTop) ? frac(bodyInkTop) : null,
      bodyInkBottomFrac:
        bodyInkBottom !== null && Number.isFinite(bodyInkBottom) ? frac(bodyInkBottom) : null,
      actions: actions.length,
      filledActions: actions.filter((a) => a.kind === 'filled').length,
      goldActions: actions.filter((a) => a.goldFill).length,
      textArrowActions: actions.filter((a) => a.kind === 'text-arrow').length,
      actionList: actions,
      words: text.split(/\\s+/).filter(Boolean).length,
    },
    /* Not geometry, and recorded anyway. 'Preserve all existing evidence rules'
       and 'do not imply community activity the image does not show' are claims
       about the rendered sentence, so the rendered sentence is the evidence.
       verify-homepage-contract asserts the same three markers; a record that
       agrees with a gate is how the gate is known to still be looking. */
    credibility: {
      renderedText: text,
      /* **Decision D-1, 2026-09-03.** r1_ambitionWording, r3_projectWeSupport
         and forbidden_fundingClaim were retired here and inverted in
         verify-homepage-contract.mjs. They encoded a hedge built on Terra's
         absence from KINAPA's 54-slide Embassy deck; the site owner has since
         stated the booking contribution and the co-ownership directly, and a
         primary source outranks an argument from silence in a third party's
         document. The two flags below pin what replaced them.

         R2 did not move. forbidden_communityActivity still holds, and it is the
         rule that matters most now that the copy claims more: naming Terra as a
         funder and co-owner is not licence to describe KINAPA's fieldwork — the
         forest restoration, the nurseries, the ranger work — as something Terra
         does. D-1 settled who pays and who owns, not who digs.

         NOTE: no backticks in this comment. It lives inside the probe's
         template literal, so a backtick here closes the string. */
      funding_bookingContribution: /portion of every booking/i.test(text),
      ownership_ourProject: /our project/i.test(text),
      r3_partnersNamed: /CAI Bergamo/.test(text) && /TANAPA|KINAPA/.test(text),
      forbidden_whatWeHaveDone: /what we have done/i.test(text),
      forbidden_communityActivity:
        /we (?:built|planted|trained|funded|employ)|our (?:school|clinic|village)/i.test(text),
    },
  };
`);

/* -------------------------------------------------------------------------- */
/* Pixel work                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Sample one screenshot buffer into `bands` horizontal strips.
 *
 * Returns per band: mean luminance and the 5th-percentile contrast ratio a white
 * run would have against it, computed the way `scripts/lib/contrast-probe.mjs`
 * does so the numbers are comparable with `verify-contrast`'s.
 */
async function bandProfile(buffer, bands) {
  const { data, info } = await sharp(buffer).raw().toBuffer({ resolveWithObject: true });
  const rowsPerBand = Math.max(1, Math.floor(info.height / bands));
  const out = [];
  for (let b = 0; b < bands; b += 1) {
    const y0 = b * rowsPerBand;
    const y1 = b === bands - 1 ? info.height : Math.min(info.height, y0 + rowsPerBand);
    let sum = 0;
    let n = 0;
    const ratios = [];
    for (let y = y0; y < y1; y += 1) {
      for (let x = 0; x < info.width; x += 1) {
        const i = (y * info.width + x) * info.channels;
        const g = lum(data[i], data[i + 1], data[i + 2]);
        sum += g;
        n += 1;
        ratios.push(1.05 / (g + 0.05));
      }
    }
    if (!n) continue;
    ratios.sort((a, b2) => a - b2);
    out.push({
      band: b,
      topFrac: +(y0 / info.height).toFixed(4),
      bottomFrac: +(y1 / info.height).toFixed(4),
      meanLum: +(sum / n).toFixed(4),
      p5: +ratios[Math.floor(ratios.length * 0.05)].toFixed(2),
      worst: +ratios[0].toFixed(2),
    });
  }
  return { bands: out, size: { w: info.width, h: info.height } };
}

/**
 * The scrim profile — the measurement the phase's gradient item needs and no
 * existing instrument makes.
 *
 * The section is shot **twice** with its own type hidden: once as delivered, and
 * once with the scrim element at `display: none`. `derive-scrim.mjs` answers
 * *"what alpha carries white type over this photograph"*; it cannot answer
 * *"how much of the photograph did that cost"*, because it never renders the
 * page. The difference between the two buffers, band by band, is exactly that
 * cost — and "supports text without muddying the whole photograph" is a claim
 * about the shape of that difference, not about its peak.
 *
 * ⚠ `visibility: hidden` on the scrim would not work: the element keeps its
 * compositing layer and paints. `display: none` on an `absolute inset-0` overlay
 * contributes no box to the flow, so nothing below it moves — decision AA's
 * companion case.
 */
async function scrimProfile(page, vp) {
  const section = page.locator('[data-home-section="travel-purpose"] section').first();
  if (!(await section.count())) return null;

  /* ⚠ **Hide the type's BOXES, not the marked element.**
     This hid '[data-over-media]' itself, which was correct only while that
     element was a bare grid and the ground was a gradient on its parent. Under
     decision D-2 the ground is a panel painted ON the marked element, so
     'visibility: hidden' there took the panel with it: the 'delivered' shot came
     back identical to 'raw', the profile reported 0% darkened and 24/24 bands
     untouched, and COPY BANDS read a worst p5 of 1.11 against the 9.22 floor —
     a spectacular false alarm on a page 'verify-contrast' passes.

     Hiding the marked element's CHILDREN instead is equivalent under the old
     shape and correct under the new one: the type stops painting, the parent's
     own background keeps painting, and no geometry moves either way. */
  const hideType = async (on) => {
    await page.evaluate((hide) => {
      const el = document.querySelector('[data-home-section="travel-purpose"] [data-over-media]');
      if (!el) return;
      for (const child of el.children) child.style.visibility = hide ? 'hidden' : '';
    }, on);
  };
  /* ⚠ `background-image: none`, **not** `display: none`.
     The first version removed the scrim element from the flow, which was safe
     only while the gradient lived on an `absolute inset-0` sibling that
     contributes no box. Once the gradient is anchored to the copy wrapper —
     which is the change this phase makes — `display: none` would delete the
     block the section is sized around and the 'raw' shot would be of a
     different layout. Neutralising the paint moves no geometry either way, so
     the two buffers differ in exactly one thing. */
  const hideScrim = async (on) => {
    await page.evaluate((hide) => {
      const sec = document.querySelector('[data-home-section="travel-purpose"] section');
      if (!sec) return;
      /* Gradient, or — since D-2 — a marked element carrying a flat panel
         ground. Looking only for a gradient made this a silent no-op the moment
         the gradient went away, which is the other half of the false alarm the
         hideType note above describes. */
      const marked = sec.querySelector('[data-over-media]');
      const scrim = [...sec.querySelectorAll('*')].find(
        (el) =>
          getComputedStyle(el).backgroundImage.includes('gradient') ||
          el.dataset.scrimNeutralised === '1',
      ) || (marked && !/^(transparent$|rgba\(0, 0, 0, 0\)$)/.test(getComputedStyle(marked).backgroundColor)
        ? marked
        : null);
      if (!scrim) return;
      if (hide) {
        scrim.dataset.scrimNeutralised = '1';
        scrim.style.backgroundImage = 'none';
        scrim.style.backgroundColor = 'transparent';
      } else {
        delete scrim.dataset.scrimNeutralised;
        scrim.style.backgroundImage = '';
        scrim.style.backgroundColor = '';
      }
    }, on);
  };

  /* The ground's horizontal extent inside the section, as fractions.
     ⚠ **This is what makes COPY BANDS mean anything under a panel.**
     'bandProfile' scans every x from 0 to the section width, which was right
     while the ground was a full-bleed gradient: every pixel in a band sat under
     the same scrim. A panel is inset, so a full-width band mixes the panel with
     the UNDARKENED photograph in the side gutters — and since p5 is the worst
     5% of the band, those gutter pixels set it. The first run after D-2 read a
     worst p5 of 1.25 against the 9.22 floor on a page 'verify-contrast' passes
     257 runs on, and this is why. Sample the panel's own columns instead. */
  const extent = await page.evaluate(() => {
    const sec = document.querySelector('[data-home-section="travel-purpose"] section');
    const marked = sec && sec.querySelector('[data-over-media]');
    if (!sec || !marked) return null;
    const sr = sec.getBoundingClientRect();
    const mr = marked.getBoundingClientRect();
    if (!sr.width) return null;
    return { left: (mr.left - sr.left) / sr.width, right: (mr.right - sr.left) / sr.width };
  });

  await hideType(true);
  const delivered = await section.screenshot({ animations: 'disabled' });
  await hideScrim(true);
  const raw = await section.screenshot({ animations: 'disabled' });
  await hideScrim(false);
  await hideType(false);

  const d = await bandProfile(delivered, PROFILE_BANDS);
  const r = await bandProfile(raw, PROFILE_BANDS);

  /* The same profile over the ground's columns only. Null when the ground spans
     the section (the pre-D-2 gradient), because then it would be the same
     numbers under a different name. */
  const cropToExtent = async (buffer) => {
    if (!extent) return null;
    const meta = await sharp(buffer).metadata();
    const x0 = Math.max(0, Math.round(extent.left * meta.width));
    const x1 = Math.min(meta.width, Math.round(extent.right * meta.width));
    if (x1 - x0 < 8 || x1 - x0 >= meta.width) return null;
    return sharp(buffer).extract({ left: x0, top: 0, width: x1 - x0, height: meta.height }).toBuffer();
  };
  const deliveredCrop = await cropToExtent(delivered);
  const rawCrop = await cropToExtent(raw);
  const dc = deliveredCrop ? await bandProfile(deliveredCrop, PROFILE_BANDS) : null;
  const rc = rawCrop ? await bandProfile(rawCrop, PROFILE_BANDS) : null;

  const merged = d.bands.map((band, i) => {
    const rawBand = r.bands[i] || band;
    return {
      band: band.band,
      topFrac: band.topFrac,
      bottomFrac: band.bottomFrac,
      rawLum: rawBand.meanLum,
      deliveredLum: band.meanLum,
      /* The percentage of the photograph's own light the scrim removes in this
         band. 0 is untouched photograph; 100 is a black rectangle. */
      darkenedPct: rawBand.meanLum ? +((100 * (rawBand.meanLum - band.meanLum)) / rawBand.meanLum).toFixed(1) : 0,
      deliveredP5: band.p5,
      rawP5: rawBand.p5,
    };
  });

  const groundMerged = dc
    ? dc.bands.map((band, i) => {
        const rawBand = (rc && rc.bands[i]) || band;
        return {
          band: band.band,
          topFrac: band.topFrac,
          bottomFrac: band.bottomFrac,
          rawLum: rawBand.meanLum,
          deliveredLum: band.meanLum,
          darkenedPct: rawBand.meanLum
            ? +((100 * (rawBand.meanLum - band.meanLum)) / rawBand.meanLum).toFixed(1)
            : 0,
          deliveredP5: band.p5,
          rawP5: rawBand.p5,
        };
      })
    : null;

  const untouched = merged.filter((b) => b.darkenedPct < 5).length;
  return {
    viewport: vp,
    sizeDelivered: d.size,
    sizeRaw: r.size,
    profile: merged,
    /* The ground's own columns. COPY BANDS reads this when it exists; the
       full-width 'profile' above stays the number for 'how much of the
       PHOTOGRAPH is muddied', which is a question about the whole frame. */
    groundExtent: extent,
    groundProfile: groundMerged,
    /* The top third is the mountain: 'maintain strong mountain visibility' is
       the darkening in these bands, and 'do not muddy the whole photograph' is
       the count of bands the scrim leaves alone. */
    topThird: {
      rawLum: +(
        merged.slice(0, Math.floor(PROFILE_BANDS / 3)).reduce((n, b) => n + b.rawLum, 0) /
        Math.floor(PROFILE_BANDS / 3)
      ).toFixed(4),
      deliveredLum: +(
        merged.slice(0, Math.floor(PROFILE_BANDS / 3)).reduce((n, b) => n + b.deliveredLum, 0) /
        Math.floor(PROFILE_BANDS / 3)
      ).toFixed(4),
      darkenedPct: +(
        merged.slice(0, Math.floor(PROFILE_BANDS / 3)).reduce((n, b) => n + b.darkenedPct, 0) /
        Math.floor(PROFILE_BANDS / 3)
      ).toFixed(1),
    },
    untouchedBands: untouched,
    untouchedPct: +((100 * untouched) / merged.length).toFixed(1),
    maxDarkenedPct: Math.max(...merged.map((b) => b.darkenedPct)),
    meanDarkenedPct: +(merged.reduce((n, b) => n + b.darkenedPct, 0) / merged.length).toFixed(1),
  };
}

/** Crop the source rect an `object-fit: cover` container actually shows. */
async function writeCrop(image, outFile) {
  if (!image || image.objectFit !== 'cover' || !image.natural.w) return;
  const [px, py] = positionFractions(image.objectPosition);
  const cover = coverWindow({
    nw: image.natural.w,
    nh: image.natural.h,
    cw: image.rendered.w,
    ch: image.rendered.h,
    px,
    py,
  });
  image.cover = cover;
  const w = cover.window;
  const left = Math.max(0, w.x);
  const top = Math.max(0, w.y);
  await sharp(path.resolve('public', image.src.replace(/^\//, '')))
    .extract({
      left,
      top,
      width: Math.min(image.natural.w - left, w.w),
      height: Math.min(image.natural.h - top, w.h),
    })
    .toFile(outFile)
    .catch((e) => {
      image.cropError = e.message;
    });
}

/**
 * Reach the purpose CTA by **Tab**, not by `el.focus()`.
 *
 * `:focus-visible` is a heuristic on the last input modality, so a programmatic
 * focus can leave the ring unpainted while the computed style still reports the
 * rule as matching. The walk resets the sequential focus starting point first —
 * `document.body.focus()` is a no-op because `body` is not focusable, which is
 * the bug that made `measure-mosaic.mjs` report four missing rings that were all
 * present (findings §9.1).
 *
 * ⚠ Runs **before** `scrimProfile`, which scrolls the section into view.
 */
async function tabToPurpose(page) {
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    const root = document.documentElement;
    root.setAttribute('tabindex', '-1');
    root.focus();
    root.removeAttribute('tabindex');
  });

  const trail = [];
  for (let i = 0; i < 260; i += 1) {
    await page.keyboard.press('Tab');
    const stop = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body || el === document.documentElement) return null;
      const cs = getComputedStyle(el);
      const moment = el.closest('[data-home-section]');
      const r = el.getBoundingClientRect();
      return {
        tag: el.tagName.toLowerCase(),
        label: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 40),
        moment: moment ? moment.getAttribute('data-home-section') : null,
        focusVisible: el.matches(':focus-visible'),
        outline: `${cs.outlineWidth} ${cs.outlineStyle} ${cs.outlineColor}`,
        outlineWidth: cs.outlineWidth,
        outlineOffset: cs.outlineOffset,
        box: { w: Math.round(r.width), h: Math.round(r.height) },
      };
    });
    if (!stop) break;
    trail.push({ index: i + 1, tag: stop.tag, label: stop.label, moment: stop.moment });
    if (stop.moment === 'travel-purpose') {
      return { stops: trail.length, purpose: { ...stop, tabIndex: i + 1 }, trail };
    }
    /* Past both moments once the reviews block is reached — no reason to tab
       through the footer. */
    if (stop.moment === 'reviews' || stop.moment === 'trust') break;
  }
  return { stops: trail.length, purpose: null, trail };
}

/* -------------------------------------------------------------------------- */

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const record = { measuredAt: new Date().toISOString(), profileBands: PROFILE_BANDS, widths: {} };

  await withServer(PORT, async (base) => {
    const browser = await chromium.launch();
    try {
      for (const vp of VIEWPORTS) {
        const page = await browser.newPage({
          viewport: { width: vp.width, height: vp.height },
          deviceScaleFactor: 1,
        });
        await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
        await page.waitForLoadState('networkidle').catch(() => {});

        /* The Phase 5 warm-up, carried. The scroll still runs first — `Hero`'s
           slides and anything driven by an IntersectionObserver need it — and
           `loading = 'eager'` is what actually decodes the ten lazy images the
           scroll-then-poll version never loaded. `kilimanjaro-ascent.jpg` is one
           of them, and it is this phase's subject: without the fix the scrim
           profile would have sampled a `bg-brown-deep` placeholder and reported
           a scrim that removes nothing. §10.8. */
        await page.evaluate(async () => {
          const step = window.innerHeight * 0.8;
          for (let y = 0; y < document.body.scrollHeight; y += step) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 60));
          }
          window.scrollTo(0, 0);
        });
        await page
          .evaluate(async () => {
            const imgs = [...document.querySelectorAll('img')];
            for (const img of imgs) img.loading = 'eager';
            const deadline = Date.now() + 30_000;
            while (imgs.some((i) => !i.complete) && Date.now() < deadline) {
              await new Promise((r) => setTimeout(r, 100));
            }
            return imgs
              .filter((i) => !i.complete || !i.naturalWidth)
              .map((i) => (i.currentSrc || i.src).split('/').pop());
          })
          .then((stalled) => {
            if (stalled.length) {
              console.warn(
                `  ⚠ ${vp.width}px: ${stalled.length} image(s) never decoded: ${stalled.join(', ')}`,
              );
            }
          });
        await page.evaluate(() => document.fonts.ready.then(() => true)).catch(() => {});
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(300);

        const moments = await page.evaluate(MOMENTS_PROBE, MOMENTS);
        const ladder = await page.evaluate(LADDER_PROBE);
        const reasons = await page.evaluate(REASONS_PROBE);
        const purpose = await page.evaluate(PURPOSE_PROBE);

        const byPhoto = Object.entries(moments)
          .sort((a, b) => b[1].imageArea - a[1].imageArea)
          .map(([k], i) => ({ rank: i + 1, moment: k, imageArea: moments[k].imageArea }));
        const byHeight = Object.entries(moments)
          .sort((a, b) => b[1].height - a[1].height)
          .map(([k], i) => ({ rank: i + 1, moment: k, height: moments[k].height }));

        await writeCrop(purpose?.image, path.join(OUT_DIR, `purpose-kilimanjaro-${vp.width}.jpg`));

        /* ⚠ **Before** the pixel work. `scrimProfile` scrolls the section into
           view, which moves the sequential focus navigation starting point past
           it and makes the walk start in `reviews`. */
        const focus = await tabToPurpose(page);

        /* Header down for every capture from here — `display: none`, never
           `visibility: hidden` (§8.7). `blur()` first: the Tab walk leaves the
           CTA wearing its ring, which is real but is not the state a composition
           capture is evidence for. */
        await page.evaluate(() => {
          document.activeElement?.blur?.();
          const h = document.querySelector('header');
          if (h) h.style.display = 'none';
        });

        const scrim = await scrimProfile(page, vp);

        for (const name of ['reasons', 'travel-purpose']) {
          await page
            .locator(`[data-home-section="${name}"]`)
            .screenshot({ path: path.join(OUT_DIR, `purpose-${name}-${vp.width}.png`) })
            .catch(() => {});
        }
        await page.evaluate(() => {
          const h = document.querySelector('header');
          if (h) h.style.display = '';
        });

        /* The focused CTA, captured — the only evidence that answers 'visible
           keyboard focus' the way a human checks it. */
        await page.evaluate(() => {
          window.scrollTo(0, 0);
          const root = document.documentElement;
          root.setAttribute('tabindex', '-1');
          root.focus();
          root.removeAttribute('tabindex');
        });
        for (let i = 0; i < 260; i += 1) {
          await page.keyboard.press('Tab');
          const at = await page.evaluate(
            () =>
              document.activeElement
                ?.closest('[data-home-section]')
                ?.getAttribute('data-home-section') ?? null,
          );
          if (at === 'travel-purpose') break;
          if (at === 'reviews' || at === 'trust') break;
        }
        await page
          .locator('[data-home-section="travel-purpose"] [data-over-media]')
          .screenshot({ path: path.join(OUT_DIR, `purpose-focus-${vp.width}.png`) })
          .catch(() => {});

        await page.close();
        record.widths[vp.width] = {
          label: vp.label,
          viewport: vp,
          moments,
          byPhoto,
          byHeight,
          ladder,
          reasons,
          purpose,
          scrim,
          focus,
        };
      }
    } finally {
      await browser.close();
    }
  });

  const jsonPath = path.join(OUT_DIR, `${OUT_NAME}.json`);
  writeFileSync(jsonPath, `${JSON.stringify(record, null, 2)}\n`);
  console.log(`wrote ${jsonPath}`);

  for (const [width, w] of Object.entries(record.widths)) {
    const r = w.reasons;
    const p = w.purpose;
    console.log(`\n=== ${width}px (${w.label}) ===`);
    if (r) {
      const c = r.composition;
      const b = r.budgets;
      console.log(
        `  REASONS   section ${r.section.box.h}px ${r.section.heightVh}vh` +
          `  content ${r.container.contentWidth}px (${r.container.contentWidthPctOfViewport}% of vw)` +
          `  ${c.columns}x${c.rows}  lead ${c.leadFontPx.join('/')}px`,
      );
      console.log(
        `    titles ${c.titleFontPx.join('/')}px  body ${c.bodyFontPx.join('/')}px` +
          `  title/body ${c.titleOverBody.join('/')}  lines ${c.linesPerItem.join('/')}` +
          `  ink ${c.inkHeights.join('/')}px`,
      );
      console.log(
        `    gaps col ${c.measuredColumnGaps.join('/')} row ${c.measuredRowGaps.join('/')}` +
          `  resolved ${r.list?.resolvedColumnGap}/${r.list?.resolvedRowGap}` +
          `  boxed ${c.boxedItems}  icons ${c.iconCount}+${c.pseudoIcons}  imgs ${c.images}`,
      );
      console.log(
        `    separators ${c.separatorCount} (ratio ${c.subtlestSeparator}-${c.loudestSeparator}` +
          `${c.unmeasuredSeparators ? `, ${c.unmeasuredSeparators} unmeasured` : ''})` +
          `  gapAbove ${r.adjacency.gapAbove}px  gapBelow ${r.adjacency.gapBelow}px` +
          `  ${r.adjacency.heightPctOfJourneys}% of journeys`,
      );
      console.log(
        `    BUDGET strip ${b.reasonsHeightPx}/${b.reasonsCapPx}px (${b.reasonsVh}vh, headroom ${b.reasonsHeadroomPx})` +
          `   pair ${b.pairHeightPx}/${b.pairCapPx}px (${b.pairVh}vh, headroom ${b.pairHeadroomPx})`,
      );
    }
    if (p) {
      const c = p.composition;
      console.log(
        `  PURPOSE   section ${p.section.box.h}px ${p.section.heightVh}vh` +
          `  image ${p.image?.rendered.w}x${p.image?.rendered.h} (${p.image?.file})` +
          `  fills ${p.imageFillsSection}%  imgs ${c.images}`,
      );
      console.log(
        `    overlay ${p.overlay?.columns} col  ink ${p.overlay?.inkHeightPx}px` +
          ` at ${p.overlay?.inkTopFrac}-${p.overlay?.inkBottomFrac} of section` +
          `  lines eyebrow/h2/body ${p.runs.eyebrow?.lines}/${c.headingLines}/${c.bodyLines}` +
          ` (${c.bodyLinesPerParagraph.join('+')})  words ${c.bodyWords}`,
      );
      console.log(
        `    ground ${p.scrim?.groundKind ?? 'NONE'}` +
          `${p.scrim?.panelAlphaVar ? ` alpha ${p.scrim.panelAlphaVar}` : ''}` +
          `${p.scrim?.bandVar ? ` band ${p.scrim.bandVar} = ${p.scrim.bandPctOfSection}% of section` : ''}` +
          `  painted ${p.scrim?.paintedBoxPctOfSection}% of section` +
          /* Only meaningful against a gradient: it asked whether the ink
             started inside the flat band or up in the ramp. A panel has no ramp
             and no band, so under D-2 this is suppressed rather than printed as
             a confident '0px ABOVE the flat band (in the ramp)' about a ramp
             that does not exist. */
          `${
            p.scrim?.groundKind === 'gradient'
              ? `  ink top ${
                  (p.overlay?.inkTopAboveBandPx ?? 0) >= 0
                    ? `${p.overlay?.inkTopAboveBandPx}px ABOVE the flat band (in the ramp)`
                    : `${-(p.overlay?.inkTopAboveBandPx ?? 0)}px inside it`
                }`
              : ''
          }` +
          `  actions ${c.actions} (${c.textArrowActions} text-arrow, ${c.goldActions} gold)`,
      );
      const s = w.scrim;
      if (s) {
        console.log(
          `    PROFILE  mean darkened ${s.meanDarkenedPct}%  max ${s.maxDarkenedPct}%` +
            `  untouched ${s.untouchedBands}/${PROFILE_BANDS} bands (${s.untouchedPct}%)` +
            `  top third ${s.topThird.rawLum} -> ${s.topThird.deliveredLum} (-${s.topThird.darkenedPct}%)`,
        );
        const inkTop = p.overlay?.inkTopFrac ?? 0;
        const inkBottom = p.overlay?.inkBottomFrac ?? 1;
        /* The ground's columns when there is a panel, the full width when the
           ground spans the section. See 'groundProfile'. */
        const src = s.groundProfile ?? s.profile;
        const inBand = src.filter((b) => b.bottomFrac >= inkTop && b.topFrac <= inkBottom);
        const worst = inBand.length ? Math.min(...inBand.map((b) => b.deliveredP5)) : null;
        console.log(
          `    COPY BANDS ${inBand.length} over ${s.groundProfile ? 'PANEL columns' : 'full width'}` +
            `  worst p5 ${worst} vs ${READ_OVER_PHOTO} floor` +
            `  darkened ${inBand.map((b) => b.darkenedPct).join('/')}%`,
        );
      }
      const cr = p.credibility;
      console.log(
        `    CREDIBILITY funding=${cr.funding_bookingContribution}  ours=${cr.ownership_ourProject}` +
          `  partners=${cr.r3_partnersNamed}` +
          `  forbidden done=${cr.forbidden_whatWeHaveDone} community=${cr.forbidden_communityActivity}`,
      );
    }
    const fx = w.focus?.purpose;
    console.log(
      `  FOCUS  ${w.focus?.stops ?? 0} stops  purpose=${
        fx ? `${fx.focusVisible ? fx.outlineWidth : 'NO-RING'} @${fx.tabIndex}` : 'NOT REACHED'
      }`,
    );
    console.log(
      `  RANK by photo: ${w.byPhoto
        .slice(0, 6)
        .map((r2) => `${r2.rank}.${r2.moment}`)
        .join('  ')}`,
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
