#!/usr/bin/env node
/**
 * Phase 4 instrument for the Final Premium Polish plan — the **destination
 * mosaic** (`destinations`, "Four Tanzanias").
 *
 * ## Why a fifth instrument
 *
 * Phase 4's checklist asks twelve questions, and the four instruments already in
 * `scripts/` answer three of them between them. The nine that have no
 * measurement today are the reason this file exists:
 *
 *   - **"Increase the mosaic's total desktop footprint approximately 35-50%."**
 *     A percentage needs a denominator, and `measure-baseline.mjs` records the
 *     *section* height — which is the grid plus the heading block plus
 *     `SECTION_PADDING`. Growing the photographs by 40% and growing the section
 *     by 40% are different changes, and only one of them is what the item asks
 *     for. Both are recorded here, separately, alongside the **gallery** box
 *     (the `ul`) and the summed **tile area**, which is the number the eye reads
 *     as "footprint".
 *   - **"Preserve one asymmetric composition" / "Keep The North as the dominant
 *     tile" / "Do not use four equal cards."** Three items, one measurement:
 *     the four tile rects. `verify-homepage-journey` already asserts four
 *     distinct areas with The North at least half again the largest of the
 *     others, so the *pass* is known; what is not recorded anywhere is the
 *     margin — how close the arrangement sits to the equal-cards failure, and
 *     what it does at each width. Distinct widths, heights and areas are each
 *     counted separately, because the three-tile arrangement decision X reverted
 *     shared a column and made width useless as a measure (`ChapterMosaic`'s own
 *     docblock records this).
 *   - **"Overlay only: chapter number; region name" / "no paragraph
 *     descriptions" / "no yellow buttons inside tiles."** Three items about what
 *     is *inside* a tile. Measured as the tile's full text-run inventory plus
 *     every action classified by **computed fill**, the way the baseline and
 *     `measure-editorial.mjs` both do it — not by reading the JSX.
 *   - **"Ensure all four photographs have compatible contrast treatment."**
 *     ⚠ This is not the question `verify-contrast` answers. That gate asks
 *     whether each tile *passes* its floor; this item asks whether the four look
 *     like one set. A tile at 14:1 and a tile at 9.3:1 both pass and do not
 *     match. So the scrim band of each tile is sampled from **rendered pixels**
 *     with its own type hidden, and the reported number is the *spread* across
 *     the four: p5 ratio, mean luminance, and min/max of each.
 *   - **"Ensure every tile has visible keyboard focus."** Reached by **Tab**,
 *     not by `el.focus()`. `:focus-visible` is a heuristic on the last input
 *     modality, so a programmatic focus can leave the ring unpainted and the
 *     computed style would still report the rule as matching. The walk records
 *     the real `matches(':focus-visible')` and the computed outline at the
 *     moment the tile holds focus, plus a screenshot of the focused tile.
 *   - **"On mobile, preserve hierarchy rather than simply stacking four
 *     identical full-width cards."** The same four rects at 390, with the
 *     distinctness counts — and this is where Phase 0's **W5** lives: the moment
 *     swells to 1678px at 768, 65% taller than at 1440.
 *
 * ## The gate needs a definition, so it gets one
 *
 * *"The mosaic must be one of the three strongest visual moments on the page."*
 * "Strongest" is not a measurement, so this instrument records the one thing
 * that makes a moment visual on this page — **photographic mass** — for every
 * moment, and ranks them. Two rankings, because they disagree and the
 * disagreement is informative: total rendered image area (px^2, and as
 * screen-fulls), and rendered height. A moment can be tall and empty (`trust` is
 * 100px and 48% padding, W6) or short and photographic.
 *
 * The ranking is evidence, not a verdict. Phase 4's judgement is made against
 * these numbers.
 *
 * ## Why it does not shoot `fullPage`
 *
 * Same reason as `measure-editorial.mjs`: Playwright scrolls to stitch a
 * `fullPage` capture, which latches `SiteHeader`'s state and composites the bar
 * part-way down the image — the artefact Phase 1 read as a layout defect
 * (findings §7.3). Element screenshots throughout, with the fixed header at
 * `display: none` for the duration — and `visibility: hidden` is **not** an
 * alternative, which Phase 3 established by trying it (findings §8.7).
 *
 * It asserts nothing.
 *
 * Usage:  node scripts/measure-mosaic.mjs   (run `npm run build` first)
 *
 * ⚠ Run it alone — same WSL2/chromium constraint as the other four instruments.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { withServer } from './lib/server.mjs';

const PORT = 3245;
const OUT_DIR = path.resolve('.planning/2026-08-31-Final-Premium-Polish/assets');

/** `--out <name>` writes `<name>.json` instead of `mosaic.json`, for a before/after pair. */
const OUT_NAME = (() => {
  const i = process.argv.indexOf('--out');
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : 'mosaic';
})();

