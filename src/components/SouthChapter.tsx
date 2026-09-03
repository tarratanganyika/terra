import { ImageFrame } from '@/components/ImageFrame';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import { ANCHOR_OFFSET } from '@/lib/section';
import { cn } from '@/lib/utils';
import type { SouthChapterContent } from '@/types/content';

/**
 * One park chapter of the Southern Circuit.
 *
 * ## One component, four compositions, and why that is not a contradiction
 *
 * The brief's two hardest instructions about this page pull against each other:
 * *"do not make every section look like a separate component"* and *"avoid
 * alternating image-left/text-right repeated six times"*. The first asks for one
 * voice, the second forbids one layout.
 *
 * The split that satisfies both is **shared furniture, bespoke composition**.
 * Every chapter opens the same way — park name, a hairline, the name of its
 * water, the heading, the body, a run of facts — and that repeated header is
 * what makes four different layouts read as four chapters of one thing rather
 * than four components stacked. What changes underneath is everything else.
 *
 * The `layout` union is deliberately not a set of generic names (`split`,
 * `stacked`, `wide`). Each value names *what that chapter is doing*, because
 * each exists for one chapter and reusing one for a fifth would almost certainly
 * be wrong:
 *
 * - `river` — Nyerere. Dark, and the picture runs off the right edge, because
 *   the chapter is about a park you enter by water and leave the road for.
 * - `expanse` — Ruaha. The page's emotional centre and its quietest moment: the
 *   heading gets a screen of its own, the landscape frame is the widest thing
 *   on the page, and the body sits in a narrow column with air on both sides.
 *   Fewest elements, most space. Scale is the argument, so the layout makes it.
 * - `bleed` — Udzungwa. Full-bleed photograph with no container at all, then the
 *   copy on a cold dark ground. This is the page's one hard visual cut and its
 *   only large photograph; the brief asks the transition to be memorable and
 *   this is the whole budget for it.
 * - `threshold` — Mikumi. Compact, light, two columns, deliberately the least
 *   room on the page. It is the doorway, not the destination, and a layout that
 *   gave it Ruaha's space would oversell it — which the brief explicitly warns
 *   against and which would cost the page its credibility on everything above.
 *
 * ## The river line is not decoration
 *
 * Every chapter names its water beside its park. That is what turns four park
 * descriptions into one journey: the Rufiji in chapter 02 is the Great Ruaha in
 * chapter 03, and the Kilombero below Udzungwa's escarpment is its other parent.
 * Mikumi's names the Mkata *and says it runs the other way*, which is the
 * exception the page closes on. Losing this line would leave four parks in a
 * list.
 *
 * ## Facts are a list, not a paragraph
 *
 * `facts` is set in label type because it is a run of measured quantities —
 * areas, dates, species counts — and prose is the wrong container for those.
 * It also keeps them countable: every one traces to a row in
 * `docs/research/southern-circuit/SOURCES.md`.
 */

export type SouthChapterLayout = 'river' | 'expanse' | 'bleed' | 'threshold';

export interface SouthChapterProps {
  content: SouthChapterContent;
  layout: SouthChapterLayout;
}

/** The shared opening. Identical in all four; only where it sits changes. */
function ChapterHead({
  content,
  tone,
  className,
}: {
  content: SouthChapterContent;
  tone: 'light' | 'dark';
  className?: string;
}) {
  const dark = tone === 'dark';
  return (
    <div className={className}>
      {/* ⚠ **Full `paper`, and no gold.** Both were translucent or accented for
          one build and `verify-contrast` caught both: `text-gold-hover` on
          `brown` measures **4.63:1** against this project's 6.89 accent floor,
          and `text-paper/70` measures **6.17:1** against its 9.22 reversed
          floor. Twelve-pixel type is the worst place on the page to spend
          either.

          The fix is the site's existing rule rather than a new colour: nomad —
          the source of truth for the contrast uplift — has no muted tier at all
          and de-emphasises with **size and weight**, keeping the colour at full
          strength. So the park name is semibold and the river beneath it is
          400, both at full `paper`, and the hierarchy survives the fix. */}
      <p className={cn('label-ui', dark ? 'text-paper' : 'text-slate')}>{content.park}</p>
      <p
        className={cn(
          'label-ui-light mt-2 flex items-center gap-3',
          dark ? 'text-paper' : 'text-slate',
        )}
      >
        <span aria-hidden className={cn('h-px w-8', dark ? 'bg-paper/60' : 'bg-stone-dark')} />
        {content.river}
      </p>
      {/* ⚠ The measure is on the `h2`, not on the wrapper. `ch` resolves
          against the element's own font, so a cap written on the wrapper was
          being computed in 18px Montserrat and came out around 200px — which
          set "Two Africas meet in one valley." five lines tall in 52px display
          type beside 700px of empty paper. Same defect the hero's `h1` had. */}
      <h2 className={cn('mt-6 max-w-[21ch]', dark && 'text-paper')}>
        <SplitHeadingRuns heading={content.heading} />
      </h2>
    </div>
  );
}

