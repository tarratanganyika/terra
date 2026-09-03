#!/usr/bin/env node
/**
 * Phase 8 instrument for the Final Premium Polish plan — the **closing
 * sequence**: recognition (8B) and Plan My Journey (8C), plus the hole 8A left.
 *
 * ## Why a ninth instrument
 *
 * `measure-composition.mjs` answers Phase 7's question — where every moment's
 * container starts and stops on the x-axis — and it answers it for the close
 * too, which is how Phase 8 inherited the 75%/60% number instead of
 * rediscovering it. What it does not answer is anything about the **y-axis**,
 * and every question Phase 8 has left after the width is a vertical one:
 *
 *   - 8A removed a section from the middle of the close. The gate that matters
 *     afterwards is not "is it gone" — the census answers that by omission — it
 *     is whether the two moments now adjacent to each other are **spaced like
 *     neighbours**. The recognition strip's small padding was bought on the
 *     argument that it is *attached to the proof it corroborates*; the proof is
 *     gone, so the argument has to be re-made or the number has to move.
 *   - 8C's gate is "the final CTA should feel like the answer to the homepage",
 *     and its actions turn that into three measurable things: strong editorial
 *     scale, concise supporting copy, and *enough vertical breathing room*.
 *   - 8C also says to keep the text centred **only if the composition benefits**
 *     — an instruction that is meaningless without knowing how much shorter the
 *     copy block is than the box it is centred in.
 *
 * ## What it measures, and why each number is the one asked for
 *
 * **Ink-to-ink gaps, not box gaps.** Phase 7 lost two runs to measuring border
 * boxes where the question was about ink (see `progress.md`), and the close is
 * exactly where that mistake would repeat: every section here carries its
 * breathing room as its own padding, so box-to-box distance between two
 * adjacent sections is **0 by construction** and would report a page with no
 * gaps at all. So the walk is bottom-of-last-visible-text to
 * top-of-first-visible-text, across the section boundary.
 *
 * The reference is the editorial run's own rhythm, measured in the same units in
 * the same run rather than quoted from findings §6.2 — a number carried between
 * phases is a number nothing re-checks.
 *
 * **Centring is reported as a ratio, not a boolean.** `text-align: center` is
 * trivially readable from the DOM and says nothing. The question 8C asks is
 * whether centring is doing work, and the number that answers it is the widest
 * ink run's share of the container: a heading filling 95% of its box is centred
 * in name only, and one at 45% is a column of text floating in the middle of a
 * wide band. Both are recorded, per element.
 *
 * **The recognition strip is measured as a row.** 8B's actions are about
 * *whitespace around each logo* and *one horizontal strip on desktop*, so the
 * record is the label's box, each logo's box, and the gaps between them — in
 * viewport coordinates, so an eight-logo future and a three-logo present are
 * read off the same table.
 *
 * ⚠ **`closePhotographs` must be 0.** The approved photograph budget ends at
 * Travel With Purpose. It is asserted by `verify-homepage-journey` and recorded
 * here too, because this instrument is what runs while the close is being
 * edited and a picture added by accident should show up in the same output as
 * everything else rather than one gate later.
 *
 * ## The moment list has a hole in it, deliberately
 *
 * `reviews` stays in `MOMENTS`. It resolves to `null` now and that is the
 * point: the record says *this moment was looked for and is not there*, which is
 * a stronger artefact than a list that never mentioned it. Decision AH.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { withServer } from './lib/server.mjs';

const PORT = 3249;
const OUT_DIR = path.resolve('.planning/2026-08-31-Final-Premium-Polish/assets');

/** `--out <name>` writes `<name>.json`, for a before/after pair. */
const OUT_NAME = (() => {
  const i = process.argv.indexOf('--out');
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : 'close';
})();

/** The four plan widths, at the heights every instrument since `measure-hero.mjs` has used. */
const VIEWPORTS = [
  { width: 390, height: 844, label: 'phone' },
  { width: 768, height: 1024, label: 'tablet' },
  { width: 1440, height: 900, label: 'laptop' },
  { width: 1800, height: 1000, label: 'desktop' },
];

/**
 * The whole page, in order — the close cannot be judged against itself. The
 * editorial run above it is the reference the close's rhythm is compared to.
 */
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

