import type { Metadata } from 'next';
import { CopyrightBar } from '@/components/CopyrightBar';
import { CounterStrip } from '@/components/CounterStrip';
import { CtaBand } from '@/components/CtaBand';
import { MediaTextSection } from '@/components/MediaTextSection';
import { NewsletterBand } from '@/components/NewsletterBand';
import { PageBanner } from '@/components/PageBanner';
import { SiteChrome } from '@/components/SiteChrome';
import { SiteFooter } from '@/components/SiteFooter';
import { StatementSection } from '@/components/StatementSection';
import { TeamGrid } from '@/components/TeamGrid';
import { VisionMission } from '@/components/VisionMission';
import * as content from '@/content/about';

/**
 * The Terra Tanganyika **About Us** page.
 *
 * ## Why the route is `/terra-tanganyika`, not `/about`
 *
 * Because that is where the page lives today. `/about-us/` is a 404 on the live
 * site: "About Us" is a nav *dropdown parent* with two children, so the label
 * and the slug disagree. Keeping the slug keeps every inbound link and every
 * indexed result pointing at a page that still exists — the homepage's own hero
 * CTA ("Read more of us") already targets it, and so does the nav. Changing it
 * is a one-line edit here plus the two hrefs in `home.ts`; it is the user's
 * call, and it is recorded as an open item in `task_plan.md`.
 *
 * ## Section order
 *
 * Live-site DOM order, measured in Phase 6 and recorded in `findings.md`
 * (§ "Section inventory — measured, not assumed"). **Eight body sections**, one
 * of which — the counter strip — deliberately overlaps the band above it.
 *
 * Six of the eleven containers on the original are Phase A components taking
 * different content: the header, the drawer, `CtaBand`, `NewsletterBand`,
 * `SiteFooter` and `EnquiryModal`. Only five needed building, and two more that
 * the section map expected to need work did not — `MediaTextSection` already
 * guards `cards?.length`, and `CtaBand` already renders a background image.
 *
 * ## One place this page departs from the original's structure
 *
 * The original renders Mission then Vision in the DOM and flips them visually
 * with `--flex-direction:row-reverse`, so its reading order and its visual order
 * disagree for no reason. `about.ts` stores the panels in **visual** order and
 * `VisionMission` renders them as given. See that component and Phase 7's notes.
 *
 * Everything here is a server component except `SiteChrome` (the drawer and the
 * enquiry modal) and `CounterStrip` (the count-up, which is `useEffect`-gated
 * and renders the real figures on the server). No section needs a client
 * boundary of its own.
 *
 * All copy lives in `src/content/about.ts`. Nothing on this page is a string.
 */
export const metadata: Metadata = {
  title: 'About Us — Terra Tanganyika Safaris',
  description:
    'Terra Tanganyika Safaris crafts authentic, sustainable safari adventures across Tanzania. Our vision, our mission, our commitment to responsible tourism, and the team behind your safari.',
};

export default function AboutUs() {
  return (
    <>
      <SiteChrome content={content.header} enquiry={content.enquiry} />

      <main>
        {/* § 1 — the page's only `h1`. Sits under the header's transparent
            state, which is why its scrim is set by the nav's 12px labels
            rather than by its own display type. See `PageBanner`. */}
        <PageBanner content={content.banner} />

        {/* § 2 — the same heading and paragraph as the homepage's § 3, which is
            the live site's own reuse, carried as found. No `cards` here, and a
            `split` layout rather than the homepage's `stacked`.
            `id` for the same reason the homepage gives it one: it is the first
            section under the banner, and the gate needs a stable anchor for the
            type-ladder measurement that is *not* shared with the homepage. */}
        <MediaTextSection content={content.welcome} id="welcome" />

        {/* § 3 — Vision, then Mission. Visual order; see the note above. */}
        <VisionMission content={content.visionMission} />

        {/* § 4 */}
        <StatementSection content={content.sustainability} id="sustainability" />

        {/* § 5 — the homepage's plan CTA again, with a background photograph and
            a "Contact Us" button where the homepage says "Reach to Us". Both
            differences are the extraction's, not ours. */}
        <CtaBand content={content.planCta} />

        {/* § 6 — overlaps § 5 above it by -4em (-1em at mobile). That overlap is
            the section's entire visual signature, so this pair is ordered and
            adjacent by design: anything inserted between them removes it. */}
        <CounterStrip items={content.counters} />

        {/* § 7 — decision G: monogram tiles, no photographs. */}
        <TeamGrid content={content.team} id="team" />

        {/* § 8 — inside the footer template on the original, its own band here,
            exactly as on the homepage. */}
        <NewsletterBand content={content.newsletter} image={content.newsletterImage} />
      </main>

      <SiteFooter content={content.footer} />
      <CopyrightBar copyright={content.footer.copyright} />
    </>
  );
}
