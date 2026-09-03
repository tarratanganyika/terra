# Cultural Page Findings

## Project State

- Existing implemented routes: `/`, `/terra-tanganyika/`, plus internal component/foundation galleries.
- `/cultural/` is still pinned as a known-missing destination by the existing route gates.
- The root `task_plan.md` is currently FAQ-specific (Phase 12 next); cultural work is a user-directed scope change and now has an isolated plan.
- The approved 2026-08-01 design spec covers the homepage only and explicitly requires later pages to receive their own specs.
- Site composition is content-driven and uses `SiteChrome`, `PageBanner`, `NewsletterBand`, CTA/footer primitives, typed content modules, and local files under `public/assets/`.

## Available Cultural Assets

- `hadzabe.jpg`: genuine Hadzabe portrait photography deliberately unused by the About team grid and reserved as potentially honest cultural-page media.
- `image-69.jpg`: Maasai men performing the adumu jumping dance.
- `maasai-2-at-ngorongoro.jpg`: Maasai guide with visitors at a Ngorongoro viewpoint.
- These are candidates only; final selection must reconcile against the cultural source page and asset manifest.

## Framework Guidance

- Next.js 16 App Router nested routes use `src/app/<segment>/page.tsx`.
- Local images can be served from `public/`; explicit dimensions or `fill` preserve layout stability.
- Static route metadata should be exported through a typed `Metadata` object from the server page.

## Open Questions

- Exact section inventory and copy on the live/source cultural page.
- Whether the desired result is a faithful source-page reconstruction in the current design system or a more editorial recomposition.
- Which source images belong to each section and which interactive behavior exists at each breakpoint.

## Locked Design Direction

- The user explicitly requires the current standard design, not the old WordPress/Elementor design.
- Reuse the implemented site's exact chrome, typography, palette tokens, breakpoints, spacing rules, contrast rules, and shared section components.
- `old/` may supply original Terra photography and topic evidence only. Its templates, CSS geometry, typography, and stale screenshots must not influence the shipped layout.
- This selects the editorial-journey direction because it composes existing `PageBanner`, `MediaTextSection`, `CtaBand`, `NewsletterBand`, and `SiteChrome` patterns without introducing a competing visual system.

## Current Interface Fit

- `PageBannerContent`, `StatementContent`, and `MediaTextContent` already cover the proposed banner, introduction, alternating chapters, and principles block. A page-specific presentational component is not justified.
- `CtaLink.opensEnquiry` lets the cultural CTA invoke the existing `EnquiryModal`; it should be used instead of adding another link to the still-unbuilt `/contacts/` route.
- Shared header, newsletter, footer, contact, copyright, and enquiry content should continue to come from the existing site-wide content exports, preserving byte-for-byte behavior across routes.
- Existing route gates deliberately pin `/cultural/` as not built. Their known-missing sets must be changed only after the new trailing-slash route is proven to resolve.

## Concurrent State Observation

- A later read of `src/content/home.ts` showed the shared chrome exports already moved to `src/content/site.ts`, although the initial file inventory did not list that file and the initial status did not report a `home.ts` change.
- This may be concurrent user/generated work. It must be inspected and adopted as current state rather than overwritten or duplicated.
- `CtaLink.opensEnquiry` and the existing aggregate section types mean the cultural content module can remain page-specific while importing shared site data directly from `site.ts` if that refactor is complete.
- Git inspection confirmed a coherent, uncommitted FAQ Phase 12/13 batch: `site.ts`, `faqs.ts`, `FaqAccordion`, `AnswerBody`, FAQ verifier scripts, shared-type additions, banner subtitle support, and the Phase 4 gate update.
- Cultural work will consume `site.ts` but avoid editing those concurrent FAQ files. No `CulturalPageContent` addition is needed in the shared types file; existing section types can type individual cultural exports.
- The only existing route gate found to pin `/cultural/` as missing is `scripts/verify-phase9.mjs`.
- `PageBanner` preloads its image, exposes the provided alt text, and uses a fixed slate/60 scrim. The cultural banner image must pass a fresh derivation at that existing opacity or the asset choice/design must change.
- The cultural CTA can open the shared modal through `CtaLink.opensEnquiry` without changing `CtaBand` or `SiteChrome`.
- Measured candidate dimensions: `maasai-at-ngorongoro.jpg` 1399x930, `maasai-2-at-ngorongoro.jpg` 1191x784, `hadzabe.jpg` 1447x962, `image-69.jpg` 1521x1013.
- The Ngorongoro banner candidate's derived slate-scrim floor is 0.54 for the 12px white nav labels (0.36 for the large `h1`). The current `PageBanner` ships 0.60, so the image is safe without changing the shared component.
- Baseline after the concurrent FAQ Phase 12/13 work: `npm run build` and `npm run lint` both pass. The static route table still contains only `/`, `/components`, `/foundation`, and `/terra-tanganyika`; `/cultural/` is genuinely absent.

