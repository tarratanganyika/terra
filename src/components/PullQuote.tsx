import { GROUND_CLASS, HOME_WIDE_CONTAINER, SECTION_PADDING, type SectionGround } from '@/lib/section';
import { cn } from '@/lib/utils';
import type { Testimonial } from '@/types/content';

/**
 * One traveller quotation with its attribution. Decision AH's replacement for
 * the reviews carousel Phase 8 deleted.
 *
 * ## Why this is not a carousel, and cannot become one
 *
 * 8A's ruling is *"no review carousel unless multiple verified testimonials
 * later justify it"*, and the plainest way to hold a ruling like that is to
 * make the other thing unbuildable rather than merely unbuilt. The prop is a
 * `Testimonial`, not `Testimonial[]`: there is no second slide for a control to
 * move to, so a carousel here is a change to `src/types/content.ts` and a
 * review of this docblock, not a quiet addition of two arrows. The gate asserts
 * the same thing from the other side — one `figure`, one `blockquote`, one
 * `figcaption`, and no button, slide or tablist anywhere inside.
 *
 * ## The specimen notice is the component's real job
 *
 * The section that stood here was deleted because the only quotation-shaped
 * string on the whole project was lorem ipsum attributed to "Benson" under an
 * unfinished heading — a placeholder that read exactly like a review. So while
 * input I3 is outstanding, this component renders the stand-in **and prints
 * what it is**: a `specimen` provenance draws `note` under the attribution and
 * marks the root `data-provenance="specimen"`. Nobody who can see the page can
 * mistake it for a testimonial, and nothing has to be remembered later, because
 * the labelling is a property of the data rather than of anyone's diligence.
 *
 * A `sourced` quotation renders no notice: the three fields that make it
 * sourced are for the record, not for the reader, and printing "approved by"
 * under a review is the kind of thing that makes a real quote look nervous.
 *
 * ## Where it goes when I3 lands
 *
 * **Moment 8, immediately above `trust`** in `HomepageEditorial` — the slot the
 * deleted section left, and the note at the site of that deletion says why:
 * *"the recognition strip below is what carries proof now, which is the job
 * Phase 4 moved it down the page to do."* A quotation above the accreditation
 * marks restores the pairing the strip was moved for — a traveller's words,
 * then the three bodies that stand behind them. Below the strip it would read
 * as an afterthought to the close; above `travel-purpose` it would interrupt
 * the page's only dark cinematic screen.
 *
 * Nothing in `src/app/page.tsx` or `HomepageEditorial` imports this yet, and
 * that is deliberate — `scripts/verify-pullquote.mjs` fails if it does, until a
 * sourced quotation exists.
 *
 * ## Type and measure
 *
 * `text-statement-sm` / `text-statement` is the 36 → 44px tier Phase 2 added
 * for the manifesto's closing line, and this is the page's second and only
 * other place a short piece of prose is the whole moment. The `<blockquote>`
 * base rule supplies the display voice at weight 400 and the slate ink, so
 * nothing here restates them.
 *
 * The measure is `24ch` rather than a pixel cap, for `StatementSection`'s
 * reason: at the 1800px step the type grows by a fifth and a pixel cap would
 * let the line grow with it. 24ch at the statement size is around six lines for
 * a quotation at the full 45-word budget, which is what the budget was set
 * against.
 */

export interface PullQuoteProps {
  content: Testimonial;
  id?: string;
  /** See `SectionGround`. `paper` unless the page's sequence asks otherwise. */
  ground?: SectionGround;
}

export function PullQuote({ content, id, ground = 'paper' }: PullQuoteProps) {
  const { quote, author, country, provenance } = content;

  return (
    <section
      id={id}
      data-pull-quote
      data-provenance={provenance.kind}
      className={cn('w-full', GROUND_CLASS[ground])}
    >
      <div className={cn(HOME_WIDE_CONTAINER, SECTION_PADDING)}>
        <figure className="mx-auto max-w-[24ch] text-center">
          {/* The quotation marks are in the text rather than in a `::before`,
              so that what a reader selects and copies is what they can see. They
              attach to the first and last word, so they cost the budget nothing. */}
          <blockquote className="text-statement-sm tablet:text-statement">
            {`“${quote}”`}
          </blockquote>

          <figcaption className="pt-6">
            <span className="label-ui text-slate">{author}</span>
            {/* Decorative: the attribution reads "Anna Weber, Germany" to a
                screen reader either way, and a middle dot announced as
                "middle dot" between the two is noise. */}
            <span aria-hidden className="label-ui text-slate">
              {' · '}
            </span>
            <span className="label-ui-light text-slate">{country}</span>
          </figcaption>
        </figure>

        {provenance.kind === 'specimen' ? (
          <p
            data-specimen-notice
            className="mx-auto max-w-[52ch] pt-8 text-center text-small text-ink"
          >
            {provenance.note}
          </p>
        ) : null}
      </div>
    </section>
  );
}
