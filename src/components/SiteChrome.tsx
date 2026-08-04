'use client';

import { useEffect, useState } from 'react';
import { EnquiryModal } from '@/components/EnquiryModal';
import { NavDrawer } from '@/components/NavDrawer';
import { SiteHeader } from '@/components/SiteHeader';
import { onEnquiry } from '@/lib/enquiry';
import type { EnquiryContent, HeaderContent } from '@/types/content';

/**
 * Client boundary owning the two pieces of page-level state: whether the
 * off-canvas drawer is open, and whether the enquiry modal is.
 *
 * Ported from asilia's `SiteChrome`, which owned only the drawer. The modal is
 * the addition, and it is why `lib/enquiry.ts` exists: the CTAs that open it are
 * scattered through sections that are otherwise server components, and this is
 * the one place a listener can sit. Everything below the header stays
 * server-rendered.
 *
 * Opening the modal closes the drawer. On a phone the enquiry CTA at the foot of
 * the drawer is the most likely trigger, and leaving a 390px panel sitting under
 * a modal is a stack the user has to dismiss twice.
 */
export function SiteChrome({
  content,
  enquiry,
}: {
  content: HeaderContent;
  /** Optional: popup 842 is extracted and typed, but rendering it is decision-gated. */
  enquiry?: EnquiryContent;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  useEffect(
    () =>
      onEnquiry(() => {
        setDrawerOpen(false);
        setEnquiryOpen(true);
      }),
    [],
  );

  return (
    <>
      <SiteHeader content={content} onOpenDrawer={() => setDrawerOpen(true)} />
      <NavDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        items={content.nav}
        cta={content.cta}
        logo={content.logo}
        homeHref={content.homeHref}
        contacts={content.contacts}
      />
      {enquiry ? (
        <EnquiryModal
          content={enquiry}
          open={enquiryOpen}
          onClose={() => setEnquiryOpen(false)}
        />
      ) : null}
    </>
  );
}
