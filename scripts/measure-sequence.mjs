#!/usr/bin/env node
/**
 * Phase 5 instrument for the Final Premium Polish plan — the **experience
 * sequence** (`experiences`, "Three experiences") and the **journey gallery**
 * (`itineraries`, "Three ways to start").
 *
 * ## Why a sixth instrument, and why one file for two sections
 *
 * Phase 5's checklist asks nineteen questions across two sub-sections, and the
 * five instruments already in `scripts/` answer two of them between them
 * (`measure-mosaic.mjs` records both moments' *photographic mass*, because the
 * gate needed a denominator). The two sections share one file because eleven of
 * the nineteen items are **the same question asked twice** — image scale,
 * distinctness, run inventory, gold actions — and answering them from two
 * instruments would mean two probes that have to agree and no gate that makes
 * them. The section-specific parts are `EXPERIENCES_PROBE` and `JOURNEYS_PROBE`;
 * everything either could need is in `sequenceProbeSource`, injected into both.
 *
 * What has no measurement today, and is the reason this file exists:
 *
 *   - **"Increase image scale" (5A) / "Increase journey photography" (5B).**
 *     Two items, and the same trap Phase 4's footprint item carried: a
 *     percentage needs a denominator, and the *section* box is the wrong one —
 *     it is the photographs plus the heading block plus `SECTION_PADDING`.
 *     Recorded separately here: the summed **rendered photograph** area, the
 *     photograph area as screen-fulls, the photograph as a share of its own
 *     item's box, and the section and gallery boxes it sits in.
 *     ⚠ `itineraries` enters this phase at **0.17 screenfuls** at 1440 — the
 *     least photographic moment on the page that has photographs at all.
 *   - **"Make Mahale the visual anchor of the sequence" (5A).** The mosaic had
 *     the identical item for The North and `verify-homepage-journey` already
 *     asserted it; this section has no such gate. Measured the way Phase 4
 *     measured it — largest-by-image-area, plus the *margin* over the next
 *     largest, which is what says how much room a resize has.
 *   - **"Target approximately 60/40 or similarly asymmetric compositions" /
 *     "Preserve different image/text relationships" / "Avoid identical card
 *     dimensions" (5A).** Three items, one measurement: the figure and copy
 *     rects per beat, as a **split ratio** and a side, plus distinct widths /
 *     heights / areas counted separately. Separately for the reason
 *     `ChapterMosaic`'s docblock records: an arrangement can have three distinct
 *     areas and two distinct widths, and which of the two a gate asserts decides
 *     whether it catches the failure.
 *     ⚠ The split is measured from **rendered rects**, not from the `col-span`
 *     classes. `BEATS` declares 7/5, 6/5 and 5/6 of twelve columns, which is not
 *     what the reader sees: the grid has a `gap`, the middle beat leaves a
 *     column empty, and 7/12 of a gapped row is not 58%.
 *   - **"Keep one sentence of body copy" (5A) / "Use duration; region; title;
 *     one sentence; text-arrow" / "Remove unnecessary labels" / "Reduce visual
 *     density of metadata" (5B).** Four items about what is *inside* an item.
 *     Measured as the item's full text-run inventory — every run, not the ones
 *     that are expected — plus a sentence count per body run and the run's ink
 *     extents, which is what "visual density" is: how many separate lines of
 *     type the eye has to cross between the photograph and the action.
 *   - **"Keep only one DISCOVER ALL EXPERIENCES action after the complete
 *     sequence" (5A) / "No repeated gold CTA pills" (5B).** Every action in
 *     both moments, classified by **computed fill** and again by *gold*
 *     specifically — the two-question classifier `measure-mosaic.mjs` had to
 *     grow when its first run reported four filled buttons in a mosaic with no
 *     button in it (the tile's `<a>` carries `bg-ink`). `JourneyGallery`'s card
 *     anchor carries no fill, but its image wrapper does, so the same failure
 *     shape is live here.
 *   - **"No price" (5B).** `verify-homepage-journey` already fails on a currency
 *     symbol in the moment. Recorded anyway, because the item is about the
 *     *rendered* moment and the gate reads the same DOM this does — a record
 *     that agrees with a gate is how the gate is known to still be looking.
 *   - **"Preserve sufficient whitespace between journeys" (5B).** The gallery's
 *     resolved row and column gap, and the vertical gap between consecutive
 *     stories in 5A, which is a different number from the `gap` class once a
 *     grid row is taller than its content.
 *
 * ## The inherited defect, which is the reason the phase is cheap
 *
 * Phase 4 diagnosed it and did not own it (findings §9.11): **`experiences`
 * (0.47 → 0.31 screenfuls) and `itineraries` (0.17 → 0.11) get *smaller* from
 * 1440 to 1800.** Both sit inside `mx-auto max-w-[1280px] px-[5%]`, where the
 * cap freezes the box and the percentage padding keeps resolving against the
 * viewport, so content width *narrows* as the viewport widens — 1136px at 1440,
 * 1100px at 1800. `container.contentWidth` is recorded at every width for both
 * sections so the repair can be shown rather than asserted.
 *
 * ## The badge scrim, which the image items can break
 *
 * `JourneyGallery`'s duration badge sits on a **fixed-pixel** radial — flat to
 * 95px, clear by 170 — over type that is **not** fixed: it steps at `nav` and
 * again at `wide`, where `html { font-size: 120% }` scales the runs and the
 * offsets together. That is `ChapterMosaic`'s `overflowPx` failure shape in a
 * second component, and "increase journey photography" is exactly the change
 * that moves it. The badge's ink extent against the flat radius is recorded per
 * width, and the band is sampled from **rendered pixels** per card with its own
 * type hidden, so the three cards' spread — the "one set" question, which
 * `verify-contrast` does not ask — is on disk before anything moves.
 *
 * ## Focus, by Tab
 *
 * Both moments are whole-item links and neither has a focus measurement. Reached
 * by **Tab**, not by `el.focus()`: `:focus-visible` is a heuristic on the last
 * input modality, so a programmatic focus can leave the ring unpainted while the
 * computed style still reports the rule as matching.
 *
 * ⚠ The walk runs **before** the pixel samplers, and the order is load-bearing.
 * `sampleBand` scrolls each badge into view, which moves the sequential focus
 * navigation starting point past both moments — the bug that made
 * `measure-mosaic.mjs`'s first run report four missing focus rings that were
 * all present (findings §9.1). A missing ring and a walk that never arrives are
 * the same output.
 *
 * ## Why it does not shoot `fullPage`
 *
 * Same reason as the other five: Playwright scrolls to stitch a `fullPage`
 * capture, which latches `SiteHeader`'s state and composites the bar part-way
 * down the image — the artefact Phase 1 read as a layout defect (findings §7.3).
 * Element screenshots throughout, with the fixed header at `display: none` for
 * the duration; `visibility: hidden` is **not** an alternative, which Phase 3
 * established by trying it (findings §8.7).
 *
 * It asserts nothing.
 *
 * Usage:  node scripts/measure-sequence.mjs            (run `npm run build` first)
 *         node scripts/measure-sequence.mjs --out sequence-before
 *
 * ⚠ Run it alone — same WSL2/chromium constraint as the other five instruments.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { withServer } from './lib/server.mjs';

const PORT = 3246;
const OUT_DIR = path.resolve('.planning/2026-08-31-Final-Premium-Polish/assets');

/** `--out <name>` writes `<name>.json` instead of `sequence.json`, for a before/after pair. */
const OUT_NAME = (() => {
  const i = process.argv.indexOf('--out');
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : 'sequence';
})();

