#!/usr/bin/env node
/**
 * Phase 7 instrument for the Final Premium Polish plan — the three **wide-screen
 * composition** corrections: `beyond-iconic` (7A), `destinations` (7B) and
 * `experiences` (7C).
 *
 * ## Why an eighth instrument
 *
 * Every earlier instrument in this series measures a moment against a target
 * that is a property *of that moment* — a type size, a scrim alpha, a share of
 * the viewport. Phase 7's three defects are all the same *class* of fault and
 * none of them is a property of one moment:
 *
 *   - 7A asks whether a photograph's left edge resolves to the **viewport**
 *     rather than to an inner container. That is a comparison between an
 *     element's box and `innerWidth`, which nothing in `scripts/` records.
 *   - 7B asks whether a composition **stops expanding** as the screen grows.
 *     That is a derivative across widths, not a value at one width, and it is
 *     the reason W11 survived four phases: every gate ran at 1440, where the
 *     defect is exactly invisible by construction (see below).
 *   - 7C asks whether an introduction belongs to a **section** or to a
 *     **column**. That is a comparison between two sibling boxes' x-origins,
 *     and a DOM structure check cannot answer it — the intro can be a sibling
 *     of the story list in the markup and still be constrained to story 1's
 *     measure on screen, which is precisely what "feels constrained to the
 *     content structure used by the first experience" describes.
 *
 * So the record this file writes is an **x-origin census**: for every moment on
 * the page, the left and right edges of its container, its heading block, its
 * first photograph and its copy, all in viewport coordinates, at all four plan
 * widths. Three of the phase's gates are read straight off that table, and the
 * fourth — "no section gains a card-like wrapper" — is the four box properties
 * `measure-purpose.mjs` established for the same prohibition in 6A.
 *
 * ## W11 is invisible at 1440 by construction, and that is why this measures four widths
 *
 * `max-w-[1280px] px-[5%]` and `w-[90%]` are the **same expression** below
 * 1280px, because a percentage padding resolves against the containing block.
 * Above it they diverge and the old rule runs backwards: the cap freezes the box
 * while the padding keeps resolving against a growing viewport, so content
 * *narrows* as the screen widens — 1136px at 1440, 1100px at 1800.
 *
 * The corollary is the methodological one. A single-width gate at 1440 cannot
 * see W11 at all, and `verify-homepage-journey` has run at 1440 only for six
 * phases. This instrument's central column is therefore **contentWidth as a
 * share of the viewport at 1440 vs 1800**: a share that falls as the viewport
 * grows is the defect, whatever the absolute number is.
 *
 * ## What "bleeds to the left edge" is worth as a number
 *
 * `figure.left` in viewport coordinates, and nothing else — but recorded
 * alongside the **gutter census**, because 7A's gate is not "left === 0", it is
 * "no visible unused page gutter appears to the left of the photograph". Those
 * differ when a section has a transparent wrapper with padding: the figure can
 * start at 0 and still sit inside a box whose own background paints a band.
 * Both are recorded, plus the section's computed background, so the gate can be
 * read rather than inferred.
 *
 * ## The hero fingerprint, and why it is in a composition instrument
 *
 * Phase 7's guardrail freezes the hero, and its gate is "*shared layout/token
 * changes made for 7A-7C must be checked to ensure they do not unintentionally
 * modify the hero*". A freeze is only checkable against a **recorded** prior
 * state, so this file fingerprints the hero every run: the five copy strings,
 * both action labels, the photograph's file and resolved cover window, the
 * section's height, and the copy block's box. A before/after pair of these
 * records is the guardrail's evidence.
 *
 * ⚠ The fingerprint records what the hero **is**, not what any gate wishes it
 * were. `verify-homepage-contract` currently fails 1/20 because it pins
 * decision A's `Tanzania. The Whole Book.` while the module ships `Remarkable
 * Safaris`, and Phase 7's guardrail resolves that in the *gate's* favour being
 * wrong: the approved hero is `Remarkable Safaris`. This instrument asserts
 * nothing, so it takes no side; it just writes down the string.
 *
 * ## Inherited practice, carried rather than rediscovered
 *
 * The five fixes that each cost an earlier phase a run:
 *
 *   - the Tab walk runs **before** any pixel sampler (findings §9.1);
 *   - the action classifier asks *gold*, not *filled* (§9.1);
 *   - element screenshots with the header at `display: none`, never
 *     `visibility: hidden` (§8.7), and never `fullPage` (§7.3);
 *   - `blur()` before a composition capture;
 *   - and `loading = 'eager'` rather than the scroll-then-poll warm-up (§10.8),
 *     which is what actually decodes the ten lazy images. Every photograph this
 *     phase measures is one of them.
 *
 * It asserts nothing.
 *
 * Usage:  node scripts/measure-composition.mjs            (run `npm run build` first)
 *         node scripts/measure-composition.mjs --out composition-before
 *
 * ⚠ Run it alone — same WSL2/chromium constraint as the other seven instruments.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { withServer } from './lib/server.mjs';

const PORT = 3248;
const OUT_DIR = path.resolve('.planning/2026-08-31-Final-Premium-Polish/assets');

/** `--out <name>` writes `<name>.json`, for a before/after pair. */
const OUT_NAME = (() => {
  const i = process.argv.indexOf('--out');
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : 'composition';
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

/**
 * Resolve `object-fit: cover` to the source rect the container shows.
 *
 * The sixth copy of this resolver in `scripts/`, and deliberately so — see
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

/* -------------------------------------------------------------------------- */
/* Shared probe source                                                        */
/* -------------------------------------------------------------------------- */

/**
 * The helpers every section probe needs, as source text.
 *
 * `page.evaluate` serialises the function it is given, so a probe cannot close
 * over a helper defined beside it in this module. Same construction, and same
 * reasoning, as `measure-sequence.mjs`'s and `measure-purpose.mjs`'s.
 */
const HELPERS = `
  const r1 = (n) => +n.toFixed(1);
  const vw = window.innerWidth;

  /** A box in **viewport** coordinates, which is the only frame 7A's gate can be read in. */
  const box = (el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return {
      left: Math.round(r.left),
      right: Math.round(r.right),
      /* top and bottom are page coordinates, not viewport ones — the only
         numbers in this record that are, because the vertical questions
         ("clear breathing room below the intro") are about the distance between
         two blocks and the page scrolls between them.
         ⚠ No backticks anywhere in this string: HELPERS is a template literal,
         and one would end it. */
      top: Math.round(r.top + window.scrollY),
      bottom: Math.round(r.bottom + window.scrollY),
      width: Math.round(r.width),
      height: Math.round(r.height),
      /* The two numbers the wide-screen gates are actually about: how much of
         the screen the box occupies, and how much dead page is beside it. */
      widthPctVw: r1((100 * r.width) / vw),
      gutterLeft: Math.round(r.left),
      gutterRight: Math.round(vw - r.right),
    };
  };

  /**
   * The four properties that make a box a card, from 6A's prohibition probe.
   * "Do not introduce a background band, border, radius or card treatment" (7A)
   * and "No section gains a card-like wrapper" (whole-phase gate) are the same
   * question, so they get the same four answers.
   */
  const cardness = (el) => {
    if (!el) return null;
    const cs = getComputedStyle(el);
    return {
      background: cs.backgroundColor,
      backgroundImage: cs.backgroundImage === 'none' ? null : cs.backgroundImage.slice(0, 60),
      border: cs.borderTopWidth === '0px' && cs.borderLeftWidth === '0px' ? null : cs.border,
      radius: cs.borderRadius === '0px' ? null : cs.borderRadius,
      shadow: cs.boxShadow === 'none' ? null : cs.boxShadow,
      paddingLeft: cs.paddingLeft,
      paddingRight: cs.paddingRight,
      maxWidth: cs.maxWidth,
    };
  };

  /**
   * An action, classified by **gold specifically** rather than by "is it
   * filled" — the two-question classifier Phase 4 had to grow after a
   * transparent outline button and a gold pill both answered "filled: false".
   */
  const action = (el) => {
    const cs = getComputedStyle(el);
    const bg = cs.backgroundColor;
    const m = bg.match(/\\d+/g) || [];
    const [r, g, b, a] = [ +m[0], +m[1], +m[2], m[3] !== undefined ? +m[3] : 1 ];
    /* gold is #C78C00 = 199,140,0. Tolerance is generous: the question is
       "does this read as the gold pill", not "is it this hex". */
    const gold = a > 0.1 && Math.abs(r - 199) < 40 && Math.abs(g - 140) < 45 && b < 70;
    return {
      text: el.textContent.trim().replace(/\\s+/g, ' '),
      tag: el.tagName.toLowerCase(),
      href: el.getAttribute('href'),
      background: bg,
      filled: a > 0.1,
      gold,
      fontPx: r1(parseFloat(cs.fontSize)),
      box: box(el),
    };
  };

  const imageRecord = (img) => {
    if (!img) return null;
    const cs = getComputedStyle(img);
    const r = img.getBoundingClientRect();
    return {
      file: (img.currentSrc || img.src).split('/').pop().split('?')[0],
      natural: { w: img.naturalWidth, h: img.naturalHeight },
      rendered: { w: Math.round(r.width), h: Math.round(r.height) },
      area: Math.round(r.width * r.height),
      objectFit: cs.objectFit,
      objectPosition: cs.objectPosition,
      sizesAttr: img.getAttribute('sizes'),
      complete: img.complete && img.naturalWidth > 0,
      box: box(img),
    };
  };

  /** Prose measure in \`ch\`, which is the unit 7C's "55-75ch" item is written in. */
  const chWidth = (el) => {
    if (!el) return null;
    const cs = getComputedStyle(el);
    const probe = document.createElement('span');
    probe.textContent = '0';
    probe.style.cssText =
      'position:absolute;visibility:hidden;white-space:pre;font:' + cs.font;
    document.body.appendChild(probe);
    const zero = probe.getBoundingClientRect().width;
    probe.remove();
    const w = el.getBoundingClientRect().width;
    return zero ? r1(w / zero) : null;
  };

  /** Rendered ink rows — a line count that survives a reflow, from 6B. */
  const lineCount = (el) => {
    if (!el) return null;
    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = [...range.getClientRects()].filter((r) => r.height > 2 && r.width > 1);
    const tops = new Set(rects.map((r) => Math.round(r.top)));
    return tops.size;
  };
`;

/**
 * The whole-page moment inventory — the gate's denominator, byte-for-byte the
 * probe `measure-mosaic.mjs` established and the two instruments since carried.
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
      imageScreenfuls: +(total / (window.innerWidth * window.innerHeight)).toFixed(2),
      ground: getComputedStyle(el.querySelector('section') || el).backgroundColor,
    };
  }
  return out;
};

/**
 * **The central table.** Every moment's container, heading block, first
 * photograph and copy column, in viewport coordinates.
 *
 * This is what makes the three sub-phases one instrument rather than three. 7A
 * is a row of it (does `beyond-iconic`'s figure start at 0?), 7B is a column of
 * it (does `destinations`' container share fall between 1440 and 1800?), and 7C
 * is a comparison within one row (does `experiences`' heading start and end
 * where its story list does?). Reading three separate records to answer one
 * gate is the failure mode `measure-purpose.mjs` avoided by pairing 6A with 6B.
 *
 * "Container" is deliberately **derived, not selected**: the immediate child of
 * `<section>` that carries the width constraint. A selector list would go stale
 * the moment a component's wrapper changes, and a stale selector reports `null`
 * — which reads as "no constraint" rather than as "not found".
 */
const CENSUS_PROBE_BODY = `
  const out = {};
  for (const name of NAMES) {
    const moment = document.querySelector('[data-home-section="' + name + '"]');
    if (!moment) continue;
    const section = moment.querySelector('section') || moment;

    /* The width-bearing box: walk down from the section through single-child
       wrappers until the box stops being as wide as the section. That is the
       element carrying 'max-w' / 'w-[90%]' whatever it is called. */
    let container = section;
    for (let i = 0; i < 4; i += 1) {
      const kids = [...container.children].filter(
        (k) => getComputedStyle(k).display !== 'none',
      );
      if (kids.length !== 1) break;
      container = kids[0];
    }

    const heading = section.querySelector('h1, h2');
    const firstImg = [...section.querySelectorAll('img')].find(
      (i) => i.getBoundingClientRect().width > 40,
    );
    const eyebrow = section.querySelector('p.label-ui, [class*="label-ui"]');
    const bodyP = [...section.querySelectorAll('p')].find(
      (p) => !p.className.includes('label-ui') && p.textContent.trim().length > 40,
    );

    out[name] = {
      section: box(section),
      sectionCard: cardness(section),
      container: box(container),
      containerCard: cardness(container),
      containerIsSection: container === section,
      heading: heading ? { ...box(heading), text: heading.textContent.trim().replace(/\\s+/g, ' ').slice(0, 60), fontPx: r1(parseFloat(getComputedStyle(heading).fontSize)) } : null,
      headingBlock: heading && heading.parentElement !== section ? box(heading.parentElement) : null,
      eyebrow: eyebrow ? { ...box(eyebrow), text: eyebrow.textContent.trim() } : null,
      body: bodyP ? { ...box(bodyP), ch: chWidth(bodyP), lines: lineCount(bodyP) } : null,
      firstImage: imageRecord(firstImg),
      actions: [...section.querySelectorAll('a[class*="btn"], a[data-cta], button[data-cta], a[class*="uppercase"]')]
        .filter((a) => a.textContent.trim())
        .slice(0, 6)
        .map(action),
    };
  }
  return out;
`;

/** 7A — Beyond the Iconic. The bleed, as geometry rather than as a claim. */
const BEYOND_PROBE_BODY = `
  const moment = document.querySelector('[data-home-section="beyond-iconic"]');
  if (!moment) return null;
  const section = moment.querySelector('section') || moment;
  const grid = section.firstElementChild;
  const figure = section.querySelector('figure');
  const img = figure && figure.querySelector('img');
  /* The copy column is the grid child that is not the figure. */
  const copyCol = grid ? [...grid.children].find((c) => c !== figure) : null;
  const heading = section.querySelector('h2');
  const eyebrow = section.querySelector('[class*="label-ui"]');
  const paras = [...section.querySelectorAll('p')].filter(
    (p) => !p.className.includes('label-ui'),
  );

  const gs = grid ? getComputedStyle(grid) : null;

  return {
    section: box(section),
    sectionCard: cardness(section),
    grid: grid ? { ...box(grid), templateColumns: gs.gridTemplateColumns, display: gs.display, gap: gs.gap, alignItems: gs.alignItems, paddingLeft: gs.paddingLeft, paddingRight: gs.paddingRight, maxWidth: gs.maxWidth } : null,
    figure: figure ? { ...box(figure), card: cardness(figure), aspect: getComputedStyle(figure).aspectRatio } : null,
    image: imageRecord(img),
    /* 7A's gate, as two numbers rather than one: the figure's own left edge,
       and whether anything paints a band to the left of it. */
    bleed: figure
      ? {
          figureLeftPx: Math.round(figure.getBoundingClientRect().left),
          touchesViewportLeft: Math.round(figure.getBoundingClientRect().left) <= 1,
          figureShareVw: r1((100 * figure.getBoundingClientRect().width) / vw),
          inBand55to65: (() => {
            const s = (100 * figure.getBoundingClientRect().width) / vw;
            return s >= 55 && s <= 65;
          })(),
        }
      : null,
    /* ⚠ The **content** edges, not the border box.
       The copy column is a grid track that runs to the viewport edge with its
       gutter as padding, so its border box right edge is always the viewport
       width and comparing that to the site grid says nothing. The first run of
       this instrument reported a 36px delta at 1440 and a 100px delta at 1800
       from exactly that mistake — the numbers were the paddings, read as
       misalignment. What the gate is about is where the ink stops. */
    copy: copyCol
      ? (() => {
          const cs = getComputedStyle(copyCol);
          const r = copyCol.getBoundingClientRect();
          return {
            ...box(copyCol),
            paddingLeft: cs.paddingLeft,
            paddingRight: cs.paddingRight,
            contentLeft: Math.round(r.left + parseFloat(cs.paddingLeft)),
            contentRight: Math.round(r.right - parseFloat(cs.paddingRight)),
            order: cs.order,
          };
        })()
      : null,
    heading: heading ? { ...box(heading), text: heading.textContent.trim().replace(/\\s+/g, ' '), fontPx: r1(parseFloat(getComputedStyle(heading).fontSize)), lines: lineCount(heading) } : null,
    eyebrow: eyebrow ? eyebrow.textContent.trim() : null,
    bodyMeasure: paras.map((p) => ({ ch: chWidth(p), lines: lineCount(p), width: Math.round(p.getBoundingClientRect().width) })),
    /* Stacked or side-by-side, read off the render rather than off a breakpoint
       name — "below the editorial desktop breakpoint, stack: image first, copy
       second" is a statement about the rendered order. */
    stacked: figure && copyCol
      ? figure.getBoundingClientRect().bottom <= copyCol.getBoundingClientRect().top + 2
      : null,
    imageFirstInFlow: figure && copyCol
      ? figure.getBoundingClientRect().top <= copyCol.getBoundingClientRect().top
      : null,
    actions: [...section.querySelectorAll('a')].filter((a) => a.textContent.trim()).map(action),
  };
`;

/** 7B — Four Tanzanias. The wide-screen authority question, per tile. */
const MOSAIC_PROBE_BODY = `
  const moment = document.querySelector('[data-home-section="destinations"]');
  if (!moment) return null;
  const section = moment.querySelector('section') || moment;
  const container = section.firstElementChild;
  const gallery = section.querySelector('[data-chapter-gallery]');
  const headingBlock = container ? [...container.children].find((c) => c !== gallery) : null;
  const heading = section.querySelector('h2');
  const tiles = gallery ? [...gallery.querySelectorAll('[data-chapter]')] : [];

  const gcs = gallery ? getComputedStyle(gallery) : null;
  const tileBoxes = tiles.map((li) => {
    const r = li.getBoundingClientRect();
    const a = li.querySelector('a');
    const img = li.querySelector('img');
    const name = li.querySelector('h3');
    const num = li.querySelector('[class*="label-ui"]');
    const scrim = li.querySelector('[aria-hidden]');
    return {
      id: li.getAttribute('data-chapter'),
      name: name ? name.textContent.trim() : null,
      number: num ? num.textContent.trim() : null,
      ...box(li),
      area: Math.round(r.width * r.height),
      aspect: r.height ? r1(r.width / r.height) : null,
      /* The row a tile lands in, derived from its top edge rather than from the
         grid definition: "no tile drops, wraps or creates a visually broken
         third row" is a statement about where the tiles actually are. */
      rowTop: Math.round(r.top),
      image: imageRecord(img),
      scrimBackground: scrim ? getComputedStyle(scrim).backgroundImage.slice(0, 120) : null,
      nameFontPx: name ? r1(parseFloat(getComputedStyle(name).fontSize)) : null,
      href: a ? a.getAttribute('href') : null,
    };
  });

  const rows = [...new Set(tileBoxes.map((t) => t.rowTop))].sort((a, b) => a - b);
  const areas = tileBoxes.map((t) => t.area).sort((a, b) => b - a);

  return {
    section: box(section),
    container: box(container),
    containerCard: cardness(container),
    gallery: gallery ? { ...box(gallery), templateColumns: gcs.gridTemplateColumns, templateRows: gcs.gridTemplateRows, gap: gcs.gap, aspectRatio: gcs.aspectRatio } : null,
    headingBlock: headingBlock ? { ...box(headingBlock), maxWidth: getComputedStyle(headingBlock).maxWidth } : null,
    heading: heading ? { ...box(heading), text: heading.textContent.trim().replace(/\\s+/g, ' '), fontPx: r1(parseFloat(getComputedStyle(heading).fontSize)) } : null,
    /* 7B's "heading and mosaic share a coherent x-axis" gate, as one number. */
    xOriginDeltaPx: headingBlock && gallery
      ? Math.round(headingBlock.getBoundingClientRect().left - gallery.getBoundingClientRect().left)
      : null,
    tiles: tileBoxes,
    rows: rows.length,
    tilesPerRow: rows.map((y) => tileBoxes.filter((t) => t.rowTop === y).length),
    dominance: areas.length > 1 ? r1(areas[0] / areas[1]) : null,
    distinctAreas: new Set(tileBoxes.map((t) => t.area)).size,
    distinctWidths: new Set(tileBoxes.map((t) => t.width)).size,
  };
`;

/** 7C — Experiences. Whether the introduction belongs to the section or to story 1. */
const EXPERIENCES_PROBE_BODY = `
  const moment = document.querySelector('[data-home-section="experiences"]');
  if (!moment) return null;
  const section = moment.querySelector('section') || moment;
  const container = section.firstElementChild;
  const list = section.querySelector('[data-experience-sequence]');
  const tail = section.querySelector('[data-experience-tail]');
  const intro = container ? [...container.children].find((c) => c !== list && c !== tail) : null;
  const heading = section.querySelector('h2');
  const eyebrow = intro ? intro.querySelector('[class*="label-ui"]') : null;
  const introP = intro ? [...intro.querySelectorAll('p')].find((p) => !p.className.includes('label-ui')) : null;
  const stories = list ? [...list.querySelectorAll('[data-experience]')] : [];

  const storyBoxes = stories.map((li) => {
    const fig = li.querySelector('figure');
    const copy = li.querySelector('[data-experience-body]');
    const copyCol = copy ? copy.parentElement : null;
    const h3 = li.querySelector('h3');
    return {
      id: li.getAttribute('data-experience'),
      title: h3 ? h3.textContent.trim() : null,
      ...box(li),
      figure: fig ? { ...box(fig), image: imageRecord(fig.querySelector('img')) } : null,
      copy: copyCol ? { ...box(copyCol), ch: chWidth(copy), lines: lineCount(copy) } : null,
      figureSide: fig && copyCol
        ? (fig.getBoundingClientRect().left < copyCol.getBoundingClientRect().left ? 'left' : 'right')
        : null,
      splitPct: fig ? r1((100 * fig.getBoundingClientRect().width) / vw) : null,
    };
  });

  const story1 = storyBoxes[0] || null;

  return {
    section: box(section),
    container: box(container),
    intro: intro ? { ...box(intro), maxWidth: getComputedStyle(intro).maxWidth, card: cardness(intro) } : null,
    introIsSiblingOfList: !!(intro && list && intro.parentElement === list.parentElement),
    heading: heading ? { ...box(heading), text: heading.textContent.trim().replace(/\\s+/g, ' '), fontPx: r1(parseFloat(getComputedStyle(heading).fontSize)), lines: lineCount(heading) } : null,
    eyebrow: eyebrow ? { ...box(eyebrow), text: eyebrow.textContent.trim() } : null,
    introBody: introP ? { ...box(introP), ch: chWidth(introP), lines: lineCount(introP), text: introP.textContent.trim().slice(0, 90) } : null,
    /* 7C's gate, as three numbers.
       - spansContainer: does the intro wrapper reach both container edges?
       - headingWithinStory1Column: is the heading no wider than story 1's own
         first column? That is what "constrained to the content structure used
         by the first experience" *looks like* on screen, and it is true even
         when the DOM says the intro is a sibling of the list.
       - gapToStory1: the breathing room the first experience is asked for. */
    spansContainer: intro && container
      ? {
          leftDelta: Math.round(intro.getBoundingClientRect().left - container.getBoundingClientRect().left),
          rightDelta: Math.round(container.getBoundingClientRect().right - intro.getBoundingClientRect().right),
          widthPctOfContainer: r1((100 * intro.getBoundingClientRect().width) / container.getBoundingClientRect().width),
        }
      : null,
    headingWithinStory1Column: heading && story1 && story1.figure
      ? heading.getBoundingClientRect().width <= story1.figure.width + 2
      : null,
    /* ⚠ Measured from the introduction's **last ink**, not from its border box.
       The breathing room lives in the wrapper's own bottom padding, which is
       inside its box — so border-box-to-story-1 is 0 by construction at every
       width, whatever the padding is. The first run of this instrument reported
       exactly that: four zeroes, from a real 48px gap. */
    gapToStory1: intro && story1
      ? (() => {
          const last = [...intro.children].filter(
            (c) => getComputedStyle(c).display !== 'none',
          ).pop();
          const from = last ? last.getBoundingClientRect().bottom : intro.getBoundingClientRect().bottom;
          return Math.round(story1.top - (from + window.scrollY));
        })()
      : null,
    /* The comparison the gap is only meaningful against: the space between two
       stories. An intro sitting closer to story 1 than the stories sit to each
       other is the page saying, in spacing, that the intro belongs to story 1. */
    gapBetweenStories: storyBoxes.length > 1
      ? Math.round(storyBoxes[1].top - storyBoxes[0].bottom)
      : null,
    /* The two are recorded side by side because neither means anything alone:
       an introduction nearer to story 1 than the stories are to each other is
       the page saying, in spacing, that the introduction belongs to story 1.
       The comparison itself is derived on the Node side, where it can be. */
    list: list ? box(list) : null,
    tail: tail ? { ...box(tail), actions: [...tail.querySelectorAll('a')].map(action) } : null,
    stories: storyBoxes,
    /* The two properties the sequence has to keep while 7C moves the intro. */
    alternates: storyBoxes.length > 1
      ? storyBoxes.every((s, i) => i === 0 || s.figureSide !== storyBoxes[i - 1].figureSide)
      : null,
    distinctSplits: new Set(storyBoxes.map((s) => s.splitPct)).size,
  };
`;

/** The hero freeze fingerprint. See the docblock. */
const HERO_PROBE_BODY = `
  const moment = document.querySelector('[data-home-section="hero"]');
  if (!moment) return null;
  const section = moment.querySelector('section') || moment;
  const h1 = section.querySelector('h1');
  const img = [...section.querySelectorAll('img')].find((i) => i.getBoundingClientRect().width > 100);
  const eyebrow = section.querySelector('[class*="label-ui"]');
  const actions = [...section.querySelectorAll('a, button')].filter((a) => a.textContent.trim());
  const paras = [...section.querySelectorAll('p')].filter(
    (p) => !p.className.includes('label-ui') && p.textContent.trim(),
  );
  const copyBlock = h1 ? h1.parentElement : null;

  return {
    section: box(section),
    eyebrow: eyebrow ? eyebrow.textContent.trim() : null,
    headline: h1 ? h1.textContent.trim().replace(/\\s+/g, ' ') : null,
    headlineFontPx: h1 ? r1(parseFloat(getComputedStyle(h1).fontSize)) : null,
    headlineLines: h1 ? lineCount(h1) : null,
    supporting: paras.map((p) => p.textContent.trim().replace(/\\s+/g, ' ')),
    actions: actions.map(action),
    image: imageRecord(img),
    copyBlock: copyBlock ? box(copyBlock) : null,
  };
`;

/**
 * Horizontal overflow, which is a whole-phase gate item and the one failure
 * mode a bleed change can introduce without any other number moving.
 *
 * ⚠ `document.documentElement.scrollWidth` alone is not enough: a `100vw`
 * element on a page with a visible scrollbar overflows by the scrollbar's width
 * on desktop browsers and by nothing in a headless one. So the **offending
 * element** is named too — an overflow with no culprit is a measurement
 * artefact, and an overflow with one is a defect.
 */
const OVERFLOW_PROBE_BODY = `
  const de = document.documentElement;
  const over = de.scrollWidth - de.clientWidth;
  const culprits = [];
  if (over > 0) {
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0) continue;
      if (r.right > de.clientWidth + 1 || r.left < -1) {
        const moment = el.closest('[data-home-section]');
        culprits.push({
          tag: el.tagName.toLowerCase(),
          moment: moment ? moment.getAttribute('data-home-section') : null,
          cls: (el.className.baseVal ?? el.className ?? '').toString().slice(0, 70),
          left: Math.round(r.left),
          right: Math.round(r.right),
          over: Math.round(r.right - de.clientWidth),
        });
      }
      if (culprits.length >= 12) break;
    }
  }
  return { scrollWidth: de.scrollWidth, clientWidth: de.clientWidth, overflowPx: over, culprits };
`;

/**
 * The focus walk. Runs **before** any scrolling, because scrolling the page
 * moves the sequential focus navigation starting point and the walk then begins
 * wherever the viewport was left (findings §9.1).
 */
async function focusWalk(page) {
  const trail = [];
  for (let i = 0; i < 40; i += 1) {
    await page.keyboard.press('Tab');
    const stop = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const cs = getComputedStyle(el);
      const moment = el.closest('[data-home-section]');
      return {
        tag: el.tagName.toLowerCase(),
        moment: moment ? moment.getAttribute('data-home-section') : null,
        text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40),
        outlineWidth: cs.outlineWidth,
        outlineColor: cs.outlineColor,
        outlineStyle: cs.outlineStyle,
        visibleRing: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0,
      };
    });
    if (!stop) break;
    trail.push(stop);
    if (stop.moment === 'itineraries' || stop.moment === 'reasons') break;
  }
  return {
    stops: trail.length,
    destinations: trail.filter((s) => s.moment === 'destinations'),
    experiences: trail.filter((s) => s.moment === 'experiences'),
    beyondIconic: trail.filter((s) => s.moment === 'beyond-iconic'),
    ringsWithoutOutline: trail.filter((s) => !s.visibleRing).length,
  };
}

