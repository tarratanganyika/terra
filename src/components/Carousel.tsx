'use client';

import type { ReactNode } from 'react';
import { ChevronIcon } from '@/components/icons';
import { useCarousel } from '@/lib/useCarousel';
import { cn } from '@/lib/utils';

/**
 * The shared carousel shell. `useCarousel` is the headless half — paging, edge
 * detection, keyboard; this is the markup half — track, arrows, dots. Between
 * them they are the one primitive the spec asked `ItineraryCarousel` (6 cards)
 * and `ExperienceCarousel` (3) to share instead of duplicating scroll, keyboard
 * and ARIA logic twice.
 *
 * The spec also said: *"if that primitive grows past a screenful it is a signal
 * the two use cases differ more than assumed and should split."* It has not. Both
 * are a row of equal-width cards that shows fewer of them as the viewport
 * narrows, and the only thing they disagree on is how many.
 *
 * **Slides arrive as `children`, not as a render prop.** The first cut took
 * `items` + `renderItem`, which type-checked, linted and built — and then failed
 * at prerender: *"Functions cannot be passed directly to Client Components."*
 * Both call sites are server components, and a callback cannot cross that
 * boundary. The alternative was marking them `'use client'`, which would have
 * shipped six itinerary cards and their images to the browser as client
 * components to avoid rewriting one prop. Children are already-rendered
 * `ReactNode`s and serialise across the boundary fine, so the card trees stay on
 * the server and only the shell is client.
 *
 * **Gutters are padding, not `gap`.** With `gap` the arithmetic stops being
 * clean: three `basis-1/3` items plus two gaps overflow the track by two gaps, so
 * one `clientWidth` of scroll no longer lands on a card boundary and the
 * snap points drift out of phase with the paging. Padding inside each item, with
 * the track pulled out by the same amount, keeps one page exactly equal to one
 * screenful of cards at every breakpoint.
 *
 * The arrows and dots are hidden — not disabled — when everything fits on one
 * page. A control that can never do anything is noise, and at `nav:` width three
 * cards in a three-up carousel is the common case.
 */

export interface CarouselProps {
  /** `CarouselItem` elements. See the note above on why this is not a render prop. */
  children: ReactNode;
  /** Accessible name for the scrollable region. */
  label: string;
  /**
   * The ground the carousel sits on, which is what the controls have to contrast
   * against. Named for the background rather than for the controls so a call site
   * cannot get it backwards.
   */
  ground?: 'light' | 'dark';
}

/**
 * One slide. Its own component so the flex basis — how many cards are visible per
 * breakpoint — and the per-slide ARIA live in one place rather than being
 * restated at both call sites.
 *
 * It is inside the `'use client'` boundary but renders nothing interactive, so
 * whatever the caller passes as `children` is still server-rendered and arrives
 * here already serialised.
 */
export function CarouselItem({
  children,
  index,
  count,
  className = 'basis-full tablet:basis-1/2 nav:basis-1/3',
}: {
  children: ReactNode;
  index: number;
  count: number;
  className?: string;
}) {
  return (
    <li
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${count}`}
      className={cn('shrink-0 snap-start px-3', className)}
    >
      {children}
    </li>
  );
}

const ARROW =
  'flex h-10 w-10 cursor-pointer items-center justify-center rounded-[30px] transition-[color,background-color,opacity] disabled:cursor-default disabled:opacity-35';

export function Carousel({ children, label, ground = 'light' }: CarouselProps) {
  const { trackRef, page, pages, atStart, atEnd, scrollPrev, scrollNext, scrollToPage, onKeyDown } =
    useCarousel<HTMLUListElement>();

  const showControls = pages > 1;
  const onLight = ground === 'light';

  /* Hover goes gold on both grounds — the disc gets an ink label with it, which
     is the 5.98:1 pairing, never white on gold at 2.92:1. */
  const arrowTone = onLight
    ? 'bg-slate text-white hover:bg-gold hover:text-ink'
    : 'bg-white text-slate hover:bg-gold hover:text-ink';
  const dotTone = onLight ? 'bg-slate' : 'bg-white';
  /* `contrast-audit.mjs`: focus ring is gold on dark, ink on light. Gold on a
     light ground is 2.59-2.93:1 and misses the 3:1 floor for a UI affordance. */
  const ringTone = onLight ? 'focus-visible:ring-ink' : 'focus-visible:ring-gold';

  return (
    <div className="w-full">
      <ul
        ref={trackRef}
        /* A scroll container is an interactive region even with no focusable
           child, so it is labelled, focusable and keyboard-operable (WCAG 2.1.1).
           `tabIndex` is what lets Arrow keys reach `onKeyDown`. */
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label={label}
        onKeyDown={onKeyDown}
        className={cn(
          '-mx-3 flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain outline-none',
          'focus-visible:ring-2',
          ringTone,
          // Native scrollbar hidden at every engine; the dots are the affordance.
          '[-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
        )}
      >
        {children}
      </ul>

      {showControls ? (
        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            type="button"
            aria-label={`Previous ${label}`}
            disabled={atStart}
            onClick={scrollPrev}
            className={cn(ARROW, arrowTone)}
          >
            <ChevronIcon facing="left" width={10} height={17} />
          </button>

          <div className="flex items-center">
            {Array.from({ length: pages }, (_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to page ${i + 1}`}
                aria-current={i === page}
                onClick={() => scrollToPage(i)}
                className={cn(
                  'relative mx-[4px] h-[8px] w-[8px] cursor-pointer rounded-full transition-opacity',
                  /* 8px is what is painted; the finger gets 16 x 44. This
                     carousel is the mobile presentation of `JourneyGallery` and
                     `ExperienceCarousel`, so the dots are primarily a touch
                     control, and an 8px target is a fifth of the 44px guidance.

                     The hit box is a transparent pseudo-element rather than
                     padding on the button, because padding would grow the
                     controls row from the arrows' 40px to 44px and push every
                     pixel below the carousel down the page — geometry four
                     homepage gates measure. A pseudo-element hit-tests as part
                     of its originating element and takes no space at all.

                     16 wide is exactly the dot pitch (8 painted + 4 each side),
                     so neighbouring boxes meet without overlapping and no dot
                     can steal a tap aimed at the next one. */
                  "before:absolute before:top-1/2 before:left-1/2 before:h-11 before:w-4 before:-translate-x-1/2 before:-translate-y-1/2 before:content-['']",
                  dotTone,
                  i === page ? 'opacity-100' : 'opacity-40',
                )}
              />
            ))}
          </div>

          <button
            type="button"
            aria-label={`Next ${label}`}
            disabled={atEnd}
            onClick={scrollNext}
            className={cn(ARROW, arrowTone)}
          >
            <ChevronIcon facing="right" width={10} height={17} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
