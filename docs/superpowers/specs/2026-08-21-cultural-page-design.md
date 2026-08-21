# Terra Tanganyika Cultural Page Design

**Date:** 2026-08-21
**Status:** Approved for implementation; the user requested review at the final assembled-page stage

## Goal

Add a complete `/cultural/` route that presents Terra Tanganyika's cultural safari experiences through the current Next.js design system. The page must feel like the existing homepage and About page, use locally available Terra photography, and provide a working enquiry path.

## Source Boundary

The local WordPress archive has no cultural-page database content or reliable rendered layout. It supplies original photography and topic evidence only. Its Elementor templates, stale screenshots, CSS geometry, and typography are not design inputs.

Page copy will be concise and grounded in facts already present in the current site content: Terra uses local guides, tailors safari experiences, supports responsible tourism and local communities, and offers cultural experiences alongside wildlife itineraries. The photographs establish the two specific settings used on this page: Maasai guiding around Ngorongoro and Hadzabe visits around Lake Eyasi.

## Architecture

The route is a server component assembled from current shared primitives. Page-specific text and image declarations live in `src/content/cultural.ts`; the route contains no authored marketing strings. Site-wide header, newsletter, footer, copyright, contact, and enquiry data continue to use the current shared exports.

No new presentational component is required. The existing `PageBanner`, `StatementSection`, `MediaTextSection`, `CtaBand`, `NewsletterBand`, and `SiteChrome` interfaces cover the complete page. A small `CulturalPageContent` aggregate type may be added if it improves compile-time completeness, but existing section types must not be widened for speculative reuse.

## Page Structure

1. `SiteChrome` renders the current header, navigation drawer, and enquiry modal.
2. `PageBanner` renders the sole `h1`, "Cultural Experiences", over `maasai-at-ngorongoro.jpg` with the current measured banner height, scrim, typography, and responsive crop.
3. `StatementSection` introduces the page with a short message about meeting Tanzania through people, place, and living knowledge.
4. A split `MediaTextSection` pairs `maasai-2-at-ngorongoro.jpg` with a Ngorongoro chapter about seeing the highlands with local insight.
5. A second split `MediaTextSection`, image side reversed, pairs `hadzabe.jpg` with a Lake Eyasi chapter about taking time to listen and learn from Hadzabe hosts.
6. An image-free `MediaTextSection` uses the existing feature-card pattern for three principles already supported by Terra's current content: local expertise, personally tailored pacing, and responsible tourism.
7. `CtaBand` uses `image-69.jpg` as a decorative background and invites visitors to add a cultural experience to their safari. Its button opens the existing enquiry modal through `opensEnquiry`; it does not navigate to the unbuilt contacts route.
8. The current newsletter, footer contact, footer connect, and copyright sections close the page unchanged.

The first viewport shows the Terra brand through the current header and a literal page identity in the banner. No landing-page hero, nested cards, legacy Elementor geometry, or new visual motif is introduced.

## Content And Images

`maasai-at-ngorongoro.jpg` is copied from the local archive into `public/assets/` with measured intrinsic dimensions and a descriptive alt string in the asset manifest. The existing `maasai-2-at-ngorongoro.jpg`, `hadzabe.jpg`, and `image-69.jpg` files are reused.

Images beside text receive concise descriptive alt text. Banner and CTA imagery are decorative because adjacent headings provide the section purpose, so their components retain empty alt text. Copy avoids presenting people as spectacle, avoids unsupported promises about community benefit, and identifies places and hosts specifically where the archive supports that identification.

## Interaction And Responsive Behavior

The page introduces no new client state. Header navigation, drawer, enquiry modal, newsletter validation, and CTA behavior remain owned by existing shared components.

At 768px and below, split sections stack using the existing `MediaTextSection` behavior. DOM reading order remains image then copy where the current component already guarantees it, while visual left/right alternation applies only at larger widths. Images preserve stable intrinsic ratios, do not distort, and do not create horizontal overflow at supported breakpoint edges.

## Accessibility And Failure Handling

- Exactly one `h1` identifies the route; subsequent sections use `h2`, and feature titles use `h3` through the existing component.
- Existing keyboard, focus trap, escape, scroll lock, and focus restoration behavior for `EnquiryModal` must remain unchanged and work from the cultural CTA.
- Every informative image has manifest-backed alt text; decorative background-equivalent images expose `alt=""`.
- Text-over-image sections retain the current contrast probes and scrims. The new banner photograph must be checked rather than assumed to meet the About page's contrast result.
- No form submission backend is added. Existing inert-form validation behavior remains the visible failure boundary.
- The page makes no third-party requests and hotlinks no archive media.

## Verification

Implementation follows test-first development. A cultural-page verification gate must fail before the route exists, then pass after assembly. It checks route identity, section order, required copy, image decode and alt text, one `h1`, heading hierarchy, CTA-to-enquiry behavior, internal link resolution, no third-party requests, no horizontal overflow, and responsive stacking at representative widths.

The existing About gates must first demonstrate that `/cultural/` is still pinned as missing, then be deliberately updated after the route resolves. Final verification runs the cultural gate, affected prior gates, lint, and a production build. Playwright screenshots at desktop and mobile are inspected before the user receives the review URL.
