import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import { GROUND_CLASS, SECTION_PADDING, type SectionGround } from '@/lib/section';
import { cn } from '@/lib/utils';
import type { StatementContent } from '@/types/content';

/**
 * A centred heading with a measure-constrained body on a flat ground. No image,
 * no cards, no call to action — which is exactly what separates it from
 * `MediaTextSection`, whose every optional field would be absent here and whose
 * two-column grid would have one column.
 *
 * The body is capped at `65ch` rather than at a pixel width. This is the one
 * section on the page that is nothing but a paragraph, so the line length is the
 * design; `ch` holds ~65 characters through the 1800px type step, where a pixel
 * cap would let the measure grow by a fifth along with the font size.
 *
 * Contrast is unremarkable and that is worth one line: ink on paper is 15.4:1
 * and the eyebrow — absent on the About page, present in the type — takes slate
 * rather than the original's gold, which measures 2.59:1 on a light ground.
 * `contrast-audit.mjs` states that rule outright and three Phase 3 components
 * broke it anyway.
 */

export interface StatementSectionProps {
  content: StatementContent;
  id?: string;
  /** See `SectionGround`. `paper` unless the page's sequence asks otherwise. */
  ground?: SectionGround;
}

export function StatementSection({ content, id, ground = 'paper' }: StatementSectionProps) {
  const { eyebrow, heading, body } = content;

  return (
    <section id={id} className={cn('w-full', GROUND_CLASS[ground])}>
      <div className={cn('mx-auto max-w-[1280px] px-[5%] text-center', SECTION_PADDING)}>
        {eyebrow ? <p className="label-ui pb-3 text-slate">{eyebrow}</p> : null}

        <h2 className="pb-6">
          <SplitHeadingRuns heading={heading} />
        </h2>

        <div className="mx-auto max-w-[65ch]">
          {body.map((paragraph) => (
            <p key={paragraph.slice(0, 48)} className="pb-4 text-body text-ink last:pb-0">
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
