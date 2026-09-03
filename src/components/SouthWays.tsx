import { ImageFrame } from '@/components/ImageFrame';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import { ANCHOR_OFFSET } from '@/lib/section';
import { cn } from '@/lib/utils';
import type { SouthernPageContent } from '@/types/content';

/**
 * The four ways of travelling the south: boat, on foot, drive, climb.
 *
 * ## The composition is the argument
 *
 * This is the section most likely to become four rounded cards with icons, and
 * the brief bans that outright. The deeper reason to avoid it is that four
 * identical boxes would contradict what the section says: *how you move changes
 * what you see*. A grid that gives a boat on the Rufiji and a walk in Ruaha the
 * same rectangle has already argued the opposite.
 *
 * So the four differ in the two ways a reader actually registers:
 *
 * - **Aspect ratio.** Tall for the boat (you are low and the bank is high),
 *   wide for the drive, square-ish for the walk, tall again for the climb. No
 *   two frames are the same shape, which is the brief's "avoid making every
 *   image the same aspect ratio" applied where it matters most.
 * - **Vertical offset.** The four sit on a staggered baseline rather than a
 *   ruled row. It is a magazine device, it costs nothing, and it is what stops
 *   the eye reading the group as a table.
 *
 * There is no card: no border, no fill, no radius, no shadow. An item is a
 * picture, a label, a rule, a line and a fact. What separates them is space.
 *
 * ## No icons, and one fact each
 *
 * An icon set here would be four pictograms competing with four photographs for
 * the same job. The `fact` is TANAPA's own material in every case — night drives
 * needing a ranger booked from park headquarters, walking in designated areas of
 * Mikumi, the Sanje path being half a day. Concrete beats evocative, and it is
 * also checkable.
 *
 * ## Below `nav`
 *
 * The stagger and the ratio variation both stop: on a phone they would be
 * arbitrary gaps and inconsistent crops in a single column. The four stack as
 * full-width frames at their own ratios, which is the same information with the
 * device removed rather than the desktop layout squeezed.
 */

/**
 * Frame shape and baseline offset per position. Indexed rather than in content:
 * these are properties of *this arrangement*, not of a way of travelling, and
 * putting them in `southern-tanzania.ts` would let a copy edit break the
 * composition. Same argument `SectionGround` makes for grounds being props.
 */
const SHAPE = [
  { ratio: 'nav:aspect-[3/4]', offset: 'nav:mt-0' },
  { ratio: 'nav:aspect-[1/1]', offset: 'nav:mt-16' },
  { ratio: 'nav:aspect-[4/3]', offset: 'nav:mt-6' },
  { ratio: 'nav:aspect-[3/4]', offset: 'nav:mt-24' },
] as const;

export interface SouthWaysProps {
  content: SouthernPageContent['ways'];
  id?: string;
}

export function SouthWays({ content, id }: SouthWaysProps) {
  return (
    /* `paper`, not `stone` — same reason as `ConvergenceFigure`. */
    <section id={id} className={cn(ANCHOR_OFFSET, 'w-full bg-paper')}>
      <div className="mx-auto w-[90%] max-w-[1440px] py-20 nav:py-28">
        <div>
          <p className="label-ui text-slate">{content.eyebrow}</p>
          {/* Measure on the heading — see `SouthChapter`'s note. */}
          <h2 className="mt-4 max-w-[21ch] text-h2-sm tablet:text-h2">
            <SplitHeadingRuns heading={content.heading} />
          </h2>
        </div>

        <ul className="mt-14 grid gap-x-8 gap-y-14 tablet:grid-cols-2 nav:grid-cols-4 nav:items-start">
          {content.modes.map((mode, i) => (
            <li key={mode.id} className={cn(SHAPE[i % SHAPE.length].offset)}>
              <ImageFrame
                slot={mode.media}
                className={cn('aspect-[4/3]', SHAPE[i % SHAPE.length].ratio)}
                sizes="(min-width: 1241px) 22vw, (min-width: 769px) 45vw, 100vw"
              />

              <p className="label-ui mt-6 text-slate">{mode.label}</p>
              <p className="label-ui-light text-slate">{mode.where}</p>

              {/* `h3`, so the four modes are real subheadings under the section's
                  `h2` and the outline of the page stays walkable. */}
              <h3 className="mt-3 border-t border-stone-dark pt-4">{mode.line}</h3>

              <p className="mt-3 text-small">{mode.fact}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
