import { ChapterMosaic } from '@/components/ChapterMosaic';
import { CtaBand } from '@/components/CtaBand';
import { FeaturedExperiences } from '@/components/FeaturedExperiences';
import { Hero } from '@/components/Hero';
import { JourneyGallery } from '@/components/JourneyGallery';
import { ManifestoSection } from '@/components/ManifestoSection';
import { Reveal } from '@/components/Reveal';
import { MediaTextSection } from '@/components/MediaTextSection';
import { ReasonsSection } from '@/components/ReasonsSection';
import { TrustLogoStrip } from '@/components/TrustLogoStrip';
import type {
  DestinationsContent,
  ExperienceGridContent,
  HeroContent,
  JourneysContent,
  ManifestoContent,
  MediaTextContent,
  ReasonsContent,
  TrustStripContent,
} from '@/types/content';

export interface HomepageEditorialContent {
  hero: HeroContent;
  manifesto: ManifestoContent;
  beyondTheIconic: MediaTextContent;
  destinations: DestinationsContent;
  experiences: ExperienceGridContent;
  journeys: JourneysContent;
  travelWithPurpose: MediaTextContent;
  reasons: ReasonsContent;
  trustedAndRecognised: TrustStripContent;
  planJourney: MediaTextContent;
}

/**
 * The approved homepage sequence, kept in one Server Component so the final
 * asset-cleared switch in `app/page.tsx` is wiring rather than a second layout
 * implementation. Interactive behavior stays inside its existing leaf
 * components.
 */
export function HomepageEditorial({ content }: { content: HomepageEditorialContent }) {
  return (
    <main>
      {/* **The hero keeps its plain wrapper — no reveal.** It is the LCP element
          and its scrim weights are solved against a *rendered* contrast
          measurement that `verify-phase3` and `verify-phase5` re-take on the
          pixels. Fading it in delays LCP and moves the exact pixels those gates
          sample. `Hero`'s "no motion" is a measured decision (D2), and it is
          also the reason nothing above the fold animates: an entrance the reader
          did not scroll to is an entrance they watch instead of read. */}
      <div data-home-section="hero">
        <Hero content={content.hero} />
      </div>
      <Reveal data-home-section="manifesto">
        <ManifestoSection content={content.manifesto} />
      </Reveal>
      <Reveal data-home-section="beyond-iconic">
        <MediaTextSection content={content.beyondTheIconic} id="beyond-the-iconic" />
      </Reveal>
      {/* The hero's primary CTA is `#explore-tanzania`. The id lives on the
          composition root's wrapper rather than inside the gallery, because it
          names a *position in the page* — the fourth moment. Phase 5 swapped
          `DestinationGrid` for `ChapterMosaic` underneath it and the anchor did
          not move, which is what the arrangement was for.

          `scroll-mt` matches the fixed header — 60px, 77px from `nav` — because
          without it the jump lands the section's top edge *behind* the header and
          the reader arrives at a gallery whose heading is covered. The anchor has
          been here since Phase 3 and nothing measured where it landed; Phase 5
          screenshotted the moment and could see it. The two numbers are the ones
          `verify-phase5` already pins the header to at these breakpoints. */}
      <Reveal
        stagger
        id="explore-tanzania"
        data-home-section="destinations"
        className="scroll-mt-[60px] nav:scroll-mt-[77px]"
      >
        <ChapterMosaic content={content.destinations} />
      </Reveal>
      <Reveal stagger data-home-section="experiences">
        <FeaturedExperiences content={content.experiences} />
      </Reveal>
      <Reveal stagger data-home-section="itineraries">
        <JourneyGallery content={content.journeys} />
      </Reveal>
      {/* ⚠ **Reasons moved here in Phase 6, from below Travel With Purpose.**
          The approved rhythm makes moment 6 "three journeys + reasons strip" —
          one moment, one budget of 1.1vh — and a strip that supports the
          journeys cannot do it from the far side of the page's only dark
          cinematic band. Where it used to sit, it also read as a fourth idea
          after the conservation moment rather than as a footnote to the
          journeys.

          `verify-homepage-composition` pinned the old order and is re-pinned in
          the same phase rather than left to Phase 8: a stale order assertion is
          how ten checks got stranded across three gates in Phase 4. */}
      <Reveal stagger data-home-section="reasons">
        <ReasonsSection content={content.reasons} />
      </Reveal>
      {/* Moment 7, and the page's only dark screen. `cinematic` is a full
          viewport of photograph under a derived bottom band; `band` — the shape
          this rendered until Phase 7 — was a 779px split with the picture beside
          the copy. See `CtaBand`. */}
      {/* This wrapper stays a plain `<div>`: the reveal for this moment lives
          *inside* `CtaBand`, on the copy panel, because the section is
          `min-h-screen` and fills a phone before its own top edge can cross any
          threshold. See the note at the attachment point in `CtaBand`. */}
      <div data-home-section="travel-purpose">
        <CtaBand content={content.travelWithPurpose} variant="cinematic" />
      </div>
      {/* ⚠ **Moment 8 was two sections and is now one.** The traveller-proof
          section that stood here is gone, and its absence is the phase's most
          visible decision, so it is recorded at the site of the deletion rather
          than only in the plan.

          8A allows a testimonial to ship only against an approved source, and
          the search for one was exhaustive: six approved sources, and the single
          quotation-shaped string on the whole project is the live site's lorem
          ipsum, attributed to "Benson" under the unfinished heading "Trip
          Advisor Reviews here" (findings §13.1). 8A's second branch then reads
          *omit the quote; do not preserve empty visual scaffolding solely to
          keep the section* — so the section went with the quote rather than
          staying as a heading over nothing.

          The recognition strip below is what carries proof now, which is the job
          Phase 4 moved it down the page to do. Decision AH. */}
      <Reveal data-home-section="trust">
        <TrustLogoStrip content={content.trustedAndRecognised} />
      </Reveal>
      {/* Moment 9. Decision O rules out a second full-bleed photographic band at
          the foot of the page, so the final CTA closes on warm ground. */}
      <Reveal data-home-section="plan">
        <CtaBand content={content.planJourney} variant="close" />
      </Reveal>
    </main>
  );
}
