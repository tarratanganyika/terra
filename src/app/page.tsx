import type { Metadata } from 'next';
import { CopyrightBar } from '@/components/CopyrightBar';
import { CtaBand } from '@/components/CtaBand';
import { ExperienceCarousel } from '@/components/ExperienceCarousel';
import { HeroSlider } from '@/components/HeroSlider';
import { ItineraryCarousel } from '@/components/ItineraryCarousel';
import { MediaTextSection } from '@/components/MediaTextSection';
import { NewsletterBand } from '@/components/NewsletterBand';
import { ReviewsCarousel } from '@/components/ReviewsCarousel';
import { SignatureMosaic } from '@/components/SignatureMosaic';
import { SiteChrome } from '@/components/SiteChrome';
import { SiteFooter } from '@/components/SiteFooter';
import { TrustLogoStrip } from '@/components/TrustLogoStrip';
import * as content from '@/content/home';

/**
 * The Terra Tanganyika homepage.
 *
 * Section order is the live site's, measured in Phase 1 and recorded in
 * `docs/research/terratanganyikasafaris.com/PAGE_TOPOLOGY.md`. Nine body
 * sections: the eight the live site renders, plus the plan CTA that decision A
 * switched back on. Two containers stay off — "Your Trust, Our Commitment…"
 * (lorem ipsum, decision A) and the counters (Elementor demo defaults, decision
 * B). Both remain typed in `types/content.ts`.
 *
 * Everything here is a server component except `SiteChrome`, which owns the two
 * pieces of page-level state — the drawer and the enquiry modal. No section
 * needs a client boundary of its own; the carousels take their interactivity
 * from `Carousel`, which is the client leaf.
 *
 * All copy lives in `src/content/home.ts`. Nothing on this page is a string.
 */
export const metadata: Metadata = {
  title: 'Terra Tanganyika Safaris — Remarkable Safari Territory',
  description:
    'Terra Tanganyika crafts extraordinary and authentic safari adventures across Tanzania — the Great Migration, the Serengeti, Kilimanjaro and Zanzibar.',
};

export default function Home() {
  return (
    <>
      <SiteChrome content={content.header} enquiry={content.enquiry} />

      <main>
        {/* § 1 — full-height, sits under the header's transparent state. */}
        <HeroSlider content={content.hero} />

        {/* § 2 */}
        <TrustLogoStrip content={content.trustStrip} />

        {/* § 3 — `id` because it is the first section under the hero and the
            hero's own CTA is the only thing above it. */}
        <MediaTextSection content={content.welcome} id="welcome" />

        {/* § 4 */}
        <ExperienceCarousel content={content.experiences} />

        {/* § 5 */}
        <ItineraryCarousel content={content.itineraries} />

        {/* § 6 — the live site's two hidden containers sit between § 5 and § 6,
            leaving no vertical gap. Nothing is missing here. */}
        <SignatureMosaic content={content.signature} />

        {/* § 7 */}
        <ReviewsCarousel content={content.reviews} />

        {/* § 8 — decision A. Hidden on the live site; real copy, so it renders.
            No background image: the original's container has none. */}
        <CtaBand content={content.planCta} />

        {/* § 9 — inside the footer template on the original, its own band here. */}
        <NewsletterBand content={content.newsletter} image={content.newsletterImage} />
      </main>

      <SiteFooter content={content.footer} />
      <CopyrightBar copyright={content.footer.copyright} />
    </>
  );
}
