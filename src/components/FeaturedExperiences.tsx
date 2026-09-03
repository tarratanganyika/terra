import Image from 'next/image';
import { CtaButton } from '@/components/Button';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import { HOME_WIDE_CONTAINER, SECTION_PADDING } from '@/lib/section';
import { cn } from '@/lib/utils';
import type { ExperienceFeature, ExperienceGridContent } from '@/types/content';

export interface FeaturedExperiencesProps {
  content: ExperienceGridContent;
}

/**
 * Moment 5: three experience stories, as one editorial sequence.
 *
 * ## What this replaces
 *
 * `ExperienceGrid` — six items in a two-column grid, each a white rounded card
 * with a 4:3 photograph on top, an `h3`, a paragraph and an outline button, with
 * items 1 and 4 promoted to full width. It is the shape the brief objects to
 * twice over: photography decorating cards, and six of them, which makes every
 * experience the same size and therefore the same importance.
 *
 * The replacement is three stories that run down the page, each one a photograph
 * and four lines of type with the whitespace deliberately uneven around them.
 *
 * ## Why the ratio changes on every beat
 *
 * `verify-homepage-journey` asserts two independent properties, because either
 * on its own is satisfiable by a shape the plan rejects:
 *
 * - **Consecutive photographs sit on opposite sides.** Alternating alone, with
 *   equal widths, is a two-column card grid that happens to mirror itself.
 * - **The image/copy split takes more than one value.** Varied widths alone,
 *   with the photograph always on the same side, is a ragged left column.
 *
 * So the sequence steps 7 / 6 / 5 of twelve columns — about 58%, 50% and 42% of
 * its row — and swaps sides each time. The photograph shrinks as the reader
 * descends, which is also what stops the third story reading as a repeat of the
 * first: by then the copy has the room and the picture is the supporting voice.
 *
 * ## No button on any story
 *
 * The whole story is the link, for the reason the chapter tile is: there is no
 * second action on it, and a small target inside a large photograph is a worse
 * one. `ExperienceFeature` has no `cta` field at all — three "Read more" pills
 * under three photographs is the six-card grid's repetition surviving at half
 * the count, which is not the same thing as removing it. One `text-arrow` route
 * to the full set follows the third story and belongs to the section.
 *
 * The focus ring is the mosaic's: an offset **ink** outline, not gold. Gold
 * measures 2.59:1 on paper (findings §5), under the 3:1 WCAG asks of a non-text
 * indicator.
 *
 * ## The photographs are not the three the plan named
 *
 * Mahale, Ruaha and Mafia, not Mahale / Natron / Udzungwa: the last two are the
 * manifesto's and Beyond the Iconic's photographs, one and two moments above
 * this one. See `src/content/home.ts` → `experienceGrid` and findings §37.
 *
 * Nothing here is revealed on hover. The photograph moves a little and that is
 * all it does, so a keyboard, a touch screen and a mouse meet the same content.
 */

/**
 * The three beats, in order. Index-keyed like `ChapterMosaic`'s `SLOTS`: the
 * sequence is a fixed rhythm of shapes and the content decides which story fills
 * each one.
 *
 * `order` is what puts the photograph on the right for the middle beat. Source
 * order stays image-then-copy in every story, so the reading order a screen
 * reader and a phone get is identical in all three — only the desktop grid
 * reorders, which is the one place there are two columns to reorder.
 *
 * ⚠ The `sizes` values are the **measured** figure widths, not the `col-span`
 * fractions, and they were re-derived when the container was widened: 54 / 46 /
 * 38vw against a rendered 54.2 / 46.1 / 38.0vw at 1440. They read as too large
 * for a 7/6/5-of-twelve step because a gapped column is not its fraction of the
 * row — `nav:gap-10` spends 440px of a 1368px container on eleven gutters, and
 * a 7-column figure gets six of them back.
 *
 * They are also **inert today**, which is worth saying so nobody trusts them as
 * evidence of anything rendered: `next.config.ts` sets `images.unoptimized`, and
 * under it `next/image` emits no `srcset` and no `sizes` attribute at all — the
 * probe reads `sizes` as `null` in the DOM at every width. Every viewport gets
 * the full-size original. These numbers matter on the day a loader is wired up
 * and not before, which is exactly why a stale one would never be caught.
 */
const BEATS = [
  {
    figure: 'nav:col-span-7',
    copy: 'nav:col-span-5',
    sizes: '(max-width: 1240px) 90vw, 54vw',
  },
  {
    /* The middle beat, and the only one that flips. */
    figure: 'nav:col-span-6 nav:order-2',
    copy: 'nav:col-span-5 nav:col-start-1 nav:order-1',
    sizes: '(max-width: 1240px) 90vw, 46vw',
  },
  {
    figure: 'nav:col-span-5',
    copy: 'nav:col-span-6',
    sizes: '(max-width: 1240px) 90vw, 38vw',
  },
] as const;

