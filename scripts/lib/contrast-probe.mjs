/**
 * Rendered-contrast measurement, shared by the Phase 3 and Phase 5 gates.
 *
 * Extracted from `verify-phase3.mjs` in Phase 5 for the same reason the image
 * header parser was extracted in Phase 2: two gates measuring the same property
 * two ways is two chances to be wrong, and the second one would inherit none of
 * the corrections the first one paid for. Both of the bugs recorded below
 * produced *confident wrong numbers* rather than errors, which is exactly the
 * kind of thing a re-implementation repeats.
 *
 * Two probes, because there are two kinds of ground:
 *
 *   `CONTRAST_PROBE`   text over a CSS background colour — resolved from the DOM
 *   `measureOverMedia` text over a photograph — sampled from rendered pixels
 *
 * Neither measures the palette. `contrast-audit.mjs` does that, and it passed 27
 * pairings while three components painted gold on a light ground: a token audit
 * proves the colours pair safely and says nothing about which one a component
 * reached for.
 */
import sharp from 'sharp';

/**
 * Walks every text node, resolves the colour it is painted in against the first
 * non-transparent background behind it, and returns the WCAG ratio.
 *
 * Runs in the browser — `page.evaluate(CONTRAST_PROBE)` — so it is self-contained
 * by necessity, not by style.
 *
 * Text over a photograph returns no ground and is skipped here; those subtrees
 * are marked `data-over-media` and go to `measureOverMedia` below.
 */
export const CONTRAST_PROBE = () => {
  const lum = (rgb) => {
    const [r, g, b] = rgb.map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const parse = (s) => {
    const m = s.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const parts = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return { rgb: parts.slice(0, 3), a: parts.length > 3 ? parts[3] : 1 };
  };
  const over = (fg, bg) => fg.rgb.map((c, i) => c * fg.a + bg[i] * (1 - fg.a));

  const groundOf = (el) => {
    let node = el;
    const stack = [];
    while (node && node !== document.documentElement) {
      const cs = getComputedStyle(node);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return null; // photo/gradient
      const bg = parse(cs.backgroundColor);
      if (bg && bg.a > 0) {
        stack.push(bg);
        if (bg.a === 1) break;
      }
      node = node.parentElement;
    }
    let ground = [255, 255, 255];
    for (const layer of stack.reverse()) ground = over(layer, ground);
    return ground;
  };

  const out = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.textContent.trim();
    if (!text) continue;
    const el = n.parentElement;
    if (!el || seen.has(el)) continue;
    seen.add(el);
    // Gallery scaffolding is not a component. `[data-over-media]` subtrees are
    // measured by the pixel probe instead.
    if (el.closest('[data-gallery-label], [data-over-media]')) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.opacity === '0') continue;
    /* An `inert` subtree is not presented to anyone — the closed drawer's panels
       sit off-canvas at full opacity, and measuring them reports failures for
       text no one can see or reach. Phase 3 never hit this because the gallery
       route renders the drawer open. */
    if (el.closest('[inert]')) continue;

    const ground = groundOf(el);
    if (!ground) continue; // over imagery — see the note above

    const fg = parse(cs.color);
    if (!fg) continue;
    const colour = over(fg, ground);
    const l1 = lum(colour);
    const l2 = lum(ground);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

    const size = parseFloat(cs.fontSize);
    const bold = parseInt(cs.fontWeight, 10) >= 700;
    const large = size >= 24 || (size >= 18.66 && bold);

    out.push({
      text: text.slice(0, 42),
      ratio: Math.round(ratio * 100) / 100,
      min: large ? 3 : 4.5,
      large,
      colour: cs.color,
      size,
      component: el.closest('[data-component]')?.getAttribute('data-component') ?? '?',
    });
  }
  return out;
};

const srgb = (v) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const lum = (r, g, b) => 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b);