## Live Discovery

- Search indexing still exposes the current Terra homepage, About, FAQ, Zanzibar, and trekking pages, confirming the source site is live and the shared footer/CTA copy remains current.
- The `/cultural/` route did not appear as its own indexed result, and opening the home result returned a redirect-only browser record. Search snippets therefore cannot establish the cultural page's section inventory or images.
- Direct DOM/CSS capture is required. The repository's existing reconnaissance and extraction scripts are the authoritative workflow for that evidence.
- A sandboxed direct download failed at DNS resolution, and the elevated retry was interrupted. The user directed the next research pass to `old/`.

## Local WordPress Archive

- `old/` contains WordPress core/plugins, generated Elementor assets, media uploads, and backup-plugin directories, but the broad search found no Terra cultural page copy or obvious SQL/SQLite/WXR export.
- The lack of database content matches the approved homepage spec's warning: `old/` is reliable for palette, generated CSS, and media, not automatically for page text.
- Cultural media in `old/wp-content/uploads/2024/09/` is broader than the current public subset: `Hadzabe.jpg`, `hadzabe-1.jpg`, `hadzabe-eyasi-1024x557-1.jpg`, `Maasai-in-Zanzibar.jpg`, `maasai-at-ngorongoro.jpg`, and `maasai-2-at-ngorongoro.jpg` plus derivatives.
- Generated page-specific Elementor CSS may still reveal the cultural page's post ID, background images, visibility rules, and rough structure even without the database.
- The surviving generated CSS contains only post IDs `24`, `59`, `80`, `96`, `799`, `803`, `826`, `831`, and popup `842`; none references the Hadzabe/Maasai cultural files or contains cultural naming.
- The backup directories contain logs and access stubs but no actual backup archives or database payload.
- Four Elementor screenshots survive for post IDs `63`, `100`, `787`, and `789`; these are the only remaining candidates for a full-page visual reference in `old/`.
- Visual inspection ruled out all four screenshots: `63`/`100` are stale insurance-template header/footer captures, while `787`/`789` are incomplete article archive drafts. None provides cultural-page composition or copy.
- The local archive can support honest image selection, but it cannot recover the cultural page's section order or wording. That missing source must remain explicit in the design rather than being disguised as a faithful reconstruction.

## Cultural Photo Inspection

- `maasai-at-ngorongoro.jpg` is the strongest hero candidate: a single Maasai guide overlooking the Ngorongoro landscape, with generous sky/negative space for restrained overlaid title treatment.
- `maasai-2-at-ngorongoro.jpg` is the strongest participation image: a Maasai guide and two visitors looking over the highlands. It communicates guided exchange rather than a decontextualized portrait.
- `Hadzabe.jpg` is a sharp, high-resolution close-up of a Hadzabe man smoking from a carved pipe. It is visually strong but intimate and should be used with clear context, not as generic decoration.
- `hadzabe-1.jpg` and `hadzabe-eyasi-1024x557-1.jpg` show Hadzabe groups but are lower-resolution documentary images; they suit smaller editorial placements rather than full-bleed crops.
- `Maasai-in-Zanzibar.jpg` is high-resolution but highly posed against a beach and less aligned with the local Ngorongoro/Lake Eyasi narrative.
- A responsible layout should describe specific encounters and places, avoid presenting people as visual spectacle, and pair each image with concrete context.

## Implementation And Verification

