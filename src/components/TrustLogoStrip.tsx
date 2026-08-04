import Image from 'next/image';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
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
 */

export interface TrustLogoStripProps {
  content: TrustStripContent;
}

export function TrustLogoStrip({ content }: TrustLogoStripProps) {
  return (
    <section className="w-full bg-stone">
      <div className="mx-auto flex max-w-[1280px] flex-col items-center gap-8 px-[5%] py-10 text-center tablet:flex-row tablet:justify-between tablet:gap-12 tablet:py-8 tablet:text-left">
        {/* `h2` styled at `text-h3`. It is a section heading like every other
            one on the page, and as an `h3` it followed the hero's `h1` directly
            — a skipped level, which is what a screen-reader user hears as a
            missing section rather than a smaller one. The tag carries the
            structure; the utility carries the size, which is unchanged. */}
        <h2 className="max-w-[420px] shrink-0 text-h3">
          <SplitHeadingRuns heading={content.heading} />
        </h2>

        <ul className="flex flex-wrap items-center justify-center gap-8 tablet:flex-nowrap tablet:gap-12">
          {content.logos.map((logo) => (
            <li key={logo.src} className="flex h-[60px] items-center">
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
