import type { Metadata } from 'next';
import { Fragment } from 'react';
import { ConvergenceFigure } from '@/components/ConvergenceFigure';
import { CopyrightBar } from '@/components/CopyrightBar';
import { Reveal } from '@/components/Reveal';
import { SiteChrome } from '@/components/SiteChrome';
import { SiteFooter } from '@/components/SiteFooter';
import { SouthAtlas } from '@/components/SouthAtlas';
import { SouthChapter, type SouthChapterLayout } from '@/components/SouthChapter';
import { SouthClose } from '@/components/SouthClose';
import { SouthHero } from '@/components/SouthHero';
import { SouthOpening } from '@/components/SouthOpening';
import { SouthPeople } from '@/components/SouthPeople';
import { SouthWays } from '@/components/SouthWays';
import * as content from '@/content/southern-tanzania';

/**
 * `/destinations/southern-tanzania/` — the Southern Circuit.
 *
 * ## The route was inherited, not chosen
 *
 * `src/content/site.ts` has linked `SAFARIS → Southern Circuit` here since the
 * navigation redesign, and `home.ts` links its `CHAPTER 02 · The South` tile to
 * the same path. Both predate this page, so a nicer slug would have orphaned two
 * live link surfaces. `scripts/verify-phase9.mjs` had the path pinned in
 * `NOT_BUILT_YET` — a list that *fetches* every pinned route and fails when one
 * starts resolving — and this commit lifts that pin, which is the direction that
 * gate exists to catch.
 *
 * ## The order, and why it is not the order the river runs in
 *
 * Water runs Ruaha → Kilombero → Rufiji → sea. The chapters run Nyerere → Ruaha
 * → Udzungwa → Mikumi, which is the brief's order and the better one for
 * reading. Meeting the Rufiji first, at full size, is what lets chapter 03 land
 * *"that river is the Great Ruaha… it becomes the water the boat sits on in
 * Nyerere"* as a discovery rather than as an announcement. Two warm open
 * chapters, then the green interruption, then the doorway.
 *
 * The grounds alternate deliberately, which on this site is a page-level
 * decision rather than a component one (`lib/section.ts`):
 *
 *   hero `brown-deep` · opening `paper` · Nyerere `brown` · Ruaha `paper` ·
 *   convergence `stone` · Udzungwa full-bleed then `slate` · Mikumi `white` ·
 *   people `paper` · ways `stone` · atlas `white` · close `brown-deep`
 *
 * No two adjacent bands share a ground, and the page opens and closes on the
 * same dark one.
 *
 * ## Reveals
 *
 * Every section is wrapped except the hero, which is above the fold and would be
 * hidden and re-shown for no one's benefit — `Reveal` measures for exactly that
 * case and settles instantly, but not wrapping it is cheaper and clearer. The
 * chapter reveals are also what drive the map's stroke-on: `RiverSystem` hangs
 * its dash animation off `[data-reveal]` rather than owning a trigger of its own.
 *
 * Everything here is a Server Component except `SiteChrome` (drawer and modal)
 * and `Reveal`. No section needs a client boundary — and because a Server
 * Component passed as `children` never enters the client module graph, the ten
 * reveals cost one small component's worth of JavaScript rather than ten
 * sections' worth.
 *
 * All copy lives in `src/content/southern-tanzania.ts`, and every factual claim
 * in it traces to `docs/research/southern-circuit/SOURCES.md`.
 */

export const metadata: Metadata = {
  /* Parks before brand: "ruaha safari", "nyerere national park" and "udzungwa
     mountains" are the queries this page can actually win, and the brand is
     what someone already on the site does not need told. Long, and the words
     that matter are first, which is what survives truncation. */
  title: 'Southern Tanzania — Ruaha, Nyerere, Udzungwa & Mikumi | Terra Tanganyika',
  description:
    'Boat safaris on the Rufiji in Nyerere, baobabs and predators in Ruaha, rainforest and Sanje Falls at Udzungwa, floodplain game at Mikumi — tailor-made southern Tanzania safaris.',
  /* Self-referencing, and **relative** — the site sets no `metadataBase`, so
     Next emits the path as written. That is valid: a relative canonical
     resolves against the page's own URL. The day a `metadataBase` is added in
     the root layout this becomes absolute on its own, which is the reason to
     write the path rather than hard-code a host here. */
  alternates: { canonical: '/destinations/southern-tanzania/' },
  openGraph: {
    title: 'Southern Tanzania — Ruaha, Nyerere, Udzungwa & Mikumi',
    description:
      'Tanzania’s southern circuit: one river system, two of the country’s largest national parks, and a rainforest with primates found nowhere else.',
    type: 'article',
  },
};

