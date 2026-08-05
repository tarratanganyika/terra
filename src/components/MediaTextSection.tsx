import Image from 'next/image';
import { BTN_CONTAINER_MARGIN, CtaButton } from '@/components/Button';
import { icons } from '@/components/icons';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import { cn } from '@/lib/utils';
import type { FeatureCard, MediaTextContent } from '@/types/content';

/**
 * Image beside copy. Ported from asilia's `MediaTextSection` and generalised,
 * because Terra reuses the shape where asilia used it once.
 *
 * asilia's is a single hard-coded section — "The Asilia Edit", image left, copy
 * right, on a `#D1973E` ground, with two stacked h2s and a fixed mobile crop
 * baked into the component. Terra's § 3 (Welcome) is the same idea carrying
 * different furniture: an eyebrow, a body of several paragraphs, and a 2x2 grid
 * of `check-decagram` feature cards. § 6 (Protection, decision A) is the same
 * component again with the image on the other side.
 *
 * So everything asilia hard-coded moves into the content prop: which side the
 * image sits on, how many paragraphs, whether there are cards, whether there is a
 * CTA. The `MOBILE_IMAGE` constant does not survive the port — it named a file in
 * asilia's own asset tree, and Terra ships one crop per section.
 *
 * Ground colour is `paper`, not asilia's gold. asilia reversed this section out
 * in white on a saturated fill; on Terra's palette that would mean white on
 * `#C78C00`, which is **2.92:1** and fails AA outright — the same collapse that
 * forced `Button`'s primary label to ink. The section reads dark-on-light here,
 * and the gold survives in the eyebrow and the CTA where it has ink to sit
 * against.
 *
 * The image is written first in the DOM so it renders left/top by default; the
 * `imageSide` flip is done with `order`, which keeps the reading order sane for
 * a screen reader at every width.
 *
 * `layout` picks between the two shapes. `split` is the ported one above.
 * `stacked` — what § 3 now uses — drops the two columns and runs the blocks down
 * the page: copy, then image, then the cards. The cards get the full container
 * width there instead of half of it, so the 2x2 becomes a row of three at
 * >=769px.
 */

export interface MediaTextSectionProps {
  content: MediaTextContent;
  /** Set on § 3 only: it is the first section under the hero. */
  id?: string;
}

function FeatureItem({ card }: { card: FeatureCard }) {
  const Icon = card.icon ? icons[card.icon] : null;
  return (
    <li>
      {Icon ? <Icon width={28} height={28} className="mb-3 text-gold" /> : null}
      <h3 className="pb-2 text-h3">{card.title}</h3>
      <p className="text-body text-ink/80">{card.body}</p>
    </li>
  );
}

export function MediaTextSection({ content, id }: MediaTextSectionProps) {
  const {
    heading,
    eyebrow,
    body,
    image,
    imageSide = 'left',
    layout = 'split',
    cards,
    cta,
  } = content;
  const stacked = layout === 'stacked';

  const copy = (
    <>
      {/* Slate, not gold. The original sets its eyebrows in `#C78C00`, but
          gold on paper measures 2.59:1 and `contrast-audit.mjs` records the
          rule outright: eyebrows on a light ground use ink or slate. Gold
          keeps the eyebrow role everywhere the ground is dark. */}
      {eyebrow ? <p className="label-ui pb-3 text-slate">{eyebrow}</p> : null}

      <h2 className="pb-6">
        <SplitHeadingRuns heading={heading} />
      </h2>

      {body.map((paragraph) => (
        <p key={paragraph.slice(0, 48)} className="pb-4 text-body text-ink/80 last:pb-0">
          {paragraph}
        </p>
      ))}
    </>
  );

  /* Stacked takes no fixed height: § 3's crop is a newspaper spread at
     1600x1131, and forcing it into a 560px band 1152px wide would cover-crop a
     third of the page away. It keeps its intrinsic ratio instead — which is
     also why `order`, a grid concern, is only set on the split path. */
  const figure = image ? (
    <figure
      className={cn(
        'w-full overflow-hidden rounded-card',
        !stacked && 'h-[360px] tablet:h-[560px]',
        !stacked && (imageSide === 'right' ? 'tablet:order-2' : 'tablet:order-1'),
      )}
    >
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading="lazy"
        sizes={stacked ? '(max-width: 1280px) 90vw, 1152px' : '(max-width: 768px) 90vw, 45vw'}
        className={cn('w-full object-cover', stacked ? 'h-auto' : 'h-full')}
      />
    </figure>
  ) : null;

  const cardList = cards?.length ? (
    <ul className={cn('grid grid-cols-1 gap-8 phone:grid-cols-2', stacked && 'tablet:grid-cols-3')}>
      {cards.map((card, i) => (
        /* Keyed by index as well as title: § 3's fourth card is a
           verbatim duplicate of its first ("Expert Local Guides"), which
           is decision F. Until that is resolved the titles are not
           unique, and a title-only key would collide. */
        <FeatureItem key={`${i}-${card.title}`} card={card} />
      ))}
    </ul>
  ) : null;

  const ctaBlock = cta ? (
    <div className="py-[14px] leading-none">
      <CtaButton cta={cta} className={BTN_CONTAINER_MARGIN} />
    </div>
  ) : null;

  /* Stacked gets its own wrapper rather than a modifier on the grid: the blocks
     run down the page, each spanning the container, and `items-center` — the
     thing that makes the split shape work — would mean nothing here. */
  if (stacked) {
    return (
      <section id={id} className="w-full bg-paper">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-[5%] py-16 tablet:gap-14 tablet:py-24">
          <div className="w-full">{copy}</div>
          {figure}
          {cardList}
          {ctaBlock}
        </div>
      </section>
    );
  }

  return (
    <section id={id} className="w-full bg-paper">
      <div
        className={cn(
          'mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-[5%] py-16 tablet:gap-14 tablet:py-24',
          image && 'tablet:grid-cols-2',
        )}
      >
        {figure}

        <div className={cn('w-full', imageSide === 'right' ? 'tablet:order-1' : 'tablet:order-2')}>
          {copy}
          {cardList ? <div className="mt-10">{cardList}</div> : null}
          {ctaBlock}
        </div>
      </div>
    </section>
  );
}