/** The moments the close is made of, after 8A. */
const CLOSE = ['trust', 'plan'];

/**
 * The whole page-side walk, as one `page.evaluate`.
 *
 * ⚠ **It is one function on purpose, and the first attempt was three.** The
 * helpers were a template-literal string `eval`'d at the top of each of three
 * evaluates — which does not work: `const` inside a direct `eval` is scoped to
 * the eval's own declarative environment and never reaches the caller, so every
 * call site got `ReferenceError: textRuns is not defined`. The shape that
 * survives is the one the docblock claimed anyway: the DOM is walked once, and
 * the helpers are ordinary closures rather than source text.
 */
async function walkPage(page, moments, close) {
  return page.evaluate(
    ({ moments, close }) => {
      const visible = (el) => {
        if (!el) return false;
        if (!el.getClientRects().length) return false;
        const cs = getComputedStyle(el);
        return cs.visibility !== 'hidden' && cs.display !== 'none';
      };

      /* ⚠ **The content box, separately from the border box, and it is not a
         nicety.** `px-[5%]` is a *percentage* padding, and CSS resolves those
         against the **containing block's** inline size — the full-width
         `<section>` — not against the element's own width. So a container capped
         at 1080px inside a 1800px section has 90px of padding a side, not 54,
         and its ink is 900px where the border box says 1080. Getting that wrong
         by hand is what made the first read of this record report a
         misalignment that does not exist. Measured, never derived. */
      const contentBox = (el) => {
        if (!visible(el)) return null;
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        const pl = parseFloat(cs.paddingLeft) || 0;
        const pr = parseFloat(cs.paddingRight) || 0;
        return {
          left: +(r.left + pl + scrollX).toFixed(1),
          right: +(r.right - pr + scrollX).toFixed(1),
          width: +(r.width - pl - pr).toFixed(1),
          paddingLeft: +pl.toFixed(1),
          paddingRight: +pr.toFixed(1),
        };
      };

      const box = (el) => {
        if (!visible(el)) return null;
        const r = el.getBoundingClientRect();
        return {
          left: +(r.left + scrollX).toFixed(1),
          right: +(r.right + scrollX).toFixed(1),
          top: +(r.top + scrollY).toFixed(1),
          bottom: +(r.bottom + scrollY).toFixed(1),
          width: +r.width.toFixed(1),
          height: +r.height.toFixed(1),
        };
      };

      /* The ink box of a text run: the union of its client rects rather than
         the element's border box. A centred paragraph in a 1296px container has
         a 1296px border box and a much narrower set of line boxes, and the line
         boxes are what a reader sees. Ranging over the text nodes also means a
         wrapper's own padding contributes nothing. */
      const inkBox = (el) => {
        if (!visible(el)) return null;
        const range = document.createRange();
        range.selectNodeContents(el);
        const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0 && r.height > 0);
        if (!rects.length) return null;
        const left = Math.min(...rects.map((r) => r.left));
        const right = Math.max(...rects.map((r) => r.right));
        const top = Math.min(...rects.map((r) => r.top));
        const bottom = Math.max(...rects.map((r) => r.bottom));
        return {
          left: +(left + scrollX).toFixed(1),
          right: +(right + scrollX).toFixed(1),
          top: +(top + scrollY).toFixed(1),
          bottom: +(bottom + scrollY).toFixed(1),
          width: +(right - left).toFixed(1),
          height: +(bottom - top).toFixed(1),
          lines: rects.length,
        };
      };

      /* Every text-bearing leaf inside a root, in document order. "Leaf" means
         no element child of its own carries text, which stops a heading's inner
         `SplitHeadingRuns` spans being counted as separate runs. */
      const textRuns = (root) => {
        if (!root) return [];
        const out = [];
        const walk = (el) => {
          const kids = Array.from(el.children);
          const textKids = kids.filter((k) => (k.textContent || '').trim().length > 0);
          if (!textKids.length) {
            const t = (el.textContent || '').trim();
            if (!t) return;
            const ink = inkBox(el);
            if (!ink) return;
            const cs = getComputedStyle(el);
            out.push({
              tag: el.tagName.toLowerCase(),
              text: t.length > 72 ? `${t.slice(0, 69)}...` : t,
              words: t.split(/\s+/).filter(Boolean).length,
              fontSizePx: +parseFloat(cs.fontSize).toFixed(1),
              lineHeightPx: cs.lineHeight === 'normal' ? null : +parseFloat(cs.lineHeight).toFixed(1),
              textAlign: cs.textAlign,
              ink,
            });
            return;
          }
          for (const k of kids) walk(k);
        };
        walk(root);
        return out;
      };

      /* ---- the census ------------------------------------------------- */
      const census = {};
      for (const name of moments) {
        const wrapper = document.querySelector(`[data-home-section="${name}"]`);
        if (!wrapper) {
          census[name] = null;
          continue;
        }
        const section = wrapper.querySelector('section') || wrapper;
        const runs = textRuns(section);
        const container = section.firstElementChild;
        const cs = getComputedStyle(section);
        census[name] = {
          section: box(section),
          container: box(container),
          containerContent: contentBox(container),
          background: cs.backgroundColor,
          backgroundImage: cs.backgroundImage,
          inkTop: runs.length ? Math.min(...runs.map((r) => r.ink.top)) : null,
          inkBottom: runs.length ? Math.max(...runs.map((r) => r.ink.bottom)) : null,
          images: Array.from(section.querySelectorAll('img')).filter(visible).length,
          /* ⚠ **Photographs, not `img` elements**, and the difference is the
             three accreditation logos. `verify-homepage-journey` established
             the same distinction and the same test: in this repository every
             photograph in the 14-image budget is a `.jpg` and every mark is a
             `.png`, which `verify-homepage-assets` already relies on. Counted
             the same way here so the two records agree. */
          photographs: Array.from(section.querySelectorAll('img'))
            .filter(visible)
            .filter((i) => /\.jpe?g(\?|$)/i.test(i.currentSrc || i.src || '')).length,
          runs,
        };
      }

      /* ---- the recognition strip, as a row ----------------------------- */
      let recognition = null;
      const trustWrapper = document.querySelector('[data-home-section="trust"]');
      if (trustWrapper) {
        const section = trustWrapper.querySelector('section') || trustWrapper;
        const container = section.firstElementChild;
        const label = section.querySelector('p');
        const logos = Array.from(section.querySelectorAll('li'))
          .filter(visible)
          .map((li) => {
            const img = li.querySelector('img');
            return { alt: img ? img.getAttribute('alt') : null, li: box(li), img: box(img) };
          });
        const withImg = logos.filter((l) => l.img).sort((a, b) => a.img.left - b.img.left);
        /* Row membership by geometry, not by class: two logos share a row when
           their tops agree. That is what "one horizontal strip on desktop" is a
           claim about, and it survives a change of layout technique. */
        const rows = [];
        for (const l of withImg) {
          if (!rows.some((top) => Math.abs(top - l.img.top) < 4)) rows.push(l.img.top);
        }
        const gaps = [];
        for (let i = 1; i < withImg.length; i += 1) {
          gaps.push(+(withImg[i].img.left - withImg[i - 1].img.right).toFixed(1));
        }
        const labelInk = label ? inkBox(label) : null;
        recognition = {
          container: box(container),
          containerContent: contentBox(container),
          label: label ? { text: (label.textContent || '').trim(), ink: labelInk } : null,
          logos: withImg,
          rowCount: rows.length,
          gapsBetweenLogos: gaps,
          labelToFirstLogoPx:
            labelInk && withImg.length ? +(withImg[0].img.left - labelInk.right).toFixed(1) : null,
          /* Against the container's **content** edge, which is the only edge
             the logos could be expected to meet. */
          lastLogoToContentRightPx:
            withImg.length && contentBox(container)
              ? +(contentBox(container).right - withImg[withImg.length - 1].img.right).toFixed(1)
              : null,
          firstLogoOrLabelToContentLeftPx:
            labelInk && contentBox(container)
              ? +(labelInk.left - contentBox(container).left).toFixed(1)
              : null,
          heights: withImg.map((l) => l.img.height),
          background: getComputedStyle(section).backgroundColor,
        };
      }

      /* ---- the footer's first ink, so the last gap has a far side ------ */
      const footer = document.querySelector('footer');
      const footerRuns = footer ? textRuns(footer) : [];
      const footerInkTop = footerRuns.length ? Math.min(...footerRuns.map((r) => r.ink.top)) : null;

      return {
        census,
        recognition,
        footerInkTop,
        pageHeight: document.body.scrollHeight,
        closeMoments: close.filter((m) => census[m]),
      };
    },
    { moments, close },
  );
}