/**
 * The four plan widths, at the heights every instrument since `measure-hero.mjs`
 * has used, so a `heightVh` here is comparable with one there. 1800 is
 * load-bearing for this phase specifically: it is the width at which both
 * sections are known to *shrink*, and the only width that can show the repair.
 */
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

const srgb = (v) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const lum = (r, g, b) => 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b);

/**
 * Resolve `object-fit: cover` to the source rect the container shows.
 *
 * The fourth copy of this resolver in `scripts/`, and deliberately so — see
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
 * probe `measure-mosaic.mjs` established.
 *
 * Copied rather than imported for the reason `coverWindow` is: Phase 4's
 * recorded ranking is evidence on disk, and this phase must be able to show its
 * own numbers moving against it without either file being able to move the
 * other's.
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
        /* The hero cross-fades four slides on top of each other. Counting all
           four would report 4x the photograph the reader sees. */
        opacity: +getComputedStyle(img).opacity,
        visible: +getComputedStyle(img).opacity > 0.5,
      };
    });
    const shown = imgs.filter((i) => i.visible);
    const total = shown.reduce((n, i) => n + i.area, 0);
    out[name] = {
      height: Math.round(r.height),
      heightVh: +(r.height / window.innerHeight).toFixed(2),
      images: imgs.length,
      imagesVisible: shown.length,
      imageArea: total,
      largestImageArea: shown.reduce((m, i) => Math.max(m, i.area), 0),
      imageScreenfuls: +(total / (window.innerWidth * window.innerHeight)).toFixed(2),
      imageShareOfMoment: r.width * r.height ? +((100 * total) / (r.width * r.height)).toFixed(1) : 0,
    };
  }
  return out;
};

/**
 * The helpers both section probes need, as source text.
 *
 * `page.evaluate` serialises the function it is given, so a probe cannot close
 * over a helper defined beside it in this module. Two probes needing the same
 * eight helpers leaves three options: duplicate them (two copies that can
 * disagree, in the one file whose whole point is that they cannot), pass them as
 * strings and `eval` (the same thing with a worse failure mode), or build each
 * probe's source with the helpers prepended. This is the third. `new Function`
 * is called on our own module text against our own page.
 */
const sequenceProbeSource = `
  const r1 = (n) => +n.toFixed(1);

  const rgba = (s) => {
    const m = s.match(/rgba?\\(([^)]+)\\)/);
    if (!m) return null;
    const p = m[1].split(/[,\\s/]+/).filter(Boolean).map(parseFloat);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };

  const pageGround = getComputedStyle(document.body).backgroundColor;

  const decorationOf = (el) => {
    const cs = getComputedStyle(el);
    const bg = rgba(cs.backgroundColor);
    const pg = rgba(pageGround);
    const sameGround =
      !bg || bg.a < 0.02 || (pg && bg.r === pg.r && bg.g === pg.g && bg.b === pg.b);
    return {
      background: cs.backgroundColor,
      ownFill: !sameGround,
      border:
        cs.borderTopWidth === '0px' && cs.borderBottomWidth === '0px'
          ? null
          : cs.borderTopWidth + ' ' + cs.borderStyle + ' ' + cs.borderTopColor,
      radius: cs.borderRadius === '0px' ? null : cs.borderRadius,
      shadow: cs.boxShadow === 'none' ? null : cs.boxShadow,
      display: cs.display,
    };
  };

  /* Ink extents from a Range, not the box — a block's box carries its line-box
     leading, so "how much of the card is type" measured from boxes is wrong by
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

  /* "Keep one sentence of body copy" needs a sentence count, and splitting on
     '.' is wrong for this page's copy specifically — 'Chimpanzees, on foot.' is
     one sentence and so is a title ending in a full stop, but a body run
     carrying '10 a.m.' or an ellipsis is not three. Terminators are counted only
     when followed by a space-and-capital or end-of-string, and an ellipsis is
     collapsed first. */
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
      text: text.length > 90 ? text.slice(0, 87) + '...' : text,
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
      lines: ink ? ink.lines : 0,
      inkWidth: ink ? ink.right - ink.left : 0,
      inkHeight: ink ? ink.bottom - ink.top : 0,
      ink,
    };
  };

  /* Every text run in a subtree, not the ones that are expected. Both "remove
     unnecessary labels" and "keep one sentence" are claims about the *absence*
     of everything else, so the probe enumerates rather than looks up. Leaf runs
     only — a wrapper that contains a <p> would double-count its words. */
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
      /* ⚠ 'filled' is not the answer to 'no repeated gold CTA pills', and
         measure-mosaic.mjs's first run proved it: a whole-item <a> carrying the
         bg-ink placeholder ground computes as filled while painting nothing the
         reader sees. JourneyGallery's image wrapper carries exactly that, so the
         narrower question is asked too — is this fill the gold token? Anything
         within a small distance of #C79A3B counts, which tolerates an opacity
         modifier without admitting a dark ground. */
      goldFill: Boolean(
        bg &&
          bg.a > 0.05 &&
          Math.abs(bg.r - 199) < 40 &&
          Math.abs(bg.g - 154) < 40 &&
          Math.abs(bg.b - 59) < 40,
      ),
    };
  };

  /* Container, section and heading block — the three boxes every 'increase the
     photography' item needs separated, because a section that grew by its
     padding and a section that grew by its photographs are the same number here
     and different changes on screen. contentWidth is the inherited defect: the
     px-[5%] trap narrows it as the viewport widens. */
  const framesOf = (wrapper) => {
    const section = wrapper.querySelector('section') || wrapper;
    const sr = section.getBoundingClientRect();
    const scs = getComputedStyle(section);
    const container = section.firstElementChild;
    const cr = container.getBoundingClientRect();
    const ccs = getComputedStyle(container);
    const h2 = section.querySelector('h2');
    const headBlock = h2 ? h2.closest('div') : null;
    const hr = headBlock ? headBlock.getBoundingClientRect() : null;
    return {
      section: {
        box: { x: Math.round(sr.x), y: Math.round(sr.y), w: Math.round(sr.width), h: Math.round(sr.height) },
        heightVh: +(sr.height / window.innerHeight).toFixed(2),
        ground: scs.backgroundColor,
        padTop: r1(parseFloat(scs.paddingTop)),
        padBottom: r1(parseFloat(scs.paddingBottom)),
        pageGround,
      },
      container: {
        box: { x: Math.round(cr.x), y: Math.round(cr.y), w: Math.round(cr.width), h: Math.round(cr.height) },
        /* The number findings §9.11 is about. 1136 at 1440 and 1100 at 1800 is
           the defect; anything that rises with the viewport is the repair. */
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
    };
  };

  const focusRuleOf = (el) => {
    if (!el) return null;
    const cs = getComputedStyle(el);
    /* The declared ring, read off the rule. Whether it paints is the Tab walk's
       job — a computed outline-width on an unfocused element reports the base
       state, not the focus state. */
    return {
      outlineWidth: cs.outlineWidth,
      outlineStyle: cs.outlineStyle,
      outlineColor: cs.outlineColor,
      outlineOffset: cs.outlineOffset,
    };
  };

  const distinct = (values) => [...new Set(values)].length;

  const spreadOf = (values) => {
    const nums = values.filter((v) => typeof v === 'number' && Number.isFinite(v));
    if (!nums.length) return null;
    const min = Math.min(...nums);
    const max = Math.max(...nums);
    const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
    return {
      min: +min.toFixed(3),
      max: +max.toFixed(3),
      mean: +mean.toFixed(3),
      range: +(max - min).toFixed(3),
      rangePctOfMean: mean ? +((100 * (max - min)) / mean).toFixed(1) : null,
    };
  };

  /* The one currency test both moments answer to. Decision Z: no price, and the
     gate fails on a symbol in the rendered moment. Matches symbols and the
     three-letter codes a price could arrive as instead. */
  const priceHitsIn = (root) => {
    const text = root.textContent.replace(/\\s+/g, ' ');
    const m = text.match(/[$\\u00A3\\u20AC\\u00A5]\\s?\\d|\\b(?:USD|EUR|GBP|TZS)\\b|\\bfrom \\d{3,}/gi);
    return m || [];
  };
`;