/**
 * The four plan widths, at the same heights `measure-hero.mjs` and
 * `measure-editorial.mjs` use, so a `heightVh` here is comparable with one
 * there. 768 is load-bearing for this phase specifically: it is the width W5
 * measured the 1678px swell at, and it sits one pixel below the `tablet`
 * breakpoint (769px) — the mosaic is on `gap-3`, not `gap-4`, at exactly this
 * width.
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

const pct = (n, d) => (d ? +((100 * n) / d).toFixed(1) : 0);

const srgb = (v) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const lum = (r, g, b) => 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b);

/**
 * Resolve `object-fit: cover` to the source rect the container shows.
 *
 * The third copy of this resolver in `scripts/`, and deliberately so — see
 * `measure-editorial.mjs`, which says why: each instrument is evidence for a
 * different phase, and an edit made for one must not silently move another's
 * recorded numbers. Four tiles at four widths is sixteen crops, which is the
 * first case in this build where a shared helper would pay; it still does not
 * pay enough to put Phase 2's and Phase 3's records at risk.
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
    sharePct: pct((cw / scale) * (ch / scale), nw * nh),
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
 * The whole-page moment inventory — the gate's denominator.
 *
 * Every `data-home-section`, its box, and the photographic mass inside it. An
 * `img` is counted by its **rendered** box, because that is the area of screen
 * it occupies; a decorative background-image is not counted at all, which is
 * correct for this page — every photograph on it is an `img`, and the two
 * gradients that are not (`Hero`'s scrim, the chapter scrims) are not
 * photographs.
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
           four would report 4x the photograph the reader sees, so the visible
           one is flagged and the totals below use `visible` only. */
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
      /* Screen-fulls of photograph: area over one viewport. The unit the eye
         uses — "this moment is most of a screen of picture". */
      imageScreenfuls: +(total / (window.innerWidth * window.innerHeight)).toFixed(2),
      imageShareOfMoment: pctIn(total, r.width * r.height),
    };
  }
  return out;

  function pctIn(n, d) {
    return d ? +((100 * n) / d).toFixed(1) : 0;
  }
};

/**
 * The mosaic itself.
 *
 * Everything below is scoped to `[data-home-section="destinations"]`, and the
 * tile inventory is keyed by `data-chapter` — the attribute `ChapterMosaic`
 * already renders — rather than by DOM order, so a composition change that
 * reorders the slots does not silently rename the tiles in the record.
 */
