/**
 * The vertical rhythm every editorial section shares, and the ground it sits on.
 *
 * ## Why this file exists
 *
 * `py-16 tablet:py-24` was an idiom, not a value: nine literal copies across
 * nine components, with nothing naming it and nothing able to read it. When the
 * measured gaps between sections came back at 212 / 231 / 239px and the answer
 * was "take 25% off the desktop step", the change had to be made nine times and
 * verified by grep. A constant makes the next such request one edit and lets the
 * gate pin the number instead of pinning a class string.
 *
 * ## The numbers
 *
 * 64px at phone, **72px from `tablet`** — down from 96. The cut is deliberately
 * only on the desktop step. The complaint was specifically about large screens,
 * where 96px of padding on each side of a boundary puts ~190px of nothing
 * between one idea and the next; at 390px wide the same 64px reads as generous
 * rather than empty, and tightening it would crowd copy that has nowhere else to
 * breathe.
 *
 * Photographic bands (`CtaBand`, `PageBanner`, `VisionMission`)
 * keep their own heavier padding and are deliberately not on this scale. They
 * are punctuation between editorial runs rather than part of one, and their
 * copy sits over an image that needs room around it.
 */
export const SECTION_PADDING = 'py-16 tablet:py-18';

/**
 * Which flat ground a section sits on.
 *
 * Both shared section components hard-coded `bg-paper`, which on the cultural
 * page put four consecutive sections — 2,907px, 59% of the page — on one
 * unbroken field of `#F1F1F1`. Home and About never showed the problem because
 * their runs are broken by components with grounds of their own (`bg-white`
 * carousels, `VisionMission`'s `bg-brown-deep`), so the missing dimension was a
 * page-level property no component-level gate could have seen.
 *
 * A **prop, not a content field** — which cuts against `imageSide` and `layout`,
 * both of which live in content. Two things override that precedent. Ground is a
 * property of the page's *sequence* rather than of the section's copy: reorder
 * the sections and the alternation has to change with them, which makes it the
 * same kind of thing as `id`, already a prop. And `src/types/content.ts` is open
 * in concurrent work, so leaving it alone avoids a collision for no loss.
 *
 * `paper` is the default, so every section that does not ask renders exactly as
 * it did before.
 */
export type SectionGround = 'paper' | 'white';

export const GROUND_CLASS: Record<SectionGround, string> = {
  paper: 'bg-paper',
  white: 'bg-white',
};

/**
 * The one outer frame for every interior homepage moment.
 *
 * Phase 10 replaces four competing wide-screen systems with this centred,
 * fluid frame. It is 1296px at a 1440px viewport and reaches its 1440px cap at
 * 1600px, so it still grows on wide screens without approaching full bleed at
 * 1800px. Readable prose measures remain local to their components.
 *
 * Hero and Footer do not consume this constant. Full-width photographic
 * backgrounds may sit outside it, but their editorial content uses it.
 */
export const HOME_WIDE_CONTAINER = 'mx-auto w-[90%] max-w-[1440px]';

/**
 * What an anchored section has to clear.
 *
 * The header is `fixed` and 60px tall, 77px from the `nav` breakpoint, so a
 * link to `#ruaha` lands with the chapter's own eyebrow underneath it. The
 * homepage solved this inline on its one anchor; the Southern Circuit page has
 * eight, four of them reachable from an index strip in its own hero, so the
 * number is named here rather than typed eight times.
 *
 * Deliberately the same two values `HomepageEditorial` already carries. If the
 * header's height changes, both should fail together and be fixed together.
 */
export const ANCHOR_OFFSET = 'scroll-mt-[60px] nav:scroll-mt-[77px]';