/**
 * The experience sequence.
 *
 * Scoped to `[data-home-section="experiences"]` and keyed by `data-experience` —
 * the attribute `FeaturedExperiences` already renders — rather than by DOM
 * order, so a composition change that reorders the beats does not silently
 * rename the stories in the record.
 */
const EXPERIENCES_PROBE = new Function(`
  ${sequenceProbeSource}

  const wrapper = document.querySelector('[data-home-section="experiences"]');
  if (!wrapper) return null;
  const frames = framesOf(wrapper);
  const sequence = wrapper.querySelector('[data-experience-sequence]');
  const qr = sequence.getBoundingClientRect();
  const qcs = getComputedStyle(sequence);

  const stories = [...sequence.querySelectorAll('li[data-experience]')].map((li, index) => {
    const r = li.getBoundingClientRect();
    const link = li.querySelector('a');
    const lcs = link ? getComputedStyle(link) : null;
    const figure = li.querySelector('figure');
    const fr = figure ? figure.getBoundingClientRect() : null;
    const img = li.querySelector('img');
    const image = imageOf(img);
    /* The copy column is the figure's sibling, not a class lookup: BEATS names
       it with a col-span string that differs per beat. */
    const copy = figure && figure.nextElementSibling ? figure.nextElementSibling : null;
    const cr = copy ? copy.getBoundingClientRect() : null;

    const runs = copy ? runsIn(copy) : [];
    const body = li.querySelector('[data-experience-body]');
    const location = li.querySelector('[data-experience-location]');
    const title = li.querySelector('h3');

    return {
      index,
      id: li.getAttribute('data-experience'),
      box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
      area: Math.round(r.width * r.height),
      grid: {
        templateColumns: link ? getComputedStyle(link).gridTemplateColumns : null,
        gap: link ? getComputedStyle(link).rowGap + ' / ' + getComputedStyle(link).columnGap : null,
        alignItems: link ? getComputedStyle(link).alignItems : null,
      },
      figure: fr
        ? {
            box: { x: Math.round(fr.x), y: Math.round(fr.y), w: Math.round(fr.width), h: Math.round(fr.height) },
            area: Math.round(fr.width * fr.height),
            className: figure.className,
            gridColumn: getComputedStyle(figure).gridColumn,
            order: getComputedStyle(figure).order,
          }
        : null,
      copy: cr
        ? {
            box: { x: Math.round(cr.x), y: Math.round(cr.y), w: Math.round(cr.width), h: Math.round(cr.height) },
            gridColumn: getComputedStyle(copy).gridColumn,
            order: getComputedStyle(copy).order,
            /* Ink height, not box height: 'reduce visual density' is about how
               much type the eye crosses, and a box carries leading the reader
               does not see as type. */
            inkHeight: (() => {
              const tops = runs.map((run) => (run.ink ? run.ink.top : null)).filter((v) => v !== null);
              const bots = runs.map((run) => (run.ink ? run.ink.bottom : null)).filter((v) => v !== null);
              return tops.length ? Math.max(...bots) - Math.min(...tops) : 0;
            })(),
          }
        : null,
      /* The item's three questions in one number. Measured from rendered rects,
         not from the col-span classes — a gapped 7/12 row is not 58%. */
      split: fr && cr
        ? {
            figurePct: r1((100 * fr.width) / (fr.width + cr.width)),
            copyPct: r1((100 * cr.width) / (fr.width + cr.width)),
            ratio: +(fr.width / cr.width).toFixed(3),
            /* Which side the photograph is on, from geometry rather than from
               'order' — the plan's item is 'consecutive photographs sit on
               opposite sides', which is a fact about the screen. */
            figureSide: fr.x + fr.width / 2 < cr.x + cr.width / 2 ? 'left' : 'right',
            /* One column, i.e. the phone stack, where side is meaningless. */
            stacked: Math.abs(fr.x - cr.x) < 2,
          }
        : null,
      image,
      imageShareOfStory: image && r.width * r.height ? r1((100 * image.area) / (r.width * r.height)) : null,
      imageScreenfuls: image ? +(image.area / (window.innerWidth * window.innerHeight)).toFixed(3) : null,
      runs,
      runCount: runs.length,
      words: runs.reduce((n, run) => n + run.words, 0),
      bodyRun: runOf(body, 'body'),
      locationRun: runOf(location, 'location'),
      titleRun: runOf(title, 'title'),
      decoration: link ? decorationOf(link) : null,
      focusRule: focusRuleOf(link),
      actions: [...li.querySelectorAll('a, button')].map(actionOf),
      priceHits: priceHitsIn(li),
    };
  });

  /* The section's own action, which the item says must be exactly one and must
     follow the third story. Position is checked against the last story's foot
     rather than against the DOM, because 'after the complete sequence' is a
     claim about the page. */
  const tail = wrapper.querySelector('[data-experience-tail]');
  const tr = tail ? tail.getBoundingClientRect() : null;
  const lastStory = stories[stories.length - 1];

  const areas = stories.map((s) => s.area);
  const imgAreas = stories.map((s) => (s.image ? s.image.area : 0));
  const sortedImg = [...imgAreas].sort((a, b) => b - a);
  const anchor = stories.find((s) => /mahale/i.test(s.id));

  return {
    ...frames,
    sequence: {
      box: { x: Math.round(qr.x), y: Math.round(qr.y), w: Math.round(qr.width), h: Math.round(qr.height) },
      display: qcs.display,
      gap: qcs.rowGap + ' / ' + qcs.columnGap,
      rowGapPx: r1(parseFloat(qcs.rowGap)),
      heightVh: +(qr.height / window.innerHeight).toFixed(2),
      pctOfSection: r1((100 * qr.height) / frames.section.box.h),
      /* The gap the reader sees between consecutive stories, which is not the
         gap class once a grid row is taller than its content. */
      measuredGaps: stories
        .slice(1)
        .map((s, i) => Math.round(s.box.y - (stories[i].box.y + stories[i].box.h))),
    },
    stories,
    tail: tr
      ? {
          box: { x: Math.round(tr.x), y: Math.round(tr.y), w: Math.round(tr.width), h: Math.round(tr.height) },
          actions: [...tail.querySelectorAll('a, button')].map(actionOf),
          /* Positive means the action sits below the last story's foot. */
          gapBelowLastStory: lastStory ? Math.round(tr.y - (lastStory.box.y + lastStory.box.h)) : null,
        }
      : null,
    composition: {
      storyCount: stories.length,
      imageAreaTotal: imgAreas.reduce((a, b) => a + b, 0),
      imageScreenfuls: +(
        imgAreas.reduce((a, b) => a + b, 0) /
        (window.innerWidth * window.innerHeight)
      ).toFixed(3),
      imageAreaPctOfSection: r1(
        (100 * imgAreas.reduce((a, b) => a + b, 0)) / (frames.section.box.w * frames.section.box.h),
      ),
      /* 'Make Mahale the visual anchor' — the same shape as the mosaic's North
         item, and the margin is the point: it says how much room a resize has
         before the property stops holding. */
      anchorIsLargest: anchor ? anchor.image && anchor.image.area === sortedImg[0] : false,
      anchorId: anchor ? anchor.id : null,
      anchorVsNextLargest: anchor && anchor.image && sortedImg[1]
        ? +(anchor.image.area / sortedImg[1]).toFixed(2)
        : null,
      anchorVsSmallest: anchor && anchor.image && sortedImg[sortedImg.length - 1]
        ? +(anchor.image.area / sortedImg[sortedImg.length - 1]).toFixed(2)
        : null,
      /* 'Avoid identical card dimensions', counted three ways for the reason
         ChapterMosaic's docblock records — an arrangement can have three
         distinct areas and two distinct widths. */
      distinctFigureWidths: distinct(stories.map((s) => (s.figure ? s.figure.box.w : null))),
      distinctFigureHeights: distinct(stories.map((s) => (s.figure ? s.figure.box.h : null))),
      distinctImageAreas: distinct(imgAreas),
      distinctStoryHeights: distinct(stories.map((s) => s.box.h)),
      /* 'Target approximately 60/40 or similarly asymmetric.' */
      splits: stories.map((s) => (s.split ? s.split.figurePct : null)),
      splitSides: stories.map((s) => (s.split ? (s.split.stacked ? 'stacked' : s.split.figureSide) : null)),
      distinctSplits: distinct(stories.map((s) => (s.split ? s.split.figurePct : null))),
      /* 'Preserve different image/text relationships': alternating alone is a
         mirrored two-column grid, and varied widths alone is a ragged column.
         Both must hold, so both are counted. */
      alternates: stories.every(
        (s, i) =>
          i === 0 ||
          !s.split ||
          !stories[i - 1].split ||
          s.split.stacked ||
          s.split.figureSide !== stories[i - 1].split.figureSide,
      ),
      mostAsymmetricSplit: spreadOf(stories.map((s) => (s.split ? s.split.figurePct : null))),
      /* 'Keep one sentence of body copy.' */
      bodySentences: stories.map((s) => (s.bodyRun ? s.bodyRun.sentences : null)),
      bodyWords: stories.map((s) => (s.bodyRun ? s.bodyRun.words : null)),
      runsPerStory: stories.map((s) => s.runCount),
      wordsPerStory: stories.map((s) => s.words),
      titles: stories.map((s) => (s.titleRun ? s.titleRun.text : null)),
      locations: stories.map((s) => (s.locationRun ? s.locationRun.text : null)),
      /* 'Keep only one DISCOVER ALL EXPERIENCES action after the sequence' —
         so actions inside a story must be zero beyond the story link itself. */
      actionsInStories: stories.reduce((n, s) => n + s.actions.length, 0),
      filledActionsInStories: stories.reduce(
        (n, s) => n + s.actions.filter((a) => a.kind === 'filled').length,
        0,
      ),
      goldActionsInStories: stories.reduce(
        (n, s) => n + s.actions.filter((a) => a.goldFill).length,
        0,
      ),
      tailActions: tail ? tail.querySelectorAll('a, button').length : 0,
      priceHits: stories.reduce((n, s) => n + s.priceHits.length, 0),
    },
    viewport: { w: window.innerWidth, h: window.innerHeight },
  };
`);

