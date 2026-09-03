import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import type { ConvergenceContent } from '@/types/content';

/**
 * Ruaha's convergence zone, as a figure.
 *
 * ## Why this is not a paragraph
 *
 * TANAPA's strongest claim about Ruaha is structural: the park "lies on the
 * convergence zone of northern and southern" flora and animals — it is the
 * **southernmost limit** for lesser kudu and for Grant's gazelle, and it holds
 * greater and lesser kudu together with sable and roan in a combination its own
 * material says is found in no other national park in the country.
 *
 * That is a fact about *ranges meeting*, and a sentence flattens it into another
 * species list. Two columns converging on one rule shows the shape of the claim
 * in the time it takes to look at it, which is the only reason to draw a figure
 * rather than write one.
 *
 * ## The asymmetry is load-bearing
 *
 * The two columns look parallel and are not, and the labels say so. The left is
 * a **range statement** TANAPA makes explicitly — these animals get no further
 * south than this. The right is a **co-occurrence statement**, which is all
 * TANAPA makes: it does not say sable and roan are at their northern limit here,
 * and a tidy "northern limit / southern limit" figure would invent the half
 * nobody sourced. `ConvergenceContent` keeps them in differently-named fields
 * for the same reason — two entries in one array would be symmetrised by the
 * first person to refactor this.
 *
 * The note under the figure is the sourced sentence, and it is the only place on
 * the page where a claim is attributed in the copy itself. It earns that because
 * "found in no other national park in the country" is a superlative, and a
 * superlative on a page that has deliberately dropped six other superlatives
 * should say whose it is.
 *
 * ## No icons
 *
 * Five species, five words. An antelope silhouette set would make the figure
 * decorative and would also be a lie about precision — the visual difference
 * between a roan and a sable at 40px is not something a reader should be asked
 * to parse, and getting it wrong is worse than not drawing it.
 */

export interface ConvergenceFigureProps {
  content: ConvergenceContent;
}

export function ConvergenceFigure({ content }: ConvergenceFigureProps) {
  return (
    /* ⚠ `white`, not `stone`. Stone was the obvious ground — a third surface
       between the two paper chapters either side — and `contrast-audit.mjs`
       has recorded for two phases that slate on stone measures **11.22:1**
       against this project's 12.57 primary floor, with the note "do not put a
       slate heading on stone". `verify-contrast` then caught eleven runs of it
       here. The alternation survives: Ruaha above is paper, Udzungwa below is a
       photograph. */
    <section id="ruaha-convergence" className="w-full bg-white">
      <div className="mx-auto w-[90%] max-w-[1440px] py-16 tablet:py-20">
        <div>
          <p className="label-ui text-slate">{content.eyebrow}</p>
          {/* Measure on the heading — see `SouthChapter`'s note. */}
          <h2 className="mt-4 max-w-[21ch] text-h2-sm tablet:text-h2">
            <SplitHeadingRuns heading={content.heading} />
          </h2>
        </div>

        {/* `dl`, not a grid of divs: this is two labelled sets, which is what a
            description list is for, and it gives a screen reader the pairing the
            drawing gives everyone else. */}
        <dl className="mt-12 grid gap-x-12 gap-y-10 tablet:grid-cols-[1fr_auto_1fr] tablet:items-start">
          <div>
            <dt className="label-ui border-b border-stone-dark pb-3 text-slate">
              {content.limitLabel}
            </dt>
            <dd>
              <ul>
                {content.limit.map((species) => (
                  <li
                    key={species}
                    className="border-b border-stone-dark/60 py-3 font-display text-h3 text-slate"
                  >
                    {species}
                  </li>
                ))}
              </ul>
            </dd>
          </div>

          {/* The seam. A rule rather than an arrow: an arrow points, and nothing
              here is moving in a direction — two ranges simply end up in the
              same place. Horizontal on phones, where the columns stack, so it
              still reads as a join rather than as a divider. */}
          <div
            aria-hidden
            className="h-px w-full self-center bg-gold tablet:h-full tablet:min-h-[12rem] tablet:w-px"
          />

          <div>
            <dt className="label-ui border-b border-stone-dark pb-3 text-slate">
              {content.alongsideLabel}
            </dt>
            <dd>
              <ul>
                {content.alongside.map((species) => (
                  <li
                    key={species}
                    className="border-b border-stone-dark/60 py-3 font-display text-h3 text-slate"
                  >
                    {species}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>

        <p className="mt-10 max-w-[62ch] text-small text-slate">{content.note}</p>
      </div>
    </section>
  );
}
