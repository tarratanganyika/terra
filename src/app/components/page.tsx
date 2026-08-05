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
import * as fixtures from './fixtures';

/**
 * The Phase 3 gate: every component rendered in isolation, under real copy and
 * real images, so "verified" means something a script can measure rather than
 * something a build passing implies.
 *
 * `scripts/verify-phase3.mjs` drives this route. It is the same pattern Phase 2
 * used with `/foundation`, and for the same reason recorded in that phase's
 * errors: a build, a lint and a screenshot all passed while `--color-ink-muted`
 * was silently absent. Only asserting computed values caught it.
 *
 * **This is not the homepage.** Section order, the script/serif split per
 * heading, and which decision-gated sections appear are all Phase 4's, and this
 * route deliberately renders things Phase 4 may not — `CtaBand` in particular is
 * still open decision A.
 *
 * `noindex` because it is a scaffold, not a page.
 */
export const metadata: Metadata = {
  title: 'Component gallery — Terra Tanganyika',
  robots: { index: false, follow: false },
};

function Label({ id, children }: { id: string; children: string }) {
  return (
    <h2
      id={id}
      data-gallery-label
      className="mx-auto max-w-[1280px] px-[5%] pt-16 pb-4 font-sans text-label font-semibold tracking-[0.28px] text-slate uppercase"
    >
      {children}
    </h2>
  );
}

export default function ComponentGallery() {
  return (
    <>
      <SiteChrome content={fixtures.header} enquiry={fixtures.enquiry} />

      {/* Section 1 sits under the fixed header, exactly as on the homepage —
          the header's transparent state has to be checked over the hero, not
          over a neutral band. */}
      <main data-gallery>
        <section data-component="HeroSlider">
          <HeroSlider content={fixtures.hero} />
        </section>

        <Label id="trust">TrustLogoStrip</Label>
        <section data-component="TrustLogoStrip">
          <TrustLogoStrip content={fixtures.trustStrip} />
        </section>

        <Label id="mediatext">MediaTextSection — image left</Label>
        <section data-component="MediaTextSection">
          <MediaTextSection content={fixtures.welcome} />
        </section>

        <Label id="mediatext-right">MediaTextSection — image right</Label>
        <section data-component="MediaTextSection-right">
          <MediaTextSection content={{ ...fixtures.welcome, imageSide: 'right' }} />
        </section>

        <Label id="mediatext-stacked">MediaTextSection — stacked</Label>
        <section data-component="MediaTextSection-stacked">
          <MediaTextSection content={{ ...fixtures.welcome, layout: 'stacked' }} />
        </section>

        <Label id="experiences">ExperienceCarousel</Label>
        <section data-component="ExperienceCarousel">
          <ExperienceCarousel content={fixtures.experiences} />
        </section>

        <Label id="itineraries">ItineraryCarousel</Label>
        <section data-component="ItineraryCarousel">
          <ItineraryCarousel content={fixtures.itineraries} />
        </section>

        <Label id="signature">SignatureMosaic</Label>
        <section data-component="SignatureMosaic">
          <SignatureMosaic content={fixtures.signature} />
        </section>

        <Label id="reviews">ReviewsCarousel</Label>
        <section data-component="ReviewsCarousel">
          <ReviewsCarousel content={fixtures.reviews} />
        </section>

        <Label id="ctaband">CtaBand — decision A, not yet on the homepage</Label>
        <section data-component="CtaBand">
          <CtaBand content={fixtures.planCta} />
        </section>

        <Label id="newsletter">NewsletterBand</Label>
        <section data-component="NewsletterBand">
          <NewsletterBand content={fixtures.newsletter} image={fixtures.newsletterImage} />
        </section>

        <Label id="footer">SiteFooter + CopyrightBar</Label>
        <section data-component="SiteFooter">
          <SiteFooter content={fixtures.footer} />
          <CopyrightBar copyright={fixtures.footer.copyright} />
        </section>
      </main>
    </>
  );
}