/**
 * The journey gallery.
 *
 * Scoped to `[data-home-section="itineraries"]` and keyed by `data-journey`.
 * The badge measurement is the part that has no equivalent anywhere else: the
 * flat radius of the corner wash against the ink extent of the type it exists to
 * cover, which is `ChapterMosaic`'s `overflowPx` in a second component.
 */
const JOURNEYS_PROBE = new Function(`
  ${sequenceProbeSource}

  const wrapper = document.querySelector('[data-home-section="itineraries"]');
  if (!wrapper) return null;
  const frames = framesOf(wrapper);
  const gallery = wrapper.querySelector('[data-journey-gallery]');
  const gr = gallery.getBoundingClientRect();
  const gcs = getComputedStyle(gallery);

  const cards = [...gallery.querySelectorAll('li[data-journey]')].map((li, index) => {
    const r = li.getBoundingClientRect();
    const link = li.querySelector('a');
    const img = li.querySelector('img');
    const image = imageOf(img);
    const media = img ? img.parentElement : null;
    const mr = media ? media.getBoundingClientRect() : null;

    const badge = li.querySelector('[data-journey-duration]');
    const br = badge ? badge.getBoundingClientRect() : null;
    const badgeInk = badge ? inkOf(badge) : null;

    /* The scrim is the badge's sibling, and its geometry is written into a
       background-image string rather than a custom property — unlike
       ChapterMosaic, which sets --scrim-band. Parsing the resolved gradient is
       the only way to know the flat radius actually in effect. */
    const scrim = [...li.querySelectorAll('div[aria-hidden]')].find((d) =>
      getComputedStyle(d).backgroundImage.includes('gradient'),
    );
    const scrimImage = scrim ? getComputedStyle(scrim).backgroundImage : null;
    const stops = scrimImage ? (scrimImage.match(/(\\d+(?:\\.\\d+)?)px/g) || []).map(parseFloat) : [];
    /* radial-gradient(circle <extent>px at top left, C 0px, C <flat>px, ...):
       the first px is the circle's extent, the flat radius is the largest stop
       still at full alpha — which is the second distinct value in this
       component's declaration. Recorded as the whole list too, so a change to
       the gradient's shape does not silently reinterpret the number. */
    const flatRadius = stops.length > 2 ? stops[2] : null;
    const clearAt = stops.length ? Math.max(...stops) : null;

    const runs = runsIn(li);
    const bodyEl = li.querySelector('[data-journey-body]');
    const regionsEl = li.querySelector('[data-journey-regions]');
    const titleEl = li.querySelector('h3');
    /* The text-arrow action, which is a <span> inside the card link rather than
       an <a> — a link inside a link is invalid, so actionOf would not see it. */
    const arrowEl = [...li.querySelectorAll('span')].find((s) =>
      /explore journey/i.test(s.textContent),
    );

    return {
      index,
      id: li.getAttribute('data-journey'),
      box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
      area: Math.round(r.width * r.height),
      media: mr
        ? {
            box: { x: Math.round(mr.x), y: Math.round(mr.y), w: Math.round(mr.width), h: Math.round(mr.height) },
            area: Math.round(mr.width * mr.height),
            /* 'Generous image presence' as a number: how much of the card is
               photograph rather than type. */
            pctOfCard: r1((100 * mr.height) / r.height),
          }
        : null,
      image,
      imageShareOfCard: image && r.width * r.height ? r1((100 * image.area) / (r.width * r.height)) : null,
      imageScreenfuls: image ? +(image.area / (window.innerWidth * window.innerHeight)).toFixed(3) : null,
      badge: br
        ? {
            box: { x: Math.round(br.x), y: Math.round(br.y), w: Math.round(br.width), h: Math.round(br.height) },
            ink: badgeInk,
            /* Distance from the media box's top-left corner to the far corner
               of the badge's ink — the axis the radial actually measures along,
               which is neither the badge's width nor its height. */
            cornerReachPx: badgeInk && mr
              ? Math.round(Math.hypot(badgeInk.right - mr.x, badgeInk.bottom - mr.y))
              : null,
            runs: runsIn(badge),
          }
        : null,
      scrim: scrim
        ? {
            stops,
            flatRadius,
            clearAt,
            /* ⚠ Positive means the type reaches past the flat part of the wash
               and sits on the ramp — the failure ChapterMosaic's docblock
               records, in a component whose radius is a literal in a class
               string rather than a variable a gate can read. */
            overflowPx: badgeInk && mr && flatRadius
              ? Math.round(Math.hypot(badgeInk.right - mr.x, badgeInk.bottom - mr.y) - flatRadius)
              : null,
            backgroundImage: scrimImage,
          }
        : null,
      runs,
      runCount: runs.length,
      words: runs.reduce((n, run) => n + run.words, 0),
      /* 'Reduce visual density of metadata' — the type block under the
         photograph, measured by ink rather than by box. */
      copyInkHeight: (() => {
        const below = runs.filter((run) => run.ink && mr && run.ink.top >= mr.y + mr.height - 2);
        if (!below.length) return 0;
        return (
          Math.max(...below.map((run) => run.ink.bottom)) -
          Math.min(...below.map((run) => run.ink.top))
        );
      })(),
      linesBelowMedia: runs
        .filter((run) => run.ink && mr && run.ink.top >= mr.y + mr.height - 2)
        .reduce((n, run) => n + run.lines, 0),
      bodyRun: runOf(bodyEl, 'body'),
      regionsRun: runOf(regionsEl, 'regions'),
      titleRun: runOf(titleEl, 'title'),
      arrowRun: runOf(arrowEl, 'arrow'),
      decoration: link ? decorationOf(link) : null,
      focusRule: focusRuleOf(link),
      actions: [...li.querySelectorAll('a, button')].map(actionOf),
      priceHits: priceHitsIn(li),
    };
  });

  const headAction = wrapper.querySelector('h2')
    ? [...wrapper.querySelectorAll('a, button')].filter(
        (el) => !el.closest('li[data-journey]'),
      )
    : [];

  const imgAreas = cards.map((c) => (c.image ? c.image.area : 0));

  return {
    ...frames,
    gallery: {
      box: { x: Math.round(gr.x), y: Math.round(gr.y), w: Math.round(gr.width), h: Math.round(gr.height) },
      display: gcs.display,
      gridTemplateColumns: gcs.gridTemplateColumns,
      columns: gcs.gridTemplateColumns.split(/\\s+/).filter(Boolean).length,
      gap: gcs.rowGap + ' / ' + gcs.columnGap,
      rowGapPx: r1(parseFloat(gcs.rowGap)),
      columnGapPx: r1(parseFloat(gcs.columnGap)),
      heightVh: +(gr.height / window.innerHeight).toFixed(2),
      pctOfSection: r1((100 * gr.height) / frames.section.box.h),
    },
    cards,
    headActions: headAction.map(actionOf),
    composition: {
      cardCount: cards.length,
      imageAreaTotal: imgAreas.reduce((a, b) => a + b, 0),
      imageScreenfuls: +(
        imgAreas.reduce((a, b) => a + b, 0) /
        (window.innerWidth * window.innerHeight)
      ).toFixed(3),
      imageAreaPctOfSection: r1(
        (100 * imgAreas.reduce((a, b) => a + b, 0)) / (frames.section.box.w * frames.section.box.h),
      ),
      imageAspect: cards.map((c) => (c.image ? c.image.aspect : null)),
      /* 'Generous image presence' and 'reduce metadata density' are the same
         card read from its two ends, so both shares are recorded. */
      mediaPctOfCard: cards.map((c) => (c.media ? c.media.pctOfCard : null)),
      copyInkHeights: cards.map((c) => c.copyInkHeight),
      linesBelowMedia: cards.map((c) => c.linesBelowMedia),
      runsPerCard: cards.map((c) => c.runCount),
      wordsPerCard: cards.map((c) => c.words),
      /* The five the item names: duration, region, title, one sentence, arrow.
         Anything beyond them is an 'unnecessary label'. */
      hasDuration: cards.every((c) => c.badge && c.badge.runs.length > 0),
      hasRegions: cards.every((c) => Boolean(c.regionsRun)),
      hasTitle: cards.every((c) => Boolean(c.titleRun)),
      hasArrow: cards.every((c) => Boolean(c.arrowRun)),
      bodySentences: cards.map((c) => (c.bodyRun ? c.bodyRun.sentences : null)),
      bodyWords: cards.map((c) => (c.bodyRun ? c.bodyRun.words : null)),
      titles: cards.map((c) => (c.titleRun ? c.titleRun.text : null)),
      regions: cards.map((c) => (c.regionsRun ? c.regionsRun.text : null)),
      durations: cards.map((c) => (c.badge ? c.badge.runs.map((r) => r.text).join(' ') : null)),
      /* 'No repeated gold CTA pills' — the whole reason the classifier asks the
         narrower question. */
      filledActionsInCards: cards.reduce(
        (n, c) => n + c.actions.filter((a) => a.kind === 'filled').length,
        0,
      ),
      goldActionsInCards: cards.reduce(
        (n, c) => n + c.actions.filter((a) => a.goldFill).length,
        0,
      ),
      /* Decision Z. */
      priceHits: cards.reduce((n, c) => n + c.priceHits.length, 0),
      priceSamples: cards.flatMap((c) => c.priceHits),
      /* 'Preserve sufficient whitespace between journeys' — the measured gap,
         which at three columns is the column gap and at one is the row gap. */
      measuredColumnGaps: cards
        .slice(1)
        .map((c, i) =>
          c.box.y === cards[i].box.y ? Math.round(c.box.x - (cards[i].box.x + cards[i].box.w)) : null,
        )
        .filter((v) => v !== null),
      measuredRowGaps: cards
        .slice(1)
        .map((c, i) =>
          c.box.y !== cards[i].box.y ? Math.round(c.box.y - (cards[i].box.y + cards[i].box.h)) : null,
        )
        .filter((v) => v !== null),
      badgeOverflowPx: cards.map((c) => (c.scrim ? c.scrim.overflowPx : null)),
      distinctCardWidths: distinct(cards.map((c) => c.box.w)),
      distinctCardHeights: distinct(cards.map((c) => c.box.h)),
    },
    viewport: { w: window.innerWidth, h: window.innerHeight },
  };
`);

