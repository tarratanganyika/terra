import { CtaButton } from '@/components/Button';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import type { SouthernPageContent } from '@/types/content';

/**
 * The page's close: resolve the story, then one action.
 *
 * ## Why it resolves rather than asks
 *
 * The brief rules out "Ready for your next adventure?" and it is right to,
 * because that ending throws away everything the page just built. By this point
 * the reader has been given an argument — the south is a drainage, the distances
 * are the reason it is quiet, and the water in Ruaha is the water in Nyerere —
 * and the close should finish that argument rather than change the subject to
 * enthusiasm.
 *
 * So it ends where the river does. *The river takes its time getting to the sea.
 * So should you.* The advice underneath is practical and slightly against the
 * reader's instinct — plan more days, fly a leg, count the travel as part of the
 * trip — which is the most useful thing this page can say and the least like a
 * closing pitch.
 *
 * ## One gold button, and the site's own verb
 *
 * `PLAN MY JOURNEY` is what the header CTA says and what the homepage's closing
 * band says. A page-specific variant — "Plan the Southern Circuit" — reads
 * better in isolation and makes the site say three things for one action, which
 * is how a design system stops being one. The secondary is `text-arrow`: the
 * plan reserves gold for a single call to action per moment, and a second pill
 * beside the first is a second equal offer however it is coloured.
 *
 * ## Ground
 *
 * `brown-deep`, the same ground the hero opened on, so the page closes the
 * bracket it opened. It is also the only band on the page besides the hero that
 * is this dark, which keeps the pairing legible rather than incidental.
 *
 * `CtaBand` was the obvious component to reuse and needs a photograph behind it;
 * the page has three and cannot spare one for a band whose copy stands on its
 * own. That is the whole reason this is not `CtaBand`.
 */

export interface SouthCloseProps {
  content: SouthernPageContent['close'];
  id?: string;
}

export function SouthClose({ content, id }: SouthCloseProps) {
  return (
    <section id={id} className="w-full bg-brown-deep text-paper">
      <div className="mx-auto w-[90%] max-w-[1440px] py-24 nav:py-32">
        <div className="nav:max-w-[64%]">
          {/* `text-display`, one rung under the hero's `h1` and one over `h2` —
              the tier that exists precisely so a closing statement does not have
              to be written as a heading it is not. */}
          <h2 className="text-display-sm leading-[1.1] text-paper tablet:text-display-md nav:text-display">
            <SplitHeadingRuns heading={content.heading} />
          </h2>

          {/* Full strength — see `SouthChapter`'s note on the reversed floor. */}
          <p className="mt-8 max-w-[58ch] text-lead text-paper">{content.body}</p>

          <div className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-5">
            {content.ctas.map((cta) => (
              <CtaButton key={cta.label} cta={cta} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
