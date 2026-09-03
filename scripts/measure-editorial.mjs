#!/usr/bin/env node
/**
 * Phase 3 instrument for the Final Premium Polish plan — the **two editorial
 * moments**: `manifesto` (3A) and `beyond-iconic` (3B).
 *
 * ## Why a fourth instrument
 *
 * Phase 3's checklist asks four questions no existing instrument answers, and
 * the plan's own Next Step says to re-derive rather than inherit:
 *
 *   - **"Let the Natron image occupy more visual width than the body copy."**
 *     `measure-baseline.mjs` records `widthShare` — the image against the
 *     *viewport* — and `imageVsCopy`, which is an **area** ratio against a copy
 *     block whose "area" is its bounding box including its own trailing
 *     whitespace. Neither is a width comparison. This measures the image's
 *     rendered width against the **ink extents** of the copy runs, which is the
 *     comparison the eye makes.
 *   - **"Keep the flamingos visible in the crop."** Same class of question
 *     Phase 2 asked of the hero, and the same reason `measure-baseline.mjs`
 *     cannot answer it: for an `object-cover` image it records the container.
 *     `coverWindow` here is the same resolver `measure-hero.mjs` uses, applied
 *     to `flamingos-at-lake-natron.jpg` with the flock read off the frame.
 *   - **"Avoid turning the examples into cards, columns or chips."** and the
 *     phase gate's **"neither should look like a normal card"**. Both are
 *     questions about *computed* box decoration — background against the
 *     section ground, border, radius, shadow, and whether a run of items is
 *     laid out as a grid or as inline text. Nothing measures that today.
 *   - **"Let the image approach/bleed toward the page edge."** The gap from the
 *     figure's box to the viewport edge, per side, in CSS pixels.
 *
 * ## Why it does not shoot `fullPage`
 *
 * Phase 2 established that Playwright scrolls to stitch a `fullPage` capture,
 * which latches `SiteHeader`'s `sticky` state and composites the opaque slate
 * bar part-way down the image — the artefact Phase 1 read as a layout defect
 * (findings §7.3). Both of these sections are ordinary flow content, so a
 * `fullPage` shot would not *mislead* here the way it did over the hero, but
 * there is no reason to carry the hazard. Each moment is captured as an
 * **element screenshot**, which is also the tighter evidence: the frame
 * contains the moment and nothing else.
 *
 * ⚠ **The header is hidden for the duration of the capture**, and that is the
 * same defect one layer down rather than a convenience. `SiteHeader` is
 * `fixed`, so it composites over whatever the element screenshot scrolls into
 * view — the first run of this script put the nav bar across the top of both
 * moments, which is the identical artefact Phase 1 mistook for a layout defect,
 * reproduced by a different capture mode. It is restored immediately
 * afterwards, and every number in the JSON comes from the DOM probe rather than
 * from a pixel, so nothing measured depends on it either way.
 *
 * ## What it records, per width, per section
 *
 * 1. **Box and ground.** Section rect, computed ground, padding, and the
 *    decoration probe (background delta against the page ground, border,
 *    radius, shadow) for the section and each of its structural children — the
 *    "does this look like a card" measurement.
 * 2. **Every type run, by role.** Eyebrow, lead, examples, statement, kicker
 *    for the manifesto; eyebrow, heading, body, action for Beyond the Iconic.
 *    Font size, line height, rendered line count, ink width, and the character
 *    measure computed from the ink width over a measured `0` advance rather
 *    than from `width / fontSize * 2`, which is the approximation
 *    `measure-baseline.mjs` uses.
 * 3. **Images.** Natural and rendered size, resolved cover window in source
 *    pixels, subject survival for the declared subject rects, gaps to each
 *    viewport edge, width against the section and against the copy ink, and
 *    height as a share of the moment.
 * 4. **Actions.** Every action in the moment, classified by computed fill the
 *    way `measure-baseline.mjs` and `measure-hero.mjs` both do it, so
 *    "only one text-arrow CTA" is measured rather than read off a `variant`.
 * 5. **Word counts.** Per role and per moment, against the budgets
 *    `src/content/home.ts` records — the "remove unnecessary explanation" item.
 *
 * It asserts nothing. Phase 3's judgement is made against these numbers.
 *
 * Usage:  node scripts/measure-editorial.mjs   (run `npm run build` first)
 *
 * ⚠ Run it alone — same WSL2/chromium constraint as the other three instruments.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { withServer } from './lib/server.mjs';

const PORT = 3244;
const OUT_DIR = path.resolve('.planning/2026-08-31-Final-Premium-Polish/assets');

/**
 * The four plan widths at the same realistic heights `measure-hero.mjs` uses.
 *
 * Unlike the hero, neither of these sections is `h-screen`, so the viewport
 * height does not enter either crop — both figures take their height from an
 * aspect ratio (`aspect-[2/1]`, `aspect-[3/2]`). The heights are kept identical
 * to Phase 2's anyway so a `heightVh` here is comparable with one there.
 */
