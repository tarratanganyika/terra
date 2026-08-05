'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { CtaButton } from '@/components/Button';
import { ChevronIcon, MailIcon, MenuIcon, PhoneIcon } from '@/components/icons';
import { cn } from '@/lib/utils';
import type { ContactItem, HeaderContent, NavItem } from '@/types/content';

/**
 * Fixed site header. Ported from asilia's `SiteHeader`; three things changed and
 * each is a measurement, not a preference.
 *
 * **1. The scrolled fill is dark slate, not white (decision D).** Terra's
 * wordmark is white and no vector exists to recolour — Phase 1 found zero SVGs
 * across 2,812 uploads. asilia's transparent → `#FFFFFF` transition would erase
 * it. The choreography is kept exactly (threshold 20px, same shadow, same
 * transition); only the destination colour moves to `--color-slate` `#242B30`,
 * which is also the fill Terra's own live header uses. One logo asset, legible at
 * both states, and the nav never has to change colour.
 *
 * **2. No search.** asilia's header carries a search form that expands leftward
 * over the nav. Terra's has no search field anywhere on the page, so ~40 lines of
 * expand/collapse animation and its `duration-search` token go unported. The
 * token stays in globals.css; it costs nothing and Phase B may want it.
 *
 * **3. A contact strip instead.** The original puts `+39 371 176 4350` and
 * `info@terratanganyikasafaris.com` in the header as an `icon-list`. They take
 * the space search occupied, and drop below `nav:` where there is no room.
 *
 * What is deliberately unchanged from asilia: the header is `fixed` with the hero
 * running underneath it. Terra's own header is `position: relative` and scrolls
 * away — verified at six scroll offsets in Phase 1 — but per locked decision #1
 * the design language is asilia's, and the fixed header is a load-bearing part of
 * it. The `.wrapper` padding stays a percentage (5% / 3%), not the px values it
 * resolves to at any one width.
 */

/** 40x40 pill, `border-radius: 25px`. Inverts against the header, as asilia's does. */
const TOGGLE_BASE =
  'flex h-10 w-10 cursor-pointer items-center justify-center rounded-[25px] transition-all';

export interface SiteHeaderProps {
  content: HeaderContent;
  /** Raised by both hamburgers. The panel itself belongs to `NavDrawer`. */
  onOpenDrawer?: () => void;
}

function ContactLine({ contact }: { contact: ContactItem }) {
  const Icon = contact.kind === 'phone' ? PhoneIcon : MailIcon;
  const body = (
    <>
      <Icon width={14} height={14} className="shrink-0 text-gold" />
      <span>{contact.label}</span>
    </>
  );

  return (
    <li className="flex items-center gap-2 text-small whitespace-nowrap">
      {contact.href ? (
        <a href={contact.href} className="flex items-center gap-2 no-underline transition-all hover:text-gold">
          {body}
        </a>
      ) : (
        body
      )}
    </li>
  );
}

/**
 * A top-level nav entry. `href` is `null` on the original for items that only
 * open a submenu — ABOUT US is the one — so those render as a non-navigating
 * label with a chevron. The submenu itself is the drawer's job at every width:
 * reproducing Elementor's hover dropdown would be a second nav implementation
 * for two child links.
 */
function NavLink({ item, sticky }: { item: NavItem; sticky: boolean }) {
  const hasChildren = Boolean(item.children?.length);

  const inner = (
    <>
      {item.label}
      {hasChildren ? <ChevronIcon width={7} height={12} className="ml-1 inline-block rotate-90" /> : null}
    </>
  );

  return (
    <li
      className={cn(
        // Centre-out underline, asilia's: width 0 @left 50% -> 100%-16px @left 8px.
        // `whitespace-nowrap` because "MT-TREKKING" is one word to a reader and
        // breaking it at the hyphen is worse than dropping an item to the drawer.
        'relative mx-[3.6px] inline-block py-2 text-center whitespace-nowrap',
        "after:absolute after:bottom-0 after:left-1/2 after:h-[2px] after:w-0 after:transition-all after:content-['']",
        'hover:after:left-2 hover:after:w-[calc(100%-16px)]',
        // Both header states are dark, so the rule stays white at all times —
        // this is the branch asilia needed and decision D removed.
        'after:bg-gold',
      )}
    >
      {item.href ? (
        <a
          href={item.href}
          className="label-ui block px-[7.2px] py-[5.6px] leading-none no-underline transition-all hover:text-gold"
        >
          {inner}
        </a>
      ) : (
        <span className={cn('label-ui block px-[7.2px] py-[5.6px] leading-none', sticky && 'cursor-default')}>
          {inner}
        </span>
      )}
    </li>
  );
}

