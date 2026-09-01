# Manifesto shared-container typography design

## Objective

Keep the homepage manifesto headed “Tanzania is beyond.” on the existing
homepage frame while giving its destination examples the same body typography
as surrounding page copy. The examples may wrap onto a second line. Other
homepage sections, routes, and shared site chrome keep their current geometry.

The authoritative desktop acceptance criterion is:

> Do not create a new `calc(100% - 40px)` manifesto frame. Keep the manifesto
> heading, destination examples, photograph, and closing copy on
> `HOME_WIDE_CONTAINER`. Use the normal page body font size and allow the
> destination list to wrap onto a second line without horizontal overflow.

## Current cause

`ManifestoSection` already uses `HOME_WIDE_CONTAINER`, the same 90%/1440px frame
used by the other homepage sections. Its examples list also has a
`max-w-[68ch]` readable measure, which produces the unwanted three-line desktop
result.

The complete run measures 1771px unwrapped in the loaded project font at normal
desktop scale, so normal-sized unchanged copy cannot fit on one line inside the
1117–1440px shared frame. The approved resolution is two lines, not compressed
type or a new width system.

## Design

### Shared frame

Do not change or override `HOME_WIDE_CONTAINER`. The top copy, photograph, and
closing copy use it at every width where the photograph is contained. No
manifesto-specific container constant is introduced.

The photograph keeps its 2:1 aspect ratio, bottom crop, and desktop corner
radius. Its intrinsic dimensions, alternative text, and responsive `sizes`
description remain aligned with the shared 90%/1440px frame.

### Destination run

Below 1241px, preserve the existing readable measure and natural wrapping. From
1241px upward:

- remove the 68ch maximum from the list;
- keep the standard `text-body` size used by surrounding content;
- preserve natural wrapping; and
- preserve the existing slash separators and spacing.

The copy, emphasis, semantic `<ul>`/`<li>` structure, and decorative slash
implementation stay unchanged. The six phrases render on two lines at 1241,
1440, and 1800px, at 18px on ordinary desktop and 19px at the wide type step.

## Component and data boundaries

Only `ManifestoSection` owns the visual change. `src/content/home.ts`, content
types, `HomepageEditorial`, and the shared section constants remain unchanged.
There is no new state, data flow, client-side behavior, or error path.

## Responsive behavior

- **Below 769px:** keep the current 5% copy inset and edge-to-edge photograph.
- **769–1240px:** keep the current 90% section frame and natural list wrapping.
- **1241px and above:** keep `HOME_WIDE_CONTAINER`, remove only the list's 68ch
  cap, and allow at most two lines at the normal body size.
- At every width, the page must have no horizontal overflow.

## Regression testing

Add a rendered-layout assertion before changing the component and confirm it
fails for the current implementation. Measure 390, 768, 1241, 1440, and 1800px:

- at 1241px and above, the examples list uses the same computed font size as
  other `text-body` copy and renders in at most two lines;
- the list's scroll width does not exceed its client width;
- the manifesto's top copy, list, image, and bottom copy all use
  `HOME_WIDE_CONTAINER`;
- at 390 and 768px, existing copy and image alignment is unchanged;
- no viewport has horizontal page overflow; and
- a neighboring homepage section resolves to the same frame.

Then run the focused layout gate, lint, build, and the existing homepage
wide-container regression gate. The existing shared-frame assertions remain
authoritative; there is no manifesto width exception.
