'use client';

import Image from 'next/image';
import { usePathname } from 'next/navigation';
/* Aliased: the Escape handler below binds a *DOM* listener and needs the global
   `KeyboardEvent`, while the focus trap is a React prop and needs React's
   synthetic one. Importing the synthetic type unaliased shadows the global and
   breaks `addEventListener`'s overload — which `tsc` catches and the build does
   not, since a type-only mistake compiles fine until it does not. */
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { CtaButton } from '@/components/Button';
import { ChevronIcon, CloseIcon } from '@/components/icons';
import { cn } from '@/lib/utils';
import { isCurrentPath } from '@/lib/nav';
import type { ContactItem, CtaLink, ImageAsset, NavItem } from '@/types/content';

/**
 * The off-canvas nav. Ported from asilia's `NavDrawer`, which keeps its two most
 * interesting structural decisions and drops one reproduced defect.
 *
 * **Kept: the second level is not an accordion.** Each parent item's children
 * render in their own fixed full-height panel, parked behind the opaque
 * level-one list until that parent is activated. Safaris and About Us therefore
 * share one measured mechanism instead of carrying special-case markup.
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
 *
 * **Added in Phase 5: it behaves like the modal it already looked like.** The
 * drawer dims the page and locks body scroll, so it *is* modal — but it said so
 * to nobody and trapped nobody. Phase 5's gate tabbed 22 times from inside it
 * and walked straight out onto the itinerary links behind the dimmer. Four
 * behaviours `EnquiryModal` gets free from `<dialog>`, implemented here because
 * this one is a div stack:
 *
 *   role / aria-modal / name   it announces itself, and is named "Site menu"
 *   focus in                   moves to the dialog on open
 *   focus trap                 Tab and Shift+Tab cycle within both panels
 *   focus restore              returns to whatever opened it
 *
 * It is not a `<dialog>` itself: `showModal()` promotes the element to the top
 * layer, and the off-canvas slide — the entire point of the component — animates
 * from a parked position outside the viewport, which the top layer does not
 * preserve.
 */

/**
 * `.sidenav li > a` — 24px/28px display serif, right gutter for the chevron.
 *
 * Carried an `opsz 11` pin until Phase 3. Petrona has no optical-size axis, so
 * the declaration named nothing — findings §56.
 */
const ITEM = 'block font-display text-h3';

/**
 * The current page's link, in the original's own active colour.
 *
 * Gold is legal here where it is not legal in the header, and the difference is
 * the ground rather than the taste: both drawer panels are flat and dark —
 * `slate` at level 1, `brown` at level 2 — where gold measures 4.78:1 and
 * 3.64:1 against 24px display type that needs 3:1. The header's labels sit on a
 * photograph at rest, where the same gold is 1.7:1, which is why `SiteHeader`
 * marks the current item with a white rule instead. See `verify-phase10.mjs`.
 */
const CURRENT = 'text-gold';

/** Tabbable descendants, in DOM order. The `[inert]` subtrees this filters are
 *  the parked level-2 panels: present in the markup, reachable by nobody. */
const FOCUSABLE =
  'a[href], button:not(:disabled), input, textarea, select, [tabindex]:not([tabindex="-1"])';

/** Ties a level-1 toggle to the level-2 panel it controls, for `aria-controls`.
 *  Keyed by index rather than by label, which is content and may repeat. */
