# Terra Tanganyika Global Navigation Redesign

> ## ⛔ SUPERSEDED — 2026-08-28
>
> The menu this document specifies was replaced before it was verified. See
> `.planning/2026-08-27-global-navigation-redesign/task_plan.md` for the full
> reason, and `.planning/2026-08-27-homepage-nav-redesign/` Phase 2 for the
> taxonomy that shipped instead. The behavioural design here — the state-driven
> disclosure, ARIA, focus handling and the drawer's second level — was kept
> verbatim; only labels, children and routes changed.

**Date:** 2026-08-27

**Status:** Interaction and content design approved; written-spec review pending

## Goal

Replace the current partially edited navigation with a correctly ordered shared
menu. Safaris becomes a dropdown containing Tanzania's Southern, Western, and
Northern circuits. About Us remains a dropdown. The desktop header and mobile
drawer must expose the same content without weakening their existing keyboard,
focus, and screen-reader behavior.

## Approved Navigation

The navigation is declared once in `src/content/site.ts`, in this order:

1. `HOME` → `/`
2. `SAFARIS` → non-navigating dropdown parent
   - `Southern Circuit` → `/southern-circuit/`
   - `Western Circuit` → `/western-circuit/`
   - `Northern Circuit` → `/northern-circuit/`
3. `ITINERARIES` → `/itineraries/`
4. `ENHANCING LIVES` → `/enhancing-lives/`
5. `GALLERY` → `/gallery/`
6. `ABOUT US` → non-navigating dropdown parent
   - `Terra Tanganyika` → `/terra-tanganyika/`
   - `FAQs` → `/faqs/`
7. `CONTACT` → `/contacts/`

The visible misspellings in the partial menu are corrected. In particular,
`NOTHERN` becomes `Northern`, `ITINERAIES` becomes `ITINERARIES`, and the
requested `Galley` label becomes `GALLERY`. Western Circuit receives its own
`/western-circuit/` destination rather than pointing to Northern Circuit.

Several destinations do not have application routes yet. They intentionally use
their final conventional paths now so navigation will not need another content
rewrite when those pages are built. Creating placeholder or full destination
pages is outside this change.

## Architecture

`header.nav` in `src/content/site.ts` remains the only navigation content source.
Both `SiteHeader` and `NavDrawer` continue consuming the existing `NavItem[]`
shape. Safaris uses the same `href: null` plus `children` representation already
used by About Us.

No new type, state primitive, component, route, or visual system is required.
The implementation should not hard-code Safaris in either renderer. It should
also avoid a broad anchor-to-`next/link` migration: the bundled Next.js guide
recommends `Link` for internal navigation, but converting the site's complete
shared chrome is a separate behavioral and performance change beyond this menu
reordering.

Comments that describe the old extracted 11-item menu or claim that About Us is
the only parent must be updated alongside the data. Historical research files
remain unchanged because they document the old WordPress source accurately.

## Desktop Interaction

The existing state-driven disclosure behavior remains authoritative for both
Safaris and About Us:

- Pointer enter opens the relevant dropdown; pointer leave closes it.
- Click or Enter toggles the parent button.
- `aria-expanded` always matches the visible state, and `aria-controls` resolves
  to the associated submenu.
- Tab from an open parent enters its first child.
- Escape closes the open dropdown and restores focus to its parent button.
- Focus moving within a dropdown keeps it open; focus leaving its subtree closes
  it.
- Each parent's open state is independent. Opening one is not required to close
  the other because pointer and keyboard focus cannot actively occupy both
  subtrees at once under the existing interaction model.

The current typography, gold underline, chevron, dark submenu surface, spacing,
and transition remain unchanged. The seven top-level entries must remain on one
line at the desktop navigation breakpoint and must not collide with the logo,
contact area, or Enquire button.

## Mobile Drawer Interaction

The drawer keeps its existing two-level sliding-panel model. Safaris and About
Us each receive their own second-level panel generated from `children`.

- Activating a parent button opens only its associated panel.
- Each button exposes correct `aria-expanded` and `aria-controls` state.
- The drawer's Escape handling, scroll lock, focus trap, and focus restoration
  remain unchanged.
- Closing the drawer resets any open second-level panel.
- All seven top-level items, both dropdowns, contact details, and Enquire remain
  reachable without clipping at supported mobile heights.

## Accessibility And Failure Handling

Dropdown parents are buttons, not links with placeholder `#` destinations.
Leaf items remain links. Active-page marking continues to apply to leaf routes;
dropdown parents are not incorrectly announced as the current page when one of
their children is active.

The intended-but-unbuilt URLs may return the application's normal not-found
response until their pages are implemented. This is an accepted content state,
not a reason to redirect them to unrelated existing pages or render them inert.
No new runtime error state is needed because navigation data is static and typed.

The implementation must preserve visible focus, sufficient contrast, pointer
hover affordances, and submenu reachability for keyboard and assistive-technology
users.

## Verification

Implementation follows test-first development. The first targeted contract must
fail against the current menu and assert the approved top-level order, exact
labels, submenu order, and exact destinations.

Interaction verification must target parents by accessible name rather than
selecting the first disclosure. It covers both Safaris and About Us on desktop:
resting state, hover open/leave close, Enter open, Tab into the first child, and
Escape close with focus restoration. Mobile verification covers both parent
buttons, their independently resolving panels, child order, and the existing
drawer focus/scroll behaviors.

Existing phase gates that encode the superseded extracted WordPress menu or
assume one dropdown must be revised narrowly to distinguish historical source
fidelity from the newly approved navigation. FAQ disclosure counts must remain
scoped to accordion headings so adding chrome disclosures cannot masquerade as
FAQ content.

Final verification includes the targeted navigation gate, affected existing
gates, lint, a production build, and visual inspection at desktop and mobile
widths. It confirms a one-line desktop menu and no horizontal overflow.

## Alternatives Considered

1. **Focused data-led change — approved.** Reuse the existing generic
   disclosure renderers and update only content, stale documentation, and
   affected tests. This has the smallest regression surface.
2. **Broader navigation refactor.** Convert internal anchors to `next/link` and
   restructure shared navigation while changing the menu. This could improve
   client-side transitions but expands scope and mixes two independent changes.
3. **Hard-coded Safaris branches.** Add special-case markup to the desktop and
   mobile components. This duplicates content, risks renderer drift, and ignores
   the generic `NavItem.children` capability already present.

Only the focused data-led change is in scope.
