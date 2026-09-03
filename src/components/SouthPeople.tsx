import { ImageFrame } from '@/components/ImageFrame';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import { ANCHOR_OFFSET } from '@/lib/section';
import { cn } from '@/lib/utils';
import type { ImageSlot, SouthernPageContent } from '@/types/content';

/**
 * Iringa and the Hehe — the page's human chapter.
 *
 * ## What this is not
 *
 * It is not a "meet the local people" band, and the difference is not tone but
 * *subject*. A tourism culture section is about an encounter the reader will
 * have. This one is about a fact of the place: the names on the map are Hehe
 * words, the people who gave them are still here, and the country the previous
 * five chapters called wilderness has been lived in for a very long time.
 *
 * Everything in it is specific and sourced. Udzungwa is named for the
 * *Wadsungwa*, a Hehe sub-group who lived on the lower slopes before the park
 * existed (TANAPA's own brochure). Ruaha is a Hehe word for river. Mkwawa fought
 * the Germans out of Kalenga from 1891 to 1898 behind a wall four metres high
 * and five kilometres round. Isimila's hand axes are Acheulean. Forty thousand
 * people live on the village land beside Ruaha today. No sentence here is about
 * how a visitor will feel.
 *
 * ## Why the photograph is a brief and that is the right outcome
 *
 * There is no Iringa photograph in the repository, and this is the one section
 * where that is a relief rather than a loss. The brief is explicit that cultural
 * content must not be performative, and the stock answer to a section like this
 * — a posed portrait in traditional dress — is precisely the thing to avoid. So
 * the frame carries a commissioning brief that rules it out in writing:
 * landscape or documentary detail, the Isimila pillars or the highlands, no
 * posed portraits. A section that runs on typography until an honest photograph
 * exists is better than one that ships a dishonest one now.
 *
 * ## Placement
 *
 * After all five park chapters, not inside Ruaha's. Inside Ruaha it would read
 * as local colour attached to one destination. Here it lands on everything above
 * it at once — including Udzungwa, whose name it explains — and it is the last
 * thing said before the page turns practical.
 */

export interface SouthPeopleProps {
  content: SouthernPageContent['people'];
  /** The Iringa frame. A brief today; a photograph the day one exists. */
  media: ImageSlot;
  id?: string;
}

export function SouthPeople({ content, media, id }: SouthPeopleProps) {
  return (
    /* ⚠ **Dark, and that is a page-level decision.** Read end to end, the last
       third of this page ran paper → white → paper → white → paper before the
       close: five light bands in a row, alternating correctly and still reading
       as one long field, which is the same defect `lib/section.ts` records from
       the cultural page. A dark band here breaks the run and leaves the
       alternation intact — Mikumi above is paper, the travel modes below are.

       It also suits the subject better than white did. This is the page's one
       reflective moment, about people rather than country, and `brown` is the
       warm dark the hero opened on. */
    <section id={id} className={cn(ANCHOR_OFFSET, 'w-full bg-brown text-paper')}>
      <div className="mx-auto grid w-[90%] max-w-[1440px] gap-y-12 py-20 nav:grid-cols-12 nav:gap-x-16 nav:py-28">
        <div className="nav:col-span-4">
          <ImageFrame slot={media} className="aspect-[4/5]" sizes="(min-width: 1241px) 30vw, 100vw" />
        </div>

        <div className="nav:col-span-7 nav:col-start-6">
          <p className="label-ui text-paper">{content.eyebrow}</p>

          {/* Two sentences in one heading, and the full stop between them is
              doing the work: the claim is the first half and the translation is
              the second, and running them together with a dash would make it a
              single breathless line. */}
          <h2 className="mt-5 max-w-[18ch] text-paper">
            <SplitHeadingRuns heading={content.heading} />
          </h2>

          {content.body.map((para) => (
            <p key={para.slice(0, 24)} className="mt-6 max-w-[62ch]">
              {para}
            </p>
          ))}

          <ul className="mt-10 border-t border-paper/35 pt-5">
            {content.facts.map((fact) => (
              <li key={fact} className="label-ui-light border-b border-paper/20 py-3 text-paper">
                {fact}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