const submenuId = (index: number) => `nav-submenu-${index}`;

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
  const pathname = usePathname();
  const dialog = useRef<HTMLDivElement>(null);
  const submenuPanels = useRef<Array<HTMLDivElement | null>>([]);
  const parentButtons = useRef<Array<HTMLButtonElement | null>>([]);
  /** Whatever held focus when the drawer opened, so it can be handed back. */
  const restoreTo = useRef<HTMLElement | null>(null);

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
     That is a faithful port and it does not lock iOS Safari, which ignores
     `overflow: hidden` on <body> as a scroll lock. The page kept scrolling
     behind the open drawer under a touch drag, so the panel's 500ms slide
     played over a moving background and closing it returned the reader to
     wherever the drag had left them.

     The position-fixed lock is the form that holds everywhere: pinning the body
     at `-scrollY` freezes the page *and* keeps it looking unmoved, and the
     scroll position is handed back on close.

     Two details are load-bearing:

     - **`behavior: 'instant'` on the restore.** <html> carries
       `scroll-behavior: smooth` (globals.css:342), which applies to
       programmatic scrolls too, so a bare `scrollTo` would animate the page
       back to where it already appeared to be — reintroducing the travelling
       background this fix exists to remove. `instant` overrides the root for
       this one call.
     - **The restore runs before paint.** The cleanup is synchronous inside the
       effect teardown, so the unpin and the re-scroll land in the same frame
       and the page never renders at the top.

     `overflow: hidden` is kept alongside `position: fixed`: the fixed body is
     what stops the touch drag, the overflow is what stops a desktop wheel from
     scrolling the (now viewport-height) body's own overflow.

     `EnquiryModal` needs none of this — `showModal()` on a native <dialog>
     locks scroll itself. */
  useEffect(() => {
    if (!open) return;
    const body = document.body;
    const y = window.scrollY;
    const previous = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
    };
    body.style.position = 'fixed';
    body.style.top = `-${y}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';
    body.style.overflow = 'hidden';
    return () => {
      Object.assign(body.style, previous);
      window.scrollTo({ top: y, left: 0, behavior: 'instant' });
    };
  }, [open]);

  /* Opening a second level moves focus into the panel that visually took over.
     On mobile the first stop is Back; at wider drawer widths it remains the
     same explicit return control. Parked panels are inert, so the focus trap
     cannot wander into a different parent's children. */
  useEffect(() => {
    if (!open || active === null) return;
    const panel = submenuPanels.current[active];
    const firstVisible = [...(panel?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])].find(
      (element) => element.getClientRects().length > 0,
    );
    firstVisible?.focus();
  }, [active, open]);

  /* Focus moves to the dialog itself rather than to its first link: focusing the
     container is what makes a screen reader announce the role and the name
     before it starts reading the list. Handed back on close — a keyboard user
     who opens a menu, closes it, and finds focus reset to <body> has lost their
     place in the page entirely. */
  useEffect(() => {
    if (!open) return;
    restoreTo.current = document.activeElement as HTMLElement | null;
    dialog.current?.focus();
    return () => {
      restoreTo.current?.focus?.();
      restoreTo.current = null;
    };
  }, [open]);

  /* The trap. Both panels sit inside the dialog element, so one query covers
     level 1 and whichever level-2 panel is out; the parked ones are `inert` and
     filtered out. Wrapping at both ends rather than blocking Tab, so the drawer
     stays traversable in both directions.

     `getClientRects().length` rather than `offsetParent !== null`: the panels are
     `position: fixed`, for which `offsetParent` is null even when the element is
     plainly on screen, so that idiom would filter out every stop there is. */
  const trapTab = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab') return;
    const root = dialog.current;
    if (!root) return;
    const stops = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      (el) => !el.closest('[inert]') && el.getClientRects().length > 0,
    );
    if (stops.length === 0) return;

    const first = stops[0];
    const last = stops[stops.length - 1];
    const focused = document.activeElement;

    if (event.shiftKey && (focused === first || focused === root)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && focused === last) {
      event.preventDefault();
      first.focus();
    }
  };

  /* One property at both breakpoints: `translateX`, parked at -100% of the
     panel's own width. The old split animated `left` above 1241px and
     `translateX` below it, so each branch had to zero the other's property —
     and rotating a tablet across 1241px with the drawer open swapped the
     animating property mid-flight.

     Under reduced motion the panel does not travel: `transition-opacity`
     replaces `transition-transform`, so the transform snaps and only the fade
     is animated. That leaves the closed panel sitting over the viewport at
     `opacity: 0` rather than parked outside it, so the hidden branches carry
     `pointer-events-none` themselves. `inert` on the wrapper would cover it,
     but not load-bearingly enough to rest a whole unclickable page on. */
  const panelSlide = open
    ? 'translate-x-0'
    : '-translate-x-full motion-reduce:translate-x-0 motion-reduce:opacity-0 motion-reduce:pointer-events-none';

  return (
    <>
      <div
        aria-hidden
        onClick={onClose}
        className={cn(
          'fixed inset-0 z-[100003] bg-slate/75 transition-opacity duration-500 ease-out',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />

      {/* Both levels live inside one dialog element so a single focus trap covers
          them. The wrapper is unstyled and takes no space: every child is
          `fixed`, so it contributes no box of its own to the flow. `inert` moved
          here from the level-1 panel — it now covers level 2 as well, which it
          always should have. */}
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        tabIndex={-1}
        inert={!open}
        onKeyDown={trapTab}
        className="outline-none"
      >
        {/* Level 2 — one fixed panel per parent, z one below the level-1 panel so
            the parked state is hidden behind it rather than drawn over it. */}
        {items.map((item, index) =>
          item.children?.length ? (
            <div
              ref={(element) => {
                submenuPanels.current[index] = element;
              }}
              key={`sub-${item.label}`}
              id={submenuId(index)}
              inert={active !== index}
              className={cn(
                'fixed top-0 left-0 h-full w-[min(390px,88vw)] bg-brown px-6 pt-[104px] transition-transform duration-500 ease-drawer motion-reduce:transition-opacity nav:w-[400px]',
                !open
                  ? 'z-[100004] -translate-x-full motion-reduce:translate-x-0 motion-reduce:opacity-0 motion-reduce:pointer-events-none'
                  : active === index
                    ? 'z-[100006] translate-x-0 nav:translate-x-full'
                    : 'z-[100004] -translate-x-full motion-reduce:translate-x-0 motion-reduce:opacity-0 motion-reduce:pointer-events-none nav:translate-x-0',
              )}
            >
              <div className="absolute inset-x-0 top-0 flex h-20 items-center justify-between border-b border-white/15 px-6">
                <button
                  type="button"
                  aria-label="Back to main menu"
                  onClick={() => {
                    setActive(null);
                    requestAnimationFrame(() => parentButtons.current[index]?.focus());
                  }}
                  className="label-ui flex cursor-pointer items-center gap-3 text-white transition-colors hover:text-gold"
                >
                  <ChevronIcon className="size-3 rotate-180" />
                  Main menu
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close menu"
                  className="flex size-[50px] cursor-pointer items-center justify-center text-white transition-colors hover:text-gold"
                >
                  <CloseIcon className="size-[26px]" />
                </button>
              </div>
              <p className={cn(ITEM, 'pb-4 text-gold')}>{item.label}</p>
              <ul>
                {item.children.map((child) => {
                  const current = isCurrentPath(child.href, pathname);
                  return (
                    <li key={`${child.label}-${child.href}`} className="h-[55px] px-4">
                      {/* No chevron gutter — level 2 has no children. */}
                      <a
                        href={child.href ?? '#'}
                        aria-current={current ? 'page' : undefined}
                        className={cn(
                          ITEM,
                          'py-[13.5px] hover:text-gold',
                          current ? CURRENT : 'text-white',
                        )}
                      >
                        {child.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null,
        )}

        {/* Level 1 */}
        <div
          inert={active !== null}
          className={cn(
            'fixed top-0 left-0 z-[100005] flex h-full w-[min(390px,88vw)] flex-col bg-slate transition-transform duration-500 ease-drawer motion-reduce:transition-opacity nav:w-[400px]',
            panelSlide,
          )}
        >
          <a
            href={homeHref}
            aria-label="Terra Tanganyika — home"
            className="block shrink-0 px-6 pt-4 pb-6"
          >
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
            className="absolute top-0 right-0 z-[999] flex size-[50px] items-center justify-center text-white transition-colors hover:text-gold"
          >
            {/* CloseIcon's viewBox pads the cross to half the box, so 26px of box
                draws the 13px of ink the original's 24px glyph produces. */}
            <CloseIcon className="size-[26px]" />
          </button>

          {/* `flex-1` + `overflow-y-auto` is the deviation described above: seven
              items at a 55px pitch overflow a 390x844 phone, and the CTA below
              must survive that. */}
          <ul className="flex-1 overflow-y-auto">
            {items.map((item, index) => {
              const hasChildren = Boolean(item.children?.length);
              /* A parent whose *child* is the current page is not itself the
                 current page — the original agrees: WordPress puts
                 `current-menu-ancestor` on the parent and `aria-current="page"`
                 only on the item you are actually on. So the disclosure is left
                 unmarked and the child inside it carries the state. */
              const current = isCurrentPath(item.href, pathname);
              return (
                <li key={`${item.label}-${item.href}`} className="relative h-[55px] px-4">
                  {hasChildren ? (
                    <button
                      ref={(element) => {
                        parentButtons.current[index] = element;
                      }}
                      type="button"
                      aria-expanded={active === index}
                      aria-controls={submenuId(index)}
                      onClick={() => setActive(active === index ? null : index)}
                      className={cn(
                        ITEM,
                        'relative w-full cursor-pointer py-[13.5px] pr-14 text-left text-white transition-colors duration-300 hover:text-gold',
                      )}
                    >
                      {item.label}
                      <ChevronIcon className="pointer-events-none absolute top-1/2 right-[15px] -translate-y-1/2" />
                    </button>
                  ) : (
                    <a
                      href={item.href ?? '#'}
                      aria-current={current ? 'page' : undefined}
                      className={cn(
                        ITEM,
                        'py-[13.5px] pr-14 transition-colors duration-300 hover:text-gold',
                        current ? CURRENT : 'text-white',
                      )}
                    >
                      {item.label}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>

          {/* The contact lines the header cannot carry. `SiteHeader` shows the
              phone only, and only at 1800px and up — seven nav items and a contact
              strip do not both fit, and the measurement is in that component's
              note. Here there is room, and the drawer is reachable at every width,
              so this is where the full list lives outside the footer. */}
          {contacts.length > 0 ? (
            <ul className="shrink-0 border-t border-white/15 px-6 py-5">
              {contacts.map((contact) => (
                <li
                  key={`${contact.kind}-${contact.label}`}
                  className="py-1 text-small text-white/85"
                >
                  {contact.href ? (
                    <a href={contact.href} className="no-underline transition-colors hover:text-gold">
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
      </div>
    </>
  );
}