/* -------------------------------------------------------------------------- */

/**
 * Walk the page with **Tab** and record every stop inside the two moments.
 *
 * `el.focus()` would be simpler and would be wrong, for the reason
 * `measure-mosaic.mjs`'s docblock records at length: `:focus-visible` is a
 * heuristic on the last input modality, so a programmatically focused link can
 * match `:focus` and not `:focus-visible`, and the ring the component declares
 * would never paint. `el.matches(':focus-visible')`, read while the element
 * holds focus, is the only number that settles it.
 *
 * ⚠ The reset is not `scrollTo(0, 0)`. Tab resumes from the *sequential focus
 * navigation starting point*, which any earlier `scrollIntoView` has already
 * moved — the bug that made the mosaic's first run report four missing rings.
 * `document.body.focus()` cannot fix it either: `body` is not focusable, so the
 * call is a no-op. Focusing the root with a temporary `tabindex` does move the
 * starting point, and it survives the attribute's removal.
 */
async function tabWalk(page) {
  const found = { experiences: {}, itineraries: {} };
  const trail = [];

  await page.evaluate(() => {
    window.scrollTo(0, 0);
    const root = document.documentElement;
    root.setAttribute('tabindex', '-1');
    root.focus();
    root.removeAttribute('tabindex');
  });

  for (let i = 0; i < 220; i += 1) {
    await page.keyboard.press('Tab');
    const stop = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body || el === document.documentElement) return null;
      const cs = getComputedStyle(el);
      const story = el.closest('li[data-experience]');
      const card = el.closest('li[data-journey]');
      const r = el.getBoundingClientRect();
      return {
        tag: el.tagName.toLowerCase(),
        label: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 40),
        experience: story ? story.getAttribute('data-experience') : null,
        journey: card ? card.getAttribute('data-journey') : null,
        focusVisible: el.matches(':focus-visible'),
        outline: `${cs.outlineWidth} ${cs.outlineStyle} ${cs.outlineColor}`,
        outlineWidth: cs.outlineWidth,
        outlineOffset: cs.outlineOffset,
        box: { w: Math.round(r.width), h: Math.round(r.height) },
      };
    });
    if (!stop) break;
    trail.push({
      index: i + 1,
      tag: stop.tag,
      label: stop.label,
      experience: stop.experience,
      journey: stop.journey,
    });
    if (stop.experience && !found.experiences[stop.experience]) {
      found.experiences[stop.experience] = { ...stop, tabIndex: i + 1 };
    }
    if (stop.journey && !found.itineraries[stop.journey]) {
      found.itineraries[stop.journey] = { ...stop, tabIndex: i + 1 };
    }
    /* Both moments are behind us once a journey card has been reached and the
       walk has left it — no reason to tab through the footer. */
    if (Object.keys(found.itineraries).length >= 3) break;
  }
  return { found, stops: trail.length, trail };
}