const MOSAIC_PROBE = () => {
  const r1 = (n) => +n.toFixed(1);

  const rgba = (s) => {
    const m = s.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[,\s/]+/).filter(Boolean).map(parseFloat);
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
          : `${cs.borderTopWidth} ${cs.borderStyle} ${cs.borderTopColor}`,
      radius: cs.borderRadius === '0px' ? null : cs.borderRadius,
      shadow: cs.boxShadow === 'none' ? null : cs.boxShadow,
      display: cs.display,
    };
  };

  /* Ink extents from a Range, not the box — same reason as
     `measure-editorial.mjs`: a block's box carries its line-box leading. */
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

  const runOf = (el, role) => {
    if (!el) return null;
    const cs = getComputedStyle(el);
    const ink = inkOf(el);
    const text = el.textContent.trim().replace(/\s+/g, ' ');
    return {
      role,
      tag: el.tagName.toLowerCase(),
      text: text.length > 80 ? `${text.slice(0, 77)}...` : text,
      words: text.split(/\s+/).filter(Boolean).length,
      fontPx: r1(parseFloat(cs.fontSize)),
      lineHeightPx: r1(parseFloat(cs.lineHeight)),
      weight: cs.fontWeight,
      family: cs.fontFamily.split(',')[0].replace(/["']/g, ''),
      color: cs.color,
      transform: cs.textTransform,
      letterSpacing: cs.letterSpacing,
      lines: ink?.lines ?? 0,
      inkWidth: ink ? ink.right - ink.left : 0,
      ink,
    };
  };

  const actionOf = (el) => {
    const cs = getComputedStyle(el);
    const bg = rgba(cs.backgroundColor);
    const r = el.getBoundingClientRect();
    return {
      label: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 60),
      tag: el.tagName.toLowerCase(),
      href: el.getAttribute('href'),
      background: cs.backgroundColor,
      color: cs.color,
      fontPx: r1(parseFloat(cs.fontSize)),
      box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
      /* Classified by computed fill, not by a `variant` string — the rule the
         baseline, the hero instrument and the editorial instrument all share.
         "No yellow buttons inside tiles" is a question about what the browser
         paints. */
      kind: bg && bg.a > 0.05 ? 'filled' : cs.borderTopWidth !== '0px' ? 'outlined' : 'text-arrow',
      /* ⚠ `filled` is not the answer to the item, and the first run of this
         instrument reported "filled actions 4" on a mosaic that has no button
         in it at all. The tile's own `<a>` carries `bg-ink` — the placeholder
         ground the photograph loads over — so it computes as filled while
         painting nothing the reader sees. The item says **yellow**, so the
         classifier gets a second, narrower question: is this fill the gold
         token? Anything within a small distance of `#C79A3B` counts, which
         tolerates an opacity modifier without admitting a dark ground. */
      goldFill: Boolean(
        bg &&
          bg.a > 0.05 &&
          Math.abs(bg.r - 199) < 40 &&
          Math.abs(bg.g - 154) < 40 &&
          Math.abs(bg.b - 59) < 40,
      ),
    };
  };

  const wrapper = document.querySelector('[data-home-section="destinations"]');
  const section = wrapper.querySelector('section') ?? wrapper;
  const sr = section.getBoundingClientRect();
  const scs = getComputedStyle(section);

  const gallery = section.querySelector('[data-chapter-gallery]');
  const gr = gallery.getBoundingClientRect();
  const gcs = getComputedStyle(gallery);

  /* The heading block — the part of the moment that is *not* the gallery. The
     "footprint" item needs the two separated: `SECTION_PADDING` and a 760px
     heading block are a fixed cost the photographs do not pay for. */
  const headBlock = section.querySelector('h2')?.closest('div');
  const hr = headBlock?.getBoundingClientRect();

  const container = gallery.parentElement;
  const ccs = getComputedStyle(container);
  const cr = container.getBoundingClientRect();

  const tiles = [...gallery.querySelectorAll('li[data-chapter]')].map((li, index) => {
    const r = li.getBoundingClientRect();
    const link = li.querySelector('a');
    const lcs = link ? getComputedStyle(link) : null;
    const img = li.querySelector('img');
    const ir = img?.getBoundingClientRect();
    const ics = img ? getComputedStyle(img) : null;

    const overlay = li.querySelector('[data-over-media]');
    const or_ = overlay?.getBoundingClientRect();
    const ocs = overlay ? getComputedStyle(overlay) : null;

    /* The scrim is a sibling of the overlay, and its band is a custom property
       the component sets per breakpoint. Reading the *resolved* value is the
       only way to know which of the two numbers (95 / 130) is in effect —
       `ChapterMosaic`'s docblock says these live in two files that have to move
       together, and this records which one the page is actually on. */
    const scrim = [...li.querySelectorAll('div[aria-hidden]')].find((d) =>
      getComputedStyle(d).backgroundImage.includes('gradient'),
    );
    const scs2 = scrim ? getComputedStyle(scrim) : null;

    /* Every text run in the tile, not only the two that are expected. "Overlay
       only: chapter number, region name" is a claim about the *absence* of
       everything else, so the probe enumerates rather than looks up. */
    const textRuns = [...li.querySelectorAll('p, h1, h2, h3, h4, h5, h6, span, li')]
      .filter((el) => el.textContent.trim() && !el.querySelector('p,h1,h2,h3,h4,h5,h6'))
      .map((el, i) => runOf(el, `${el.tagName.toLowerCase()}-${i}`));

    return {
      index,
      id: li.getAttribute('data-chapter'),
      className: li.className,
      box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
      area: Math.round(r.width * r.height),
      aspect: +(r.width / r.height).toFixed(3),
      gridColumn: lcs ? getComputedStyle(li).gridColumn : null,
      gridRow: getComputedStyle(li).gridRow,
      decoration: link ? decorationOf(link) : null,
      /* The declared ring, read off the rule. Whether it *paints* is the Tab
         walk's job, below — a computed `outline-width` on an unfocused element
         reports the base state, not the focus state. */
      focusRule: lcs
        ? {
            outlineWidth: lcs.outlineWidth,
            outlineStyle: lcs.outlineStyle,
            outlineColor: lcs.outlineColor,
            outlineOffset: lcs.outlineOffset,
          }
        : null,
      image: img
        ? {
            src: img.getAttribute('src'),
            file: (img.currentSrc || img.src).split('/').pop().split('?')[0],
            alt: img.getAttribute('alt'),
            natural: { w: img.naturalWidth, h: img.naturalHeight },
            rendered: { w: Math.round(ir.width), h: Math.round(ir.height) },
            objectFit: ics.objectFit,
            objectPosition: ics.objectPosition,
            sizes: img.getAttribute('sizes'),
            loading: img.getAttribute('loading'),
            complete: img.complete,
          }
        : null,
      overlay: overlay
        ? {
            box: { x: Math.round(or_.x), y: Math.round(or_.y), w: Math.round(or_.width), h: Math.round(or_.height) },
            padding: `${ocs.paddingTop} ${ocs.paddingRight} ${ocs.paddingBottom} ${ocs.paddingLeft}`,
            heightPctOfTile: r1((100 * or_.height) / r.height),
          }
        : null,
      scrim: scrim
        ? {
            band: scs2.getPropertyValue('--scrim-band').trim(),
            /* Height of the tile the flat part of the ramp covers, as a share —
               the percentage-vs-pixel correction the docblock records. */
            bandPctOfTile: r1(
              (100 * parseFloat(scs2.getPropertyValue('--scrim-band'))) / r.height,
            ),
            clearAtPctOfTile: r1(
              (100 * parseFloat(scs2.getPropertyValue('--scrim-band')) * 2.3) / r.height,
            ),
            /* ⚠ The comparison the component's own docblock never makes: the
               flat band is a **fixed pixel value** (95 below `nav`, 130 at it)
               and the overlay it exists to cover is **type**, which is not
               fixed — it steps at `nav` and again at `wide`, where
               `html { font-size: 120% }` scales both the runs and the padding.
               A positive `overflowPx` is type sitting in the ramp, or above it,
               rather than on the solid part. */
            overlayHeight: or_ ? Math.round(or_.height) : null,
            overflowPx: or_
              ? Math.round(or_.height - parseFloat(scs2.getPropertyValue('--scrim-band')))
              : null,
          }
        : null,
      textRuns: textRuns.filter(Boolean),
      actions: [...li.querySelectorAll('a, button')].map(actionOf),
    };
  });

  const areas = tiles.map((t) => t.area);
  const sorted = [...areas].sort((a, b) => b - a);
  const north = tiles.find((t) => t.id === 'north');

  return {
    section: {
      box: { x: Math.round(sr.x), y: Math.round(sr.y), w: Math.round(sr.width), h: Math.round(sr.height) },
      heightVh: +(sr.height / window.innerHeight).toFixed(2),
      ground: scs.backgroundColor,
      padTop: r1(parseFloat(scs.paddingTop)),
      padBottom: r1(parseFloat(scs.paddingBottom)),
      decoration: decorationOf(section),
      pageGround,
    },
    container: {
      box: { x: Math.round(cr.x), y: Math.round(cr.y), w: Math.round(cr.width), h: Math.round(cr.height) },
      contentWidth: Math.round(cr.width - parseFloat(ccs.paddingLeft) - parseFloat(ccs.paddingRight)),
      maxWidth: ccs.maxWidth,
      padding: `${ccs.paddingTop} ${ccs.paddingRight} ${ccs.paddingBottom} ${ccs.paddingLeft}`,
    },
    headBlock: hr
      ? {
          box: { x: Math.round(hr.x), y: Math.round(hr.y), w: Math.round(hr.width), h: Math.round(hr.height) },
          maxWidth: getComputedStyle(headBlock).maxWidth,
          runs: [
            runOf(headBlock.querySelector('p'), 'eyebrow'),
            runOf(headBlock.querySelector('h2'), 'heading'),
          ].filter(Boolean),
        }
      : null,
    gallery: {
      box: { x: Math.round(gr.x), y: Math.round(gr.y), w: Math.round(gr.width), h: Math.round(gr.height) },
      display: gcs.display,
      gridTemplateColumns: gcs.gridTemplateColumns,
      gridTemplateRows: gcs.gridTemplateRows,
      gap: `${gcs.rowGap} / ${gcs.columnGap}`,
      height: gcs.height,
      /* The gallery against the section, and the section against the page:
         "footprint" has three plausible denominators and the item does not say
         which, so all three are recorded. */
      pctOfSection: r1((100 * gr.height) / sr.height),
      heightVh: +(gr.height / window.innerHeight).toFixed(2),
    },
    tiles,
    /* The four composition items, as derived numbers rather than as a verdict. */
    composition: {
      tileAreaTotal: areas.reduce((a, b) => a + b, 0),
      /* Photograph, as a share of the moment and of a screen — the "footprint"
         the eye reads. Excludes the heading block and the section padding. */
      tileAreaPctOfSection: r1((100 * areas.reduce((a, b) => a + b, 0)) / (sr.width * sr.height)),
      tileAreaScreenfuls: +(
        areas.reduce((a, b) => a + b, 0) /
        (window.innerWidth * window.innerHeight)
      ).toFixed(2),
      areasSorted: sorted,
      /* `verify-homepage-journey` asserts >= 1.5. Recording the actual margin
         is the point: it says how much room a resize has before the gate
         that already guards this property starts failing. */
      northVsNextLargest: north && sorted[1] ? +(north.area / sorted[1]).toFixed(2) : null,
      northVsSmallest: north && sorted[3] ? +(north.area / sorted[3]).toFixed(2) : null,
      northIsLargest: north ? north.area === sorted[0] : false,
      /* Three counts, not one. The reverted three-tile arrangement had four
         distinct areas and only three distinct widths, which is why area is the
         property the journey gate asserts — see `ChapterMosaic`'s docblock. */
      distinctWidths: [...new Set(tiles.map((t) => t.box.w))].length,
      distinctHeights: [...new Set(tiles.map((t) => t.box.h))].length,
      distinctAreas: [...new Set(areas)].length,
      /* "Four equal cards", as the one number that would prove it: the spread
         of the areas around their own mean. 0 is four identical tiles. */
      areaSpreadPct: r1(
        (100 * (sorted[0] - sorted[3])) / (areas.reduce((a, b) => a + b, 0) / areas.length),
      ),
      /* Every text run in every tile, summed — the "overlay only" item. Two per
         tile is the approved shape. */
      runsPerTile: tiles.map((t) => t.textRuns.length),
      wordsPerTile: tiles.map((t) => t.textRuns.reduce((n, r) => n + r.words, 0)),
      filledActionsInTiles: tiles.reduce(
        (n, t) => n + t.actions.filter((a) => a.kind === 'filled').length,
        0,
      ),
      /* The number the item actually asks for. See `actionOf`. */
      goldActionsInTiles: tiles.reduce(
        (n, t) => n + t.actions.filter((a) => a.goldFill).length,
        0,
      ),
      paragraphsBeyondLabel: tiles.reduce(
        (n, t) => n + Math.max(0, t.textRuns.filter((r) => r.tag === 'p').length - 1),
        0,
      ),
    },
    viewport: { w: window.innerWidth, h: window.innerHeight },
  };
};

