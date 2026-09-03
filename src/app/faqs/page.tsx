import type { Metadata } from 'next';
import { CopyrightBar } from '@/components/CopyrightBar';
import { CtaBand } from '@/components/CtaBand';
import { FaqAccordion } from '@/components/FaqAccordion';
import { PageBanner } from '@/components/PageBanner';
import { Reveal } from '@/components/Reveal';
import { SiteChrome } from '@/components/SiteChrome';
import { SiteFooter } from '@/components/SiteFooter';
import * as content from '@/content/faqs';

/**
 * The Terra Tanganyika **FAQs** page.
 *
 * ## The route
 *
 * `/faqs/`, with the trailing slash. `/faq/` and `/faqs` both 301 there on the
 * live site, so this is the canonical form — and it is the form `trailingSlash:
 * true` already emits, which is load-bearing rather than incidental: Phase 9's
 * About page 404'd on exactly this and the config is what fixed it.
 *
 * The nav has pointed here since Phase 4, and the Phase 9 and 10 gates **pinned
 * it as known-missing**. Building the page means un-pinning it in both, and
 * those gates are expected to fail first. That is the mechanism working: a
 * destination that starts resolving has to be a deliberate edit, not a silent
 * one.
 *
 * ## Section order
 *
 * Live-site DOM order was measured in Phase 11. The newsletter template is no
 * longer part of this build; the header, drawer, footer, and enquiry popup still
 * reuse the shared chrome while the accordion remains page-specific.
 *
 * ## Where this page departs from the original
 *
 * All of it recorded as decisions in `task_plan.md` and asserted by the gates:
 *
 *   - **L** — the "1. "…"16. " ordinals are stripped from the copy and rendered
 *     from the list position instead.
 *   - **M** — one centred column at every width, where the original splits 1–8
 *     and 9–16 into side-by-side widgets above 767px.
 *   - **N** — every panel closed on load, any number open at once, against the
 *     original's two single-open groups with items 1 and 9 pre-expanded.
 *   - The section heading's "reeceive" is fixed and the empty `h4` in answer 5
 *     is dropped, by the precedent of decisions F and H.
 *
 * The shared navigation's FAQ label is corrected to "FAQs" by the global
 * navigation redesign, matching this route's `h1`.
 *
 * Everything here is a server component except `SiteChrome` (the drawer and the
 * enquiry modal) and `FaqAccordion`, which owns the open-panel state.
 *
 * All copy lives in `src/content/faqs.ts`. Nothing on this page is a string.
 */
export const metadata: Metadata = {
  title: 'FAQs — Terra Tanganyika Safaris',
  description:
    'Answers to the questions we are asked most about safaris in Tanzania: when to go, what to pack, visas and vaccinations, the Great Migration, accommodation, vehicles, tipping and currency.',
};

export default function Faqs() {
  return (
    <>
      <SiteChrome content={content.header} enquiry={content.enquiry} />

      <main>
        {/* § 1 — the page's only `h1`, plus the subtitle this page is the reason
            `PageBannerContent` has. Sits under the header's transparent state,
            so its scrim is set by the nav's 12px labels rather than by its own
            display type; derived for this photograph, not copied from About. */}
        <PageBanner content={content.banner} />

        {/* § 2 — the page. Sixteen disclosures in one column; see `FaqAccordion`
            for decisions L, M and N and for why the toggler is a button inside a
            real heading rather than the original's bare link. */}
        <Reveal>
          <FaqAccordion content={content.faqs} />
        </Reveal>

        {/* § 3 — the plan CTA again, over `mkomazi-rhino-2.jpg`. The photograph
            is the one that made Phase 13 re-derive this band's scrim; the button
            reads "Contact Us" here and "Reach to Us" on the homepage, which is
            the live site's inconsistency carried as found. */}
        <Reveal>
          <CtaBand content={content.planCta} />
        </Reveal>

      </main>

      <SiteFooter content={content.footer} />
      <CopyrightBar copyright={content.footer.copyright} />
    </>
  );
}