/**
 * Sample an element's ground from **rendered pixels**, with its own type hidden.
 *
 * The same sampler `measure-mosaic.mjs` uses, pointed at the journey badge. Two
 * numbers come back and the second is the one this phase needs:
 *
 *   - `p5` — the 5th-percentile contrast ratio against white, computed the way
 *     `scripts/lib/contrast-probe.mjs` does it, so it is comparable with what
 *     `verify-contrast` reports. The pass/fail number.
 *   - `meanLum` — mean luminance of the band. Three cards can all pass and still
 *     not match; the *spread* across the three is what "one set" means, and
 *     nothing else on the page measures it.
 */
async function sampleBand(page, locator) {
  if (!(await locator.count())) return null;

  await locator.first().evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForTimeout(150);
  const box = await locator.first().boundingBox();
  if (!box || box.width < 4 || box.height < 4) return null;

  const vp = page.viewportSize();
  const clip = {
    x: Math.max(0, Math.round(box.x)),
    y: Math.max(0, Math.round(box.y)),
    width: Math.round(Math.min(box.width, vp.width - Math.max(0, box.x))),
    height: Math.round(Math.min(box.height, vp.height - Math.max(0, box.y))),
  };
  if (clip.width < 4 || clip.height < 4) return null;

  /* Hide the sampled element's own ink, not its box: a screenshot of a run that
     is still painted measures the glyphs against themselves. */
  await locator.first().evaluate((el) => {
    if (el.children.length) for (const kid of el.children) kid.style.visibility = 'hidden';
    else el.style.visibility = 'hidden';
  });
  const shot = await page.screenshot({ clip, animations: 'disabled' });
  await locator.first().evaluate((el) => {
    if (el.children.length) for (const kid of el.children) kid.style.visibility = '';
    else el.style.visibility = '';
  });

  const { data, info } = await sharp(shot).raw().toBuffer({ resolveWithObject: true });
  const ratios = [];
  let lumSum = 0;
  let n = 0;
  for (let i = 0; i < data.length; i += info.channels) {
    const g = lum(data[i], data[i + 1], data[i + 2]);
    lumSum += g;
    n += 1;
    /* White type, alpha 1 — `text-white`, which is what the badge is. */
    ratios.push(1.05 / (g + 0.05));
  }
  ratios.sort((a, b) => a - b);
  return {
    p5: +ratios[Math.floor(ratios.length * 0.05)].toFixed(2),
    worst: +ratios[0].toFixed(2),
    best: +ratios[ratios.length - 1].toFixed(2),
    meanLum: +(lumSum / n).toFixed(4),
    pixels: n,
    band: clip,
  };
}

