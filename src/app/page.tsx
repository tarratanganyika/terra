import type { Metadata } from 'next';
import { CopyrightBar } from '@/components/CopyrightBar';
import { HomepageEditorial } from '@/components/HomepageEditorial';
import { SiteChrome } from '@/components/SiteChrome';
import { SiteFooter } from '@/components/SiteFooter';
import * as content from '@/content/home';

/**
 * The Terra Tanganyika homepage.
 *
 * ## What changed in Phase 4
 *
 * Until this commit the page rendered the **live WordPress site's** section
 * order, measured in Phase 1 and recorded in
 * `docs/research/terratanganyikasafaris.com/PAGE_TOPOLOGY.md`: hero, trust
 * strip, welcome, experiences, itineraries, signature mosaic, reviews, plan CTA,
 * newsletter. That was the right thing to build first — a rebuild has to be able
 * to reproduce what it replaces before it is allowed to change it, and
 * `verify-phase4.mjs` held it to the extraction character for character.
 *
 * The brief asks for a different page: an editorial, photography-led sequence
 * rather than a catalogue of card bands. The order below is the brief's, and
 * three of its moves are worth naming because they are the argument:
 *
 *   1. **The trust strip moves out from under the hero** into "Trusted &
 *      Recognised", below the reviews. Directly under the hero, three
 *      accreditation marks are the first thing the page says after its
 *      photograph. Below the reviews they corroborate something the reader has
 *      just been told — the same three logos, doing the job they are for.
 *   2. **Desire comes before purpose.** Travel With Purpose lands after the
 *      itineraries, not among the reasons to book, so the responsibility
 *      material is not read as a third sales point.
 *   3. **The manifesto replaces the welcome block.** Six lines, six
 *      photographs, each line's place named by the picture under it.
 *
 * ## Why the sequence lives in a component
 *
 * `HomepageEditorial` holds the order. It was built and gated at
 * `/components/homepage` against fixtures while three of its photographs were
 * still held out of the build by decision K, so this file is wiring rather than
 * a second implementation of the same layout — and `verify-homepage-composition`
 * now drives both routes, which is what stops the staged preview and the real
 * page from drifting apart.
 *
 * Everything here is a Server Component except `SiteChrome`, which owns the two
 * pieces of page-level state — the drawer and the enquiry modal. No section
 * needs a client boundary of its own; the carousels take their interactivity
 * from `Carousel`, which is the client leaf.
 *
 * All copy lives in `src/content/home.ts`. Nothing on this page is a string.
 */
export const metadata: Metadata = {
  title: 'Terra Tanganyika Safaris',
  description:
    'Terra Tanganyika crafts extraordinary and authentic safari adventures across Tanzania — the Great Migration, the Serengeti, Kilimanjaro and Zanzibar.',
};

export default function Home() {
  return (
    <>
      <SiteChrome content={content.header} enquiry={content.enquiry} />

      <HomepageEditorial
        content={{
          hero: content.hero,
          manifesto: content.manifesto,
          beyondTheIconic: content.beyondTheIconic,
          destinations: content.destinations,
          experiences: content.experienceGrid,
          journeys: content.journeys,
          travelWithPurpose: content.travelWithPurpose,
          reasons: content.reasons,
          trustedAndRecognised: content.trustedAndRecognised,
          planJourney: content.planJourney,
        }}
      />

      <SiteFooter content={content.footer} />
      <CopyrightBar copyright={content.footer.copyright} />
    </>
  );
}
