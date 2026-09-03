import Image from 'next/image';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import { HOME_WIDE_CONTAINER } from '@/lib/section';
import type { TrustStripContent } from '@/types/content';

/**
 * § 2 — "Working under known regulatories". New for Terra; asilia has no
 * equivalent band, so only the spacing rhythm and the type scale are inherited.
 *
 * **It is not a carousel, and the original's is not really one either.** The live
 * DOM shows an Elementor `image-carousel` with nine `.swiper-slide` nodes
 * autoplaying at a measured 4514ms — but six of the nine are
 * `swiper-slide-duplicate` loop clones, so there are **3 unique logos**, and
 * three logos fit on one row at every width down to 390px. The autoplay exists
 * because `image-carousel` is the widget that was reached for, not because
 * anything needs to move. Reproducing it would animate a row that is already
 * fully visible.
 *
 * The logos come from the full-size originals (769x859, 330x330, 600x431), not
 * from the 54-84px Elementor thumbnails the live page serves — a Phase 1
 * instruction, and the reason they stay sharp at 60px on a retina display.
 *
 * `object-contain` inside a fixed-height box, because the three files have
 * wildly different aspect ratios (0.90, 1.00, 1.39) and a shared height is the
 * only thing that makes them read as a set.
 *
 * ## Phase 7 made the heading a label
 *
 * The strip was attached under the reviews and the two were **one moment** in
 * the approved rhythm, budgeted at 0.6 viewport heights together. A moment
 * carries one dominant idea, and the `h2` here was a second one — Phase 5 had
 * promoted it from `h3` to fix a skipped heading level, which was right about
 * the structure and left the page with two `h2`s inside one moment.
 *
 * So the tag went and the text stayed: a `p`, sitting beside the logos as the
 * label it always read as. The logos dropped 60px → 52px and the padding
 * halved, for the same budget.
 *
 * ## Phase 8 removed the section it was attached to, and the argument with it
 *
 * The reviews section is gone (decision AH — no verified quotation exists, so
 * 8A's omit branch applied). Three consequences, and none of them is that the
 * `p` goes back to being an `h2`: 8B asks for *one quiet eyebrow/label*, which
 * is what a `p` at `text-small` is, and the CTA below now owns the close's only
 * heading, so there is still no level to skip.
 *
 * ⚠ **The bottom padding is no longer symmetric, and that is the point.** The
 * small `py` was bought on the argument that the strip is *attached to the
 * proof it corroborates*; with the proof gone, symmetric padding left the strip
 * floating equidistant between the cinematic band above and the page's final
 * call to action below. Measured ink-to-ink at 1440 it was **117px above and
 * 110px below** — the tightest boundary on the whole page, against an editorial
 * run that holds 147-264px — so the strip read as more attached to the CTA than
 * to anything it corroborates. `pb-12 tablet:pb-16` reverses that: the strip
 * keeps its small top padding and belongs upward, and the CTA gets a boundary
 * at the editorial floor instead of below it. Findings §13.3.
 *
 * ⚠ **The list's alignment was changed and then changed back**, and the reason
 * is worth more than the edit was. It looked as though `justify-center` on a
 * growing flex item was leaving the last logo 18px short of the container's
 * content edge — 72px of gap at 1440 against a container whose `px-[5%]` "must
 * be" 54px of 1080. It is not: **percentage padding resolves against the
 * containing block**, which is the full-width `<section>`, so the padding is 5%
 * of the *viewport* — 72px at 1440, 90px at 1800 — and the logos were already
 * flush. Measured, `lastLogoToContentRightPx` is **0.0 at both desktop widths**.
 *
 * The instrument now records the content box beside the border box so the next
 * reader cannot make the same subtraction. Phase 10 removes that separate close
 * width entirely and aligns this row to `HOME_WIDE_CONTAINER`.
 */

export interface TrustLogoStripProps {
  content: TrustStripContent;
}

export function TrustLogoStrip({ content }: TrustLogoStripProps) {
  return (
    <section className="w-full bg-paper">
      <div
        className={`${HOME_WIDE_CONTAINER} flex flex-col items-center gap-5 pt-5 pb-12 text-center tablet:flex-row tablet:justify-between tablet:gap-12 tablet:pt-6 tablet:pb-16 tablet:text-left`}
      >
        {/* A `p`, not the `h2` this was — see the docblock: the strip shares the
            reviews' moment and a moment carries one heading.

            ⚠ **`text-small`, not `label-ui`.** `label-ui` is the eyebrow style
            and it `text-transform: uppercase`s, which everywhere else on this
            page is a no-op because those strings are already uppercase in the
            content layer. This one is title case, so the class would render copy
            the content file does not contain — and `verify-phase4` reads
            `innerText`, which applies the transform, so it caught it as a
            missing section. Decision F is about not silently rewriting the
            user's wording; a CSS transform is a quieter way to do the same
            thing. */}
        <p className="shrink-0 text-small font-semibold text-slate">
          <SplitHeadingRuns heading={content.heading} />
        </p>

        <ul className="flex flex-wrap items-center justify-center gap-8 tablet:flex-nowrap tablet:gap-12">
          {content.logos.map((logo) => (
            <li key={logo.src} className="flex h-[52px] items-center">
              <Image
                src={logo.src}
                alt={logo.alt}
                width={logo.width}
                height={logo.height}
                loading="lazy"
                className="h-full w-auto object-contain"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
