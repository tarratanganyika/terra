#!/usr/bin/env node
/**
 * Phase 15 gate: `/faqs/` as an operable document.
 *
 * Phase 13 measured the components in isolation and Phase 14 measured the page's
 * completeness. This measures the two things neither could: what the assembled
 * document does at every width, and what it does to a keyboard.
 *
 * **Keyboard and ARIA is this phase's real subject.** Sixteen disclosures is the
 * largest interactive surface this build ships; the other two are singletons,
 * and a pattern that is fine once is not automatically fine sixteen times in a
 * column. So the sweep is deliberately exhaustive rather than sampled:
 *
 *   - Tab order through all 16 **collapsed** and all 16 **expanded**. An open
 *     panel that put anything focusable in the flow would show up only in the
 *     second pass, and none of the answers contain a link *today*.
 *   - Enter **and** Space on every one of the sixteen, not on a sample. A link
 *     ignores Space, which is half of why these are buttons.
 *   - **Focus survives a panel closing above the scroll position.** Collapsing a
 *     long answer removes its height from the flow, so everything below it moves
 *     up — and if focus is lost or scrolled off, a keyboard user is stranded in
 *     a place they cannot see.
 *
 * Everything else follows Phase 5 and Phase 10: breakpoint **edges** at `n-1`
 * and `n`, the heading ladder on the assembled document, contrast on the real
 * page with the real copy, and the reduced-motion behaviour.
 *
 * Usage: node scripts/verify-phase15.mjs   (run `npm run build` first)
 */
import { chromium } from 'playwright';
import { CONTRAST_PROBE, measureOverMedia } from './lib/contrast-probe.mjs';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3124;
const BASE = `http://127.0.0.1:${PORT}`;
const PATH = '/faqs/';

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

/** Every disclosure on this page belongs to the accordion iff it is in an h3. */
const TOGGLE = 'h3 > button[aria-controls]';

/** The four breakpoints from `globals.css`, each visited at `n-1` and `n`. */
const WIDTHS = [390, 540, 541, 768, 769, 1024, 1240, 1241, 1440, 1799, 1800];

/** `html { font-size: 120% }` at and above 1800px carries the rem display scale.
    Body, small and label are pinned in px above 1800 and do not ride it. */
const scale = (w) => (w >= 1800 ? 1.2 : 1);

const expected = (w) => ({
  /* The editorial scale (homepage refinement Phase 2), not the original's.
     h1: 52 (<=540) -> 60 (541-768) -> 72 (>=769). h2: 40 (<=768) -> 52 (>=769).
     The small steps sit below the brief's bands on purpose: 64px h1 clips real
     words in the 351px container a 390px viewport gives. See globals.css. */
  h1: (w <= 540 ? 52 : w <= 768 ? 60 : 72) * scale(w),
  h2: (w <= 768 ? 40 : 52) * scale(w),
  header: w >= 1241 ? 77 : 60,
  navInline: w >= 1241,
  /* **Decision M: one column at every width.** The original splits into two
     above 767px; this expectation is a constant, and that is the point. */
  faqColumns: 1,
});

/** Heading level sequence in document order, skipping anything not presented. */
const HEADING_PROBE = () =>
  [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')]
    .filter((h) => {
      if (h.closest('[inert]') || h.closest('[aria-hidden="true"]')) return false;
      const cs = getComputedStyle(h);
      return cs.display !== 'none' && cs.visibility !== 'hidden';
    })
    .map((h) => ({ level: Number(h.tagName[1]), text: h.textContent.trim().slice(0, 44) }));

/** What is focused right now, and whether a sighted keyboard user can tell. */
const FOCUS_PROBE = () => {
  const el = document.activeElement;
  if (!el || el === document.body) return null;
  const cs = getComputedStyle(el);
  const outline =
    cs.outlineStyle !== 'none' &&
    parseFloat(cs.outlineWidth) > 0 &&
    cs.outlineColor !== 'transparent';
  /* Tailwind v4's `ring-*` compiles to a box-shadow. Both count. */
  const ring = cs.boxShadow !== 'none' && cs.boxShadow !== '';
  const rect = el.getBoundingClientRect();
  return {
    tag: el.tagName.toLowerCase(),
    label: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40),
    visible: outline || ring,
    inViewport: rect.top >= 0 && rect.bottom <= window.innerHeight,
    top: rect.top,
  };
};

