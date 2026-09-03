import type { Metadata } from 'next';
import * as about from '@/content/about';
import * as faqs from '@/content/faqs';
import { CopyrightBar } from '@/components/CopyrightBar';
import { CounterStrip } from '@/components/CounterStrip';
import { CtaBand } from '@/components/CtaBand';
import { ChapterMosaic } from '@/components/ChapterMosaic';
import { FeaturedExperiences } from '@/components/FeaturedExperiences';
import { ExperienceCarousel } from '@/components/ExperienceCarousel';
import { FaqAccordion } from '@/components/FaqAccordion';
import { Hero } from '@/components/Hero';
import { JourneyGallery } from '@/components/JourneyGallery';
import { MediaTextSection } from '@/components/MediaTextSection';
import { ManifestoSection } from '@/components/ManifestoSection';
import { PageBanner } from '@/components/PageBanner';
import { PullQuote } from '@/components/PullQuote';
import { ReasonsSection } from '@/components/ReasonsSection';
import { SignatureMosaic } from '@/components/SignatureMosaic';
import { SiteChrome } from '@/components/SiteChrome';
import { SiteFooter } from '@/components/SiteFooter';
import { StatementSection } from '@/components/StatementSection';
import { TeamGrid } from '@/components/TeamGrid';
import { TrustLogoStrip } from '@/components/TrustLogoStrip';
import { VisionMission } from '@/components/VisionMission';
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
 * **Phase 8's five components render `src/content/about.ts`, not fixtures.** The
 * plan asked for verbatim fixtures this time, after Phase 4 found `fixtures.ts`
 * claimed verbatim copy and was paraphrased — invented prose of a plausible
 * length, which three Phase 3 gates passed straight over because contrast,
 * overflow and row-count checks cannot tell carried copy from written copy. The
 * stronger answer than "write them verbatim" is that there is **no second
 * copy**: a fixture that *is* the content cannot drift from it, and Phase 7
 * already asserts that content against the extraction string by string.
 *
 * The homepage's fixtures are deliberately left alone — still paraphrased, still
 * `noindex` scaffolding. Rewriting them is a Phase A change and would need a
 * Phase A gate run behind it.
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
        <section data-component="Hero">
          <Hero content={fixtures.hero} />
        </section>

        <Label id="manifesto">ManifestoSection</Label>
        <section data-component="ManifestoSection">
          <ManifestoSection content={fixtures.manifesto} />
        </section>

        <Label id="destinations">ChapterMosaic</Label>
        <section data-component="ChapterMosaic">
          <ChapterMosaic content={fixtures.destinations} />
        </section>

        <Label id="experience-grid">FeaturedExperiences</Label>
        <section data-component="FeaturedExperiences">
          <FeaturedExperiences content={fixtures.experienceGrid} />
        </section>

        <Label id="reasons">ReasonsSection</Label>
        <section data-component="ReasonsSection">
          <ReasonsSection content={fixtures.reasons} />
        </section>

        {/* Phase 5 / decision D. Staged immediately above the recognition strip
            because that is where it goes on the homepage the day input I3 lands
            — a traveller's words, then the three bodies that stand behind them.
            It is **not** wired into `HomepageEditorial`, and
            `scripts/verify-pullquote.mjs` fails if it ever is while the only
            quotation on hand is a specimen. */}
        <Label id="pullquote">PullQuote — decision D, specimen copy, not on the homepage</Label>
        <section data-component="PullQuote">
          <PullQuote content={fixtures.pullQuote} />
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

        <Label id="itineraries">JourneyGallery</Label>
        <section data-component="JourneyGallery">
          <JourneyGallery content={fixtures.journeys} />
        </section>

        <Label id="signature">SignatureMosaic</Label>
        <section data-component="SignatureMosaic">
          <SignatureMosaic content={fixtures.signature} />
        </section>

        <Label id="ctaband">CtaBand — decision A, not yet on the homepage</Label>
        <section data-component="CtaBand">
          <CtaBand content={fixtures.planCta} />
        </section>

        {/* ---------------------------------------------------------------
            Phase B / Phase 8 — the About page's five new components, under the
            real content module. See the note at the top of this file.
            --------------------------------------------------------------- */}

        <Label id="pagebanner">PageBanner — About Us</Label>
        <section data-component="PageBanner">
          <PageBanner content={about.banner} />
        </section>

        <Label id="visionmission">VisionMission — visual order, no row-reverse</Label>
        <section data-component="VisionMission">
          <VisionMission content={about.visionMission} />
        </section>

        <Label id="statement">StatementSection</Label>
        <section data-component="StatementSection">
          <StatementSection content={about.sustainability} />
        </section>

        {/* The counter strip overlaps the band above it by -4em, and that
            overlap is the whole design. Rendering it under anything else — or
            under a gallery label — measures a strip, not the section. So the
            About page's own CTA band goes immediately above it, in the order the
            page assembles them. */}
        <Label id="counters">CtaBand (About, with background) + CounterStrip</Label>
        <section data-component="CtaBand-about">
          <CtaBand content={about.planCta} />
        </section>
        <section data-component="CounterStrip">
          <CounterStrip items={about.counters} />
        </section>

        <Label id="team">TeamGrid — monogram tiles, decision G</Label>
        <section data-component="TeamGrid">
          <TeamGrid content={about.team} />
        </section>

        {/* Phase C. Rendered off `src/content/faqs.ts`, not fixtures — the
            Phase 8 rule: a fixture that *is* the content cannot drift from it,
            and `fixtures.ts` is the file that announced itself as verbatim and
            was silently paraphrased. All sixteen, with the real answers, because
            the long ones are what the measure and the panel animation have to
            survive. */}
        <Label id="pagebanner-faqs">PageBanner — FAQs, with the optional subtitle</Label>
        <section data-component="PageBanner-faqs">
          <PageBanner content={faqs.banner} />
        </section>

        <Label id="faqs">FaqAccordion — 16 disclosures, decisions L · M · N</Label>
        <section data-component="FaqAccordion">
          <FaqAccordion content={faqs.faqs} />
        </section>

        <Label id="ctaband-faqs">CtaBand — FAQs, the photograph that re-derived the scrim</Label>
        <section data-component="CtaBand-faqs">
          <CtaBand content={faqs.planCta} />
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