/* -------------------------------------------------------------------------- */

/**
 * Walk the page with **Tab** and record every stop, so the four tiles' focus
 * state is the one a keyboard user actually gets.
 *
 * `el.focus()` would be simpler and would be wrong: `:focus-visible` is a
 * heuristic on the last input modality, so a programmatically focused link can
 * match `:focus` and not `:focus-visible`, and the ring the component declares
 * under `focus-visible:` would never paint. The one number that settles it is
 * `el.matches(':focus-visible')`, read while the element holds focus.
 */
async function tabWalk(page, wantIds) {
  const found = {};
  const trail = [];

  /* ⚠ Resetting the walk to the top of the document is not `scrollTo(0, 0)`,
     and the first run of this instrument reported all four tiles as having **no
     focus ring** because of it. Tab does not resume from the top of the page;
     it resumes from the *sequential focus navigation starting point*, which the
     earlier `scrollIntoView` calls had already moved past the mosaic. The walk
     began in `experiences` — the moment directly after it — recorded fourteen
     stops to the end of the footer, and reported a defect that does not exist.
     A missing focus ring and a walk that never reached the element are the same
     output, which is the property that made it worth a docblock.

     `document.body.focus()` cannot fix it: `body` is not focusable, so the call
     is a no-op and the starting point does not move. Focusing the root element
     with a temporary `tabindex` does move it, and the first Tab from there is
     the first focusable element in the document. The attribute is removed on
     the next line; the starting point survives it. */
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    const root = document.documentElement;
    root.setAttribute('tabindex', '-1');
    root.focus();
    root.removeAttribute('tabindex');
  });

  for (let i = 0; i < 160 && Object.keys(found).length < wantIds.length; i += 1) {
    await page.keyboard.press('Tab');
    const stop = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body || el === document.documentElement) return null;
      const cs = getComputedStyle(el);
      const tile = el.closest('li[data-chapter]');
      const r = el.getBoundingClientRect();
      return {
        tag: el.tagName.toLowerCase(),
        label: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 40),
        chapter: tile ? tile.getAttribute('data-chapter') : null,
        focusVisible: el.matches(':focus-visible'),
        outline: `${cs.outlineWidth} ${cs.outlineStyle} ${cs.outlineColor}`,
        outlineWidth: cs.outlineWidth,
        outlineStyle: cs.outlineStyle,
        outlineColor: cs.outlineColor,
        outlineOffset: cs.outlineOffset,
        box: { w: Math.round(r.width), h: Math.round(r.height) },
      };
    });
    if (!stop) break;
    trail.push({ index: i + 1, tag: stop.tag, label: stop.label, chapter: stop.chapter });
    if (stop.chapter && !found[stop.chapter]) found[stop.chapter] = { ...stop, tabIndex: i + 1 };
  }
  return { found, stops: trail.length, trail };
}

