import Image from 'next/image';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import type { PageBannerContent } from '@/types/content';

/**
 * The page title over a full-bleed photograph — what every interior page opens
 * with, where the homepage opens with `HeroSlider`.
 *
 * Deliberately thin (**decision I**): no eyebrow, no CTA, no slideshow, because
 * the original is one `h1` over one CSS background image and the other 21 pages
 * have not been measured. `HeroSlider` already exists for the case with
 * furniture; adding fields here against pages nobody has looked at is how a
 * component acquires props no page uses.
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
 * Ships at **60%**, above the 51% floor, because that is the weight
 * `HeroSlider` already carries — two full-bleed photographic bands with white
 * display type should not sit at visibly different densities, and the margin is
 * where Phase 5 put it (p5 5.67:1 against a 4.5 requirement). Numbers from
 * `scripts/derive-scrim.mjs`, re-measured on the rendered page by the gate.
 *
 * The photograph takes real `alt` rather than `alt=""`: here it *is* the
 * section — an `h1` and a picture, and removing the picture removes half the
 * content. `VisionMission` and `CtaBand` pass `alt=""` for the opposite reason,
 * their images being ground for copy that stands on its own. Same line
 * `HeroSlider` and `CtaBand` already drew.
 */

export interface PageBannerProps {
  content: PageBannerContent;
}

export function PageBanner({ content }: PageBannerProps) {
  const { heading, image } = content;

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

      {/* See the note above: 60%, floor 51%, matched to the hero. */}
      <div aria-hidden className="absolute inset-0 bg-slate/60" />

      {/* The padding, not a margin, is what clears the fixed header — the band
          keeps its full height and the photograph runs behind the nav, which is
          the whole point of a transparent header. Header is 60px, 77px from the
          `nav` breakpoint. */}
      {/* `data-over-media` marks this subtree for the gate's pixel-sampling
          probe: there is no CSS background behind this copy, only a scrim over a
          photograph. See `HeroSlider`. */}
      <div
        data-over-media="banner"
        className="relative mx-auto w-full max-w-[1280px] px-[5%] pt-[calc(60px+4rem)] pb-16 text-center text-white nav:pt-[calc(77px+6rem)] nav:pb-24"
      >
        {/* No local size override — globals.css owns the h1 ladder. */}
        <h1 className="text-white">
          <SplitHeadingRuns heading={heading} />
        </h1>
      </div>
    </section>
  );
}