function Story({ item, beat }: { item: ExperienceFeature; beat: (typeof BEATS)[number] }) {
  return (
    <li data-experience={item.id}>
      <a
        href={item.href}
        /* `card-press` — the press feedback touch gets in place of the zoom,
           which is gated to fine pointers. See globals.css. */
        className="card-press group grid grid-cols-1 items-center gap-6 rounded-card focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink nav:grid-cols-12 nav:gap-10"
      >
        <figure className={cn('overflow-hidden rounded-card', beat.figure)}>
          <Image
            src={item.image.src}
            alt={item.image.alt}
            width={item.image.width}
            height={item.image.height}
            loading="lazy"
            sizes={beat.sizes}
            className="aspect-[3/2] w-full object-cover transition-transform duration-300 motion-safe:pointer-fine:group-hover:scale-105"
          />
        </figure>

        <div className={beat.copy}>
          {/* Slate, not gold: the same rule as every other eyebrow on this page.
              Gold is 2.59:1 on paper and this is 12px type. */}
          <p data-experience-location className="label-ui pb-3 text-slate">
            {item.location}
          </p>
          <h3 className="pb-4 text-h3 text-ink nav:text-h2">{item.title}</h3>
          <p data-experience-body className="text-body text-ink">
            {item.body}
          </p>
        </div>
      </a>
    </li>
  );
}

export function FeaturedExperiences({ content }: FeaturedExperiencesProps) {
  return (
    <section className="w-full bg-paper">
      {/* The introduction and all three stories share the homepage frame. The
          introduction wrapper spans it while its paragraph retains the 760px
          readable measure. */}
      <div className={`${HOME_WIDE_CONTAINER} ${SECTION_PADDING}`}>
        {/* ## The introduction spans the section, and used not to (7C)

            `max-w-[760px]` was on **this wrapper**, so the eyebrow, the heading
            and the prose were held to 760px together while the stories they
            introduce ran to the full container. Measured: the introduction was
            55.6% of the container at 1440 and **47.5% at 1800** — at the wider
            screen it occupied less than half the width of the thing it
            introduces. Findings §12.4.

            ⚠ **A DOM check could not have found this.** The wrapper was already
            a sibling of the story list rather than a child of story 1 — a
            structural assertion passed at every width while the defect was
            plainly visible — because "belongs to story 1" is a statement about
            *boxes*. Two of them said so: the heading was 760px against story 1's
            781px photograph, so the section's parent heading was narrower than
            one story's picture; and the gap below this block was `pb-12` (48px)
            while the stories are `nav:gap-16` (64px) apart, so the introduction
            sat *closer* to story 1 than the stories sit to each other.

            The cap moves to the paragraph, where it was doing the work anyway:
            the prose measured 63.3ch at 1440 and 58.5ch at 1800, already inside
            the item's own 55–75ch band, so 760px constrained nothing but the
            heading. Freed, the heading is one line at 1800 instead of two — it
            was breaking on the *bigger* screen — and the eyebrow and heading
            take the container's full x-axis, which is what makes them read as
            the parent of all three stories rather than as story 1's furniture.

            `pb-16 nav:pb-18` reverses the spacing so the introduction is
            further from story 1 than the stories are from each other. Both
            halves are needed: the stories are `gap-14` (56px) below `nav` and
            `gap-16` (64px) at it, so `pb-12`'s 48px lost at *every* width, not
            just the desktop ones the gate names. Measured after: 64 vs 56 at 390
            and 768, 72 vs 64 at 1440, 86 vs 77 at 1800. Decision AF.

            ⚠ **`pb-18`, not the `pb-20` this first shipped, and the difference
            is a budget rather than a taste.** `verify-homepage-journey` caps
            this moment at 2.15vh — 1935px at 1440 — a number Phase 5 derived
            with **30px** of deliberate headroom, "one line of an h3", so that
            the next copy edit would not fail it. `pb-20` spent 32 and the gate
            failed at 1937/1935. That is the reserve doing exactly what its own
            comment says it is for.

            The budget was **not** raised to absorb it. Phase 5 raised it 2.1 →
            2.15 to buy *photography* — the container widened and the 3:2 crops
            grew with it. Spending the same reserve on padding is not the same
            purchase, and Phase 7 is a composition pass rather than a vertical
            rhythm one. `pb-18` buys the ordering the item actually asks for at
            +24px, and leaves 6px. ⚠ Six is not a reserve: whoever next touches
            this moment's height has to re-derive rather than assume room.

            No separator rule: the plan's structure sketch draws one, but its
            actions do not ask for it and "*do not create a separate background
            block for the introduction*" points the other way — spacing carries
            the break. */}
        <div className="pb-16 nav:pb-18">
          <p className="label-ui pb-3 text-slate">{content.eyebrow}</p>
          <h2 className="pb-5 text-ink">
            <SplitHeadingRuns heading={content.heading} />
          </h2>
          <p className="max-w-[760px] text-body text-ink">{content.intro}</p>
        </div>

        <ul data-experience-sequence className="grid list-none gap-14 nav:gap-16">
          {content.items.map((item, index) => (
            <Story
              key={item.id}
              item={item}
              /* Falls back to the last beat rather than crashing on a fourth
                 story. The gates hold the count at three; this only decides what
                 a violation looks like on screen. */
              beat={BEATS[index] ?? BEATS[BEATS.length - 1]}
            />
          ))}
        </ul>

        {/* The section's one action, after the third story. `text-arrow` on
            `currentColor`, so it takes the ink of the ground it was placed on. */}
        <div data-experience-tail className="pt-12 leading-none">
          <CtaButton cta={content.cta} />
        </div>
      </div>
    </section>
  );
}
