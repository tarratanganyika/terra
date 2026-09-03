import Image from 'next/image';

import { CtaButton } from '@/components/Button';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import type { HeroContent } from '@/types/content';

/**
 * The homepage hero: one photograph, one headline, two actions, no motion.
 *
 * Replaces `HeroSlider`, whose four cross-fading background images, dot rail,
 * pause control and Ken Burns drift all went with it. `HeroContent`'s docblock
 * carries the argument for the removal; what matters here is that **nothing in
 * this file is a client component**. There is no state, no timer and no effect,
 * so there is no `'use client'` — the only boundary in the section is `Button`,
 * which owns it because the secondary CTA opens the enquiry modal.
 *
 * ## The scrim is two bands, and the top one is not this section's copy
 *
 * `SiteHeader` is `fixed` and transparent at rest, so at scroll 0 its seven 12px
 * white nav labels sit on **this** photograph — which is why the header marks
 * itself `data-over-media` and why a scrim derived against the hero's own block
 * alone would leave them measured and failing. Findings §27.
 *
 * So the treatment is a single vertical gradient with two dark ends and a clear
 * middle, rather than the flat wash `HeroSlider` shipped:
 *
 *   rows   0-10%   0.66 -> 0.62   the header band
 *   rows 10-34%    0.62 -> 0      fade out
 *   rows 34-44%    0 -> 0.62      the photograph, and the fade back in
 *   rows 44-100%   0.62           the copy block
 *
 * Both weights are solved by `scripts/derive-scrim.mjs` against this exact file
 * and these exact bands: the header band needs **0.61** and the copy band
 * **0.49** on desktop. 0.62 clears both.
 *
 * ⚠ **The phone bound in the first derivation was not a phone bound.** It read
 * 0.60, described as "a portrait crop shows every row of the frame" — and every
 * *row* is right, but `region()` could not crop horizontally, so the case
 * measured all 1920 columns when a phone shows 499 of them. Re-derived over the
 * windows `measure-hero.mjs` records, at the `object-[30%_center]` crop below:
 *
 *              header band   copy band
 *    390x844      0.61          0.51
 *    768x1024     0.61          0.51
 *   1440x900      0.61          0.50
 *
 * 0.62 still clears all six, and the copy band now carries **0.11 of margin**
 * rather than the 0.02 the whole-frame number implied — the frame's brightest
 * rows are its sky, and the copy band never contained them. The scrim is
 * therefore unchanged by the recrop, which is the answer to the plan's
 * "re-check hero overlay/scrim after final crop" rather than an assumption that
 * it did not matter.
 *
 * **The point of the shape is the window around a third of the way down.** A
 * flat 0.60 — what shipped before — puts the entire frame at 40% visibility to
 * buy legibility for copy that occupies half of it. The plan calls this screen
 * "the principal undarkened photographic field", and a photograph behind a dark
 * rectangle is not that. This is findings §21's lever 2, adapted: pay for the
 * scrim where the type is, and only there.
 *
 * ⚠ **The copy block must stay below 44% of the section height at every width,**
 * which is the one invariant the gradient depends on. It is measured rather than
 * assumed: rendered at 390, 768, 1440 and 1800, the block's highest glyph row
 * reads 46.6% · 60.5% · 62.3% · 61.3%, and **390 binds** — a phone gives the
 * tallest block relative to its viewport, because the `h1` steps down only to
 * 52px while the headline takes two lines and the two CTAs stack. If a later
 * edit grows the block, `verify-phase3` and
 * `verify-phase5` re-measure the rendered contrast, so it surfaces as a contrast
 * failure rather than as a quiet regression.
 *
 * ## Floors
 *
 * `verify-contrast` exempts this subtree by name (`DISPLAY_BLOCKS`) at 3.35 and
 * the header at 2.85, but `verify-phase3` and `verify-phase5` call
 * `measureOverMedia` raw, whose tiering is WCAG's 4.5/3 with no exemption. The
 * strictest floor any gate applies is what the scrim was solved for: 4.5.
 */
