'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { CtaButton } from '@/components/Button';
import { ChevronIcon, CloseIcon } from '@/components/icons';
import { cn } from '@/lib/utils';
import type { ContactItem, CtaLink, ImageAsset, NavItem } from '@/types/content';

/**
 * The off-canvas nav. Ported from asilia's `NavDrawer`, which keeps its two most
 * interesting structural decisions and drops one reproduced defect.
 *
 * **Kept: the second level is not an accordion.** `.sidenav ul ul` is its own
 * fixed panel, full height, parked flush against the right edge of level 1. Shut,
 * it sits *behind* the opaque level-1 list, so opening one looks like it slides
 * out from under it. Terra has exactly one parent item (ABOUT US → Terra
 * Tanganyika, FAQ's), so this could have collapsed to an accordion — but the
 * remaining 22 pages in Phase B will bring more, and the mechanism is already
 * measured.
 *
 * **Changed: the panels are dark.** asilia's are sand and cream with a navy
 * wordmark. The drawer carries its own copy of the logo, and Terra's wordmark is
 * white, so a light panel erases it — the same constraint decision D resolved for
 * the header, reaching the same answer. Level 1 is `slate`, level 2 is `brown`.
 * That pairing is also where the spec asked for the forest/teal-deep → brown
 * collapse to be sanity-checked: two panels that were distinct hues on asilia are
 * distinct *surfaces* here, and they still read as two panels.
 *
 * **Dropped: the clipped footer button.** asilia's level-1 `ul` is `height: 100%`
 * with a 145px top offset, so it overflows its own `overflow: hidden` panel and
 * pushes the START HERE button permanently off the bottom — reproduced there as
 * measured, with a note. Terra has 11 items against asilia's 6; reproducing it
 * would clip the site's only mobile call to action at every viewport height. The
 * list scrolls and the CTA is pinned instead. This is the one place the port
 * deliberately fixes the original rather than matching it.
 */

/** `.sidenav li > a` — 24px/28px display serif, right gutter for the chevron. */
const ITEM = "block font-display text-h3 text-white [font-variation-settings:'opsz'_11]";

export interface NavDrawerProps {
  /** Parent-owned; `SiteHeader`'s hamburger sets it. */
  open: boolean;
  onClose: () => void;
  items: NavItem[];
  cta: CtaLink;
  logo: ImageAsset;
  homeHref: string;
  contacts: ContactItem[];
}

export function NavDrawer({
  open,
  onClose,
  items,
  cta,
  logo,
  homeHref,
  contacts,
}: NavDrawerProps) {
  /** Index of the level-1 item whose second panel is out; only one at a time. */
  const [active, setActive] = useState<number | null>(null);

  /* Closing the drawer closes both levels. Adjusted during render rather than in
     an effect — the reset has to land in the same commit as the `open` change,
     or the panel flashes on the way out. */
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (!open) setActive(null);
  }

  /* Escape closes, exactly like the close button and the dimmer. */
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  /* The original adds `.no-scroll` to <body>; it is one `overflow: hidden`.
     Restored on close and on unmount. */
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  /* >=1241px the panels animate on `left` (-400 -> 0); below it on `translateX`
     (-390 -> 0) at 390px wide. Each breakpoint zeroes the other's property. */
  const panelSlide = open ? 'translate-x-0' : '-translate-x-full nav:translate-x-0 nav:left-[-400px]';

  return (
    <>
      <div
        aria-hidden
        onClick={onClose}
        className={cn(
          'fixed inset-0 z-[100003] bg-slate/75 transition-opacity',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />

      {/* Level 2 — one fixed panel per parent, z one below the level-1 panel so
          the parked state is hidden behind it rather than drawn over it. */}
      {items.map((item, index) =>
        item.children?.length ? (
          <div
            key={`sub-${item.label}`}
            inert={active !== index}
            className={cn(
              'fixed top-0 left-0 z-[100004] h-full w-[390px] bg-brown px-6 pt-[125px] transition-all nav:w-[400px]',
              !open
                ? '-translate-x-full nav:translate-x-0 nav:left-[-400px]'
                : active === index
                  ? 'translate-x-full nav:translate-x-0 nav:left-[400px]'
                  : '-translate-x-full nav:translate-x-0 nav:left-0',
            )}
          >
            <ul>
              {item.children.map((child) => (
                <li key={`${child.label}-${child.href}`} className="h-[55px] px-4">
                  {/* No chevron gutter — level 2 has no children. */}
                  <a href={child.href ?? '#'} className={cn(ITEM, 'py-[13.5px] hover:text-gold')}>
                    {child.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null,
      )}

      {/* Level 1 */}
      <div
        inert={!open}
        className={cn(
          'fixed top-0 left-0 z-[100005] flex h-full w-[390px] flex-col bg-slate transition-all nav:w-[400px]',
          panelSlide,
        )}
      >
        <a href={homeHref} aria-label="Terra Tanganyika — home" className="block shrink-0 px-6 pt-4 pb-6">
          <Image
            src={logo.src}
            alt={logo.alt}
            width={logo.width}
            height={logo.height}
            className="h-auto w-[174px]"
          />
        </a>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="absolute top-0 right-0 z-[999] flex size-[50px] items-center justify-center text-white transition-all hover:text-gold"
        >
          {/* CloseIcon's viewBox pads the cross to half the box, so 26px of box
              draws the 13px of ink the original's 24px glyph produces. */}
          <CloseIcon className="size-[26px]" />
        </button>

        {/* `flex-1` + `overflow-y-auto` is the deviation described above: 11
            items at a 55px pitch overflow a 390x844 phone, and the CTA below
            must survive that. */}
        <ul className="flex-1 overflow-y-auto">
          {items.map((item, index) => {
            const hasChildren = Boolean(item.children?.length);
            return (
              <li key={`${item.label}-${item.href}`} className="relative h-[55px] px-4">
                {hasChildren ? (
                  <button
                    type="button"
                    aria-expanded={active === index}
                    onClick={() => setActive(active === index ? null : index)}
                    className={cn(
                      ITEM,
                      'relative w-full cursor-pointer py-[13.5px] pr-14 text-left transition-all duration-300 hover:text-gold',
                    )}
                  >
                    {item.label}
                    <ChevronIcon className="pointer-events-none absolute top-1/2 right-[15px] -translate-y-1/2" />
                  </button>
                ) : (
                  <a
                    href={item.href ?? '#'}
                    className={cn(ITEM, 'py-[13.5px] pr-14 transition-all duration-300 hover:text-gold')}
                  >
                    {item.label}
                  </a>
                )}
              </li>
            );
          })}
        </ul>

        {/* The contact lines the header cannot carry. `SiteHeader` shows the
            phone only, and only at 1800px and up — nine nav items and a contact
            strip do not both fit, and the measurement is in that component's
            note. Here there is room, and the drawer is reachable at every width,
            so this is where the full list lives outside the footer. */}
        {contacts.length > 0 ? (
          <ul className="shrink-0 border-t border-white/15 px-6 py-5">
            {contacts.map((contact) => (
              <li key={`${contact.kind}-${contact.label}`} className="py-1 text-small text-white/85">
                {contact.href ? (
                  <a href={contact.href} className="no-underline transition-all hover:text-gold">
                    {contact.label}
                  </a>
                ) : (
                  contact.label
                )}
              </li>
            ))}
          </ul>
        ) : null}

        {/* `line-height: 1` so the button lands at asilia's measured 34.41px
            rather than inheriting the drawer's leading. */}
        <div className="m-6 shrink-0 leading-none">
          <CtaButton cta={cta} />
        </div>
      </div>
    </>
  );
}