- The assembled route uses only current shared primitives: `SiteChrome`, `PageBanner`, `StatementSection`, alternating `MediaTextSection` blocks, the existing feature-card treatment, `CtaBand`, newsletter, footer, and copyright bar. No legacy Elementor layout or cultural-only presentational component was introduced.
- The production build exports `/cultural/`; its dedicated browser contract passes 35/35 checks. The affected route-availability gate passes 32/32 and the shared About/CTA regression gate passes 69/69.
- The first contract run exposed two distinct issues. `MediaTextSection` deliberately centers unequal desktop columns, so the gate now verifies center alignment rather than top alignment. `CtaBand`'s optional gold eyebrow fell below AA over a translucent photographic scrim, so shared CTA eyebrows now use white and remain inside the existing over-media probe.
- Desktop and mobile full-page review show consistent hierarchy, spacing, alternation, feature treatment, CTA, newsletter, and footer with no incoherent overlap or horizontal overflow.
- The initial mobile full-page capture did not scroll before capture, so the below-fold Hadzabe lazy image was blank in the artifact. The browser contract had already confirmed the image decodes after scrolling; the final visual capture must perform a real scroll pass before review.
- A scroll-loaded 390px capture, inspected in full-scale slices, confirms the final banner crop keeps the Maasai guide in frame, the introduction hints the following chapter, both editorial images load with stable crops, headings wrap cleanly, and no text or controls collide.
- The lower mobile slices confirm all three principles remain scannable in one column, the white CTA eyebrow clears contrast while the photograph remains readable, the CTA/newsletter controls fit at 390px, and footer content transitions without overlap.

## Assembled-Page Arrangement Review (2026-08-21, user screenshot)

Source: `screencapture-localhost-3000-cultural-2026-08-21-23_40_00 (1).png`,
1912x4968, dev-mode full-page capture at ~1912px viewport. The recurring dark
circle at the left edge is the Next dev-tools badge repeated per capture frame,
not a page element.

### Measured section bands (gutter sampling, x=5)

| Band | y range | height | ground |
|---|---|---:|---|
| PageBanner | 0-410 | 411 | photo + slate/60 |
| Introduction (Statement) | 411-798 content | 388 | `bg-paper` #F1F1F1 |
| Ngorongoro (MediaText) | 1011-1593 | 583 | `bg-paper` |
| Lake Eyasi (MediaText) | 1825-2384 | 560 | `bg-paper` |
| Principles (MediaText) | 2624-3197 | 574 | `bg-paper` |
| CtaBand | 3318-~3690 | ~372 | photo |
| NewsletterBand | ~3690-4434 | ~745 | photo |
| Footer | 4435-4885 | 451 | `bg-slate` |
| Copyright | 4886-4967 | 82 | `bg-brown-deep` |

Inter-section gaps inside the paper field: 212 / 231 / 239 px. Field top pad 124,
bottom pad 120 — i.e. the field's outer padding is about half its internal
rhythm, so the intro reads as crowded against the banner.

### Measured horizontal geometry

Container spans x 411-1500 (~1090px usable, centred) at this viewport.

- intro body block: 920px wide, centred (`max-w-[65ch]`)
- Ngorongoro: image 412-921 (510w), copy 989-1479 (491w), gutter 68
- Lake Eyasi: copy 411-913 (503w), image 990-1499 (510w) — alternation correct
- Principles: heading 830w; cards in **two** columns 509 + 518, full container

### Findings

1. **Four consecutive `bg-paper` sections form one unbroken 2,907px slab** —
   59% of the page height with zero ground change. Both `StatementSection` and
   `MediaTextSection` hard-code `bg-paper`. The rest of the site never runs more
   than two paper sections consecutively: home alternates paper/white/white/
   paper/paper/photo, About breaks its run with `VisionMission` (`bg-brown-deep`
   + photo). `bg-white` is an established ground in the vocabulary
   (`ExperienceCarousel`, `ItineraryCarousel`) that this page never uses.

2. **Only two section shapes carry the whole editorial body** — one centred
   statement then three near-identical 50/50 split blocks. Home uses seven
   distinct shapes, About six. The page's monotony is structural, not stylistic.

