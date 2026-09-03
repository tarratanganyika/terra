import Image from 'next/image';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import type { PageBannerContent } from '@/types/content';

/**
 * The page title over a full-bleed photograph — what every interior page opens
 * with, where the homepage opens with `Hero`.
 *
 * Deliberately thin (**decision I**): no eyebrow, no CTA, no slideshow, because
 * the original is one `h1` over one CSS background image and the other 21 pages
 * have not been measured. `Hero` already exists for the case with
 * furniture; adding fields here against pages nobody has looked at is how a
 * component acquires props no page uses.
 *
 * ## The subtitle
 *
 * Optional, and the About page passes none — **decision I working, not a
 * reversal of it**. Phase 7 gave the type no eyebrow, CTA or slideshow "because
 * the original has none" for the page that had been measured; the FAQs page is
 * a measurement that adds one field. Absence renders no element, so About's
 * banner is byte-identical to what its gate already passed.
 *
 * The original marks it up as an `h4`. It renders as a paragraph here: a
 * subtitle that restates the `h1` in other words is not a section of the
 * document, and an `h4` directly under an `h1` would also skip two levels —
 * the defect Phase 5 found living in neither component.
 *
 * At full white, not `white/85`. The derivation says why: over
 * `cheetar-from-serengeti.jpg` at the shipped 60%, 20px white measures p5 5.6
 * against a 4.5 requirement, and `white/85` measures 4.6. Both pass; one has
 * margin. The body copy elsewhere on the site uses `white/85` over grounds that
 * were derived for it, and this run was not.
 *
 * ## The scrim is set by the header, not by the heading
 *
 * The banner's own copy is one `h1` at 36–56px. That is large text, so it needs
 * 3:1, and the derivation says slate/32 clears it.
 *
 * But this is the **first section on the page**, and decision D leaves the
 * header transparent at rest — so the nav's nine 12px white labels sit on this
 * photograph too, and 12px needs **4.5:1**. That moves the floor to slate/51.
 * The exact shape of Phase 5's hero finding, which was that the h1 and the
 * tagline passed on every slide while the 12px eyebrow failed on two of four:
 * the smallest text sets the scrim, and here the smallest text is not even in
 * this component.
 *
 * ⚠ **Derived per photograph, not carried between pages.** The FAQs banner was
 * re-derived in Phase 13 rather than inheriting this number: the picture under
 * a scrim is what the scrim is a property of. Its floor came out at 0.51 as
 * well — the same figure for a different reason, which is worth knowing and is
 * not something either page could have assumed. The original ships 0.3 there,
 * and 0.3 fails.
 *
 * Ships at **60%**, above the 51% floor, with the margin where Phase 5 put it
 * (p5 5.67:1 against a 4.5 requirement). Numbers from
 * `scripts/derive-scrim.mjs`, re-measured on the rendered page by the gate.
 *
 * ⚠ That 60% used to be justified partly by matching the hero's flat 60%, and
 * **the hero no longer has one**: `Hero` ships a gradient with two dark ends and
 * a clear middle (0.62 / 0 / 0.62), so there is no single density to match. The
 * banner is a 460px band whose copy is centred in it — one band, not two — so
 * the shape does not transfer, and 60% now stands on its own derivation rather
 * than on the hero's. If this band is ever re-derived, do it against its own
 * photograph.
 *
 * The photograph takes real `alt` rather than `alt=""`: here it *is* the
 * section — an `h1` and a picture, and removing the picture removes half the
 * content. `VisionMission` and `CtaBand` pass `alt=""` for the opposite reason,
 * their images being ground for copy that stands on its own. Same line
 * `Hero` and `CtaBand` already drew.
 */

export interface PageBannerProps {
  content: PageBannerContent;
}

export function PageBanner({ content }: PageBannerProps) {
  const { heading, subtitle, image } = content;

  return (
    <section className="relative flex w-full items-center justify-center overflow-hidden">
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        /* Above the fold on every interior page — this is the first thing in
           `main`. `preload` replaces the `priority` prop Next 16 deprecates. */
        preload
        sizes="100vw"
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* See the note above: 60%, against a derived floor of 51%. */}
      <div aria-hidden className="absolute inset-0 bg-slate/60" />

      {/* The padding, not a margin, is what clears the fixed header — the band
          keeps its full height and the photograph runs behind the nav, which is
          the whole point of a transparent header. Header is 60px, 77px from the
          `nav` breakpoint. */}
      {/* `data-over-media` marks this subtree for the gate's pixel-sampling
          probe: there is no CSS background behind this copy, only a scrim over a
          photograph. See `Hero`. */}
      <div
        data-over-media="banner"
        className="relative mx-auto w-full max-w-[1280px] px-[5%] pt-[calc(60px+4rem)] pb-16 text-center text-white nav:pt-[calc(77px+6rem)] nav:pb-24"
      >
        {/* No local size override — globals.css owns the h1 ladder. */}
        <h1 className="text-white">
          <SplitHeadingRuns heading={heading} />
        </h1>

        {/* No element at all when there is no subtitle — an empty `p` would put
            a dead node in the tree and change About's rendered output, which
            its gate already measured. */}
        {subtitle ? (
          <p className="pt-4 text-lead text-white">{subtitle}</p>
        ) : null}
      </div>
    </section>
  );
}