const VIEWPORTS = [
  { width: 390, height: 844, label: 'phone' },
  { width: 768, height: 1024, label: 'tablet' },
  { width: 1440, height: 900, label: 'laptop' },
  { width: 1800, height: 1000, label: 'desktop' },
];

/**
 * Subject rects in **source pixel coordinates**, read off each frame rather
 * than off a filename or a docblock — the discipline decision B exists to
 * enforce and the one Phase 2 needed in order to find W10.
 *
 * `flamingos-at-lake-natron.jpg` is 2048x1366. The birds are in three distinct
 * bands and they are reported separately, because "keep the flamingos visible"
 * has three different answers depending on which band survives:
 *
 *   - `dense` — the packed mass along the shoreline, the thing the photograph
 *     is of and the only band that reads as *flamingos* at phone scale.
 *   - `standing` — the scattered waders in open water above it, which is what
 *     gives the flock its depth.
 *   - `reflections` — the mirrored band below, which is what makes it a
 *     photograph of a lake rather than of a crowd.
 *   - `flying` — the single bird in the upper third. It is the frame's only
 *     isolated subject and it sits **12 source pixels** below the top edge of
 *     the 2:1 bottom-anchored window, so it is the first thing any change to
 *     the ratio or the anchor would lose.
 *
 * `udzungwa.jpg` is 2333x1360. The escarpment fills the frame; the waterfall
 * is the one located subject, and the alt text names it.
 */
const SUBJECTS = {
  'flamingos-at-lake-natron.jpg': {
    natural: { w: 2048, h: 1366 },
    rects: {
      flying: { x: 627, y: 354, w: 159, h: 59 },
      standing: { x: 0, y: 800, w: 2048, h: 140 },
      dense: { x: 0, y: 936, w: 2048, h: 190 },
      reflections: { x: 0, y: 1126, w: 2048, h: 134 },
    },
    /** Union of the three bird bands — "the flamingos", as one subject. */
    union: { x: 0, y: 800, w: 2048, h: 460 },
  },
  'udzungwa.jpg': {
    natural: { w: 2333, h: 1360 },
    rects: {},
    union: null,
  },
};

const rect = (x, y, w, h) => ({ x, y, w, h });
const intersect = (a, b) => {
  const x = Math.max(a.x, b.x);
  const y = Math.max(a.y, b.y);
  const r = Math.min(a.x + a.w, b.x + b.w);
  const bt = Math.min(a.y + a.h, b.y + b.h);
  return r <= x || bt <= y ? null : rect(x, y, r - x, bt - y);
};
const area = (r) => (r ? r.w * r.h : 0);
const pct = (n, d) => (d ? +((100 * n) / d).toFixed(1) : 0);
const round = (n) => +n.toFixed(1);

