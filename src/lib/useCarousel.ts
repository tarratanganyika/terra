'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';

/**
 * The headless carousel the spec asked for, shared by `ItineraryCarousel` (6
 * cards) and `ExperienceCarousel` (3). It owns paging, edge detection, keyboard
 * and reduced motion; it owns no markup and no styling.
 *
 * **It is a scroll-snap container, not a translated track.** asilia's
 * `ReviewsCarousel` translates a flex row by whole viewports, which works because
 * every slide is exactly one viewport wide. These two show 1 / 2 / 3 cards per
 * view depending on breakpoint, and reproducing that with `translateX` means
 * measuring the per-view count in JS and re-measuring on every resize — a
 * resize listener whose only job is to re-derive something CSS already knows.
 *
 * Letting the cards size themselves (`basis-full tablet:basis-1/2 nav:basis-1/3`)
 * and scrolling the container by one `clientWidth` moves the arithmetic into CSS,
 * where the breakpoints already live. It also comes with native touch/trackpad
 * dragging and native keyboard scrolling for free, which the translate approach
 * has to reimplement.
 *
 * The trade the other way: page state has to be *read back* from `scrollLeft`
 * rather than being the source of truth, so everything below is an observer.
 *
 * Deliberately no autoplay. Phase 1 measured autoplay on the trust strip
 * (4514ms) and on nothing else; the itinerary and experience grids are static on
 * the original. `TrustLogoStrip` does not use this hook for exactly that reason.
 */

export interface CarouselState {
  /** 0-based index of the visible page. A page is one `clientWidth` of track. */
  page: number;
  /** Total pages. 1 when everything fits, which is when the controls hide. */
  pages: number;
  atStart: boolean;
  atEnd: boolean;
}

/** Sub-pixel slack. Fractional `basis-1/3` widths leave `scrollLeft` ~0.5px shy. */
const EPSILON = 2;

export function useCarousel<T extends HTMLElement>() {
  const trackRef = useRef<T>(null);
  const [state, setState] = useState<CarouselState>({
    page: 0,
    pages: 1,
    atStart: true,
    atEnd: true,
  });

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const { scrollLeft, scrollWidth, clientWidth } = track;
    const maxScroll = scrollWidth - clientWidth;
    const pages = clientWidth > 0 ? Math.ceil(scrollWidth / clientWidth) : 1;
    const atEnd = scrollLeft >= maxScroll - EPSILON;
    setState({
      /**
       * The last page is asserted, not divided for.
       *
       * `Math.round(scrollLeft / clientWidth)` is right for every page whose
       * width is a full page, and wrong for a **partial last one**: when the
       * final page holds fewer items than fit, `maxScroll` is less than
       * `clientWidth`, so scrolling all the way to the end still divides to
       * under 0.5 and rounds back to the page before it. The track is at the
       * end and `aria-current` says it is not — which is a lie told only to
       * screen-reader users, since the dots are the one place the page index is
       * announced.
       *
       * It could not happen until Phase 4. Six itinerary cards divide evenly at
       * every breakpoint (6/1, 6/2, 6/3), so every page was a full page and the
       * rounding was always safe. The brief trims the set to three, and at 1024
       * that is two per view and a final page holding one — the first odd
       * remainder this component has ever been given.
       */
      page: clientWidth > 0 ? (atEnd && maxScroll > EPSILON ? pages - 1 : Math.round(scrollLeft / clientWidth)) : 0,
      pages,
      atStart: scrollLeft <= EPSILON,
      atEnd,
    });
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    measure();
    track.addEventListener('scroll', measure, { passive: true });

    /* ResizeObserver rather than a window resize listener: the track also changes
       width when a sibling column reflows, which `window.resize` never fires
       for. Observing the element covers both. */
    const observer = new ResizeObserver(measure);
    observer.observe(track);

    return () => {
      track.removeEventListener('scroll', measure);
      observer.disconnect();
    };
  }, [measure]);

  const scrollToPage = useCallback((page: number) => {
    const track = trackRef.current;
    if (!track) return;
    const lastPage = Math.max(0, Math.ceil(track.scrollWidth / track.clientWidth) - 1);
    const target = Math.min(Math.max(page, 0), lastPage);
    /* `html { scroll-behavior: smooth }` in globals.css does not reach here —
       the property is not inherited — so the behaviour is named per call. */
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left: target * track.clientWidth, behavior: reduced ? 'auto' : 'smooth' });
  }, []);

  /* Steps off the *live* `scrollLeft` rather than off `state.page`. A touch drag
     moves the track without React re-rendering in the same frame, so a button
     press that closed over a stale `page` would jump backwards. */
  const scrollByPages = useCallback(
    (delta: number) => {
      const track = trackRef.current;
      if (!track || track.clientWidth === 0) return;
      scrollToPage(Math.round(track.scrollLeft / track.clientWidth) + delta);
    },
    [scrollToPage],
  );

  const scrollPrev = useCallback(() => scrollByPages(-1), [scrollByPages]);
  const scrollNext = useCallback(() => scrollByPages(1), [scrollByPages]);

  /**
   * Left/Right move a page. Attached to the track, which is `tabIndex={0}`
   * because a scrollable region needs to be reachable and operable by keyboard
   * whether or not it contains a focusable child (WCAG 2.1.1).
   */
  const onKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        scrollPrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        scrollNext();
      }
    },
    [scrollPrev, scrollNext],
  );

  return { trackRef, ...state, scrollPrev, scrollNext, scrollToPage, onKeyDown };
}