const VIS = { visibilityProperty: true, opacityProperty: true, contentVisibilityAuto: true };

const main = async () => {
  const server = await startStaticServer(PORT);
  const browser = await chromium.launch();

  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(`${BASE}${PATH}`, { waitUntil: 'networkidle' });

    const toggles = page.locator(TOGGLE);
    const count = await toggles.count();
    check('the assembled page renders 16 disclosures', count === 16, `${count}`);
    if (count !== 16) throw new Error('no floor: every check below would be meaningless');

    /* ================================================================ */
    /* 1. Responsive sweep at breakpoint edges                          */
    /* ================================================================ */

    for (const w of WIDTHS) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.waitForTimeout(250);
      const e = expected(w);

      const m = await page.evaluate(
        ({ toggleSel }) => {
          const px = (el, prop) => (el ? parseFloat(getComputedStyle(el)[prop]) : null);
          const header = document.querySelector('header');
          const nav = header?.querySelector('nav');
          const tog = [...document.querySelectorAll(toggleSel)];
          return {
            h1: px(document.querySelector('main h1'), 'fontSize'),
            h2: px(document.querySelector('main h2'), 'fontSize'),
            header: header ? Math.round(header.getBoundingClientRect().height) : null,
            navInline: nav ? getComputedStyle(nav).display !== 'none' : false,
            columns: new Set(tog.map((t) => Math.round(t.getBoundingClientRect().left))).size,
            overflow:
              document.documentElement.scrollWidth - document.documentElement.clientWidth,
          };
        },
        { toggleSel: TOGGLE },
      );

      check(
        `${w}px — h1 ${e.h1}px, h2 ${e.h2}px, header ${e.header}px, ${e.faqColumns} column`,
        Math.abs(m.h1 - e.h1) < 1 &&
          Math.abs(m.h2 - e.h2) < 1 &&
          m.header === e.header &&
          m.navInline === e.navInline &&
          m.columns === e.faqColumns,
        `h1 ${m.h1} · h2 ${m.h2} · header ${m.header} · navInline ${m.navInline} · columns ${m.columns}`,
      );
      check(`${w}px — no horizontal overflow`, m.overflow <= 1, `${m.overflow}px past the viewport`);
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(250);

    /* ================================================================ */
    /* 2. Keyboard — all 16, both keys, both states                     */
    /* ================================================================ */

    /* Enter and Space on **every** disclosure. Sixteen is few enough to check
       exhaustively, and a sampled check would not have found a single one of
       the sixteen behaving differently. */
    const keyFailures = [];
    for (const key of ['Enter', 'Space']) {
      for (let i = 0; i < 16; i += 1) {
        await toggles.nth(i).focus();
        await page.keyboard.press(key);
        await page.waitForTimeout(120);
        const opened = await toggles.nth(i).getAttribute('aria-expanded');
        await page.keyboard.press(key);
        await page.waitForTimeout(120);
        const closed = await toggles.nth(i).getAttribute('aria-expanded');
        if (opened !== 'true' || closed !== 'false') {
          keyFailures.push(`${key} on ${i + 1}: ${opened} then ${closed}`);
        }
      }
    }
    check(
      'keyboard — Enter and Space each open and close all 16 (32 pairs)',
      keyFailures.length === 0,
      keyFailures.slice(0, 4).join(' | '),
    );

    /** Tab from the first toggle and record where focus lands, 15 times. */
    const tabOrder = async () => {
      await toggles.nth(0).focus();
      const seen = [0];
      for (let i = 1; i < 16; i += 1) {
        await page.keyboard.press('Tab');
        seen.push(
          await page.evaluate((sel) => {
            const els = [...document.querySelectorAll(sel)];
            return els.indexOf(document.activeElement);
          }, TOGGLE),
        );
      }
      return seen;
    };

    const collapsedOrder = await tabOrder();
    check(
      'keyboard — Tab walks the 16 collapsed toggles in reading order, stopping at nothing else',
      collapsedOrder.every((v, i) => v === i),
      collapsedOrder.join(','),
    );

    /* Open everything and walk it again. A panel that put a focusable element in
       the flow would only show up here. */
    await page.evaluate((sel) => {
      for (const b of document.querySelectorAll(sel)) {
        if (b.getAttribute('aria-expanded') === 'false') b.click();
      }
    }, TOGGLE);
    await page.waitForTimeout(700);
    const expandedOrder = await tabOrder();
    check(
      'keyboard — and the same order with all 16 expanded, so no panel adds a tab stop',
      expandedOrder.every((v, i) => v === i),
      expandedOrder.join(','),
    );

    const focus = await page.evaluate(FOCUS_PROBE);
    check(
      'keyboard — the focused toggle is visibly focused',
      Boolean(focus?.visible),
      focus ? `${focus.tag} "${focus.label}" visible=${focus.visible}` : 'nothing focused',
    );

    /* ---------------------------------------------------------------- */
    /* Focus survives a panel closing above the scroll position         */
    /* ---------------------------------------------------------------- */

    /**
     * With all 16 open the page is long. Focus a late toggle, scroll it into
     * view, then close an *earlier* panel — which removes its height from the
     * flow and pulls everything below it upwards. If the browser does not keep
     * the focused element in view, a keyboard user is left looking at a
     * different part of the page than the one they are operating.
     */
    await toggles.nth(13).focus();
    await page.evaluate((sel) => {
      document.querySelectorAll(sel)[13].scrollIntoView({ block: 'center' });
    }, TOGGLE);
    await page.waitForTimeout(250);
    const before = await page.evaluate(FOCUS_PROBE);

    await page.evaluate((sel) => {
      document.querySelectorAll(sel)[1].click();
    }, TOGGLE);
    await page.waitForTimeout(700);
    const after = await page.evaluate(FOCUS_PROBE);

    check(
      'keyboard — closing an earlier panel does not steal focus',
      after?.tag === 'button' && after?.label === before?.label,
      `${before?.label} → ${after?.label}`,
    );
    check(
      'keyboard — and the focused control is still on screen after the reflow',
      Boolean(after?.inViewport),
      after ? `top ${Math.round(after.top)}px in a ${900}px viewport` : 'nothing focused',
    );

    /* ================================================================ */
    /* 3. ARIA on the assembled document                                */
    /* ================================================================ */

    const aria = await page.evaluate((sel) => {
      const out = { resolves: 0, labelled: 0, expandedMatchesVisible: 0, total: 0 };
      for (const b of document.querySelectorAll(sel)) {
        out.total += 1;
        const panel = document.getElementById(b.getAttribute('aria-controls'));
        if (panel) out.resolves += 1;
        if (panel && document.getElementById(panel.getAttribute('aria-labelledby')) === b) {
          out.labelled += 1;
        }
        const expanded = b.getAttribute('aria-expanded') === 'true';
        const visible =
          panel?.checkVisibility({ visibilityProperty: true, opacityProperty: true }) ?? false;
        if (expanded === visible) out.expandedMatchesVisible += 1;
      }
      return out;
    }, TOGGLE);
    check(
      'aria — all 16 controls resolve, all 16 panels point back, all 16 states match reality',
      aria.total === 16 &&
        aria.resolves === 16 &&
        aria.labelled === 16 &&
        aria.expandedMatchesVisible === 16,
      JSON.stringify(aria),
    );

    /* ================================================================ */
    /* 4. Heading hierarchy on the assembled document                   */
    /* ================================================================ */

    /* Phase 5 found a skipped level that lived in **neither** component — it
       only exists once the sections are next to each other, which is why this is
       measured here and not in Phase 13. Measured with every panel open, so an
       in-answer heading is in the ladder. */
    const headings = await page.evaluate(HEADING_PROBE);
    const h1s = headings.filter((h) => h.level === 1);
    check('document — exactly one h1', h1s.length === 1, h1s.map((h) => h.text).join(' | '));

    const skips = [];
    for (let i = 1; i < headings.length; i += 1) {
      const jump = headings[i].level - headings[i - 1].level;
      if (jump > 1) {
        skips.push(
          `h${headings[i - 1].level} "${headings[i - 1].text}" -> h${headings[i].level} "${headings[i].text}"`,
        );
      }
    }
    check(
      `document — ${headings.length} headings with all panels open, no level skipped`,
      skips.length === 0,
      skips.join(' | '),
    );
    /* A floor: the 16 questions must be *in* that ladder, not filtered out of it. */
    const h3s = headings.filter((h) => h.level === 3).length;
    check(
      'document — the 16 questions are in the ladder as h3, not excluded from it',
      h3s >= 16,
      `${h3s} h3 headings counted`,
    );

    /* ================================================================ */
    /* 5. Contrast on the real page with the real copy                  */
    /* ================================================================ */

    /* Phase 5's mosaic failed because its scrim had been tuned against shorter
       fixture copy. Measured here with every panel open, since a closed panel is
       `visibility: hidden` and the probe correctly skips it. */
    const pairings = await page.evaluate(CONTRAST_PROBE);
    const failures = pairings.filter((p) => p.ratio < p.min);
    check(
      `contrast — ${pairings.length} pairings measured off the real page`,
      failures.length === 0,
      `${failures.length} below threshold`,
    );
    for (const f of failures) {
      console.log(
        `         "${f.text}" · ${f.colour} at ${f.size}px · ${f.ratio}:1 needs ${f.min}${f.large ? ' (large)' : ''}`,
      );
    }
    /* The floor, again by name: an answer run and a question run must both be in
       that set. "0 below threshold" is equally true of a probe that sampled
       nothing — which is exactly what this probe was doing until Phase 13. */
    const sawQuestion = pairings.some((p) => p.text?.includes('best time'));
    const sawAnswer = pairings.some((p) => p.text?.includes('dry season'));
    check(
      'contrast — the questions and the answers were both actually reached',
      sawQuestion && sawAnswer && pairings.length > 100,
      `question ${sawQuestion} · answer ${sawAnswer} · ${pairings.length} runs`,
    );

    const overMedia = await measureOverMedia(page);
    check(
      `contrast over photography — ${overMedia.measured} runs sampled pixel-by-pixel, 5th percentile`,
      overMedia.failures.length === 0,
      `${overMedia.failures.length} below threshold across ${overMedia.sections} subtrees`,
    );
    for (const f of overMedia.failures) {
      console.log(`         ${f.component} · "${f.text}" · ${f.ratio}:1 needs ${f.min}`);
    }
    const REQUIRED = ['FAQs', 'Safari related Questions', 'Are you ready to embark'];
    const notSampled = REQUIRED.filter(
      (t) => !overMedia.runs.some((r) => r.text.startsWith(t)),
    );
    check(
      'contrast over photography — the banner and the CTA band were sampled, not merely declared',
      notSampled.length === 0,
      notSampled.length
        ? `NOT MEASURED: ${notSampled.join(' | ')}`
        : REQUIRED.map((t) => {
            const r = overMedia.runs.find((run) => run.text.startsWith(t));
            return `"${t.slice(0, 16)}" p5 ${r.ratio}:1`;
          }).join(' · '),
    );

    /* ================================================================ */
    /* 6. Long answers at 390                                           */
    /* ================================================================ */

    /**
     * Every panel open at the narrowest width. Two failure modes, and neither
     * shows up at 1440: a long unbroken run pushing the document wider than the
     * viewport, and a panel whose measured height is smaller than its content —
     * the `grid-rows-[1fr]` animation clipping what it was supposed to reveal.
     */
    await page.setViewportSize({ width: 390, height: 800 });

    /**
     * ⚠ **Re-open everything, and assert that it worked.**
     *
     * The focus test above closes panel 2 and never reopens it, so this check
     * inherited one collapsed panel — whose height is 0 against real content —
     * and reported that answer 2 "clips its own answer" at 390. It does not:
     * measured on a clean 390px load, all sixteen rows equal their content
     * exactly. A check that reports a real-sounding defect because of a
     * precondition it never stated is worse than no check, so the precondition
     * is now stated and asserted.
     */
    await page.evaluate((sel) => {
      for (const b of document.querySelectorAll(sel)) {
        if (b.getAttribute('aria-expanded') === 'false') b.click();
      }
    }, TOGGLE);
    /* Counted in a second evaluate, after a tick. Reading `aria-expanded` in the
       same turn as the `click()` reads the DOM *before* React re-renders, and
       reported 15/16 for sixteen successful clicks. */
    await page.waitForTimeout(600);
    const reopened = await page.evaluate(
      (sel) =>
        [...document.querySelectorAll(sel)].filter(
          (b) => b.getAttribute('aria-expanded') === 'true',
        ).length,
      TOGGLE,
    );
    check('390px — all 16 panels are open before the long-answer check runs', reopened === 16, `${reopened}/16 open`);

    /* And settle: `grid-template-rows` is a transitioned property, so narrowing
       the viewport re-animates every row to its new height. Polled rather than
       waited on a guessed duration. */
    await page.waitForFunction(
      (sel) => {
        const sig = [...document.querySelectorAll(sel)]
          .map((b) => Math.round(document.getElementById(b.getAttribute('aria-controls')).getBoundingClientRect().height))
          .join(',');
        const settled = window.__lastSig === sig;
        window.__lastSig = sig;
        return settled;
      },
      TOGGLE,
      { polling: 250, timeout: 10_000 },
    );

    const narrow = await page.evaluate((sel) => {
      const clipped = [];
      let widest = 0;
      for (const b of document.querySelectorAll(sel)) {
        const panel = document.getElementById(b.getAttribute('aria-controls'));
        const inner = panel?.firstElementChild;
        if (!panel || !inner) continue;
        if (inner.scrollHeight - panel.getBoundingClientRect().height > 2) {
          clipped.push(b.textContent.trim().slice(0, 30));
        }
        widest = Math.max(widest, inner.scrollWidth);
      }
      return {
        clipped,
        widest,
        viewport: document.documentElement.clientWidth,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    }, TOGGLE);
    check(
      '390px — all 16 expanded, no panel clips its own answer',
      narrow.clipped.length === 0,
      narrow.clipped.slice(0, 3).join(' | '),
    );
    check(
      '390px — no answer is wider than the column it sits in',
      narrow.widest <= narrow.viewport && narrow.overflow <= 1,
      `widest content ${narrow.widest}px in a ${narrow.viewport}px viewport, ${narrow.overflow}px overflow`,
    );

    /* ================================================================ */
    /* 7. Reduced motion on the assembled page                          */
    /* ================================================================ */

    const reduced = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    });
    await reduced.goto(`${BASE}${PATH}`, { waitUntil: 'networkidle' });
    const motion = await reduced.evaluate((sel) => {
      const b = document.querySelector(sel);
      const panel = document.getElementById(b.getAttribute('aria-controls'));
      return getComputedStyle(panel.parentElement).transitionProperty;
    }, TOGGLE);
    check(
      'reduced motion — the panel transition is removed, not shortened',
      motion === 'none',
      motion,
    );
    const rToggle = reduced.locator(TOGGLE).first();
    await rToggle.click();
    await reduced.waitForTimeout(200);
    const rOpen = await reduced.evaluate(
      (sel) => {
        const b = document.querySelector(sel);
        const panel = document.getElementById(b.getAttribute('aria-controls'));
        return {
          expanded: b.getAttribute('aria-expanded'),
          visible: panel.checkVisibility({ visibilityProperty: true, opacityProperty: true }),
        };
      },
      TOGGLE,
    );
    check(
      'reduced motion — and the disclosure still opens',
      rOpen.expanded === 'true' && rOpen.visible,
      JSON.stringify(rOpen),
    );
    await reduced.close();
  } finally {
    await browser.close();
    await server.close();
  }

  const failed = results.filter((r) => !r.pass);
  console.log(
    `\nPHASE 15 GATE: ${failed.length ? `FAIL — ${failed.length}/${results.length} checks failed` : `PASS — ${results.length} checks`}`,
  );
  process.exit(failed.length ? 1 : 0);
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