/**
 * Resolve `object-fit: cover` to the source rect the container shows.
 *
 * Identical to `measure-hero.mjs`'s resolver, and deliberately duplicated
 * rather than shared: the two instruments are evidence for two different
 * phases, and a later edit made for one of them must not silently move the
 * other's recorded numbers. If a third caller appears, extract it then.
 */
function coverWindow({ nw, nh, cw, ch, px, py }) {
  const scale = Math.max(cw / nw, ch / nh);
  const sw = nw * scale;
  const sh = nh * scale;
  const overflowX = sw - cw;
  const overflowY = sh - ch;
  const offX = overflowX * px;
  const offY = overflowY * py;
  return {
    scale: +scale.toFixed(4),
    window: {
      x: Math.round(offX / scale),
      y: Math.round(offY / scale),
      w: Math.round(cw / scale),
      h: Math.round(ch / scale),
    },
    sharePct: pct((cw / scale) * (ch / scale), nw * nh),
  };
}

/** Parse an `object-position` pair into two 0..1 fractions of the overflow. */
const positionFractions = (value) =>
  value.split(/\s+/).map((v) => {
    if (v.endsWith('%')) return parseFloat(v) / 100;
    if (v === 'left' || v === 'top') return 0;
    if (v === 'right' || v === 'bottom') return 1;
    if (v === 'center') return 0.5;
    return 0.5;
  });

/**
 * In-page probe. One argument — the `data-home-section` name — so the two
 * moments are measured by exactly the same code and any difference in the
 * output is a difference in the page.
 */