/**
 * The gap ladder: ink-to-ink across every boundary on the page, so the close's
 * boundaries are read against the ones above them rather than against a number
 * remembered from another phase.
 */
function gapLadder(cen, footerTop, close) {
  const present = MOMENTS.filter((m) => cen[m] && cen[m].inkBottom != null);
  const gaps = [];
  for (let i = 1; i < present.length; i += 1) {
    gaps.push({
      from: present[i - 1],
      to: present[i],
      inkGapPx: +(cen[present[i]].inkTop - cen[present[i - 1]].inkBottom).toFixed(1),
      inClose: close.includes(present[i]) || close.includes(present[i - 1]),
    });
  }
  if (footerTop != null && present.length) {
    const last = present[present.length - 1];
    gaps.push({
      from: last,
      to: 'footer',
      inkGapPx: +(footerTop - cen[last].inkBottom).toFixed(1),
      inClose: true,
    });
  }
  return gaps;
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

        /* The Phase 5 warm-up, carried: scroll the page so every
           IntersectionObserver and lazy image resolves, then force eager
           decoding — a lazy image that never loaded has a zero box and would
           report the close as photograph-free even if it were not. */
        await page.evaluate(async () => {
          const step = window.innerHeight;
          for (let y = 0; y < document.body.scrollHeight; y += step) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 30));
          }
          for (const img of document.querySelectorAll('img')) img.loading = 'eager';
          window.scrollTo(0, 0);
          await Promise.all(
            Array.from(document.querySelectorAll('img'))
              .filter((i) => !i.complete)
              .map((i) => new Promise((r) => { i.onload = r; i.onerror = r; })),
          );
        });
        await page.waitForLoadState('networkidle').catch(() => {});

        const walked = await walkPage(page, MOMENTS, CLOSE);
        const cen = walked.census;
        const rec = walked.recognition;
        const fTop = walked.footerInkTop;
        const gaps = gapLadder(cen, fTop, CLOSE);

        const pageHeight = walked.pageHeight;
        const closePhotographs = CLOSE.reduce((n, m) => n + (cen[m] ? cen[m].photographs : 0), 0);
        const closeHeight = CLOSE.reduce((n, m) => n + (cen[m]?.section ? cen[m].section.height : 0), 0);

        record.widths[vp.width] = {
          label: vp.label,
          viewport: vp,
          pageHeight,
          census: cen,
          recognition: rec,
          footerInkTop: fTop,
          gaps,
          close: {
            moments: CLOSE.filter((m) => cen[m]),
            missing: MOMENTS.filter((m) => !cen[m]),
            photographs: closePhotographs,
            heightPx: +closeHeight.toFixed(1),
            heightVh: +(closeHeight / vp.height).toFixed(2),
            sharePagePct: +((100 * closeHeight) / pageHeight).toFixed(1),
          },
        };

        const editorialGaps = gaps.filter((g) => !g.inClose).map((g) => g.inkGapPx);
        const closeGaps = gaps.filter((g) => g.inClose);
        console.log(
          `${String(vp.width).padStart(4)}px  close=${CLOSE.filter((m) => cen[m]).join('+')}` +
            ` photos=${closePhotographs}` +
            ` height=${closeHeight.toFixed(0)}px (${(closeHeight / vp.height).toFixed(2)}vh)` +
            `  editorial gaps ${Math.min(...editorialGaps).toFixed(0)}-${Math.max(...editorialGaps).toFixed(0)}px` +
            `  close gaps ${closeGaps.map((g) => `${g.from}→${g.to} ${g.inkGapPx.toFixed(0)}`).join(', ')}`,
        );
        await page.close();
      }
    } finally {
      await browser.close();
    }
  });

  const out = path.join(OUT_DIR, `${OUT_NAME}.json`);
  writeFileSync(out, `${JSON.stringify(record, null, 2)}\n`);
  console.log(`\nwrote ${path.relative(process.cwd(), out)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
