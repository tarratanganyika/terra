import Image from 'next/image';
import { BTN_CONTAINER_MARGIN, CtaButton } from '@/components/Button';
import { icons } from '@/components/icons';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import {
  GROUND_CLASS,
  HOME_WIDE_CONTAINER,
  SECTION_PADDING,
  type SectionGround,
} from '@/lib/section';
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
 * `layout` picks between the three shapes. `split` is the ported one above.
 * `stacked` — what § 3 now uses — drops the two columns and runs the blocks down
 * the page: copy, then image, then the cards. The cards get the full container
 * width there instead of half of it, so the 2x2 becomes a row of three at
 * >=769px.
 *
 * ## `editorial`, and why it is not a wider `split`
 *
 * The homepage's Beyond the Iconic moment asks for a photograph at **55-65% of
 * the viewport** with concise copy beside it and deliberately uneven whitespace.
 * `split` cannot express that at any column ratio, because everything it lays
 * out lives inside `max-w-[1280px] px-[5%]`: at 1440px that container is 1152px
 * wide with 144px of gutter, so an image filling its whole left half reaches
 * 40% of the viewport and stops. The measured figure before this shape existed
 * was **37.5%**.
 *
 * Phase 10 contains `editorial` inside the shared homepage frame. The earlier
 * 60vw track touched the viewport edge; that historical bleed is superseded by
 * the explicit shared-width/no-left-bleed decision. The approved hierarchy
 * remains a 60/40 image/text split inside the common frame.
 *
 * Below `tablet` the grid collapses and the photograph goes full-bleed rather
 * than shrinking back into the container: the brief's instruction for this
 * moment is that it must not become a card on a phone, and 90% of 390px is a
 * card. It keeps a fixed 3:2 crop at every width so the moment's height is a
 * function of the viewport rather than of whichever file the content hands it.
 */

export interface MediaTextSectionProps {
  content: MediaTextContent;
  /** Set on § 3 only: it is the first section under the hero. */
  id?: string;
  /** See `SectionGround`. `paper` unless the page's sequence asks otherwise. */
  ground?: SectionGround;
}

function FeatureItem({ card }: { card: FeatureCard }) {
  const Icon = card.icon ? icons[card.icon] : null;
  return (
    <li>
      {Icon ? <Icon width={28} height={28} className="mb-3 text-gold" /> : null}
      <h3 className="pb-2 text-h3">{card.title}</h3>
      <p className="text-body text-ink">{card.body}</p>
    </li>
  );
}

export function MediaTextSection({ content, id, ground = 'paper' }: MediaTextSectionProps) {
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
  const editorial = layout === 'editorial';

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
        <p key={paragraph.slice(0, 48)} className="pb-4 text-body text-ink last:pb-0">
          {paragraph}
        </p>
      ))}
    </>
  );

  /* Stacked takes no fixed height: § 3's crop is a newspaper spread at
     1600x1131, and forcing it into a 560px band 1152px wide would cover-crop a
     third of the page away. It keeps its intrinsic ratio instead — which is
     also why `order`, a grid concern, is only set on the split path.

     Editorial takes a ratio rather than a pixel height, because its width is a
     `vw` track: a fixed 560px band would be a different crop of the same file at
     every viewport, and the moment's height would stop being predictable from
     the plan's viewport budget. `rounded-card` comes off — a 6px radius on the
     two corners that touch the page edge reads as a rendering fault rather than
     as a card. */
  const figure = image ? (
    <figure
      className={cn(
        'w-full overflow-hidden',
        !editorial && 'rounded-card',
        !stacked && !editorial && 'h-[360px] tablet:h-[560px]',
        editorial && 'aspect-[3/2]',
        !stacked && (imageSide === 'right' ? 'tablet:order-2' : 'tablet:order-1'),
      )}
    >
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading="lazy"
        sizes={
          stacked
            ? '(max-width: 1280px) 90vw, 1152px'
            : editorial
              ? '(max-width: 768px) 100vw, (max-width: 1600px) 54vw, 864px'
              : '(max-width: 768px) 90vw, 45vw'
        }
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

  /* The image remains first in source order and the short copy stays vertically
     centred. Above `tablet`, the shared frame carries a 60/40 split with only
     the image-to-copy gap (`pl-14` or `pr-14`) inside it. Below `tablet`, the
     grid and photograph remain edge to edge and only the copy keeps its 5%
     inset, preserving the approved narrow-screen composition. */
  if (editorial) {
    return (
      <section id={id} className={cn('w-full', GROUND_CLASS[ground], SECTION_PADDING)}>
        <div
          className={cn(
            HOME_WIDE_CONTAINER,
            'grid grid-cols-1 gap-8 tablet:items-center tablet:gap-0',
            'w-full tablet:w-[90%]',
            imageSide === 'right'
              ? 'tablet:grid-cols-[40%_60%]'
              : 'tablet:grid-cols-[60%_40%]',
          )}
        >
          {figure}

          <div
            className={cn(
              'px-[5%] tablet:px-0',
              imageSide === 'right'
                ? 'tablet:order-1 tablet:pr-14'
                : 'tablet:order-2 tablet:pl-14',
            )}
          >
            {copy}
            {ctaBlock}
          </div>
        </div>
      </section>
    );
  }

  /* Stacked gets its own wrapper rather than a modifier on the grid: the blocks
     run down the page, each spanning the container, and `items-center` — the
     thing that makes the split shape work — would mean nothing here. */
  if (stacked) {
    return (
      <section id={id} className={cn('w-full', GROUND_CLASS[ground])}>
        <div
          className={cn(
            'mx-auto flex max-w-[1280px] flex-col gap-10 px-[5%] tablet:gap-14',
            SECTION_PADDING,
          )}
        >
          <div className="w-full">{copy}</div>
          {figure}
          {cardList}
          {ctaBlock}
        </div>
      </section>
    );
  }

  return (
    <section id={id} className={cn('w-full', GROUND_CLASS[ground])}>
      <div
        className={cn(
          'mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-[5%] tablet:gap-14',
          SECTION_PADDING,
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
