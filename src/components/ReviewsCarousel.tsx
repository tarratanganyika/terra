'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { ChevronIcon } from '@/components/icons';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import { cn } from '@/lib/utils';
import type { ReviewsContent } from '@/types/content';

/**
 * § 7 — the testimonial section. Ported from asilia's `ReviewsCarousel`; the
 * timing and the quote-mark treatment survive, the layout does not.
 *
 * asilia's is a full-bleed 100vh photo slider with the quote laid over the
 * image. Terra's is a two-column section on `paper`: eyebrow, heading, rule and
 * quote on the left, a pair of offset photographs on the right. Same component
 * name, same 8s cadence, different furniture.
 *
 * **What is carried verbatim, on the user's decision (C):**
 *
 * - the eyebrow reads "WHAT THE SAY ABVOUT US" — two typos, both in the original;
 * - the heading is "Trip Advisor Reviews here", an unfinished note;
 * - the single slide is lorem ipsum, attributed to "Benson", "TRAVELER".
 *
 * There is **no TripAdvisor integration on the page** — no widget, embed, iframe
 * or API call anywhere in the served HTML — so nothing was dropped in the port
 * and there is no logo to render beside the quote, as asilia's has. All of this
 * is flagged in `findings.md` for rewriting; the component takes real reviews the
 * moment they exist and grows its controls automatically.
 *
 * **The 8s autoplay is inherited but dormant.** asilia measured transitions
 * 8.25s apart (8s delay + a 250ms transform) and confirmed that clicking does not
 * stop it, only restarts the delay — which is why the timer keys off `index`.
 * Terra has one slide, so it never fires. Phase 1 watched for 45 seconds and saw
 * no change, and explicitly recorded that this is *not* evidence autoplay is
 * disabled: with one slide there is nothing to rotate.
 *
 * The quote marks belong to the CSS, not the copy — `blockquote p::before/after`
 * on the original, and the content data stores the quotes without them.
 */

export interface ReviewsCarouselProps {
  content: ReviewsContent;
}

/** asilia's measured gap between transitions, less the 250ms transform. */
const AUTOPLAY_DELAY_MS = 8000;

export function ReviewsCarousel({ content }: ReviewsCarouselProps) {
  const { eyebrow, heading, slides, images } = content;
  const [index, setIndex] = useState(0);
  const slideCount = slides.length;
  const lastIndex = slideCount - 1;

  useEffect(() => {
    if (slideCount < 2) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % slideCount), AUTOPLAY_DELAY_MS);
    return () => clearTimeout(timer);
  }, [index, slideCount]);

  const slide = slides[index];

  return (
    <section id="reviews" className="w-full bg-paper">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-12 px-[5%] py-16 tablet:grid-cols-2 tablet:py-24">
        <div>
          {eyebrow ? <p className="label-ui pb-3 text-slate">{eyebrow}</p> : null}

          <h2 className="pb-6">
            <SplitHeadingRuns heading={heading} />
          </h2>

          {/* The `divider` widget between the heading and the carousel. */}
          <div aria-hidden className="mb-8 h-[3px] w-[80px] bg-gold" />

          {slide ? (
            <div
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${slideCount}`}
              aria-live="polite"
            >
              <blockquote className="max-w-[576px]">
                <p className="pb-6 text-lead text-ink before:content-['“'] after:content-['”']">
                  {slide.quote}
                </p>
              </blockquote>

              <div className="flex items-center gap-4">
                {slide.avatar ? (
                  <Image
                    src={slide.avatar.src}
                    alt={slide.avatar.alt}
                    width={slide.avatar.width}
                    height={slide.avatar.height}
                    loading="lazy"
                    className="size-14 shrink-0 rounded-full object-cover"
                  />
                ) : null}
                <div>
                  {/* The 1.4em `<em>` upscale is an `h1` rule in globals.css, so
                      the author's script run is sized locally here. */}
                  <p className="font-script text-[2rem] leading-[1.1] text-slate">{slide.author}</p>
                  {/* NOT `text-ink-muted`. That token is Terra's own paragraph
                      grey `#7A7A7A`, which measures 3.80:1 on paper and is
                      recorded in the audit as a documented failure — available
                      for large or decorative text, never for a 12px label. */}
                  {slide.role ? <p className="label-ui-light text-ink/70">{slide.role}</p> : null}
                </div>
              </div>
            </div>
          ) : null}

          {/* Hidden at one slide: arrows that can never move and a single dot are
              chrome around nothing. They appear the moment real reviews land. */}
          {slideCount > 1 ? (
            <div className="mt-10 flex items-center gap-4">
              <button
                type="button"
                aria-label="Previous review"
                disabled={index === 0}
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-[30px] bg-slate text-white transition-all hover:bg-gold hover:text-ink disabled:cursor-default disabled:opacity-35"
              >
                <ChevronIcon facing="left" width={10} height={17} />
              </button>

              <div className="flex items-center">
                {slides.map((review, i) => (
                  <button
                    key={review.id}
                    type="button"
                    aria-label={`Go to review ${i + 1}`}
                    aria-current={i === index}
                    onClick={() => setIndex(i)}
                    className={cn(
                      'mx-[4px] h-[8px] w-[8px] cursor-pointer rounded-full bg-slate transition-opacity',
                      i === index ? 'opacity-100' : 'opacity-40',
                    )}
                  />
                ))}
              </div>

              <button
                type="button"
                aria-label="Next review"
                disabled={index === lastIndex}
                onClick={() => setIndex((i) => Math.min(lastIndex, i + 1))}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-[30px] bg-slate text-white transition-all hover:bg-gold hover:text-ink disabled:cursor-default disabled:opacity-35"
              >
                <ChevronIcon facing="right" width={10} height={17} />
              </button>
            </div>
          ) : null}
        </div>

        {/* The two decorative photographs, offset as on the original. Purely
            decorative, so they are `aria-hidden` and their alt text is empty —
            they carry no information the copy does not. */}
        {images.length > 0 ? (
          <div aria-hidden className="relative hidden tablet:block">
            <div className="grid grid-cols-2 gap-6">
              {images.slice(0, 2).map((image, i) => (
                <figure
                  key={image.src}
                  className={cn('aspect-[3/4] overflow-hidden rounded-card', i === 1 && 'mt-12')}
                >
                  <Image
                    src={image.src}
                    alt=""
                    width={image.width}
                    height={image.height}
                    loading="lazy"
                    sizes="25vw"
                    className="h-full w-full object-cover"
                  />
                </figure>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