function Body({
  content,
  tone,
  className,
}: {
  content: SouthChapterContent;
  tone: 'light' | 'dark';
  className?: string;
}) {
  const dark = tone === 'dark';
  return (
    <div className={className}>
      {content.body.map((para) => (
        /* `max-w-[62ch]` on the paragraph, not the column: the columns are
           different widths in every layout and the reading measure should not
           be. `ch` rather than px so it survives the 1800px type step, which is
           the argument `StatementSection` already makes. */
        <p key={para.slice(0, 24)} className={cn('mt-5 max-w-[62ch] first:mt-0', dark && 'text-paper')}>
          {para}
        </p>
      ))}

      {content.facts ? (
        <ul
          className={cn(
            'mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t pt-5',
            dark ? 'border-paper/35' : 'border-stone-dark',
          )}
        >
          {content.facts.map((fact) => (
            <li key={fact} className={cn('label-ui-light', dark ? 'text-paper' : 'text-slate')}>
              {fact}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function SouthChapter({ content, layout }: SouthChapterProps) {
  /* --- Nyerere ----------------------------------------------------------- */
  if (layout === 'river') {
    return (
      <section id={content.id} className={cn(ANCHOR_OFFSET, 'w-full overflow-hidden bg-brown text-paper')}>
        <div className="mx-auto grid w-[90%] max-w-[1440px] items-center gap-y-12 py-20 nav:grid-cols-12 nav:gap-x-16 nav:py-28">
          <div className="nav:col-span-5">
            <ChapterHead content={content} tone="dark" />
            <Body content={content} tone="dark" className="mt-8" />
          </div>

          {/* Runs past the container's right edge on wide screens. The negative
              margin is the composition: a river leaving the frame is the shape
              this chapter is about, and a picture that stops politely at a
              1440px gutter is not that. */}
          <div className="nav:col-span-7 nav:-mr-[calc((100vw-90%)/2)]">
            <ImageFrame slot={content.media} sizes="(min-width: 1241px) 58vw, 100vw" />
          </div>
        </div>
      </section>
    );
  }

  /* --- Ruaha ------------------------------------------------------------- */
  if (layout === 'expanse') {
    return (
      <section id={content.id} className={cn(ANCHOR_OFFSET, 'w-full bg-paper')}>
        {/* The heading alone, with more room above and below it than anything
            else on the page gets. This is the moment the page slows down. */}
        <div className="mx-auto w-[90%] max-w-[1440px] pt-24 pb-16 nav:pt-36 nav:pb-24">
          <ChapterHead content={content} tone="light" />
        </div>

        {/* The widest frame on the page, and the only one that reaches the full
            container. 21:9 by brief: the picture has to make 20,226 km² legible
            and a 3:2 crop of open country reads as a field. */}
        <div className="mx-auto w-[90%] max-w-[1440px]">
          <ImageFrame slot={content.media} sizes="90vw" />
        </div>

        <div className="mx-auto grid w-[90%] max-w-[1440px] gap-y-12 pt-16 pb-24 nav:grid-cols-12 nav:gap-x-16 nav:pt-20 nav:pb-32">
          {/* The lioness, cropped hard to a tall cinematic slot — the only place
              on the page a portrait is cropped rather than shown. She is at the
              water, which is the dry-season fact the body states, so the crop
              is carrying the sentence rather than decorating it. */}
          {content.detail ? (
            <div className="nav:col-span-4">
              <ImageFrame
                slot={content.detail}
                className="aspect-[4/5] h-full"
                sizes="(min-width: 1241px) 30vw, 100vw"
                focalY={0.42}
              />
            </div>
          ) : null}

          <Body
            content={content}
            tone="light"
            className={cn('nav:col-start-6 nav:col-span-7', !content.detail && 'nav:col-start-1')}
          />
        </div>
      </section>
    );
  }

  /* --- Udzungwa ---------------------------------------------------------- */
  if (layout === 'bleed') {
    return (
      <section id={content.id} className={cn(ANCHOR_OFFSET, 'w-full')}>
        {/* No container, no gutter, no rounding. After eleven screens of type
            and hairlines this arrives edge to edge, which is the entire point
            of spending the page's one large photograph here. */}
        {/* `focalY` 0.62, not the default centre. The frame is 1.72:1 and the
            band is about 2.2:1, so the crop is vertical and the middle of this
            photograph is all mountain. The flat farmland along its bottom edge
            is the *evidence for the headline* — "the plain hits a wall of
            forest" is a claim about a boundary, and a crop that keeps only the
            forest half illustrates the wrong noun. Dropping the crop shows the
            Kilombero valley floor the copy then goes on to name. */}
        <ImageFrame
          slot={content.media}
          className="h-[60svh] max-h-[42rem] min-h-[20rem] tablet:h-[76svh]"
          sizes="100vw"
          focalY={0.62}
        />

        {/* Cold dark under a bright green picture. `slate` rather than the
            brown used elsewhere: the chapter is a change of climate and the
            ground changes temperature with it. */}
        <div className="w-full bg-slate text-paper">
          <div className="mx-auto grid w-[90%] max-w-[1440px] gap-y-10 py-20 nav:grid-cols-12 nav:gap-x-16 nav:py-24">
            <ChapterHead content={content} tone="dark" className="nav:col-span-5" />
            <Body content={content} tone="dark" className="nav:col-span-7" />
          </div>
        </div>
      </section>
    );
  }

  /* --- Mikumi ------------------------------------------------------------ */
  return (
    <section id={content.id} className={cn(ANCHOR_OFFSET, 'w-full bg-paper')}>
      <div className="mx-auto grid w-[90%] max-w-[1440px] gap-y-10 py-16 tablet:py-20 nav:grid-cols-12 nav:gap-x-16">
        <div className="nav:col-span-7">
          <ChapterHead content={content} tone="light" />
          <Body content={content} tone="light" className="mt-8" />
        </div>

        <div className="nav:col-span-4 nav:col-start-9">
          <ImageFrame
            slot={content.media}
            className="aspect-[5/6] h-full"
            sizes="(min-width: 1241px) 30vw, 100vw"
          />
        </div>
      </div>
    </section>
  );
}