/**
 * Element screenshots, at `display: none` on the header — never
 * `visibility: hidden`, which leaves the box in flow and shifts everything the
 * shot is meant to show (§8.7) — and never `fullPage`, which re-lays-out a
 * `100vh` section (§7.3).
 */
async function shootMoment(page, name, file) {
  const el = await page.$(`[data-home-section="${name}"]`);
  if (!el) return false;
  await page.evaluate(() => {
    const h = document.querySelector('header');
    if (h) h.style.display = 'none';
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  });
  await page.waitForTimeout(120);
  await el.screenshot({ path: file }).catch(() => {});
  await page.evaluate(() => {
    const h = document.querySelector('header');
    if (h) h.style.display = '';
  });
  return true;
}

/**
 * A screenshot spanning *several* adjacent moments, clipped to their union.
 *
 * 9G asks for the "closing sequence" as one image, and the closing sequence is
 * two `data-home-section`s — the recognition strip and the final CTA. Shooting
 * them separately answers "is each one right" and not the question the plan
 * actually asks, which is whether they read as one ending and hand off to the
 * footer. Same two rules as `shootMoment`: the header is `display: none` so the
 * box leaves the flow, and this clips rather than using `fullPage`.
 */
async function shootRange(page, names, file) {
  await page.evaluate(() => {
    const h = document.querySelector('header');
    if (h) h.style.display = 'none';
  });
  await page.waitForTimeout(120);
  const clip = await page.evaluate((ns) => {
    const boxes = ns
      .map((n) => document.querySelector(`[data-home-section="${n}"]`))
      .filter(Boolean)
      .map((el) => el.getBoundingClientRect());
    if (!boxes.length) return null;
    const top = Math.min(...boxes.map((b) => b.top)) + window.scrollY;
    const bottom = Math.max(...boxes.map((b) => b.bottom)) + window.scrollY;
    return { x: 0, y: Math.round(top), width: document.documentElement.clientWidth, height: Math.round(bottom - top) };
  }, names);
  if (clip && clip.height > 0) {
    await page.screenshot({ path: file, clip, fullPage: true }).catch(() => {});
  }
  await page.evaluate(() => {
    const h = document.querySelector('header');
    if (h) h.style.display = '';
  });
  return Boolean(clip);
}