/**
 * Which composition each chapter takes. Here rather than in the content module
 * because it is a property of this page's sequence — the same reason `ground` is
 * a prop on the shared sections and not a content field. Reorder the chapters
 * and the layouts have to move with them; a copy edit should not be able to
 * change how a chapter is composed.
 */
const LAYOUTS: Record<string, SouthChapterLayout> = {
  nyerere: 'river',
  ruaha: 'expanse',
  udzungwa: 'bleed',
  mikumi: 'threshold',
};

/**
 * `TouristDestination`, and only because it is genuinely true of this page: it
 * describes a region and the four protected areas inside it, and every
 * coordinate below is the published one already used to draw the map. Nothing is
 * asserted here that the page does not also say in prose — no ratings, no
 * offers, no prices, none of the fields that turn structured data into a claim
 * nobody checked.
 */
function structuredData() {
  const parks = content.atlas.places.filter((place) => place.kind === 'park');
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    name: 'Southern Tanzania — the Southern Circuit',
    description:
      'The southern safari circuit of Tanzania: Nyerere, Ruaha, Udzungwa Mountains and Mikumi national parks, and the Rufiji river system that runs through three of them.',
    includesAttraction: parks.map((park) => ({
      '@type': 'TouristAttraction',
      name: park.label.replace(/\sNP$/, ' National Park'),
      geo: {
        '@type': 'GeoCoordinates',
        latitude: park.at[1],
        longitude: park.at[0],
      },
    })),
  };
}

export default function SouthernTanzania() {
  const index = content.chapters.map(({ id, park, river }) => ({ id, park, river }));

  return (
    <>
      <SiteChrome content={content.header} enquiry={content.enquiry} />

      <main>
        {/* Not wrapped in `Reveal`: it is the first thing on the page and there
            is nothing to reveal it from. */}
        <SouthHero content={content.hero} index={index} />

        <Reveal>
          <SouthOpening content={content.opening} id="the-south-begins" />
        </Reveal>

        {/* The convergence figure is interleaved rather than appended: its
            claim is Ruaha's, so it has to land under Ruaha. It is still a band
            of its own rather than a block inside that chapter, because
            `expanse` exists to be the emptiest layout on the page and a figure
            dropped into it would take that away.

            Keyed off the chapter id, so reordering `chapters` moves the figure
            with the chapter it belongs to instead of stranding it at position
            three. */}
        {content.chapters.map((chapter) => (
          <Fragment key={chapter.id}>
            <Reveal>
              <SouthChapter content={chapter} layout={LAYOUTS[chapter.id] ?? 'threshold'} />
            </Reveal>
            {chapter.id === 'ruaha' ? (
              <Reveal>
                <ConvergenceFigure content={content.convergence} />
              </Reveal>
            ) : null}
          </Fragment>
        ))}

        <Reveal>
          <SouthPeople content={content.people} media={content.people.media} id="iringa" />
        </Reveal>

        <Reveal>
          <SouthWays content={content.ways} id="ways-to-travel" />
        </Reveal>

        <Reveal>
          <SouthAtlas content={content.atlas} id="understand-the-south" />
        </Reveal>

        <Reveal>
          <SouthClose content={content.close} />
        </Reveal>
      </main>

      <SiteFooter content={content.footer} />
      <CopyrightBar copyright={content.footer.copyright} />

      <script
        type="application/ld+json"
        /* The payload is built from this repo's own content module and never
           from user input, and JSON-LD has no other insertion point in React. */
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData()) }}
      />
    </>
  );
}