export function Hero({ content }: { content: HeroContent }) {
  const { eyebrow, heading, subline, ctas, image } = content;

  return (
    <section className="relative h-screen w-full overflow-hidden">
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        /* The LCP element of the page. `preload` replaces `priority`, which
           Next 16 deprecates. */
        preload
        sizes="100vw"
        /* `object-[30%_center]`, not the `50% 50%` default, and the 30 is
           measured — `scripts/measure-hero.mjs`, `assets/hero.json`.

           The container is `h-screen`, so `object-cover` crops on the gap
           between the viewport's aspect and the source's 16:9. At 1440x900 and
           1800x1000 that gap is small and the frame survives nearly whole (90%
           and 100% of its width). At 390x844 it is enormous: the visible window
           is **499 source pixels, 26% of the frame**, and centred it lands at
           x 710-1209 — between the two giraffes. Both heads fall outside it.
           The phone hero rendered a headless torso and a second animal's flank:
           44% of the subject, none of it identifiable as a giraffe. At 768 the
           left head survived and the right giraffe was cropped to a headless
           rear at the frame edge.

           30% moves the window to x 426-925 at 390 and x 333-1143 at 768, which
           is **one complete giraffe, head included**, at both. The second animal
           is excluded cleanly rather than amputated — that is the reason the
           value is not higher: at 35% a sliver of its rear returns at 768, and
           at 38% the left giraffe's mouth reaches the frame edge at 390. Above
           1440 there is almost no horizontal overflow left to distribute, so the
           same value shifts the desktop frame 38px and changes nothing that can
           be seen; at 1800 it is inert. One value, no breakpoint branch.

           The giraffe faces left, so the looking-room this puts in front of it
           is the composition rather than a side effect. */
        className="h-full w-full object-cover object-[30%_center]"
      />

      {/* See the note above: derived, not chosen. `--color-slate` is 36,43,48;
          written as literal channels because a gradient stop cannot take a
          `bg-slate/62` opacity utility. */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(36,43,48,0.66)_0%,rgba(36,43,48,0.62)_10%,rgba(36,43,48,0.04)_28%,rgba(36,43,48,0)_34%,rgba(36,43,48,0.62)_44%,rgba(36,43,48,0.62)_100%)]"
      />

      <div className="absolute inset-0 flex items-end px-[5%] pb-[10vh]">
        {/* `data-over-media` marks this subtree for the gate's pixel-sampling
            contrast probe: there is no CSS background behind this copy, only a
            gradient over a photograph, so the DOM-walking probe cannot resolve a
            ground colour for it. See scripts/verify-phase3.mjs.

            `leading-[24px]` on the container, not on the button: `Button` sets no
            line-height and inherits this to reach its measured height. The
            subline sets its own leading back, because 24px on 18px body copy is
            tighter than the 30px `--text-body` pairs with. */}
        {/* 1200, not the 860 this started at. At 860 the headline broke as
            "Tanzania. The Whole / Book." — a four-word line whose last word is
            alone, which is a widow and reads as an accident. The line measures
            ~870px at 72px and ~1044px at the 86.4px the ≥1800 root zoom gives
            it, so 1200 sets it on **one line** from 1440 up. It still breaks
            after "The" at 768 and below, where nothing that long fits anyway.
            The subline keeps its own much narrower measure: the asymmetry
            between the two is the composition, not an oversight. */}
        <div data-over-media="hero" className="max-w-[1200px] leading-[24px] text-white">
          <p className="label-ui pb-4 text-white">{eyebrow}</p>

          {/* No local size override — globals.css owns the h1 ladder
              (52 <=540, 60 at 541-768, 72 from 769, x1.2 from 1800). */}
          <h1 className="pb-6 text-white">
            <SplitHeadingRuns heading={heading} />
          </h1>

          <p className="max-w-[38ch] pb-8 text-body leading-[1.6667] text-white">{subline}</p>

          {/* Gap, not a margin ladder: two actions of different shapes, and the
              text-arrow one has no pill to sit inside. */}
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
            {ctas.map((cta) => (
              <CtaButton key={cta.label} cta={cta} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
