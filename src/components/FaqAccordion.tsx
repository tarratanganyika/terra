'use client';

import { useId, useState } from 'react';
import { AnswerBody } from '@/components/AnswerBody';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import { cn } from '@/lib/utils';
import type { FaqContent } from '@/types/content';
import { SECTION_PADDING } from '@/lib/section';

/**
 * The sixteen questions, as sixteen disclosures.
 *
 * This is the largest interactive surface the build ships. The other two
 * disclosures — the nav drawer and the header's ABOUT US dropdown — are
 * singletons, and a pattern that is fine once is not automatically fine
 * sixteen times in a column.
 *
 * ## What departs from the original, and why
 *
 * **Decision M — one centred column at every width.** The original splits the
 * questions across two side-by-side ElementsKit widgets above 767px: 1–8 left,
 * 9–16 right. That makes the reading order 1→8 down one column and then 9→16
 * down another, puts the ordinal in the copy to compensate, and means opening
 * a panel reflows its neighbour. One column reads 1→16 at every width and
 * nothing moves except the panel that was opened.
 *
 * **Decision N — all closed on load, any number open at once.** The original
 * ships two independent single-open groups with item 1 and item 9 expanded.
 * A closed list shows all sixteen questions at once, which is what an FAQ index
 * is for; and a visitor comparing the packing answer with the visa answer keeps
 * both open instead of losing the first to the second.
 *
 * **Decision L — the index is rendered, not authored.** The ordinals live in
 * the original's copy (`"1. What is the best time…"`), which hard-codes both
 * the order and the column split into the content. Stripped in
 * `src/content/faqs.ts`; drawn here from the array position, so the numbering
 * follows the list rather than fighting it.
 *
 * ## Mechanics
 *
 * **A `<button>`, not the original's `<a href="#collapse-…">`.** The same call
 * Phase 5 made for the drawer and Phase 10 for the dropdown: a link navigates
 * and pushes history, and this control does neither. Enter and Space both
 * operate a button; a link ignores Space.
 *
 * **Each question is a real heading.** Sixteen `h3`s make the page an outline a
 * screen-reader user can jump through. The original emits sixteen links with no
 * heading semantics, so the same page is a flat list of "link, link, link".
 *
 * **The panel stays in the DOM and is hidden with `visibility`.** `aria-controls`
 * has to resolve to something for a reader to be told what the toggle controls
 * — Phase 10's gate checks that it resolves — and `visibility: hidden` is what
 * takes the collapsed content out of the accessibility tree and out of the tab
 * order at the same time.
 *
 * ⚠ It also has **client rects while hidden**, which is a trap for any probe
 * that samples geometry: a contrast or overflow check that walks the panels
 * would report confident numbers for text nobody can see. Every gate touching
 * this component opens the panels first, or filters on `checkVisibility()`.
 *
 * **`prefers-reduced-motion` removes the transition, it does not shorten it.**
 * The same call `CounterStrip` makes, and the one `HeroSlider` made before the
 * homepage refinement removed its motion outright. The height animation is
 * `grid-template-rows: 0fr → 1fr`, which is the one way to transition to
 * content height without measuring it in JavaScript and without a max-height
 * guess that clips the long answers — several of these run to a paragraph and
 * four bullets.
 */

export interface FaqAccordionProps {
  content: FaqContent;
}

export function FaqAccordion({ content }: FaqAccordionProps) {
  const { eyebrow, heading, items } = content;
  const base = useId();

  /**
   * The ids that are open. A set, not an index — decision N allows any number,
   * and a `number | null` would encode the original's single-open behaviour
   * into the state shape.
   */
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());

  const toggle = (id: string) =>
    setOpen((was) => {
      const next = new Set(was);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <section className={`w-full bg-paper ${SECTION_PADDING}`}>
      <div className="mx-auto w-full max-w-[860px] px-[5%]">
        {eyebrow ? <p className="label-ui pb-3 text-center text-brown-deep">{eyebrow}</p> : null}

        <h2 className="pb-10 text-center tablet:pb-14">
          <SplitHeadingRuns heading={heading} />
        </h2>

        {/* A list, so a reader is told there are sixteen of these before working
            through them. `list-none` because the marker would sit beside the
            rendered index and say the same thing twice. */}
        <ul className="list-none">
          {items.map((item, index) => {
            const panelId = `${base}-panel-${item.id}`;
            const buttonId = `${base}-toggle-${item.id}`;
            const isOpen = open.has(item.id);

            return (
              <li key={item.id} className="border-b border-slate/15 first:border-t">
                <h3 className="text-h3">
                  <button
                    type="button"
                    id={buttonId}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(item.id)}
                    className={cn(
                      'flex w-full cursor-pointer items-start gap-4 py-5 text-left transition-colors',
                      'hover:text-brown-deep',
                      isOpen && 'text-brown-deep',
                    )}
                  >
                    {/* Decision L's index. `aria-hidden` because it is
                        positional decoration: the list already conveys "item 3
                        of 16", and a reader announcing "three dot" before every
                        question adds nothing. */}
                    {/* Full `brown`, not `brown/70`. At 70% on paper it measures
                        3.24:1 at 20px, against a 4.5 requirement — found by the
                        DOM probe the moment Phase 13 fixed it to resolve
                        `oklab()` colours, which is how every `/opacity` run in
                        the build had been going unmeasured. */}
                    <span aria-hidden className="pt-[2px] text-lead tabular-nums text-brown-deep">
                      {index + 1}.
                    </span>

                    <span className="flex-1 text-lead leading-snug">{item.question}</span>

                    {/* The chevron rotates rather than swapping glyphs, so the
                        control reads as one thing in two states. Motion off
                        under reduced-motion, like everything else here. */}
                    <span
                      aria-hidden
                      className={cn(
                        'mt-[6px] shrink-0 transition-transform duration-300 motion-reduce:transition-none',
                        isOpen && 'rotate-180',
                      )}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                        <path
                          d="M6 9l6 6 6-6"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </button>
                </h3>

                {/* `0fr → 1fr` on a grid row: the one way to transition to
                    content height without measuring it in JS. See the note above
                    on why this is hidden with `visibility` rather than unmounted
                    or `display: none`. */}
                <div
                  className={cn(
                    'grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none',
                    isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                  )}
                >
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className={cn('overflow-hidden', isOpen ? 'visible' : 'invisible')}
                  >
                    <div className="pb-6">
                      <AnswerBody blocks={item.answer} headingLevel={4} />
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
