# Findings: Escapora restyle

User asked: "i need the site on this template https://escapora.webflow.io/" then "proceed" (opted out of questions).
Calls stated to user: rebuild the look in Astro, keep logo + gold accent + real content; Escapora sections that need prices/reviews/offers the site lacks get swapped for real content. Catalogue work committed first (8cb594f).

## Escapora, measured (headless Chromium, 1440px; screenshots in session scratchpad, not kept)
Template is a paid Webflow marketplace template by Unity Infoway. We rebuild the look; no Webflow code or assets copied.

Tokens (from :root):
- Font: Poppins only. Body 14px/140%. Paragraph 16, large paragraph 18, large text 20, small 14.
- H1 80/110% wt500 ls -3px · H2 64/110% wt500 ls -2px · H3 40/110% wt400 ls -1px · H4 28 · H5 24.
- Stats numbers: H2 size, weight 300, orange.
- Colours: orange #ef6640, sunshade #ff9c2a (accent words = gradient orange→sunshade text), vista-white #f9f5f4 (alt band), gray-950 #1e1e1e (text), gray-800 #1e1e1ecc (muted), night-rider #1c0600 (footer), blue #146ef5 (only the "Buy template" button).
- Radius: sm 4, md 10 (cards, images), xxl 100 (pills, round icon buttons).
- Spacing: section padding 80px block; xl 32, md 24, sm 18.
- Buttons: pill, 14px wt500, padding 10px 16px; orange bg + white text, or white bg + dark text on images.

Homepage order:
1. Announcement bar (orange→sunshade gradient, white centred text) above sticky header.
2. Header: transparent on hero, white logo, links right, pill CTA. Scrolled: dark #1e1e1e bar.
3. Hero: full-bleed photo with dark gradient, everything centred: rating line, H1 (2 lines), lede, white pill CTA + "Contact anytime / phone" with round icon.
4. About: 2 cols. Left: rating, H2 with gradient second line, paragraph, 3 check-mark bullets (orange ✓). Right: 3-photo collage (one tall, two stacked), radius 10.
5. Stats row: 4 items, big thin orange number + 2-line label beside it.
6. Destinations (vista-white band): centred kicker, H2 with gradient word, centred lede; horizontal carousel of wide cards (photo left half, white text panel right: "Japan, *Asia*" H3 with italic region, small paragraph, ✓ list of cities in rows, orange pill + phone). Round white prev/next buttons centred below.
7. Why us (full-bleed dark photo band): centred white H2 + gradient line, 2×2 features each with round white icon disc (orange line icon), white title, text.
8. Packages: centred H2 "Popular *packages*", 3-col cards: photo top, white body, "5 Days / 4 Nights" small muted, title ~28px wt400, 3 ✓ bullets, rule, price + "per person", orange pill + phone. Soft large shadow, radius 10.
9. Reviews (vista-white): centred rating, H2, lede; single-quote carousel: orange stars, quote ~28px, avatar + name; round prev/next at sides.
10. Explore destination: 3-col tall photo cards (~590px), dark bottom gradient, "14 Trips / Packages" small, name ~40px white, round white arrow button bottom right.
11. Contact: centred kicker, H2 + gradient line, lede; 2-col form, underline-only inputs, labels 14px wt500, orange pill submit.
12. Newsletter band (photo, dark): big white H2 left, email pill input + orange pill right.
13. Footer #1c0600: logo + tagline + socials; Company/Utility link columns; office; contact. Bottom row copyright.

Mobile 390: same order, single column.

## Terra Tanganyika content available (no prices, reviews, stats, offers)
- 8 journeys (2 collections: Undiscovered / Classic), 17 parks, 16 lodges, seasons, travel info, since 2014.
- Real numbers for stats row: 8 journeys, 17 parks, 16 lodges, since 2014 (verify counts in data).
- Memory rules still apply: no divider lines (Escapora's card rule above the price goes), motion must not look generic.