/**
 * Contrast for copy sitting on photography, measured by pixel because there is
 * no CSS background colour to resolve — only an `<img>` sibling and a scrim.
 * Several component docblocks claim the scrim is what makes their section legible;
 * this is what checks the claim rather than repeating it.
 *
 * Method: hide the individual run, screenshot the box it occupied, decode to raw
 * pixels, composite the glyph colour **with its alpha** over every background
 * pixel, and take the ratio distribution.
 *
 * **Threshold: the 5th percentile, not the single worst pixel.** WCAG defines no
 * method for text over imagery. A strict minimum rejects every photographic band
 * on the site over one blown-out pixel in a 400x60 box; a 5th percentile is a
 * real bound on how much of a run may be washed out. Both numbers are returned
 * so the margin stays visible.
 *
 * @param {import('playwright').Page} page
 * @param {string} [selector] Scope. Defaults to every declared subtree; Phase 5
 *   narrows it to the hero so the same copy can be re-measured against each of
 *   the four background slides, which differ enough in brightness that measuring
 *   whichever one happened to be showing is not a measurement.
 * @returns {Promise<{sections: number, measured: number, failures: object[], runs: object[]}>}
 *
 * `runs` lists every run that was actually sampled, not only the failing ones.
 * Added in Phase 8, because "0 below threshold" is equally true of a scrim that
 * works and of a selector that matched nothing — and a caller cannot tell those
 * apart from a failure count. Phase 7's walker returned 23 strings where the
 * content held 26 and every check passed; incompleteness reads as success. A
 * caller that declares a subtree can now assert its own copy was measured.
 *
 * Additive: `sections`, `measured` and `failures` are unchanged, so the Phase 3
 * and Phase 5 gates see exactly what they saw before.
 */
