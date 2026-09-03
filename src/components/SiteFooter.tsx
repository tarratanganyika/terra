import Image from 'next/image';
import { FooterConnect } from '@/components/FooterConnect';
import { FooterContact } from '@/components/FooterContact';
import type { FooterContent } from '@/types/content';

/**
 * § 9 — the footer band. Ported from asilia's `SiteFooter`, keeping its shape as
 * a thin wrapper that owns only the column layout while the content lives in its
 * children.
 *
 * asilia's is two panels in two different sand tones, deliberately mismatched so
 * the footer reads as two surfaces. Terra's is a single dark slate band with
 * three columns — measured, and also the only option available: the brand column
 * carries the logo, whose wordmark is white, so the whole band has to be dark for
 * the same reason the header does (decision D).
 *
 * The brand column is inline rather than a fourth file. It is a logo and a
 * paragraph; extracting it would be a component that exists to hold two elements.
 *
 * **The copyright bar is not a child of this component** — it is a sibling in
 * `page.tsx`, exactly as in asilia, which is why `content.copyright` goes unread
 * here. Heights are content-driven; nothing is hard-coded.
 */

export interface SiteFooterProps {
  content: FooterContent;
}

export function SiteFooter({ content }: SiteFooterProps) {
  return (
    <footer className="w-full bg-slate text-white">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-12 px-[5%] py-16 tablet:grid-cols-3 tablet:gap-10">
        <div>
          <a href={content.homeHref} aria-label="Terra Tanganyika — home" className="mb-6 inline-block">
            <Image
              src={content.logo.src}
              alt={content.logo.alt}
              width={content.logo.width}
              height={content.logo.height}
              loading="lazy"
              className="h-auto w-[220px]"
            />
          </a>
          <p className="text-body text-white/85">{content.blurb}</p>

          {/* Secondary links — `GALLERY` after the navigation redesign moved it
              out of the main menu. Under the brand blurb rather than as a fourth
              grid column: the band is `tablet:grid-cols-3` and measured that way,
              and one link does not fill a column. A `<nav>` with its own name so
              the two link groups in this band are distinguishable to a screen
              reader; `FooterContact` is not a nav, it is a contact list. */}
          {content.links?.length ? (
            <nav aria-label="More" className="mt-6">
              <ul className="flex flex-wrap gap-x-6 gap-y-2">
                {content.links.map((link) => (
                  <li key={`${link.label}-${link.href}`}>
                    <a
                      href={link.href ?? '#'}
                      className="text-body text-white/85 no-underline transition-colors hover:text-gold"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>

        <FooterContact heading={content.contactHeading} contacts={content.contacts} />

        <FooterConnect
          heading={content.followHeading}
          blurb={content.followBlurb}
          socials={content.socials}
        />
      </div>
    </footer>
  );
}
