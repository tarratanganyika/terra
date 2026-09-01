# Manifesto full-width design

## Objective

Widen only the homepage manifesto headed “Tanzania is beyond.” so it reads as a
near-full-width editorial moment. At desktop widths, its six destination
examples must form one uninterrupted visual line. Other homepage sections,
other routes, and shared site chrome must keep their current geometry.

The authoritative desktop acceptance criterion is:

> At 1241px and above, the manifesto heading, destination examples, photograph,
> and closing copy share the same `calc(100% - 40px)` centered frame. The
> destination list has no additional `max-width`, does not wrap, and must fit
> within that frame without horizontal overflow.

## Current cause

`ManifestoSection` uses `HOME_WIDE_CONTAINER`, the same 90%/1440px frame used by
multiple homepage sections. Its examples list also has a `max-w-[68ch]` readable
measure and five separators with `before:px-3` padding. The frame and measure
produce the unwanted multi-line desktop result.

The complete run measures 1771px unwrapped in the loaded project font at normal
desktop scale. Widening the frame alone is insufficient, so the solution must
coordinate the section frame, desktop list size, and separator spacing.

## Design

### Section-local frame

Do not change `HOME_WIDE_CONTAINER`. Add a manifesto-only frame that preserves
the existing layout below the `nav` breakpoint and becomes near-full width from
1241px upward. On desktop, the top copy, photograph, and closing copy use the
same centered frame with 20px gutters on each side and no maximum-width cap.
Express the desktop width as `calc(100% - 40px)`.

The photograph keeps its 2:1 aspect ratio, bottom crop, and desktop corner
radius. Its intrinsic dimensions and alternative text do not change. Update its
responsive `sizes` description to match the new rendered width.

### One-line destination run

Below 1241px, preserve the existing readable measure and natural wrapping. From
1241px upward:

- remove the 68ch maximum from the list;
- prevent wrapping;
- size the run with `clamp(0.75rem, 1vw, 1.125rem)`; and
- set each separator's horizontal padding to
  `clamp(0.25rem, 0.4vw, 0.5rem)` so the slashes remain distinct without
  consuming 120px.

The copy, emphasis, semantic `<ul>`/`<li>` structure, and decorative slash
implementation stay unchanged. At the 1241px boundary the fluid text is about
12.4px and grows to exactly 18px at 1800px; this is the necessary range for all six
unchanged phrases to fit without clipping or horizontal scrolling.

## Component and data boundaries

Only `ManifestoSection` owns the visual change. `src/content/home.ts`, content
types, `HomepageEditorial`, and the shared section constants remain unchanged.
There is no new state, data flow, client-side behavior, or error path.

## Responsive behavior

- **Below 769px:** keep the current 5% copy inset and edge-to-edge photograph.
- **769–1240px:** keep the current 90% section frame and natural list wrapping.
- **1241px and above:** use the manifesto-only 20px gutters and one-line list.
- At every width, the page must have no horizontal overflow.

## Regression testing

Add a rendered-layout assertion before changing the component and confirm it
fails for the current implementation. Measure 390, 768, 1241, 1440, and 1800px:

- at 1241px and above, the examples list has one rendered line;
- the list's scroll width does not exceed its client width;
- the manifesto's top copy, image, and bottom copy share the 20px desktop
  gutters;
- at 390 and 768px, existing copy and image alignment is unchanged;
- no viewport has horizontal page overflow; and
- a neighboring homepage section still uses `HOME_WIDE_CONTAINER`, proving the
  change did not widen the rest of the page.

Then run the focused layout gate, lint, build, and the existing homepage
wide-container regression gate. Update only assertions whose old manifesto
geometry is intentionally superseded by this approved design.
