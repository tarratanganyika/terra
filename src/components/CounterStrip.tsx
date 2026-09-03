'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import type { CounterItem } from '@/types/content';

/**
 * The four figures, in a strip that **overlaps the band above it**.
 *
 * ## The overlap is the section, not a detail of it
 *
 * `margin-top:-4em` (`-1em` at mobile) on the original. Built as a band that
 * happens to sit below the CTA, the design is gone: the whole idea is a card
 * strip straddling the edge between a photograph and the page ground.
 *
 * It does **not** port where the original puts it. On the inner grid, with no
 * padding or border above it, a negative top margin *collapses out through the
 * section* — dragging the section's own background up over the photograph with
 * it. The overlap would still look right and the band above it would be covered
 * by paper.
 *
 * So the margin goes on the `<section>`, which then carries no background of its
 * own. `body` is already paper, so there is nothing to paint below the strip,
 * and `relative z-10` is what puts the cells above the CTA band's scrim.
 *
 * ## Which numbers may be gold
 *
 * The original sets all four numerals in gold, including the three on white
 * cells. Gold on white is **2.93:1** — under even the 3:1 large-text floor, so
 * it fails at any size. The rule `contrast-audit.mjs` already records is that
 * gold keeps its accent role wherever the ground is dark and gives way on light
 * grounds.
 *
 * Both halves then moved again for the contrast uplift, which targets nomad's
 * measured floor rather than WCAG's. nomad's accent tier is **6.89:1** — its own
 * filled button and its link text both land there — and its primary tier is
 * **12.57:1**, which it uses for every other piece of text on the page including
 * a 14px copyright line.
 *
 *   - The inverted cell's ground is **ink**, not slate. Gold on slate is 4.91:1
 *     and even `gold-hover` on slate only reaches 6.24:1, short of the accent
 *     floor. On ink, `gold-hover` is **7.61:1**. Ink and slate separate at
 *     1.22:1, so this is a measurable change and very nearly an invisible one.
 *   - The three light cells take **`brown-deep`** at 14.38:1, where `brown` was
 *     9.42:1 — comfortably AA, comfortably short of nomad's primary tier.
 *
 * Still not the slate the audit names for eyebrows, for the original reason: a
 * numeral is not an eyebrow. Slate is this site's *heading* colour and four
 * figures set in it would read as four small headings. Brown-deep is warm, so
 * the accent survives as a family across the strip rather than as one gold cell
 * beside three grey ones.
 *
 * ## The count-up, and what it must not do to a screen reader
 *
 * Numbers animate up from zero on scroll, as the original does — the served HTML
 * there renders four `0`s and the real figures exist only in `data-to-value`.
 *
 * Two things follow from Phase 5's WCAG finding on the hero:
 *
 *   - **`prefers-reduced-motion` stops it outright.** Not slower — off. The
 *     query is subscribed to rather than sampled, because it can change
 *     mid-session.
 *   - **The server renders the real figures**, and the client drops them to zero
 *     only once it has mounted and knows motion is wanted. Without JS, with JS
 *     broken, or before hydration, the page shows the truth rather than four
 *     zeroes — which is the one thing the original gets wrong.
 *
 * The animating numeral is `aria-hidden` with the final value beside it in an
 * `sr-only` span. A number counting up is not in a live region so it is never
 * announced, but a reader landing on the strip mid-count would otherwise be read
 * a figure that is simply false. The label is not duplicated — only the numeral.
 *
 * One `requestAnimationFrame` loop for all four cells, not four: they start
 * together, so four timers would only be four chances to drift apart.
 */

export interface CounterStripProps {
  items: CounterItem[];
}

const DURATION = 1200;
/* Ease-out: fast at the start, settling into the final figure. A linear count
   reads like a loading spinner rather than a number arriving. */
const ease = (t: number) => 1 - (1 - t) ** 3;

export function CounterStrip({ items }: CounterStripProps) {
  const ref = useRef<HTMLElement>(null);
  /* 1 = the real figures. That is what the server renders and what survives
     with no JS, so the fallback state is the true one. */
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;

    const node = ref.current;
    if (!node) return;

    setProgress(0);

    let frame = 0;
    let start = 0;
    const step = (now: number) => {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / DURATION);
      setProgress(ease(t));
      if (t < 1) frame = requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        frame = requestAnimationFrame(step);
      },
      /* A strip 150px tall inside a viewport is either in or out; no margin
         needed, but a third of it should be showing before the count starts, or
         it finishes before the reader has seen it begin. */
      { threshold: 0.35 },
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      ref={ref}
      aria-label="Terra Tanganyika in numbers"
      /* -1em mobile, -4em from the tablet breakpoint. See the note above for why
         this is on the section and not on the grid. */
      className="relative z-10 -mt-4 w-full tablet:-mt-16"
    >
      <div className="mx-auto max-w-[1280px] px-[5%]">
        {/* `gap-px` over a stone-dark ground draws the hairline dividers the
            original has, at any column count — a border-based rule would need a
            different set of edges at 2-up and at 4-up. */}
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-card bg-stone-dark shadow-[0_3px_10px_rgba(0,0,0,0.1)] tablet:grid-cols-4">
          {items.map((item, i) => {
            const inverted = i === 0;
            const shown = Math.round(item.to * progress);
            const figure = `${item.prefix ?? ''}${shown}${item.suffix ?? ''}`;
            const truth = `${item.prefix ?? ''}${item.to}${item.suffix ?? ''}`;

            return (
              <li
                key={item.label}
                className={cn(
                  'px-4 py-8 text-center tablet:px-6',
                  inverted ? 'bg-ink' : 'bg-white',
                )}
              >
                {/* The `opsz 11` pin that used to sit on this figure is gone
                    with Bodoni Moda: Petrona's `fvar` carries `wght` alone, so a
                    48px figure in a `<p>` has no high-opsz cut to fall into.
                    Findings §56. */}
                <p
                  className={cn(
                    'font-display text-h2-sm leading-none tablet:text-h2',
                    inverted ? 'text-gold-hover' : 'text-brown-deep',
                  )}
                >
                  <span aria-hidden>{figure}</span>
                  <span className="sr-only">{truth}</span>
                </p>
                <p
                  className={cn(
                    'pt-3 text-small',
                    inverted ? 'text-white' : 'text-ink',
                  )}
                >
                  {item.label}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
