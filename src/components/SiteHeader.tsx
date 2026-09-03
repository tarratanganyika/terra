'use client';

import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { CtaButton } from '@/components/Button';
import { ChevronIcon, MailIcon, MenuIcon, PhoneIcon } from '@/components/icons';
import { cn } from '@/lib/utils';
import { isCurrentPath } from '@/lib/nav';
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
  'flex h-10 w-10 cursor-pointer items-center justify-center rounded-[25px] transition-colors';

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
        <a href={contact.href} className="flex items-center gap-2 no-underline transition-colors hover:text-gold">
          {body}
        </a>
      ) : (
        body
      )}
    </li>
  );
}

/**
 * A top-level nav entry. Items with children render as non-navigating buttons
 * that open their associated dropdown; ordinary leaf items render as links.
 *
 * ## The dropdown is state-driven, not `:hover`
 *
 * The original is an Elementor hover menu, and a CSS-only `group-hover` panel
 * would have reproduced it in three lines. It would also have been unreachable
 * without a mouse, and — worse for a gate — it would have left `aria-expanded`
 * saying `false` while the panel was on screen, which is a lie told to exactly
 * the readers who cannot see that it is one.
 *
 * So one piece of state drives everything: pointer enter/leave, focus entering
 * and leaving the subtree, click, and Escape. `aria-expanded` therefore always
 * describes what is actually rendered, and `verify-phase10.mjs` asserts it in
 * both directions rather than trusting the class list.
 *
 * Escape restores focus to the toggle, matching `NavDrawer` and `EnquiryModal`:
 * every dismissible thing in this build hands focus back to whatever opened it,
 * because Phase 5 found the drawer dropping it to `<body>`.
 *
 * ## The current page keeps its underline, and the underline is white
 *
 * The centre-out rule is already the hover affordance, so the cheapest honest
 * "you are here" is that rule drawn permanently. It is **white** rather than the
 * hover gold, and that is measured rather than chosen: at rest the header is
 * transparent (decision D) and these labels sit on the banner photograph, where
 * `verify-phase10.mjs` measures white at p5 4.94:1. Gold on that same ground is
 * 1.7:1, under the 3:1 WCAG 1.4.11 asks of a mark that identifies a state —
 * legal on the original only because *its* header is solid dark at every scroll
 * position. The drawer, whose ground is flat slate, does use the original's gold.
 */