export async function measureOverMedia(page, selector = '[data-over-media]') {
  const sections = await page.$$(selector);
  const failures = [];
  /* Not `runs`: the loop below already binds that name to the element handles it
     iterates, and pushing into *that* array mid-`for...of` extends the sequence
     being walked — the next value yielded is a plain result object with no
     `.evaluate` on it. */
  const sampled = [];
  let measured = 0;

  for (const section of sections) {
    /* `a` is in the list for the header nav, whose links sit on the hero
       photograph through a transparent fixed header. Without it those nine
       labels are measured by neither probe: the DOM walker resolves their ground
       to `paper` — the body colour four levels up, which is not what is behind
       them — and reported white-on-paper at 1.13:1, a number describing a
       situation that does not occur. `li` alone does not reach them, because a
       nav item's text belongs to the `a` inside it and the `ownText` guard below
       correctly rejects the wrapper. */
    const runs = await section.$$('p, h1, h2, h3, blockquote, li, a');
    for (const run of runs) {
      const info = await run.evaluate((el) => {
        const cs = getComputedStyle(el);
        const size = parseFloat(cs.fontSize);
        const bold = parseInt(cs.fontWeight, 10) >= 700;
        /* A run that paints its own opaque fill does not sit on the photograph
           at all — every CTA on this page is `bg-gold`. Hiding it to sample
           behind it removes the very thing its label sits on and would measure
           ink against a sky. That pairing is gold/ink, it is fixed by the
           palette, and `contrast-audit.mjs` and the Phase 3 gate both assert it
           at 5.98:1. */
        const opaqueFill = (el) => {
          const m = getComputedStyle(el).backgroundColor.match(/rgba?\(([^)]+)\)/);
          return m ? Number(m[1].split(/[\s,/]+/).filter(Boolean)[3] ?? 1) === 1 : false;
        };
        if (opaqueFill(el)) return { text: '' };
        /* Not displayed is not "on the photograph" either. Phase 10's header
           dropdown is `visibility: hidden` at rest and **still has client
           rects**, so without this it would be sampled: a real number for text
           nobody can see, which is the Phase 5 nav finding in a new place. */
        if (cs.visibility === 'hidden' || cs.opacity === '0') return { text: '' };
        /* The same argument as the own-fill rule, one level out: a run inside an
           opaque panel sits on that panel, whatever the panel sits on. The
           dropdown's links are on `slate` even though the nav around them is
           over an elephant. Walk stops at the `data-over-media` root, so the
           marker itself never counts as the covering ground. */
        for (let p = el.parentElement; p && !p.hasAttribute('data-over-media'); p = p.parentElement) {
          if (opaqueFill(p)) return { text: '' };
        }
        /* Tailwind's `/85` opacity syntax computes to `oklab(... / 0.85)`, not to
           `rgba()`. Scraping numbers out of that string with a regex reads oklab
           components as if they were 0-255 sRGB and produces nonsense — it
           reported white text as 1:1 against white. Painting the colour into a
           canvas and reading the pixel back makes the browser do the conversion,
           whatever colour syntax it computed to. */
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = cs.color;
        ctx.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
        // Only leaf runs — a wrapper's box spans its children and would sample
        // background the wrapper's own text never sits on.
        const ownText = [...el.childNodes]
          .filter((n) => n.nodeType === 3)
          .map((n) => n.textContent.trim())
          .join('');
        return {
          text: ownText.slice(0, 42),
          colour: cs.color,
          rgba: [r, g, b, a / 255],
          size,
          min: size >= 24 || (size >= 18.66 && bold) ? 3 : 4.5,
          component: el.closest('[data-component]')?.getAttribute('data-component') ?? '?',
        };
      });
      if (!info.text) continue;

      /* `page.screenshot({clip})` clips against the *viewport*, so a run further
         down the document produces "clipped area outside the resulting image".
         Scroll to it first, then re-read the box in the new scroll position.

         A plain `scrollIntoView`, deliberately not Playwright's
         `scrollIntoViewIfNeeded`: that one runs actionability checks and waits
         for the element to be *stable*, and the hero's ken-burns animation is
         `infinite alternate`, so nothing on this page is ever stable and the call
         blocks until the suite times out. Cost one seven-minute hang. */
      await run.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await page.waitForTimeout(150);
      const box = await run.boundingBox();
      if (!box || box.width < 4 || box.height < 4) continue;

      const viewport = page.viewportSize();
      const clip = {
        x: Math.max(0, Math.round(box.x)),
        y: Math.max(0, Math.round(box.y)),
        width: Math.round(Math.min(box.width, viewport.width - Math.max(0, box.x))),
        height: Math.round(Math.min(box.height, viewport.height - Math.max(0, box.y))),
      };
      if (clip.width < 4 || clip.height < 4) continue;

      // Hide only this run, so the sample is the ground it actually sits on.
      await run.evaluate((el) => (el.style.visibility = 'hidden'));
      // `animations: 'disabled'` freezes the hero cross-fade so the sample is
      // deterministic rather than whichever slide happened to be mid-fade.
      const shot = await page.screenshot({ clip, animations: 'disabled' });
      await run.evaluate((el) => (el.style.visibility = ''));

      const { data, info: meta } = await sharp(shot).raw().toBuffer({ resolveWithObject: true });

      const [fr, fg_, fb, fa] = info.rgba;

      /* Composite the glyph colour over each background pixel before measuring.
         `text-white/85` is not white — it is 85% white over whatever is behind
         it, and against a pale sky that lands far closer to the ground than the
         token name suggests. */
      const ratios = [];
      for (let i = 0; i < data.length; i += meta.channels) {
        const [br, bg_, bb] = [data[i], data[i + 1], data[i + 2]];
        const painted = lum(
          fr * fa + br * (1 - fa),
          fg_ * fa + bg_ * (1 - fa),
          fb * fa + bb * (1 - fa),
        );
        const ground = lum(br, bg_, bb);
        ratios.push((Math.max(painted, ground) + 0.05) / (Math.min(painted, ground) + 0.05));
      }
      ratios.sort((a, b) => a - b);

      const worst = ratios[0];
      const p5 = ratios[Math.floor(ratios.length * 0.05)];

      measured += 1;
      const result = {
        ...info,
        ratio: Math.round(p5 * 100) / 100,
        worst: Math.round(worst * 100) / 100,
      };
      sampled.push(result);
      if (p5 < info.min) failures.push(result);
    }
  }

  return { sections: sections.length, measured, failures, runs: sampled };
}