const PROBE = (sectionName) => {
  const round1 = (n) => +n.toFixed(1);

  /* Ink extents from a Range, not from `getBoundingClientRect`. A block's box
     includes its line-box leading and any trailing empty line; the range's
     client rects are the glyph rows themselves, which is what "wider than the
     copy" has to be measured against. */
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

  const rgba = (s) => {
    const m = s.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[,\s/]+/).filter(Boolean).map(parseFloat);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };

  /* The character advance of the element's own font at its own size, measured
     rather than approximated. `measure-baseline.mjs` estimates a measure as
     `width / fontSize * 2`, which assumes a 0.5em average advance for every
     face at every size; the display serif and the sans do not share one. */
  const chOf = (el, widthPx) => {
    const cs = getComputedStyle(el);
    const probe = document.createElement('span');
    probe.style.font = cs.font;
    probe.style.letterSpacing = cs.letterSpacing;
    probe.style.position = 'absolute';
    probe.style.visibility = 'hidden';
    probe.style.whiteSpace = 'pre';
    probe.textContent = '0'.repeat(50);
    document.body.appendChild(probe);
    const adv = probe.getBoundingClientRect().width / 50;
    probe.remove();
    return adv > 0 ? Math.round(widthPx / adv) : null;
  };

  /* "Does this look like a card?" as four computed facts plus the delta against
     the page ground. A card is a box that separates itself from the page: its
     own fill, an outline, a radius, or a shadow. */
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
        cs.borderTopWidth === '0px' &&
        cs.borderRightWidth === '0px' &&
        cs.borderBottomWidth === '0px' &&
        cs.borderLeftWidth === '0px'
          ? null
          : `${cs.borderTopWidth} ${cs.borderStyle} ${cs.borderTopColor}`,
      radius: cs.borderRadius === '0px' ? null : cs.borderRadius,
      shadow: cs.boxShadow === 'none' ? null : cs.boxShadow,
      display: cs.display,
      gridTemplateColumns: cs.gridTemplateColumns === 'none' ? null : cs.gridTemplateColumns,
    };
  };

  const runOf = (el, role) => {
    if (!el) return null;
    const cs = getComputedStyle(el);
    const ink = inkOf(el);
    if (!ink) return null;
    const text = el.textContent.trim().replace(/\s+/g, ' ');
    return {
      role,
      tag: el.tagName.toLowerCase(),
      text: text.length > 90 ? `${text.slice(0, 87)}...` : text,
      words: text.split(/\s+/).filter(Boolean).length,
      chars: text.length,
      fontPx: round1(parseFloat(cs.fontSize)),
      lineHeightPx: round1(parseFloat(cs.lineHeight)),
      weight: cs.fontWeight,
      family: cs.fontFamily.split(',')[0].replace(/["']/g, ''),
      color: cs.color,
      transform: cs.textTransform,
      maxWidth: cs.maxWidth,
      inkWidth: ink.right - ink.left,
      lines: ink.lines,
      measureCh: chOf(el, ink.right - ink.left),
      ink,
    };
  };

  const actionOf = (el) => {
    const cs = getComputedStyle(el);
    const bg = rgba(cs.backgroundColor);
    const r = el.getBoundingClientRect();
    return {
      label: el.textContent.trim().replace(/\s+/g, ' '),
      tag: el.tagName.toLowerCase(),
      href: el.getAttribute('href'),
      background: cs.backgroundColor,
      filled: Boolean(bg && bg.a > 0.05),
      border: cs.borderTopWidth === '0px' ? null : `${cs.borderTopWidth} ${cs.borderTopColor}`,
      color: cs.color,
      fontPx: round1(parseFloat(cs.fontSize)),
      box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
      /* Classified the way the baseline does it: a filled action is one whose
         own computed background has alpha, whatever its class list claims. */
      kind: bg && bg.a > 0.05 ? 'filled' : cs.borderTopWidth !== '0px' ? 'outlined' : 'text-arrow',
    };
  };

  const wrapper = document.querySelector(`[data-home-section="${sectionName}"]`);
  const section = wrapper.querySelector('section') ?? wrapper;
  const sr = section.getBoundingClientRect();
  const scs = getComputedStyle(section);

  /* Every element-level image in the moment, with its figure's box — the
     figure is what bleeds toward the page edge, the `img` only fills it. */
  const images = [...section.querySelectorAll('img')].map((img) => {
    const fig = img.closest('figure') ?? img.parentElement;
    const fr = fig.getBoundingClientRect();
    const ir = img.getBoundingClientRect();
    const ics = getComputedStyle(img);
    return {
      src: img.getAttribute('src'),
      file: (img.currentSrc || img.src).split('/').pop().split('?')[0],
      alt: img.getAttribute('alt'),
      natural: { w: img.naturalWidth, h: img.naturalHeight },
      rendered: { w: Math.round(ir.width), h: Math.round(ir.height) },
      objectFit: ics.objectFit,
      objectPosition: ics.objectPosition,
      complete: img.complete,
      figure: {
        box: { x: Math.round(fr.x), y: Math.round(fr.y), w: Math.round(fr.width), h: Math.round(fr.height) },
        decoration: decorationOf(fig),
        gapLeft: Math.round(fr.left),
        gapRight: Math.round(window.innerWidth - fr.right),
      },
      widthPctOfViewport: round1((100 * ir.width) / window.innerWidth),
      heightPctOfSection: round1((100 * ir.height) / sr.height),
    };
  });

  const actions = [...section.querySelectorAll('a, button')].map(actionOf);

  /* Role selection is per section, because the two moments are different
     components with different markup. Everything below this point is the only
     part of the probe that knows which section it is looking at. */
  const runs = [];
  let listProbe = null;

  /* The copy's own width *rule*, not just its ink.
     "Wider than the body copy" has two honest answers and they disagree: the
     ink is what the eye compares, but the ink of a short line says nothing
     about whether the picture is allowed to be wider — that is the container.
     Below 1280px `w-[90%]` and `max-w-[1280px] px-[5%]` are arithmetically the
     same rule, which no ink comparison can reveal. Both are recorded. */
  const containerOf = (el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const padL = parseFloat(cs.paddingLeft);
    const padR = parseFloat(cs.paddingRight);
    return {
      box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
      contentWidth: Math.round(r.width - padL - padR),
      contentLeft: Math.round(r.left + padL),
      contentRight: Math.round(r.right - padR),
      maxWidth: cs.maxWidth,
      padding: `${cs.paddingLeft} ${cs.paddingRight}`,
    };
  };
  let copyContainer = null;

  if (sectionName === 'manifesto') {
    const blocks = [...section.querySelectorAll(':scope > div')];
    const head = blocks[0];
    const tail = blocks[blocks.length - 1];
    copyContainer = containerOf(head);
    runs.push(runOf(head?.querySelector('p'), 'eyebrow'));
    runs.push(runOf(head?.querySelector('h2'), 'lead'));
    const ul = head?.querySelector('ul');
    runs.push(runOf(ul, 'examples'));
    const tailParas = tail ? [...tail.querySelectorAll('p')] : [];
    runs.push(runOf(tailParas[0], 'statement'));
    runs.push(runOf(tailParas[1], 'kicker'));

    if (ul) {
      const items = [...ul.querySelectorAll('li')];
      listProbe = {
        container: decorationOf(ul),
        itemCount: items.length,
        items: items.map((li) => {
          const r = li.getBoundingClientRect();
          return {
            text: li.textContent.trim().replace(/\s+/g, ' '),
            decoration: decorationOf(li),
            box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
          };
        }),
        /* The three failure shapes the plan names, as one derived answer.
           `chips` and `cards` both need per-item decoration; `columns` needs
           the items to occupy more than one x-origin on the same row, which is
           what a grid or a float would produce and an inline run cannot. */
        distinctItemTops: [...new Set(items.map((li) => Math.round(li.getBoundingClientRect().top)))].length,
        distinctItemLefts: [...new Set(items.map((li) => Math.round(li.getBoundingClientRect().left)))].length,
      };
    }
  } else {
    const copyCol = section.querySelector('h2')?.closest('div');
    copyContainer = containerOf(copyCol);
    runs.push(runOf(copyCol?.querySelector('p.label-ui') ?? copyCol?.querySelector('p'), 'eyebrow'));
    runs.push(runOf(section.querySelector('h2'), 'heading'));
    const paras = copyCol ? [...copyCol.querySelectorAll('p')].slice(1) : [];
    paras.forEach((p, i) => runs.push(runOf(p, `body-${i + 1}`)));
    if (copyCol) {
      const cr = copyCol.getBoundingClientRect();
      listProbe = {
        copyColumn: {
          box: { x: Math.round(cr.x), y: Math.round(cr.y), w: Math.round(cr.width), h: Math.round(cr.height) },
          decoration: decorationOf(copyCol),
          gapRight: Math.round(window.innerWidth - cr.right),
        },
      };
    }
  }

  const present = runs.filter(Boolean);
  const copyInk = present.length
    ? {
        left: Math.min(...present.map((r) => r.ink.left)),
        right: Math.max(...present.map((r) => r.ink.right)),
      }
    : null;

  return {
    section: {
      name: sectionName,
      box: { x: Math.round(sr.x), y: Math.round(sr.y), w: Math.round(sr.width), h: Math.round(sr.height) },
      heightVh: round1(sr.height / window.innerHeight),
      ground: scs.backgroundColor,
      padTop: round1(parseFloat(scs.paddingTop)),
      padBottom: round1(parseFloat(scs.paddingBottom)),
      decoration: decorationOf(section),
      pageGround,
      /* The inner container, where a card fill would actually be set. */
      children: [...section.children].map((el) => {
        const r = el.getBoundingClientRect();
        return {
          tag: el.tagName.toLowerCase(),
          box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
          decoration: decorationOf(el),
        };
      }),
    },
    runs: present,
    copyInk,
    copyInkWidth: copyInk ? copyInk.right - copyInk.left : null,
    copyContainer,
    words: present.reduce((n, r) => n + r.words, 0),
    images,
    actions,
    listProbe,
    viewport: { w: window.innerWidth, h: window.innerHeight },
  };
};

const SECTIONS = ['manifesto', 'beyond-iconic'];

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

        /* Both figures are `loading="lazy"` and both sit below the fold at every
           width, so unlike the hero they are *not* decoded on load. Scroll each
           into view and poll its own `complete` — the same 30s deadline the
           other instruments use. A rendered box for an undecoded image is the
           container, and every crop number below would be measured against a
           blank. */
        for (const name of SECTIONS) {
          await page.evaluate((n) => {
            document.querySelector(`[data-home-section="${n}"]`).scrollIntoView();
          }, name);
          await page.evaluate(async (n) => {
            const imgs = [...document.querySelectorAll(`[data-home-section="${n}"] img`)];
            const deadline = Date.now() + 30_000;
            while (imgs.some((i) => !i.complete) && Date.now() < deadline) {
              await new Promise((r) => setTimeout(r, 100));
            }
          }, name);
        }
        await page.evaluate(() => document.fonts.ready.then(() => true)).catch(() => {});
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(300);

        const perSection = {};
        for (const name of SECTIONS) {
          const data = await page.evaluate(PROBE, name);

          /* Element screenshot, not `fullPage`, with the fixed header hidden.
             See the docblock. */
          const shot = path.join(OUT_DIR, `editorial-${name}-${vp.width}.png`);
          await page.evaluate(() => {
            const h = document.querySelector('header');
            if (!h) return;
            /* `display: none`, and `visibility: hidden` is **not** an
               alternative — it was tried first and it does not work.

               With the header at computed `visibility: hidden` (its children
               inheriting it, confirmed in the same evaluate), Playwright's
               element screenshot still painted the nav bar across the top of
               every frame. An element screenshot is a clipped viewport capture,
               and a `position: fixed` element owns its own compositing layer;
               hiding it by `visibility` does not invalidate that layer.
               `display: none` removes the layer and the frame comes back clean.

               Safe here for the reason `NavDrawer` already records about fixed
               elements: the header "contributes no box of its own to the flow",
               so taking it out of layout moves nothing below it. It is restored
               immediately, and the DOM probe has already run by this point —
               no number in the JSON depends on either state. */
            h.style.display = 'none';
          });
          await page
            .locator(`[data-home-section="${name}"]`)
            .screenshot({ path: shot })
            .catch(() => {});
          await page.evaluate(() => {
            const h = document.querySelector('header');
            if (!h) return;
            h.style.display = '';
          });

          /* Resolve every cover crop and write it out of the source, so the
             crop can be looked at rather than only read — the thing that made
             Phase 2's W10 undeniable. */
          for (const img of data.images) {
            const subject = SUBJECTS[img.file];
            if (img.objectFit !== 'cover') continue;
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
            const cropPath = path.join(
              OUT_DIR,
              `editorial-${name}-crop-${vp.width}.jpg`,
            );
            await sharp(path.resolve('public', img.src.replace(/^\//, '')))
              .extract({
                left,
                top,
                width: Math.min(img.natural.w - left, w.w),
                height: Math.min(img.natural.h - top, w.h),
              })
              .toFile(cropPath)
              .catch((e) => {
                img.cropError = e.message;
              });

            if (subject) {
              img.subject = {};
              for (const [key, r] of Object.entries(subject.rects)) {
                const vis = intersect(r, w);
                img.subject[key] = {
                  source: r,
                  visiblePct: pct(area(vis), area(r)),
                  /* Rendered height of the band in CSS pixels — a band that
                     survives the crop can still be too small to read as birds. */
                  renderedHeightPx: vis ? round(vis.h * cover.scale) : 0,
                  distanceToTopEdgePx: r.y - w.y,
                };
              }
              if (subject.union) {
                const vis = intersect(subject.union, w);
                img.subject.union = {
                  source: subject.union,
                  visiblePct: pct(area(vis), area(subject.union)),
                  renderedHeightPx: vis ? round(vis.h * cover.scale) : 0,
                  pctOfRenderedHeight: vis
                    ? pct(vis.h * cover.scale, img.rendered.h)
                    : 0,
                };
              }
            }
          }

          /* The comparison 3A actually asks for: figure width against the ink
             width of the copy. */
          const widest = data.images.reduce(
            (m, i) => (i.figure.box.w > (m?.figure.box.w ?? 0) ? i : m),
            null,
          );
          data.imageVsCopyWidth =
            widest && data.copyInkWidth
              ? +(widest.figure.box.w / data.copyInkWidth).toFixed(2)
              : null;
          data.imageVsCopyContainer =
            widest && data.copyContainer?.contentWidth
              ? +(widest.figure.box.w / data.copyContainer.contentWidth).toFixed(3)
              : null;

          perSection[name] = data;
        }

        await page.close();
        record.widths[vp.width] = { label: vp.label, viewport: vp, sections: perSection };
      }
    } finally {
      await browser.close();
    }
  });

  const jsonPath = path.join(OUT_DIR, 'editorial.json');
  writeFileSync(jsonPath, `${JSON.stringify(record, null, 2)}\n`);
  console.log(`wrote ${jsonPath}`);

  /* A terse console report, so a run is readable without opening the JSON. */
  for (const [width, w] of Object.entries(record.widths)) {
    console.log(`\n=== ${width}px (${w.label}) ===`);
    for (const name of SECTIONS) {
      const s = w.sections[name];
      console.log(
        `\n  [${name}] ${s.section.box.h}px  ${s.section.heightVh}vh  ground ${s.section.ground}` +
          `  fill:${s.section.decoration.ownFill} border:${s.section.decoration.border ?? '-'}` +
          `  radius:${s.section.decoration.radius ?? '-'} shadow:${s.section.decoration.shadow ?? '-'}`,
      );
      for (const r of s.runs) {
        console.log(
          `    ${r.role.padEnd(10)} ${String(r.fontPx).padStart(5)}px  ` +
            `${String(r.lines)}ln  ${String(r.inkWidth).padStart(4)}px  ` +
            `${String(r.measureCh).padStart(3)}ch  ${r.words}w  "${r.text.slice(0, 44)}"`,
        );
      }
      for (const i of s.images) {
        console.log(
          `    img ${i.file}  ${i.rendered.w}x${i.rendered.h}  ` +
            `${i.widthPctOfViewport}% of vw  ${i.heightPctOfSection}% of section  ` +
            `gapL ${i.figure.gapLeft} gapR ${i.figure.gapRight}  pos ${i.objectPosition}`,
        );
        if (i.cover) {
          console.log(
            `        crop window ${i.cover.window.w}x${i.cover.window.h} @ ` +
              `(${i.cover.window.x},${i.cover.window.y})  ${i.cover.sharePct}% of frame`,
          );
        }
        if (i.subject) {
          for (const [k, v] of Object.entries(i.subject)) {
            console.log(
              `        subject ${k.padEnd(12)} ${String(v.visiblePct).padStart(5)}% visible  ` +
                `${v.renderedHeightPx}px rendered`,
            );
          }
        }
      }
      console.log(
        `    image/copy  ink ${s.imageVsCopyWidth ?? '-'}x (${s.copyInkWidth}px)` +
          `  container ${s.imageVsCopyContainer ?? '-'}x (${s.copyContainer?.contentWidth ?? '-'}px)` +
          `  words ${s.words}` +
          `  actions ${s.actions.map((a) => `${a.kind}:${a.label}`).join(', ') || '-'}`,
      );
      if (s.listProbe?.itemCount) {
        console.log(
          `    list: ${s.listProbe.itemCount} items  display ${s.listProbe.container.display}  ` +
            `rows ${s.listProbe.distinctItemTops}  x-origins ${s.listProbe.distinctItemLefts}  ` +
            `item fill ${s.listProbe.items.some((i) => i.decoration.ownFill)}  ` +
            `item border ${s.listProbe.items.some((i) => i.decoration.border)}`,
        );
      }
    }
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