function NavLink({
  item,
  sticky,
  current,
  index,
  pathname,
}: {
  item: NavItem;
  sticky: boolean;
  current: boolean;
  index: number;
  pathname: string | null;
}) {
  const hasChildren = Boolean(item.children?.length);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const submenuId = `header-submenu-${index}`;

  const inner = (
    <>
      {item.label}
      {hasChildren ? (
        <ChevronIcon
          width={7}
          height={12}
          className={cn('ml-1 inline-block transition-transform', open ? '-rotate-90' : 'rotate-90')}
        />
      ) : null}
    </>
  );

  if (hasChildren) {
    return (
      <li
        className={cn(
          /* The same centre-out rule the other items carry, so the disclosure
             does not read as a different kind of thing — and drawn while the
             panel is open, not only on hover, because a keyboard user who
             pressed Enter has the panel open with no pointer over it. */
          'relative mx-[3.6px] inline-block py-2 text-center whitespace-nowrap',
          "after:absolute after:bottom-0 after:left-2 after:h-[2px] after:w-[calc(100%-16px)] after:origin-center after:bg-gold after:transition-transform after:content-[''] motion-reduce:after:transition-none",
          'hover:after:scale-x-100',
          open ? 'after:scale-x-100' : 'after:scale-x-0',
        )}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        /* Deliberately **not** `onFocus={() => setOpen(true)}`. Opening on focus
           reads well until Escape: that handler closes the panel and returns
           focus to the toggle, the focus event bubbles straight back to this
           element, and the panel reopens — measured, with `aria-expanded`
           reporting `true` on a panel the reader had just dismissed. A toggle
           that cannot be closed by the key that closes things is worse than one
           that needs Enter to open, so this is the plain disclosure: click or
           Enter opens, hover opens, and focus only *keeps* it open.

           `onBlur` fires before focus lands, so `relatedTarget` is where it is
           going. Closing on any blur would shut the panel the instant Tab moved
           from the toggle into the first child — the panel's own first stop. */
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
        }}
        onKeyDown={(event) => {
          if (event.key !== 'Escape' || !open) return;
          setOpen(false);
          toggle.current?.focus();
        }}
      >
        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls={submenuId}
          onClick={() => setOpen((was) => !was)}
          className={cn(
            'label-ui block cursor-pointer px-[7.2px] py-[5.6px] leading-none transition-colors hover:text-gold',
            open && 'text-gold',
          )}
        >
          {inner}
        </button>
        {/* Kept in the DOM and hidden, rather than unmounted: `aria-controls`
            must resolve to something for a reader to be told what the toggle
            controls, and Phase 10's gate checks that it resolves. */}
        <ul
          id={submenuId}
          className={cn(
            'absolute top-full left-0 z-[100002] min-w-[220px] bg-slate py-2 text-left shadow-lg transition-[opacity,visibility] ease-out',
            open ? 'visible opacity-100' : 'invisible opacity-0',
          )}
        >
          {item.children?.map((child) => {
            const childCurrent = isCurrentPath(child.href, pathname);
            return (
              <li key={`${child.label}-${child.href}`}>
                <a
                  href={child.href ?? '#'}
                  aria-current={childCurrent ? 'page' : undefined}
                  /* Gold is legal here and not on the bar above: this panel is
                     flat `slate`, where gold is 4.78:1, while the bar at rest is
                     transparent over a photograph, where it is 1.7:1. Same
                     reasoning as `NavDrawer`, same ground. */
                  className={cn(
                    'block px-5 py-3 text-small no-underline transition-colors hover:text-gold',
                    childCurrent ? 'text-gold' : 'text-white',
                  )}
                  tabIndex={open ? undefined : -1}
                >
                  {child.label}
                </a>
              </li>
            );
          })}
        </ul>
      </li>
    );
  }

  return (
    <li
      className={cn(
        // Centre-out underline, asilia's. The bar is always laid out at its full
        // size (left 8px, width 100%-16px) and drawn by scaling x from 0 to 1
        // about its centre, which puts the closed state at exactly the midpoint
        // the old `left:50%; width:0` pair described — identical to the eye,
        // and off the compositor-hostile `left`/`width` pair the old rule
        // animated on every frame of every nav hover. See decision D17.
        // `whitespace-nowrap` because a top-level label is one word to a reader:
        // it kept "MT-TREKKING" off its hyphen on the archived menu, and it now
        // keeps "TRAVEL WITH PURPOSE" — three words, the longest label this
        // header has carried — off its spaces. Wrapping an item is worse than
        // dropping one to the drawer.
        'relative mx-[3.6px] inline-block py-2 text-center whitespace-nowrap',
        "after:absolute after:bottom-0 after:left-2 after:h-[2px] after:w-[calc(100%-16px)] after:origin-center after:transition-transform after:content-[''] motion-reduce:after:transition-none",
        'hover:after:scale-x-100',
        // Both header states are dark, so the rule stays visible at all times —
        // this is the branch asilia needed and decision D removed.
        current
          ? 'after:scale-x-100 after:bg-white'
          : 'after:scale-x-0 after:bg-gold',
      )}
    >
      {item.href ? (
        <a
          href={item.href}
          aria-current={current ? 'page' : undefined}
          className="label-ui block px-[7.2px] py-[5.6px] leading-none no-underline transition-colors hover:text-gold"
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
  const pathname = usePathname();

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
        'fixed inset-x-0 top-0 z-[1001] h-[60px] py-[10px] text-white transition-[background-color,box-shadow] nav:h-[77px]',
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
              these seven white labels sit on the hero photograph, not on any CSS
              colour. The DOM-walking contrast probe cannot see that: it walks up
              from the link, finds no background until <body>, and reports white
              on `paper` at 1.13:1 — a real-sounding number for a pairing that
              never appears on screen. The pixel probe samples what is actually
              behind them. */}
          <nav aria-label="Primary" data-over-media className="hidden text-center nav:block">
            <ul className="inline-block">
              {content.nav.map((item, index) => (
                <NavLink
                  key={`${item.label}-${item.href}`}
                  item={item}
                  index={index}
                  pathname={pathname}
                  sticky={sticky}
                  current={isCurrentPath(item.href, pathname)}
                />
              ))}
            </ul>
          </nav>

          <div className="col-start-3 flex items-center gap-6 justify-self-end nav:col-start-3">
            {/* The contact strip occupies asilia's search column — the phone
                only, and only at `wide:`.

                Measured, after the first cut wrapped the nav to two rows. **The
                numbers below were re-measured in Phase 2**, which replaced seven
                short labels with six longer ones and `Enquire` with
                `PLAN MY JOURNEY` — `scripts/measure-nav-fit.mjs` prints them, and
                prints the *margin*, which the two boolean gates cannot:

                  1241px   nav column 801  ·  nav ink 662  ·  slack +139  ·  CTA 159
                  1440px   nav column 988  ·  nav ink 662  ·  slack +326  ·  CTA 159
                  1800px   nav column 895  ·  nav ink 743  ·  slack +152  ·  CTA 189

                Six items cost the same ink as the old seven (743px at 1800px,
                to the pixel) — the labels grew, and dropping `HOME` and
                `GALLERY` paid for it. `1241px` is the binding width, not
                `1800px`: it is where the nav appears at all, and its +139px is
                the smallest margin in the table. `1800px` reads wider than 1600
                only because `--breakpoint-wide` scales the type ×1.2 there,
                which is also why the CTA grows to 189px.

                At 1800px the CTA column holds the button and one 166px contact
                line inside 384px. Both contacts do not fit and never did. Below
                1800 the nav needs the whole `1fr` column and neither appears.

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
