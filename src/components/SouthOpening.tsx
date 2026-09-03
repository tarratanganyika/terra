import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import { ANCHOR_OFFSET } from '@/lib/section';
import { cn } from '@/lib/utils';
import type { SouthernPageContent } from '@/types/content';

/**
 * Chapter 01 — the proposition, and the page's thesis set apart from it.
 *
 * ## Two registers, and the gap between them is the design
 *
 * The body is ordinary editorial prose at reading size: what the south is,
 * where it is, why someone who already knows the Serengeti should keep reading.
 * The `thesis` is the sentence the whole page rests on — that almost everything
 * here drains into one river — and it is set at `text-statement`, in the display
 * serif, in its own field with a gold rule over it.
 *
 * That tier exists for exactly this: `--text-statement` was added because the
 * scale ran h2 → h3 → lead with nothing between, so large non-heading copy had
 * nowhere to live and would have been written as an `h2` it is not. This is not
 * a heading. It is the argument, and it should look like the thing the reader is
 * meant to carry down the rest of the page.
 *
 * ## What the copy does about the north
 *
 * "It is a good circuit. It is not the only one." — that is the entire
 * comparison the page makes, and it is made once, generously, and then dropped.
 * The brief is firm that the message is *another Tanzania* rather than *the
 * north is crowded*, and the honest reason to obey it here is that the page has
 * no current evidence for the other claim: the only Ruaha visitor figure that
 * could be found is from 2012 (`SOURCES.md`, excluded claims). Quietness is
 * shown through what is in the chapters, not asserted with arithmetic.
 *
 * ## No map here
 *
 * The obvious move for an orientation chapter is a small map, and the hero has
 * just spent a full screen drawing one. Repeating it four hundred pixels later
 * would spend the atlas's impact early and teach the reader that the drawing is
 * wallpaper. The thesis paragraph names the same rivers in the same order; the
 * labelled map arrives once, later, where a reader actually wants to plan.
 */

export interface SouthOpeningProps {
  content: SouthernPageContent['opening'];
  id?: string;
}

export function SouthOpening({ content, id }: SouthOpeningProps) {
  return (
    <section id={id} className={cn(ANCHOR_OFFSET, 'w-full bg-paper')}>
      <div className="mx-auto w-[90%] max-w-[1440px] py-20 nav:py-28">
        <div className="grid gap-y-8 nav:grid-cols-12 nav:gap-x-16">
          <div className="nav:col-span-5">
            <p className="label-ui text-slate">{content.eyebrow}</p>
            <h2 className="mt-5 max-w-[14ch]">
              <SplitHeadingRuns heading={content.heading} />
            </h2>
          </div>

          <div className="nav:col-span-6 nav:col-start-7">
            {content.body.map((para) => (
              <p key={para.slice(0, 24)} className="mt-6 max-w-[62ch] first:mt-0">
                {para}
              </p>
            ))}
          </div>
        </div>

        {/* The thesis, in three sizes.

            ⚠ It was one block at `--text-statement`, and the whole argument ran
            **ten lines at 44px** — which is not a statement, it is body copy
            set too large, and it is the failure mode the editorial brief warns
            about from the other direction. Each part now sits at the size it
            is: the claim is display, the river mechanics are reading copy, and
            the instruction closes on its own line.

            Offset to start under the second column rather than centred:
            centring would make it read as a pull quote, something lifted out of
            the copy for emphasis. This is not lifted from anywhere — it is the
            page's premise, arriving once. */}
        <div className="mt-16 border-t border-gold pt-8 nav:mt-24 nav:ml-[calc((100%/12)*3)] nav:pt-10">
          <p className="max-w-[20ch] font-display text-statement-sm leading-[1.15] text-slate tablet:text-statement">
            {content.thesis}
          </p>

          <p className="mt-7 max-w-[62ch]">{content.mechanism}</p>

          <p className="mt-7 max-w-[38ch] font-display text-lead text-slate">{content.kicker}</p>
        </div>
      </div>
    </section>
  );
}