const spread = (values) => {
  const nums = values.filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (!nums.length) return null;
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
  return {
    min: +min.toFixed(3),
    max: +max.toFixed(3),
    mean: +mean.toFixed(3),
    range: +(max - min).toFixed(3),
    /* Range over mean — scale-free, so a luminance spread and a ratio spread
       can be compared with each other. */
    rangePctOfMean: mean ? +((100 * (max - min)) / mean).toFixed(1) : null,
  };
};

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

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const record = { measuredAt: new Date().toISOString(), widths: {} };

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

        /* Every photograph on the page has to be decoded before any of it is
           measured, and this is **not** the scroll-then-poll warm-up the other
           five instruments use. That one does not work, and it fails quietly.

           ⚠ Measured: scrolling the page in 0.8-screen steps at 60ms and then
           returning to the top leaves **ten images incomplete** at every width —
           `lion-at-ruaha`, `mafia-8`, all three journey photographs,
           `kilimanjaro-ascent`, the three trust logos and the footer mark. Every
           one is `loading="lazy"` and every one is out of viewport at the moment
           the poll runs. Chromium starts a lazy fetch only near the viewport, the
           60ms step is too short for it to finish before the scroll moves on, and
           `scrollTo(0, 0)` then parks the page where those images are far out of
           range — so the poll waits its **full 30 seconds** for loads the browser
           is not going to make, at four widths, and gives up.

           What that costs, precisely, because most of it costs nothing:

           - **Geometry is unaffected.** Every box here comes from
             `getBoundingClientRect()`, and every photograph on this page sits in
             a CSS-aspect-locked container, so the rects are right whether or not
             the image has decoded. The moment ranking, the splits, the shares
             and the budgets were never in doubt.
           - **`naturalWidth`/`naturalHeight` read 0**, so `coverWindow` cannot
             resolve and the JPEG crops silently do not write. That is the visible
             symptom: two crops on disk out of the eleven expected.
           - **The pixel samples were fine**, and it is worth saying why rather
             than assuming: `sampleBand` scrolls its target into view and waits
             150ms before shooting, which is enough. The three journey bands come
             back at 11.13 / 13.55 / 12.38 with three distinct mean luminances —
             a placeholder `bg-ink` would have given one value three times, and a
             much higher one.

           Forcing `loading = 'eager'` starts every fetch immediately regardless
           of viewport, which is what the warm-up was trying to achieve by
           scrolling. It changes no layout: `loading` is a fetch hint, not a
           style. The scroll still runs first — `Hero`'s slides and anything
           driven by an IntersectionObserver need it — and the poll now exits in
           well under a second instead of timing out. */
        await page.evaluate(async () => {
          const step = window.innerHeight * 0.8;
          for (let y = 0; y < document.body.scrollHeight; y += step) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 60));
          }
          window.scrollTo(0, 0);
        });
        await page.evaluate(async () => {
          const imgs = [...document.querySelectorAll('img')];
          for (const img of imgs) img.loading = 'eager';
          const deadline = Date.now() + 30_000;
          while (imgs.some((i) => !i.complete) && Date.now() < deadline) {
            await new Promise((r) => setTimeout(r, 100));
          }
          /* Named rather than counted, so a genuine load failure — a 404, a
             corrupt file — is still visible instead of being absorbed by the
             fix for a timing problem. */
          return imgs
            .filter((i) => !i.complete || !i.naturalWidth)
            .map((i) => (i.currentSrc || i.src).split('/').pop());
        }).then((stalled) => {
          if (stalled.length) {
            console.warn(`  ⚠ ${vp.width}px: ${stalled.length} image(s) never decoded: ${stalled.join(', ')}`);
          }
        });
        await page.evaluate(() => document.fonts.ready.then(() => true)).catch(() => {});
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(300);

        const moments = await page.evaluate(MOMENTS_PROBE, MOMENTS);
        const experiences = await page.evaluate(EXPERIENCES_PROBE);
        const journeys = await page.evaluate(JOURNEYS_PROBE);

        /* The two rankings Phase 4 established as the gate's denominator. They
           disagree, and the disagreement is the finding: a moment can be tall
           and empty or short and photographic. */
        const byPhoto = Object.entries(moments)
          .sort((a, b) => b[1].imageArea - a[1].imageArea)
          .map(([k], i) => ({ rank: i + 1, moment: k, imageArea: moments[k].imageArea }));
        const byHeight = Object.entries(moments)
          .sort((a, b) => b[1].height - a[1].height)
          .map(([k], i) => ({ rank: i + 1, moment: k, height: moments[k].height }));

        /* Crops, so the windows can be looked at rather than only read — the
           instrument property that made Phase 2's W10 undeniable. */
        for (const story of experiences?.stories ?? []) {
          await writeCrop(story.image, path.join(OUT_DIR, `seq-exp-${story.id}-${vp.width}.jpg`));
        }
        for (const card of journeys?.cards ?? []) {
          await writeCrop(card.image, path.join(OUT_DIR, `seq-journey-${card.id}-${vp.width}.jpg`));
        }

        /* ⚠ **Before** the pixel sampler. `sampleBand` scrolls each badge into
           view, which moves the sequential focus navigation starting point past
           both moments and makes the walk start in `reasons`. See `tabWalk`. */
        const focus = await tabWalk(page);

        /* The badge band, per card, then the spread — the "one set" question
           `verify-contrast` does not ask. */
        for (const card of journeys?.cards ?? []) {
          card.bandSample = await sampleBand(
            page,
            page.locator(`li[data-journey="${card.id}"] [data-over-media="journey"]`),
          );
        }
        if (journeys) {
          journeys.contrastCompatibility = {
            p5: spread(journeys.cards.map((c) => c.bandSample?.p5)),
            meanLum: spread(journeys.cards.map((c) => c.bandSample?.meanLum)),
            /* `derive-scrim.mjs` holds 12px white type over a photograph to
               9.22 (`read-over-photo`). The badge's second line is exactly that
               run, and the numeral is larger and lighter-weight so it clears by
               more — which is why the floor is checked against the band rather
               than against the numeral. */
            floor: 9.22,
            failures: journeys.cards
              .filter((c) => c.bandSample && c.bandSample.p5 < 9.22)
              .map((c) => ({ id: c.id, file: c.image?.file, p5: c.bandSample.p5 })),
            perCard: Object.fromEntries(
              journeys.cards.map((c) => [
                c.id,
                { file: c.image?.file, p5: c.bandSample?.p5, meanLum: c.bandSample?.meanLum },
              ]),
            ),
          };
        }

        /* Element screenshots, header removed for the duration. `display: none`
           and not `visibility: hidden` — findings §8.7.

           ⚠ `blur()` first: the Tab walk leaves focus on the last item it
           reached, and a section capture taken straight after shows that item
           wearing its ring — real, but not the state a composition capture is
           evidence for. The focused capture below is where the ring belongs. */
        await page.evaluate(() => {
          document.activeElement?.blur?.();
          const h = document.querySelector('header');
          if (h) h.style.display = 'none';
        });
        for (const name of ['experiences', 'itineraries']) {
          await page
            .locator(`[data-home-section="${name}"]`)
            .screenshot({ path: path.join(OUT_DIR, `seq-${name}-${vp.width}.png`) })
            .catch(() => {});
        }
        await page.evaluate(() => {
          const h = document.querySelector('header');
          if (h) h.style.display = '';
        });

        /* One focused item per moment, captured — the only evidence that
           answers "visible keyboard focus" the way a human checks it. */
        await page.evaluate(() => {
          window.scrollTo(0, 0);
          const root = document.documentElement;
          root.setAttribute('tabindex', '-1');
          root.focus();
          root.removeAttribute('tabindex');
        });
        for (const [attr, want] of [
          ['data-experience', experiences?.stories?.[0]?.id],
          ['data-journey', journeys?.cards?.[0]?.id],
        ]) {
          if (!want) continue;
          for (let i = 0; i < 220; i += 1) {
            await page.keyboard.press('Tab');
            const at = await page.evaluate(
              (a) => document.activeElement?.closest(`li[${a}]`)?.getAttribute(a) ?? null,
              attr,
            );
            if (at === want) break;
          }
          await page
            .locator(`li[${attr}="${want}"]`)
            .screenshot({ path: path.join(OUT_DIR, `seq-focus-${want}-${vp.width}.png`) })
            .catch(() => {});
        }

        await page.close();
        record.widths[vp.width] = {
          label: vp.label,
          viewport: vp,
          moments,
          byPhoto,
          byHeight,
          experiences,
          journeys,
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
    const e = w.experiences;
    const j = w.journeys;
    console.log(`\n=== ${width}px (${w.label}) ===`);
    if (e) {
      const c = e.composition;
      console.log(
        `  EXPERIENCES  section ${e.section.box.h}px ${e.section.heightVh}vh` +
          `  content ${e.container.contentWidth}px (${e.container.contentWidthPctOfViewport}% of vw)` +
          `  head ${e.headBlock?.box.h ?? '-'}px  seq ${e.sequence.box.h}px (${e.sequence.pctOfSection}%)`,
      );
      console.log(
        `    photo ${c.imageAreaTotal.toLocaleString()}px^2  ${c.imageScreenfuls} screenfuls` +
          `  splits ${c.splits.join(' / ')}  sides ${c.splitSides.join(' / ')}` +
          `  distinct fig w/h ${c.distinctFigureWidths}/${c.distinctFigureHeights}  areas ${c.distinctImageAreas}`,
      );
      console.log(
        `    anchor ${c.anchorId} largest=${c.anchorIsLargest} vs next ${c.anchorVsNextLargest}x` +
          `  body sentences ${c.bodySentences.join('/')}  words ${c.bodyWords.join('/')}` +
          `  runs/story ${c.runsPerStory.join('/')}`,
      );
      console.log(
        `    actions in stories ${c.actionsInStories} (filled ${c.filledActionsInStories}, gold ${c.goldActionsInStories})` +
          `  tail ${c.tailActions} at +${e.tail?.gapBelowLastStory ?? '-'}px` +
          `  gaps ${e.sequence.measuredGaps.join('/')}px  price ${c.priceHits}`,
      );
    }
    if (j) {
      const c = j.composition;
      console.log(
        `  JOURNEYS     section ${j.section.box.h}px ${j.section.heightVh}vh` +
          `  content ${j.container.contentWidth}px (${j.container.contentWidthPctOfViewport}% of vw)` +
          `  gallery ${j.gallery.box.h}px ${j.gallery.columns} cols  gap ${j.gallery.gap}`,
      );
      console.log(
        `    photo ${c.imageAreaTotal.toLocaleString()}px^2  ${c.imageScreenfuls} screenfuls` +
          `  aspect ${c.imageAspect.join('/')}  media%card ${c.mediaPctOfCard.join('/')}` +
          `  copy ink ${c.copyInkHeights.join('/')}px  lines ${c.linesBelowMedia.join('/')}`,
      );
      console.log(
        `    runs/card ${c.runsPerCard.join('/')}  words ${c.wordsPerCard.join('/')}` +
          `  body sentences ${c.bodySentences.join('/')}` +
          `  gold in cards ${c.goldActionsInCards} (filled ${c.filledActionsInCards})  price ${c.priceHits}`,
      );
      console.log(
        `    badge overflow ${c.badgeOverflowPx.join('/')}px  band p5 ${
          j.contrastCompatibility?.p5
            ? `${j.contrastCompatibility.p5.min}-${j.contrastCompatibility.p5.max} (spread ${j.contrastCompatibility.p5.rangePctOfMean}%)`
            : '-'
        }  gaps col ${c.measuredColumnGaps.join('/')} row ${c.measuredRowGaps.join('/')}`,
      );
    }
    const fx = w.focus?.found ?? {};
    const ring = (o) =>
      Object.entries(o)
        .map(([k, v]) => `${k}:${v.focusVisible ? v.outlineWidth : 'NO-RING'}`)
        .join(' ');
    console.log(`  FOCUS  ${w.focus?.stops ?? 0} stops  ${ring(fx.experiences ?? {})}  ${ring(fx.itineraries ?? {})}`);
    console.log(
      `  RANK by photo: ${w.byPhoto
        .slice(0, 6)
        .map((r) => `${r.rank}.${r.moment}`)
        .join('  ')}`,
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
