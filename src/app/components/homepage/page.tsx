import type { Metadata } from 'next';
import { CopyrightBar } from '@/components/CopyrightBar';
import { HomepageEditorial } from '@/components/HomepageEditorial';
import { SiteChrome } from '@/components/SiteChrome';
import { SiteFooter } from '@/components/SiteFooter';
import * as fixtures from '../fixtures';

export const metadata: Metadata = {
  title: 'Staged homepage — Terra Tanganyika',
  robots: { index: false, follow: false },
};

export default function StagedHomepage() {
  return (
    <>
      <SiteChrome content={fixtures.header} enquiry={fixtures.enquiry} />
      <HomepageEditorial
        content={{
          hero: fixtures.hero,
          manifesto: fixtures.manifesto,
          beyondTheIconic: fixtures.beyondTheIconic,
          destinations: fixtures.destinations,
          experiences: fixtures.experienceGrid,
          journeys: fixtures.journeys,
          travelWithPurpose: fixtures.travelWithPurpose,
          reasons: fixtures.reasons,
          trustedAndRecognised: fixtures.trustedAndRecognised,
          planJourney: fixtures.planJourney,
        }}
      />
      <SiteFooter content={fixtures.footer} />
      <CopyrightBar copyright={fixtures.footer.copyright} />
    </>
  );
}