/* -------------------------------------------------------------------------- */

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

        /* The focus walk first — see `focusWalk`. */
        const focus = await focusWalk(page);
        await page.evaluate(() => {
          if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
          window.scrollTo(0, 0);
        });

        /* The Phase 5 warm-up, carried: the scroll for IntersectionObserver
           work, then `loading = 'eager'`, which is what actually decodes the ten
           lazy images the scroll-then-poll version never loaded (§10.8). Every
           photograph this phase measures is one of them. */
        await page.evaluate(async () => {
          const step = window.innerHeight * 0.8;
          for (let y = 0; y < document.body.scrollHeight; y += step) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 60));
          }
          window.scrollTo(0, 0);
        });
        const stalled = await page.evaluate(async () => {
          const imgs = [...document.querySelectorAll('img')];
          for (const img of imgs) img.loading = 'eager';
          const deadline = Date.now() + 30_000;
          while (imgs.some((i) => !i.complete) && Date.now() < deadline) {
            await new Promise((r) => setTimeout(r, 100));
          }
          return imgs.filter((i) => !i.complete || !i.naturalWidth).map((i) => (i.currentSrc || i.src).split('/').pop());
        });
        if (stalled.length) {
          console.warn(`  ⚠ ${vp.width}px: ${stalled.length} image(s) never decoded: ${stalled.join(', ')}`);
        }
        await page.evaluate(() => document.fonts.ready.then(() => true)).catch(() => {});
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(300);

        const evalWith = (bodySrc, arg) =>
          page.evaluate(new Function('NAMES', `${HELPERS}\n${bodySrc}`), arg);

        const moments = await page.evaluate(MOMENTS_PROBE, MOMENTS);
        const census = await evalWith(CENSUS_PROBE_BODY, MOMENTS);
        const beyond = await evalWith(BEYOND_PROBE_BODY, null);
        const mosaic = await evalWith(MOSAIC_PROBE_BODY, null);
        const experiences = await evalWith(EXPERIENCES_PROBE_BODY, null);
        const hero = await evalWith(HERO_PROBE_BODY, null);
        const overflow = await evalWith(OVERFLOW_PROBE_BODY, null);

        /* The cover window is resolved here rather than in the page, because the
           resolver is shared with five other instruments and must not fork. */
        const resolveCrop = (img) => {
          if (!img || !img.natural.w) return null;
          const [px, py] = (img.objectPosition || '50% 50%').split(/\s+/).map((v) => {
            if (v.endsWith('%')) return parseFloat(v) / 100;
            if (v === 'left' || v === 'top') return 0;
            if (v === 'right' || v === 'bottom') return 1;
            return 0.5;
          });
          return coverWindow({
            nw: img.natural.w,
            nh: img.natural.h,
            cw: img.rendered.w,
            ch: img.rendered.h,
            px: px ?? 0.5,
            py: py ?? 0.5,
          });
        };

        if (beyond?.image) beyond.image.crop = resolveCrop(beyond.image);
        if (hero?.image) hero.image.crop = resolveCrop(hero.image);
        for (const t of mosaic?.tiles ?? []) if (t.image) t.image.crop = resolveCrop(t.image);

        /* ⚠ This shot three moments for six phases, which was right while
           `beyond-iconic`, `destinations` and `experiences` were the three under
           repair. Phase 9 reviews the *whole* page, and a moment with no
           isolated shot is a moment reviewed only inside a 10,000px full-page
           image. 9G names seven; all seven are captured, plus the closing pair
           as one frame because "does the ending hand off to the footer" is not a
           question either half answers alone. */
        for (const name of [
          'hero',
          'manifesto',
          'beyond-iconic',
          'destinations',
          'experiences',
          'itineraries',
          'reasons',
          'travel-purpose',
        ]) {
          await shootMoment(page, name, path.join(OUT_DIR, `${OUT_NAME}-${name}-${vp.width}.png`));
        }
        await shootRange(page, ['trust', 'plan'], path.join(OUT_DIR, `${OUT_NAME}-closing-${vp.width}.png`));

        if (experiences) {
          experiences.introFartherThanStoryGap =
            experiences.gapToStory1 != null && experiences.gapBetweenStories != null
              ? experiences.gapToStory1 > experiences.gapBetweenStories
              : null;
        }

        record.widths[vp.width] = {
          label: vp.label,
          viewport: { w: vp.width, h: vp.height },
          moments,
          census,
          beyond,
          mosaic,
          experiences,
          hero,
          overflow,
          focus,
        };

        console.log(
          `${String(vp.width).padStart(4)}px  ` +
            `7A left=${beyond?.bleed?.figureLeftPx ?? '—'} share=${beyond?.bleed?.figureShareVw ?? '—'}%  ` +
            `7B container=${mosaic?.container?.width ?? '—'} (${mosaic?.container?.widthPctVw ?? '—'}% vw) rows=${mosaic?.rows ?? '—'}  ` +
            `7C intro=${experiences?.spansContainer?.widthPctOfContainer ?? '—'}% of container  ` +
            `overflow=${overflow?.overflowPx ?? '—'}`,
        );

        await page.close();
      }
    } finally {
      await browser.close();
    }
  });

  /* The cross-width derivative — the column no single-width gate can produce,
     and the one W11 hid in for six phases. */
  const share = (w, sel) => record.widths[w] && sel(record.widths[w]);
  record.wideScreenTrend = {};
  for (const [key, sel] of [
    ['beyondIconicFigure', (r) => r.beyond?.bleed?.figureShareVw],
    ['destinationsContainer', (r) => r.mosaic?.container?.widthPctVw],
    ['experiencesContainer', (r) => r.experiences?.container?.widthPctVw],
    ['destinationsGallery', (r) => r.mosaic?.gallery?.widthPctVw],
  ]) {
    const at1440 = share(1440, sel);
    const at1800 = share(1800, sel);
    record.wideScreenTrend[key] = {
      at1440,
      at1800,
      deltaPct: at1440 != null && at1800 != null ? +(at1800 - at1440).toFixed(1) : null,
      /* The defect, named: a share that falls as the viewport grows. */
      narrowsWithViewport: at1440 != null && at1800 != null ? at1800 < at1440 - 0.5 : null,
    };
  }

  const out = path.join(OUT_DIR, `${OUT_NAME}.json`);
  writeFileSync(out, `${JSON.stringify(record, null, 2)}\n`);
  console.log(`\nwrote ${path.relative(process.cwd(), out)}`);
  for (const [k, v] of Object.entries(record.wideScreenTrend)) {
    console.log(
      `  ${k.padEnd(24)} 1440 ${String(v.at1440).padStart(6)}%  →  1800 ${String(v.at1800).padStart(6)}%  ` +
        `${v.narrowsWithViewport ? '⚠ NARROWS' : 'ok'}`,
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