/**
 * Sample the scrim band of one tile from **rendered pixels**, with the tile's
 * own type hidden — the ground the chapter label and the region name sit on.
 *
 * The band is the overlay's own box, which is where the type is; it is a subset
 * of the flat part of the gradient at every width by construction (the overlay
 * is 80px/113px tall and `--scrim-band` is 95px/130px), so this measures the
 * region that actually matters rather than the whole tile.
 *
 * Two numbers come back, and the *second* is the one this phase needs:
 *
 *   - `p5` — the 5th-percentile contrast ratio against white, computed exactly
 *     the way `scripts/lib/contrast-probe.mjs` does it, so it is comparable
 *     with what `verify-contrast` reports. This is the pass/fail number.
 *   - `meanLum` — the mean luminance of the band. Four tiles can all pass and
 *     still not match; the *spread* of this across the four is what "compatible
 *     contrast treatment" means, and nothing else on the page measures it.
 */
async function sampleBand(page, tileId, selector = '[data-over-media]') {
  const overlay = page.locator(`li[data-chapter="${tileId}"] ${selector}`);
  if (!(await overlay.count())) return null;

  await overlay.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForTimeout(150);
  const box = await overlay.boundingBox();
  if (!box || box.width < 4 || box.height < 4) return null;

  const vp = page.viewportSize();
  const clip = {
    x: Math.max(0, Math.round(box.x)),
    y: Math.max(0, Math.round(box.y)),
    width: Math.round(Math.min(box.width, vp.width - Math.max(0, box.x))),
    height: Math.round(Math.min(box.height, vp.height - Math.max(0, box.y))),
  };
  if (clip.width < 4 || clip.height < 4) return null;

  /* Hide the sampled element's own ink, not its box: an element screenshot of
     a run that is still painted measures the glyphs against themselves. For the
     overlay that means its children; for a leaf run it means the run itself. */
  await overlay.evaluate((el) => {
    if (el.children.length) for (const kid of el.children) kid.style.visibility = 'hidden';
    else el.style.visibility = 'hidden';
  });
  const shot = await page.screenshot({ clip, animations: 'disabled' });
  await overlay.evaluate((el) => {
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
    /* White type, alpha 1 — `text-white`, which is what both runs are. */
    ratios.push((1.05) / (g + 0.05));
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
  const nums = values.filter((v) => typeof v === 'number');
  if (!nums.length) return null;
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
  return {
    min: +min.toFixed(3),
    max: +max.toFixed(3),
    mean: +mean.toFixed(3),
    range: +(max - min).toFixed(3),
    /* Range over mean — the scale-free number, so a luminance spread and a
       ratio spread can be compared with each other. */
    rangePctOfMean: mean ? +((100 * (max - min)) / mean).toFixed(1) : null,
  };
};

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
           measured — the moment ranking sums rendered image areas across all
           eleven moments, and an undecoded `img` reports its container. Scroll
           the whole page once, then poll every image's own `complete`. */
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
          const deadline = Date.now() + 30_000;
          while (imgs.some((i) => !i.complete) && Date.now() < deadline) {
            await new Promise((r) => setTimeout(r, 100));
          }
        });
        await page.evaluate(() => document.fonts.ready.then(() => true)).catch(() => {});
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(300);

        const moments = await page.evaluate(MOMENTS_PROBE, MOMENTS);
        const mosaic = await page.evaluate(MOSAIC_PROBE);

        /* Rank every moment two ways. They disagree, and the disagreement is
           the finding: `trust` is 100px and 48% padding (W6), `hero` is one
           screen of photograph. */
        const byPhoto = Object.entries(moments)
          .sort((a, b) => b[1].imageArea - a[1].imageArea)
          .map(([k], i) => ({ rank: i + 1, moment: k, imageArea: moments[k].imageArea }));
        const byHeight = Object.entries(moments)
          .sort((a, b) => b[1].height - a[1].height)
          .map(([k], i) => ({ rank: i + 1, moment: k, height: moments[k].height }));

        /* Crops, so the sixteen tile windows can be looked at rather than only
           read — the instrument property that made Phase 2's W10 undeniable. */
        for (const tile of mosaic.tiles) {
          const img = tile.image;
          if (!img || img.objectFit !== 'cover') continue;
          const [px, py] = positionFractions(img.objectPosition);
          const cover = coverWindow({
            nw: img.natural.w,
            nh: img.natural.h,
            cw: img.rendered.w,
            ch: img.rendered.h,
            px,
            py,
          });
          img.cover = cover;
          const w = cover.window;
          const left = Math.max(0, w.x);
          const top = Math.max(0, w.y);
          await sharp(path.resolve('public', img.src.replace(/^\//, '')))
            .extract({
              left,
              top,
              width: Math.min(img.natural.w - left, w.w),
              height: Math.min(img.natural.h - top, w.h),
            })
            .toFile(path.join(OUT_DIR, `mosaic-crop-${tile.id}-${vp.width}.jpg`))
            .catch((e) => {
              img.cropError = e.message;
            });
        }

        /* ⚠ **Before** the pixel samplers, and the order is load-bearing:
           `sampleBand` scrolls each overlay into view, which moves the
           sequential focus navigation starting point past the mosaic and makes
           the Tab walk start in the next moment. See `tabWalk`. */
        mosaic.focus = await tabWalk(
          page,
          mosaic.tiles.map((t) => t.id),
        );

        /* Contrast, per tile, from rendered pixels — then the spread, which is
           the number the "compatible treatment" item is about. */
        for (const tile of mosaic.tiles) {
          tile.bandSample = await sampleBand(page, tile.id);
          /* The two runs sampled separately, because they answer to different
             floors and sit in different parts of the band. `derive-scrim.mjs`
             holds the 12px `CHAPTER 0N` to **9.22** (`read-over-photo`) and the
             region name to the 3:1 display floor once it is >= 40px — and the
             label is the run at the **top** of the overlay, which is the end
             that leaves the flat band first. Averaging the whole overlay hides
             exactly that. */
          tile.labelSample = await sampleBand(page, tile.id, '[data-over-media] > p');
          tile.nameSample = await sampleBand(page, tile.id, '[data-over-media] > h3');
        }
        mosaic.contrastCompatibility = {
          p5: spread(mosaic.tiles.map((t) => t.bandSample?.p5)),
          meanLum: spread(mosaic.tiles.map((t) => t.bandSample?.meanLum)),
          labelP5: spread(mosaic.tiles.map((t) => t.labelSample?.p5)),
          nameP5: spread(mosaic.tiles.map((t) => t.nameSample?.p5)),
          /* The floors `derive-scrim.mjs` derives against, restated here so the
             record carries the comparison and not only the numbers. */
          floors: { label: 9.22, name: 3 },
          labelFailures: mosaic.tiles
            .filter((t) => t.labelSample && t.labelSample.p5 < 9.22)
            .map((t) => ({ id: t.id, file: t.image?.file, p5: t.labelSample.p5 })),
          perTile: Object.fromEntries(
            mosaic.tiles.map((t) => [
              t.id,
              {
                file: t.image?.file,
                p5: t.bandSample?.p5,
                labelP5: t.labelSample?.p5,
                nameP5: t.nameSample?.p5,
                meanLum: t.bandSample?.meanLum,
              },
            ]),
          ),
        };

        /* Element screenshots, header removed for the duration. `display: none`
           and not `visibility: hidden` — findings §8.7.

           ⚠ `blur()` first. The Tab walk above leaves focus on the last tile it
           reached, and an element screenshot taken straight after it shows that
           tile wearing its focus ring — which is real, but it is not the state
           the section capture is evidence *for*, and reading a composition off a
           frame with one tile outlined invites the wrong conclusion about the
           arrangement. The focused capture below is where the ring belongs. */
        await page.evaluate(() => {
          document.activeElement?.blur?.();
          const h = document.querySelector('header');
          if (h) h.style.display = 'none';
        });
        await page
          .locator('[data-home-section="destinations"]')
          .screenshot({ path: path.join(OUT_DIR, `mosaic-${vp.width}.png`) })
          .catch(() => {});
        await page.evaluate(() => {
          const h = document.querySelector('header');
          if (h) h.style.display = '';
        });

        /* One focused tile, captured — the only evidence that answers "visible
           keyboard focus" as a human would check it. The North, because it is
           the tile whose ring has the most photograph to be visible against. */
        await page.evaluate(() => {
          window.scrollTo(0, 0);
          const root = document.documentElement;
          root.setAttribute('tabindex', '-1');
          root.focus();
          root.removeAttribute('tabindex');
        });
        for (let i = 0; i < 160; i += 1) {
          await page.keyboard.press('Tab');
          const at = await page.evaluate(
            () => document.activeElement?.closest('li[data-chapter]')?.getAttribute('data-chapter') ?? null,
          );
          if (at === 'north') break;
        }
        await page
          .locator('li[data-chapter="north"]')
          .screenshot({ path: path.join(OUT_DIR, `mosaic-focus-north-${vp.width}.png`) })
          .catch(() => {});

        await page.close();
        record.widths[vp.width] = { label: vp.label, viewport: vp, moments, byPhoto, byHeight, mosaic };
      }
    } finally {
      await browser.close();
    }
  });

  const jsonPath = path.join(OUT_DIR, `${OUT_NAME}.json`);
  writeFileSync(jsonPath, `${JSON.stringify(record, null, 2)}\n`);
  console.log(`wrote ${jsonPath}`);

  for (const [width, w] of Object.entries(record.widths)) {
    const m = w.mosaic;
    console.log(`\n=== ${width}px (${w.label}) ===`);
    console.log(
      `  section ${m.section.box.h}px  ${m.section.heightVh}vh  pad ${m.section.padTop}/${m.section.padBottom}` +
        `  head ${m.headBlock?.box.h ?? '-'}px  gallery ${m.gallery.box.h}px (${m.gallery.pctOfSection}% of section)`,
    );
    console.log(
      `  grid  cols ${m.gallery.gridTemplateColumns}  rows ${m.gallery.gridTemplateRows}  gap ${m.gallery.gap}`,
    );
    for (const t of m.tiles) {
      console.log(
        `    ${String(t.id).padEnd(6)} ${String(t.box.w).padStart(4)}x${String(t.box.h).padStart(4)}` +
          `  area ${String(t.area).padStart(7)}  ar ${t.aspect}` +
          `  scrim ${t.scrim?.band ?? '-'} (${t.scrim?.bandPctOfTile ?? '-'}% of tile)` +
          `  runs ${t.textRuns.length}  actions ${t.actions.map((a) => a.kind).join(',')}`,
      );
      if (t.image?.cover) {
        console.log(
          `           ${t.image.file}  ${t.image.natural.w}x${t.image.natural.h} -> window ` +
            `${t.image.cover.window.w}x${t.image.cover.window.h} @(${t.image.cover.window.x},${t.image.cover.window.y})` +
            `  ${t.image.cover.sharePct}% of frame`,
        );
      }
      if (t.bandSample) {
        console.log(
          `           band p5 ${t.bandSample.p5}  worst ${t.bandSample.worst}  meanLum ${t.bandSample.meanLum}`,
        );
      }
    }
    const c = m.composition;
    console.log(
      `  composition  north/next ${c.northVsNextLargest}x  north/smallest ${c.northVsSmallest}x` +
        `  distinct w/h/area ${c.distinctWidths}/${c.distinctHeights}/${c.distinctAreas}` +
        `  spread ${c.areaSpreadPct}%  tileArea ${c.tileAreaScreenfuls} screenfuls`,
    );
    console.log(
      `  overlay      runs/tile ${c.runsPerTile.join(',')}  words/tile ${c.wordsPerTile.join(',')}` +
        `  gold actions ${c.goldActionsInTiles} (filled ${c.filledActionsInTiles})` +
        `  extra paragraphs ${c.paragraphsBeyondLabel}`,
    );
    console.log(
      `  scrim band   ${m.tiles.map((t) => `${t.id}:${t.scrim?.overlayHeight}/${parseFloat(t.scrim?.band ?? 0)}` +
        `${t.scrim?.overflowPx > 0 ? ` OVER+${t.scrim.overflowPx}` : ''}`).join('  ')}`,
    );
    const cc = m.contrastCompatibility;
    console.log(
      `  contrast     band p5 ${cc.p5?.min}-${cc.p5?.max} (range ${cc.p5?.rangePctOfMean}% of mean)` +
        `  meanLum ${cc.meanLum?.min}-${cc.meanLum?.max} (range ${cc.meanLum?.rangePctOfMean}% of mean)`,
    );
    console.log(
      `  label 12px   p5 ${cc.labelP5?.min}-${cc.labelP5?.max} vs floor ${cc.floors.label}` +
        `${cc.labelFailures.length ? `  ⛔ BELOW: ${cc.labelFailures.map((f) => `${f.id} ${f.p5}`).join(', ')}` : '  ok'}`,
    );
    console.log(
      `  region name  p5 ${cc.nameP5?.min}-${cc.nameP5?.max} vs floor ${cc.floors.name}`,
    );
    for (const [id, f] of Object.entries(m.focus.found)) {
      console.log(
        `  focus ${id.padEnd(6)} tab#${String(f.tabIndex).padStart(3)}  focus-visible ${f.focusVisible}` +
          `  outline ${f.outline}  offset ${f.outlineOffset}`,
      );
    }
    const missing = m.tiles.map((t) => t.id).filter((id) => !m.focus.found[id]);
    if (missing.length) console.log(`  focus MISSING: ${missing.join(', ')}`);
    console.log(
      `  rank by photo: ${w.byPhoto.slice(0, 5).map((r) => `${r.rank}.${r.moment}`).join('  ')}`,
    );
    console.log(
      `  rank by height: ${w.byHeight.slice(0, 5).map((r) => `${r.rank}.${r.moment}`).join('  ')}`,
    );
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