export function SiteHeader({ content, onOpenDrawer }: SiteHeaderProps) {
  const [sticky, setSticky] = useState(false);

  useEffect(() => {
    const onScroll = () => setSticky(window.scrollY > 20);
    /* Called once on mount: a reload part-way down the page must not paint a
       transparent header over content that is not the hero. */
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-[1001] h-[60px] py-[10px] text-white transition-all nav:h-[77px]',
        sticky ? 'bg-slate shadow-[0_0_5px_0_rgba(0,0,0,0.2)]' : 'bg-transparent',
      )}
    >
      <div className="mx-auto h-full max-w-[1600px] px-[5%] nav:px-[3%]">
        <div className="grid h-full grid-cols-[40px_1fr_auto] items-center gap-x-4 nav:grid-cols-[175px_1fr_auto]">
          {/* Drawer toggle — first cell below 1241px, hidden above it, where the
              nav is inline and the toggle has nothing left to reveal. */}
          <button
            type="button"
            aria-label="Open menu"
            onClick={onOpenDrawer}
            className={cn(
              TOGGLE_BASE,
              'nav:hidden',
              // Inverts the other way round to the header, exactly as asilia's does.
              sticky ? 'bg-white text-slate' : 'bg-white/15 text-white',
            )}
          >
            <MenuIcon width={14} height={14} />
          </button>

          {/* Logo. Raster, not a component: Terra has no vector mark, so it
              arrives from the content layer as an ImageAsset like any photo.
              `preload` rather than `priority` — the latter is deprecated in
              Next 16. This is the page's LCP candidate above the fold. */}
          <a
            href={content.homeHref}
            title="Home"
            className="col-start-2 block justify-self-center nav:col-start-1 nav:justify-self-start"
          >
            <Image
              src={content.logo.src}
              alt={content.logo.alt}
              width={content.logo.width}
              height={content.logo.height}
              preload
              className="h-10 w-auto nav:h-[57px]"
            />
          </a>

          {/* Desktop nav — the <ul> is inline-block and centred in its 1fr column.

              `data-over-media` because at rest the header is transparent and
              these nine white labels sit on the hero photograph, not on any CSS
              colour. The DOM-walking contrast probe cannot see that: it walks up
              from the link, finds no background until <body>, and reports white
              on `paper` at 1.13:1 — a real-sounding number for a pairing that
              never appears on screen. The pixel probe samples what is actually
              behind them. */}
          <nav aria-label="Primary" data-over-media className="hidden text-center nav:block">
            <ul className="inline-block">
              {content.nav.map((item) => (
                <NavLink key={`${item.label}-${item.href}`} item={item} sticky={sticky} />
              ))}
            </ul>
          </nav>

          <div className="col-start-3 flex items-center gap-6 justify-self-end nav:col-start-3">
            {/* The contact strip occupies asilia's search column — the phone
                only, and only at `wide:`.

                Measured, after the first cut wrapped the nav to two rows: at
                1800px the header's inner width is 1492px, the nine nav items
                need 743px of it, and the logo and CTA take another 331. Both
                contacts wanted 440px into the 378px that leaves. One phone
                number is 190px and fits with room to spare. Below 1800 the nav
                needs the whole 1fr column and neither contact appears.

                Nothing is lost: the full contact list is in the drawer at every
                width and in the footer. `verify-phase3.mjs` asserts the nav sits
                on one row at 1241 / 1440 / 1800, so this cannot come back
                silently — a wrapped nav still renders, still contrasts and still
                fits the viewport, which is why every other check missed it. */}
            <ul className="hidden items-center gap-5 wide:flex">
              {content.contacts
                .filter((contact) => contact.kind === 'phone')
                .map((contact) => (
                  <ContactLine key={contact.label} contact={contact} />
                ))}
            </ul>

            <CtaButton cta={content.cta} />
          </div>
        </div>
      </div>
    </header>
  );
}