3. **Principles renders 3 cards in a 2-column grid, leaving an orphan hole**
   bottom-right. Cause: `principles` uses the default `layout: 'split'` with no
   image, so `image && 'tablet:grid-cols-2'` collapses the section grid to one
   column while the card list keeps `phone:grid-cols-2`. The component already
   documents the intended path — `layout: 'stacked'` promotes cards to
   `tablet:grid-cols-3`. One-line content fix.

4. **Ngorongoro heading wraps to three lines with a script orphan** —
   "See the highlands / through *local* / *knowledge*" in a 491px column. The
   script face's line box makes the ragged wrap read as unintentional. The serif
   run is 25 characters against Lake Eyasi's 12.

5. **Copy is thin for the space it occupies.** ~200 words of body across 2,907px
   of editorial field: one intro paragraph, then 2 short paragraphs per chapter.
   The fixed `tablet:h-[560px]` figure against a short copy column leaves the
   text column visibly under-filled at desktop widths. No named experiences,
   durations, seasons, or practicalities appear anywhere on the page.

6. **CtaBand photograph is cropped through the subjects' necks** — the band
   shows a row of Maasai men with heads out of frame. Against the page's own
   stated "avoid presenting people as visual spectacle" principle this crop is
   the weakest editorial choice on the page. Source is `images.dance`
   (`image-69.jpg`, adumu dance, 1521x1013) rendered in a short band.

7. **NewsletterBand heading wraps to three lines over an aircraft photograph** —
   thematically discordant directly under a cultural CTA, but it is shared
   chrome and identical on every page, so changing it is a site-wide decision,
   not a cultural-page one.

8. **Banner carries no subtitle** although `PageBanner` gained optional subtitle
   support in FAQs Phase 12. At 411px it is the shortest band on the page and
   sits directly against the crowded 124px intro pad.

## CTA Reframe Derivation (Phase 6)

- Focal point **15%** keeps every head in frame. Checked at three band aspects:
  1440/520 (shows source rows 70–619 of 1013), the captured 1912×372 band, and a
  2560×372 worst case where the window narrows to 221 source rows. The jumping
  dancer's head sits at source y≈110–200 and the back row's faces at y≈220–320;
  all clear at 15%. At 20% the jumper's head touches the top edge, at 25% it is
  cut, and at the shipped 50% the whole row is decapitated.
- **The reframe does not cost a scrim change.** `derive-scrim.mjs` gained a
  `focal` option (default 0.5, the browser default and what every other band
  carries) and a paired cultural entry plus its centre-crop control:

  | crop | alpha needed (12px white eyebrow, p5) |
  |---|---|
  | reframed, focal 0.15 | **0.40** |
  | shipped centre crop (control) | 0.37 |

  Moving the window into the pale sky costs 3 points of alpha. `CtaBand` ships
  **0.72**, so both crops clear it with a wide margin — the reframe is an
  editorial change with no contrast consequence. Worth having measured rather
  than assumed: the upper third of this file is blown-out sky over a hazy crater
  wall, which is exactly the ground that broke the hero in Phase 5.

## User Review Of The Assembled Page (2026-08-21)

The user's own read, which governs where it differs from mine:

- **Section order is settled and stays.** Hero → introduction → experience →
  experience → how-we-travel → CTA → newsletter → footer. Rated 9/10. The
  principles block must NOT move ahead of the experiences: the page's job is
  "show me → explain it → convince me → let me enquire".
- **The alternating image side is working** and should be kept.
- **The CTA's position before the newsletter is correct** and should be kept.
- **Primary complaint is vertical space**, not structure: gaps after the intro,
  between the two experiences, and before "How We Travel" are excessive. Asked
  for a **20–30% reduction**. Measured today: 212 / 231 / 239px, driven by
  `py-16 tablet:py-24` on both shared section components. A 25% cut on the
  desktop step (96px → 72px) lands the gaps near 160–180px.
- **Possible third experience** — Datoga, a village/community visit, or a
  coffee/farm experience — to make the section feel complete. Requires copy and
  a photograph that do not exist in the repo; `old/` holds no Datoga or
  coffee/farm imagery. Blocked on the user.
- Scores: order 9, rhythm 8, storytelling 9, conversion 8.5, whitespace 7.5,
  overall 8.5. Explicitly does not want a heavy redesign.
