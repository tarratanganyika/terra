import { CtaButton } from '@/components/Button';
import { Carousel, CarouselItem } from '@/components/Carousel';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import { cn } from '@/lib/utils';
import type { CtaLink, ExperienceCard, ExperiencesContent } from '@/types/content';
import { SECTION_PADDING } from '@/lib/section';

/**
 * § 4 — "Exclusive Experiences". Three cards, the middle one reversed out on
 * near-black. Shares the `Carousel` shell with `ItineraryCarousel`.
 *
 * With only three cards the carousel does nothing at `nav:` width — all three
 * are on one page, so `Carousel` hides its own controls — and everything below
 * 1241px is where it earns its place. That asymmetry is the reason the primitive
 * is shared rather than each section rolling its own: the behaviour is identical,
 * only the card count differs.
 *
 * **The numbers are type, not icons.** The original draws them from Material
 * Design Icons (`mdi-numeric-1..3`), which is an icon font shipping ~300KB to
 * render three digits. `icons.tsx` deliberately does not carry them; they are set
 * in the display serif instead, at the scale the design gives a heading.
 *
 * **The CTA belongs to the inverted card.** `ExperiencesContent` types it at the
 * section level, but the original's DOM puts the `button` widget between icon-box
 * 2 and icon-box 3 — it is card 2's button, and card 2 is the dark one. Rendering
 * it at section level would move the only call to action in the section away from
 * the card built to carry it.
 *
 * `#161A1D` is `--color-ink`, not a card-specific colour: the collapse note in
 * globals.css records that Terra's kit gives the same `#161A1D` to both of
 * asilia's `navy-deep` and `ink`, so there is one near-black and this is it.
 */

export interface ExperienceCarouselProps {
  content: ExperiencesContent;
}

function Card({ card, inverted, cta }: { card: ExperienceCard; inverted: boolean; cta?: CtaLink }) {
  return (
    <article
      className={cn(
        'flex h-full flex-col rounded-card p-8 transition-all tablet:p-10',
        inverted ? 'bg-ink text-white' : 'bg-white text-ink',
      )}
    >
      {/* Gold on the dark card only. `contrast-audit.mjs` measures gold on white
          at **2.93:1**, which misses even the 3:1 large-text floor, and its rule
          is explicit: gold is never a text colour on a light ground. The light
          cards take slate at 14.35:1 instead.

          `gold-hover` rather than plain gold on the ink card: nomad's accent tier
          is 6.89:1 and plain gold on ink is 5.98:1, where gold-hover reaches
          7.61:1. Same swap, same reason, as the inverted counter cell. */}
      <p
        className={cn(
          'pb-4 font-display text-[3rem] leading-none',
          inverted ? 'text-gold-hover' : 'text-slate',
        )}
      >
        {card.index}
      </p>

      <h3 className={cn('pb-3', inverted && 'text-white')}>{card.title}</h3>
      <p className={cn('text-body', inverted ? 'text-white' : 'text-ink')}>{card.body}</p>

      {cta ? (
        <div className="mt-auto pt-8 leading-none">
          <CtaButton cta={cta} />
        </div>
      ) : null}
    </article>
  );
}

export function ExperienceCarousel({ content }: ExperienceCarouselProps) {
  /* "Middle" is derived, not hard-coded to 1: three cards is what the live page
     has today, and a fourth would otherwise silently keep inverting the second. */
  const invertedIndex = Math.floor((content.cards.length - 1) / 2);

  return (
    <section className="w-full bg-white">
      <div className={`mx-auto max-w-[1280px] px-[5%] ${SECTION_PADDING}`}>
        <div className="mx-auto max-w-[720px] pb-12 text-center">
          <h2>
            <SplitHeadingRuns heading={content.heading} />
          </h2>
        </div>

        <Carousel label="exclusive experiences" ground="light">
          {content.cards.map((card, i) => (
            <CarouselItem key={card.index} index={i} count={content.cards.length}>
              <Card
                card={card}
                inverted={i === invertedIndex}
                cta={i === invertedIndex ? content.cta : undefined}
              />
            </CarouselItem>
          ))}
        </Carousel>
      </div>
    </section>
  );
}
