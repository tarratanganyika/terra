import Image from 'next/image';
import { CtaButton } from '@/components/Button';
import { Carousel, CarouselItem } from '@/components/Carousel';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import type { ItinerariesContent, ItineraryCard } from '@/types/content';

/**
 * § 5 — "Our Most selling Safaris Itineraries". New for Terra, built on the
 * shared `Carousel` shell. The tallest section on the original at 1373px, and
 * 3009px at 390px wide, which is most of what a carousel is here to fix.
 *
 * The original is a plain responsive grid — 3 columns at 1025, 2 at 768, 1 below
 * — so six cards become a 3009px column on a phone. Same six cards, same
 * breakpoint ladder, one screenful at a time.
 *
 * On the original each card is an `image-box` widget immediately followed by a
 * *separate* `button` widget; Phase 2 typed them as one `ItineraryCard`, which is
 * why the CTA arrives inside the card here rather than as a sibling.
 *
 * `aspect-[3/2]` with `object-cover` because the six source images range from
 * 704x421 to 3424x2280 — three different aspect ratios across six cards, and a
 * shared frame is the only thing that makes them line up.
 */

export interface ItineraryCarouselProps {
  content: ItinerariesContent;
}

function Card({ card }: { card: ItineraryCard }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-card bg-white">
      <div className="aspect-[3/2] w-full overflow-hidden">
        <Image
          src={card.image.src}
          alt={card.image.alt}
          width={card.image.width}
          height={card.image.height}
          loading="lazy"
          sizes="(max-width: 768px) 90vw, (max-width: 1240px) 45vw, 30vw"
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col p-6 leading-none">
        <h3 className="pb-3">{card.title}</h3>
        <p className="pb-6 text-body text-ink/80">{card.body}</p>
        {/* `mt-auto` pins every CTA to the same baseline across a row of cards
            whose titles wrap to different heights. */}
        <div className="mt-auto">
          <CtaButton cta={card.cta} />
        </div>
      </div>
    </article>
  );
}

export function ItineraryCarousel({ content }: ItineraryCarouselProps) {
  return (
    <section className="w-full bg-white">
      <div className="mx-auto max-w-[1280px] px-[5%] py-16 tablet:py-24">
        <div className="mx-auto max-w-[720px] pb-12 text-center">
          {/* Slate rather than the original's gold — 2.59:1 on light. Same rule
              as `MediaTextSection`'s eyebrow; see the note there. */}
          {content.eyebrow ? <p className="label-ui pb-3 text-slate">{content.eyebrow}</p> : null}
          <h2 className="pb-4">
            <SplitHeadingRuns heading={content.heading} />
          </h2>
          {content.intro ? <p className="text-body text-ink/80">{content.intro}</p> : null}
        </div>

        <Carousel label="safari itineraries" ground="light">
          {content.cards.map((card, i) => (
            <CarouselItem key={card.id} index={i} count={content.cards.length}>
              <Card card={card} />
            </CarouselItem>
          ))}
        </Carousel>
      </div>
    </section>
  );
}
