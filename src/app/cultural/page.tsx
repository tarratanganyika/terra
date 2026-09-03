import type { Metadata } from 'next';
import { CopyrightBar } from '@/components/CopyrightBar';
import { CtaBand } from '@/components/CtaBand';
import { MediaTextSection } from '@/components/MediaTextSection';
import { PageBanner } from '@/components/PageBanner';
import { Reveal } from '@/components/Reveal';
import { SiteChrome } from '@/components/SiteChrome';
import { SiteFooter } from '@/components/SiteFooter';
import { StatementSection } from '@/components/StatementSection';
import * as content from '@/content/cultural';

export const metadata: Metadata = {
  title: 'Cultural Experiences — Terra Tanganyika Safaris',
  description:
    'Add meaningful cultural experiences in the Ngorongoro highlands and Lake Eyasi to a tailor-made Tanzania safari with Terra Tanganyika.',
};

export default function CulturalExperiences() {
  return (
    <>
      <SiteChrome content={content.header} enquiry={content.enquiry} />

      <main>
        <PageBanner content={content.banner} />

        {/* The grounds alternate, and that is a page-level decision rather than
            a component one. Both section components default to `bg-paper`, which
            put these four consecutive sections on one unbroken 2,907px field of
            `#F1F1F1` — 59% of the page with no change of ground anywhere in it.
            Alternating makes each section register as a new beat without
            touching the order, which the user rated 9/10 and asked to keep. */}
        <Reveal>
          <StatementSection content={content.introduction} id="cultural-introduction" />
        </Reveal>
        <Reveal>
          <MediaTextSection content={content.ngorongoro} id="ngorongoro" ground="white" />
        </Reveal>
        <Reveal>
          <MediaTextSection content={content.lakeEyasi} id="lake-eyasi" />
        </Reveal>
        <Reveal>
          <MediaTextSection content={content.principles} id="travel-principles" ground="white" />
        </Reveal>

        {/* 15%: the default centre crop cut the dancers off at the neck. */}
        <Reveal>
          <CtaBand content={content.planCta} focalY={0.15} />
        </Reveal>
      </main>

      <SiteFooter content={content.footer} />
      <CopyrightBar copyright={content.footer.copyright} />
    </>
  );
}
