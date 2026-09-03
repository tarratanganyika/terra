import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import { HOME_WIDE_CONTAINER } from '@/lib/section';
import type { ReasonsContent } from '@/types/content';

export interface ReasonsSectionProps {
  content: ReasonsContent;
}

/**
 * The strip attached under the journeys, and **not a section of its own**.
 *
 * ## Was `bg-ink text-white`
 *
 * One of the two charcoal grounds the Phase 1 consolidation removed. The type
 * inverted with the ground rather than after it: white on paper is 1.08:1, so a
 * ground swap that left the copy white would have shipped an invisible section
 * that no palette audit would catch, because the audit measures the pairings a
 * component *could* reach for and not the one it did.
 *
 * Headings take `slate` and body takes `ink`, the split every other light-ground
 * section on this page uses. Both clear the 12.57 primary floor on linen (13.35
 * and 16.28).
 *
 * ## Why it is now a strip
 *
 * The approved rhythm gives moment 6 to **"three journeys + reasons strip"** at
 * 1.1 viewport heights for the pair. As a full section this measured **0.95vh on
 * its own** — a numbered list with a 760px heading block above it, `py-16`
 * padding, and a 100px column for a two-digit number — which left 0.15vh for the
 * three photographs it was supposed to be supporting.
 *
 * So three things go, and each is the same edit in a different place:
 *
 * - **The `h2` becomes a lead-in at `text-h3`.** An attached strip carrying a
 *   second `h2` is a second dominant idea, which is the thing the whole plan is
 *   removing. The heading text is unchanged — this is a demotion in type, not a
 *   rewrite in content.
 * - **The stacked list becomes three columns.** Three rows of `py-10` with rules
 *   between them is 300px of vertical rhythm for nine short lines of copy.
 * - **The outer rhythm stays `py-10`, with a compact `pt-5` lead-in.** The
 *   shared 64/72px belongs to editorial sections that own their own boundary;
 *   this one shares the journeys' boundary and would otherwise double it.
 *
 * `verify-homepage-journey` holds the result at **0.35vh**, and the pair at 1.1.
 *
 * ## The container follows the shared homepage frame
 *
 * It shipped `mx-auto max-w-[1280px] px-[5%]`, which is the expression Phase 3
 * found on the manifesto figure, Phase 4 on the mosaic and Phase 5 on both the
 * experience sequence and the journey gallery. Below a 1280px viewport the cap
 * never binds and the two are the same expression; above it the cap freezes the
 * box while the percentage keeps resolving against the viewport, so the content
 * **narrows as the screen widens**.
 *
 * Measured here before the repair, and it was the worst instance on the page:
 *
 *     1440   1136px content   78.9% of the viewport
 *     1800   1100px content   61.1% of the viewport
 *
 * A three-column strip is the shape that suffers most from it, because every
 * pixel the container loses is divided by three and then spent on wrapping. At
 * 1800 the three principles wrapped to 5/5/6 lines in 335px columns and the
 * strip measured **382px against its own 350px budget** — a live violation of a
 * shipped number, at the one width `verify-homepage-journey` does not measure.
 *
 * Phase 10 replaces the later 95%/1824px correction with the single
 * `HOME_WIDE_CONTAINER`, shared by every interior homepage moment. This strip
 * retains the width it needs for three columns without becoming a separate
 * near-full-viewport system.
 *
 * ## The three principle titles are `text-h3`, and the lead-in is not
 *
 * They shipped at `text-body font-semibold` — **the same 18px as the body copy
 * directly under them**, measured at all four widths (`title/body 1.00`). A
 * heading that is its own body's size is a heading in font-weight and nothing
 * else, and 6A's *"the section currently lacks enough visual authority"* is that
 * measurement in words.
 *
 * `text-h3` is 24px on a 28px line — **smaller** in line box than the 18/30 it
 * replaces, so the raise costs no height. The wrapping is what costs height, and
 * that is what the container repair above paid for in advance.
 *
 * **The weight goes 600 → 400 with it, and that is the point rather than a side
 * effect.** `font-semibold` was the only thing making these titles headings when
 * they were their body's size; at 24px the size does that job, and the strip
 * lead directly above them is a 24px display serif at 400. A 24px *semibold*
 * sans title under a 24px regular serif lead would make the three principles
 * louder than the heading that introduces them — which is the competition 6A's
 * gate is about, one level down from the photography it names.
 *
 * ⚠ **The lead-in's own size is not touched here, and that is deliberate.**
 * Findings §5 D-1 is exactly this question — the plan's Phase 1 record has
 * `reasons` at 24px listed as outside the 48–64 band and *"owned by Phase 6A"*,
 * while this component's own docblock records the demotion from `h2` to `h3` as
 * a reasoned choice about not putting a second dominant idea in an attached
 * strip. Both positions are on the record and they disagree. D-1 is the user's,
 * and 6A's item says *"principle-heading"*, which is these three, not the strip
 * lead. Raising them is inside the plan; raising the lead reverses a documented
 * decision.
 *
 * ## Still no icons
 *
 * `ReasonCard` has no icon field on purpose and the compression does not add
 * one. The brief's complaint about the original page is that "why us" and "what
 * we stand for" were fused into one band of icon cards; a strip of three icons
 * is that band, shorter.
 */
export function ReasonsSection({ content }: ReasonsSectionProps) {
  return (
    <section className="w-full bg-paper">
      <div className={`${HOME_WIDE_CONTAINER} py-10`}>
        <div className="border-t border-slate/15 pt-5">
          <div className="max-w-[760px] pb-6">
            <p className="label-ui pb-2 text-slate">{content.eyebrow}</p>
            {/* `h3`, not `h2` — see the docblock. */}
            <h3 className="text-h3 text-slate">
              <SplitHeadingRuns heading={content.heading} />
            </h3>
          </div>

          {/* The separator stays the one hairline at the top of the strip.
              6A's item is conditional — *"use subtle separators **if needed**"* —
              and the measurement says they are not: the column gap is 56px at
              `nav` against a 429px column, a 13% channel, where the page's own
              editorial grids read as separated at less. A rule per column would
              also be the first of the four card properties this strip is
              forbidden to acquire. The existing top rule measures **1.33:1**
              against linen (canvas-composited, findings §11.2) — present, and
              nowhere near an edge. */}
          <ol className="grid list-none gap-8 phone:grid-cols-3 tablet:gap-10 nav:gap-12">
            {content.reasons.map((reason, index) => (
              <li key={reason.id} data-reason>
                {/* Number and title on one line. As two, the strip carried three
                    extra baselines for six characters of ordinal — which is the
                    kind of vertical rhythm a section can afford and an attached
                    strip cannot. */}
                <p className="pb-3 text-h3 text-slate">
                  <span className="label-ui pr-2 align-middle text-slate">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {reason.title}
                </p>
                <p className="text-body text-ink">{reason.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
