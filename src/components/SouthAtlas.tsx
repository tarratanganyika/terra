import { RiverSystem } from '@/components/RiverSystem';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import { ANCHOR_OFFSET } from '@/lib/section';
import { cn } from '@/lib/utils';
import type { SouthAtlasContent } from '@/types/content';

/**
 * "Understand the south" — orientation, and only after desire.
 *
 * ## The heading is the content
 *
 * *There is no single route.* Every itinerary diagram this section could have
 * been — DAR → MIKUMI → UDZUNGWA → RUAHA with arrows down the page — asserts the
 * opposite, and would be wrong about the geography as well: Nyerere is reached
 * from Dar by air and is not on the road that reaches the other three. So the
 * section shows **two approaches** and says outright that they combine, or
 * don't.
 *
 * ## Why the map has no routes drawn on it
 *
 * The brief says: preserve geographic integrity, do not invent road geometry.
 * The way to obey that is not to draw roads carefully — it is to draw none. Only
 * the rivers and the coast are on the map, because those are the geometries the
 * coordinates in `southern-tanzania.ts` actually describe. The routes are set as
 * **type**, where each leg can carry the distance it came with and the reader
 * can see that "380 km" is a figure rather than a line someone drew.
 *
 * The same restraint governs the dots. Mang'ula, Jongomero, Mtemere, Siwandu and
 * Beho Beho all appear in the routes and none of them is on the map, because no
 * published coordinate for them could be verified. Placing them approximately
 * would be the one lie a map of this kind cannot survive.
 *
 * ## Why the same drawing appears twice on one page
 *
 * The hero draws this geometry unlabelled, as pure form. Here it is labelled and
 * read. That is a repetition on purpose and the opposite of the slideshow
 * problem: the reader has already learned this shape, so the labelled version is
 * legible immediately rather than being a new thing to parse at the moment they
 * are trying to plan a trip.
 *
 * ## Seasons
 *
 * Per park, from TANAPA only, and deliberately not reduced to a single
 * "best time to visit". The four parks have different rainfall regimes —
 * Udzungwa gets two wet seasons and Ruaha one — and flattening that into one
 * recommendation would be the sort of convenience that makes a page wrong.
 */

export interface SouthAtlasProps {
  content: SouthAtlasContent;
  id?: string;
}

export function SouthAtlas({ content, id }: SouthAtlasProps) {
  return (
    <section id={id} className={cn(ANCHOR_OFFSET, 'w-full bg-white')}>
      <div className="mx-auto w-[90%] max-w-[1440px] py-20 nav:py-28">
        <div className="grid gap-y-6 nav:grid-cols-12 nav:gap-x-16">
          <div className="nav:col-span-5">
            <p className="label-ui text-slate">{content.eyebrow}</p>
            <h2 className="mt-4 max-w-[21ch] text-h2-sm tablet:text-h2">
              <SplitHeadingRuns heading={content.heading} />
            </h2>
          </div>
          <p className="max-w-[62ch] nav:col-span-6 nav:col-start-7 nav:self-end">{content.intro}</p>
        </div>

        <div className="mt-14 grid gap-y-14 nav:grid-cols-12 nav:gap-x-16">
          {/* The map. Given the wider half because a label that has to be
              squeezed is a label that will collide. */}
          <div className="nav:col-span-7">
            <div className="aspect-[5/4] w-full tablet:aspect-[4/3]">
              <RiverSystem
                rivers={content.rivers}
                places={content.places}
                variant="atlas"
                tone="on-light"
              />
            </div>
            <p className="label-ui-light mt-4 text-slate">
              Rivers and coastline drawn from published coordinates. No roads — see the routes.
            </p>
          </div>

          <div className="nav:col-span-5">
            {/* `ol`, because the legs of a route are ordered and a screen reader
                should be told so. The chevron is decorative and lives in a
                pseudo-element-free span so it never reaches the accessible name. */}
            {content.routes.map((route) => (
              <div key={route.id} className="mb-10 last:mb-0">
                <h3 className="label-ui border-b border-stone-dark pb-3 text-slate">
                  {route.label}
                </h3>
                <ol className="mt-4">
                  {route.legs.map((leg, i) => (
                    <li key={leg.place} className="flex gap-5 py-2">
                      {/* ⚠ A drawn rule, not a `↓` glyph. The arrow was gold and
                          measured **2.92:1** on white against a 6.89 accent
                          floor — gold on a light ground is the one pairing this
                          palette cannot make, and `Button`'s `text-arrow`
                          variant is written around the same finding. Recolouring
                          it would have worked; drawing it is better. A
                          continuous line with a node at each stop *is* the
                          route, it is non-text so it answers to the 3:1
                          non-text floor rather than the accent one, and it
                          stops the list reading as four separate rows. */}
                      <span aria-hidden className="relative flex w-3 shrink-0 justify-center">
                        <span
                          className={cn(
                            'absolute w-px bg-stone-dark',
                            i === 0 ? 'top-1/2 bottom-0' : '',
                            i === route.legs.length - 1 ? 'top-0 bottom-1/2' : '',
                            i > 0 && i < route.legs.length - 1 ? 'inset-y-0' : '',
                          )}
                        />
                        <span className="relative mt-[0.7em] size-[7px] shrink-0 rounded-full border border-slate bg-white" />
                      </span>
                      <span>
                        <span className="block font-display text-h3 text-slate">{leg.place}</span>
                        {leg.note ? (
                          <span className="block text-small text-ink">{leg.note}</span>
                        ) : null}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}

            <p className="mt-8 max-w-[52ch] border-t border-stone-dark pt-5 text-small">
              {content.routesNote}
            </p>
          </div>
        </div>

        {/* Seasons, full width under both columns — they apply to the whole
            section rather than to either half of it. */}
        <div className="mt-16 border-t border-stone-dark pt-8">
          <h3 className="label-ui text-slate">{content.seasonsLabel}</h3>
          <dl className="mt-6 grid gap-x-10 gap-y-8 tablet:grid-cols-2 nav:grid-cols-4">
            {content.seasons.map((season) => (
              <div key={season.park}>
                <dt className="font-display text-h3 text-slate">{season.park}</dt>
                <dd className="mt-2 text-small">{season.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
