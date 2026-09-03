'use client';

import { useEffect, useRef, type ComponentPropsWithoutRef } from 'react';
import { cn } from '@/lib/utils';

/**
 * The homepage's scroll entrance, as one client leaf.
 *
 * The page is a ten-section photographic argument and nothing on it had an
 * entrance. This is the only new motion in the pass whose purpose is
 * *preventing a jarring change* rather than confirming a press — a section
 * arrives rather than being already there when the scroll stops.
 *
 * ## Why the wrapper is the only client boundary
 *
 * `HomepageEditorial` and all ten section components stay Server Components.
 * They are passed in as `children`, which React renders on the server and hands
 * to this component as finished output — a Server Component reaching a Client
 * Component through `children` is never pulled into the client module graph
 * (`next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md`,
 * "It does not apply to Server Components passed as children"). So the reveal
 * costs one small component's worth of JavaScript, not ten sections' worth.
 *
 * It also renders the **same `<div>` the section hooks already lived on** — it
 * spreads `data-home-section`, `id` and `className` through — rather than
 * nesting a new element inside them. Nine `verify-*.mjs` gates walk
 * `[data-home-section]` and measure the geometry underneath it; a new DOM level
 * there is a change to the thing being measured for no gain.
 *
 * ## The settled state is what the server renders
 *
 * The HTML carries no `data-reveal` attribute, and the CSS in `globals.css`
 * hangs everything off `[data-reveal='hidden']` / `[data-reveal='shown']`. So a
 * no-JS reader, a crawler, and every frame before hydration all see the page
 * complete. The attribute *adds* the motion; it is never what makes the content
 * visible. The failure mode of the other arrangement — hide in CSS, reveal in JS
 * — is a blank page when the bundle does not arrive.
 *
 * ## Nothing already on screen is hidden
 *
 * The effect measures the element before it decides. If any part of it is inside
 * the viewport at that moment, it settles instantly and no observer is created;
 * only elements entirely below the fold are hidden and then revealed.
 *
 * This is why a plain `useEffect` is correct here and a layout effect is not
 * needed. Hydration happens after first paint, so a wrapper that hid itself
 * unconditionally would show its content and then take it away — a visible pop
 * on anything near the fold. Measuring at the moment of the decision, with the
 * live scroll position, makes that frame impossible.
 *
 * The raw viewport edge is used for that test on purpose, *not* the observer's
 * -15% threshold: the threshold's job is to hold a reveal back until the section
 * is properly on screen, and the mount test's job is to never take away
 * something the reader can already see. Those are different questions.
 *
 * ## Why the margin is a percentage
 *
 * `rootMargin: '-15% 0px'` rather than the recipe's `-100px`. A fixed pixel
 * margin is 11.8% of an 844px phone and 8.3% of a 1200px desktop, so the reveal
 * fires at a different point in the scroll on every device. A percentage means
 * the same thing everywhere, which is the whole job of a threshold.
 *
 * ## Once
 *
 * The observer disconnects on first intersection. Re-animating on scroll-by is
 * an interface fighting its reader, and it turns a once-per-visit entrance into
 * something that fires tens of times — which is the tier where the frequency
 * gate stops allowing it.
 */

const ROOT_MARGIN = '-15% 0px';

interface RevealProps extends ComponentPropsWithoutRef<'div'> {
  /**
   * Cascade the section's list items in 50ms steps. For the four sections whose
   * content is a grid of cards; see the `.reveal-stagger` rules in
   * `globals.css` for why the cascade is translate-only.
   */
  stagger?: boolean;
}

export function Reveal({ stagger = false, className, children, ...rest }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Already on screen — settle without motion. `shown` and the absence of the
    // attribute paint identically, so this is a no-op the reader can see.
    if (el.getBoundingClientRect().top < window.innerHeight) {
      el.dataset.reveal = 'shown';
      return;
    }

    el.dataset.reveal = 'hidden';

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        el.dataset.reveal = 'shown';
        observer.disconnect();
      },
      { rootMargin: ROOT_MARGIN },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={cn('reveal', stagger && 'reveal-stagger', className)} {...rest}>
      {children}
    </div>
  );
}
