# Findings

- Shared spacing is fluid: large utilities 56–104px, medium 48–88px, and small 40–72px.
- Tinted bands add 44–88px per side, sometimes alongside a separate top margin.
- Shared closing CTA uses 64–110px top and bottom padding; footer content starts another 64px below the footer edge at all sizes.
- About and Culture have their own 85px desktop / 60px mobile tinted-section padding. Southern Tanzania's Ruaha title uses 72–150px top padding.
- Application source remains untouched. Existing typography task enlarged text but did not unify spacing.

Initial browser pass reached all 26 route/viewport combinations (12 pages returned 200 at both widths; custom 404 returned 404). It confirmed 180.8px around shared band entries, 185.8px around About/Culture tinted sections, and 174px from standard CTA buttons to footer content at 1440px. Screenshot inspection confirms the home region-to-experience spacing visibly includes both white and gray empty areas.

Measurement refinement: initial leaf selector omitted captions and span-based card text, overstating a few gaps. Added these to the content-bounds selector before final reporting. Use only the final measurements.json/report.md.

## Review scope and coverage

Full review within the requested vertical-spacing scope: all 12 Astro pages plus custom 404, using existing plain global CSS, scoped Astro styles, and inline spacing declarations. Desktop 1440×900 and mobile 390×900, default page states. No implementation changes proposed outside spacing.

| Category | Evidence inspected | Result |
| --- | --- | --- |
| Typography | Font readiness and text bounds used for gap measurements | Type quality not reviewed; outside scope |
| Surfaces | All section and footer bounds, shared utilities, page styles; Home/About/South screenshots | 4 medium spacing findings below |
| Animations | Reduced motion used to stabilize measurements | Not reviewed; outside scope |
| Icons | No icon state audit | Not reviewed; outside scope |
| Performance | No performance trace | Not reviewed; outside scope |

## Section rhythm

| Severity | Location | Before | After proposed | Why |
| --- | --- | --- | --- | --- |
| MEDIUM | src/styles/global.css:50; src/styles/global.css:55; src/styles/global.css:156; consumers in index.astro, all four destinations, mt-trekking.astro, cultural.astro, terra-tanganyika.astro, contacts.astro and travel-with-purpose/save-the-mountains.astro | Large spacing utilities plus band padding produce 176–196px desktop transitions and 100–122px mobile transitions | Shared total content gaps of 64–80px desktop and 40–48px mobile; distribute that allowance across both surfaces instead of giving each side a full gap | Consistent section rhythm: accumulated spacing makes adjacent topics feel disconnected and adds scrolling |
| MEDIUM | src/pages/itineraries.astro:13; src/pages/cultural.astro:15; src/pages/terra-tanganyika.astro:15; src/pages/destinations/southern-tanzania.astro:88; src/pages/destinations/western-tanzania.astro:112 | Local 80+80px itinerary padding, 100.8+85px About/Culture padding, 144px Ruaha top padding and approximately 174px before West's internal CTA at 1440px | Move these local values onto the shared total-gap rhythm; allow a deliberate chapter break up to 96px desktop | Local overrides undermine a global-only spacing change and retain the most visible outliers |
| MEDIUM | src/styles/global.css:94; src/components/Footer.astro:36; consumers index.astro, northern-tanzania.astro, southern-tanzania.astro, coast-and-islands.astro and mt-trekking.astro | Standard CTA has 110px top/bottom desktop and 64px mobile; footer adds 64px before its content on both sizes; CTA-to-footer content totals 174/128px | 64px CTA top, 48px CTA bottom, 48px footer top on desktop; 40px CTA top, 32px CTA bottom, 40px footer top on mobile | Section rhythm: the end of the page currently repeats generous insets; footer values are proposed as a distinct site-ending allowance |
| MEDIUM | src/pages/faqs.astro:7 | FAQ wrapper has 100px desktop / 65px mobile bottom padding; 164px / about 115px measured content-to-footer gap | 48px desktop / 32px mobile wrapper bottom padding, paired with the proposed shared footer inset | Local bottom padding would otherwise retain unnecessary distance above the footer |

These are proposed values, not an implemented design. Shared tokens should be selected to deliver the total gaps above; assigning the full target to both neighboring sections would recreate the problem.

## Considered but rejected

| Location | Candidate | Rejected because |
| --- | --- | --- |
| Shared hero and page-specific hero minimum heights | Reduce every hero height | Full-image hero space is composition rather than empty inter-section spacing, and current minimums accommodate large text on small screens |
| Shared type scale | Shrink paragraph and heading text | The current request concerns whitespace; smaller type would reduce reading comfort and would not remove accumulated padding |

## Verification and verdict

- `node .planning/2026-09-06-section-spacing/measure.mjs`: final exit 0; 26 page/viewport cases. All 12 content pages returned HTTP 200 at both widths and the custom 404 returned 404.
- `measurements.json` retains every measured margin/padding/content bound; `report.md` lists the section transitions.
- FAQ group-to-group content gap is 48px at both widths. The West's internal CTA combines margin and padding for approximately 174px desktop / 97px mobile above its heading (including a 1px divider).
- Footer itself adds 64px at top and bottom; the copyright strip adds 24px at top and bottom.
- Visually inspected desktop Home, About, and South captures. Other pages and both viewport sizes were measured in Chromium; not all were visually inspected.
- Application source was not changed. Build, interactions, motion states, and intermediate viewport widths were not verified because this was a spacing question.

Verdict: Needs changes for a tighter section rhythm. Unverified: intermediate viewport widths and nondefault interactive states; typography, motion, icons and performance are outside scope.
