# Cultural Page Work Plan

## Goal

Reconstruct and fix Terra Tanganyika's `/cultural/` page in the established Next.js/Asilia-derived design system, using source-grounded copy and photography and preserving the existing homepage, About, and FAQ work.

## Current Phase

**Complete.** Phases 1–9 done. The cultural gate passes **53/53**, all fifteen
prior phase gates pass, and `contrast-audit.mjs` passes 27 pairings. The
arrangement revision is shipped: grounds alternate, desktop section padding is
down 25% site-wide, the principles orphan is gone, the Ngorongoro heading sets
in two lines at both type steps, the banner carries a subtitle, and the CTA
photograph is reframed off centre.

## Phases

### Phase 1: Source reconnaissance and design clarification
- [x] Confirm existing route, research corpus, assets, and active-plan state.
- [x] Read the approved homepage design and current Next.js 16 page/image/metadata guidance.
- [x] Attempt live capture; document that no cultural page/database survives and use the local archive only for image evidence.
- [x] Present 2-3 implementation approaches and a recommended page design.
- [x] Obtain user approval; user requested the current standard design and will review the final assembled page.
- **Status:** complete

### Phase 2: Design spec and implementation plan
- [x] Write and self-review a cultural-page design spec.
- [x] User explicitly deferred review until the final assembled page; no intermediate spec pause.
- [x] Write a detailed TDD implementation plan.
- **Status:** complete

### Phase 3: Source extraction and failing verification
- [x] Reconcile local cultural assets into a page-specific research manifest without disturbing existing page corpora.
- [x] Create a verification gate that fails because the cultural route is absent.
- [x] Confirm the failure is for the intended missing behavior.
- **Status:** complete

### Phase 4: Content, assets, components, and assembly
- [x] Add typed source-grounded cultural content and copied local assets.
- [x] Confirm no new presentational component is required; correct the shared CTA eyebrow contrast edge case exposed by this page.
- [x] Assemble `src/app/cultural/page.tsx` from shared chrome and page content.
- [x] Confirm the known-missing route assertion deliberately removed `/cultural/` and passes.
- **Status:** complete

### Phase 5: Verification and visual QA
- [x] Make the cultural verification gate pass, then rerun prior gates.
- [x] Run lint and production build.
- [x] Start the dev server and inspect desktop/mobile with Playwright screenshots.
- [x] Verify responsive layout, interactions, link resolution, image loading, accessibility, and no third-party requests.
- **Status:** complete

### Phase 6: Derivation and gate extension (RED)
- [x] Derive the focal point for `image-69.jpg` in the CTA band's ~5.1:1 crop so
      the subjects' heads stay in frame — **15%**, verified at three band aspects
      up to a 2560px worst case.
- [x] Re-derive the CTA scrim with `derive-scrim.mjs` **for the new crop** — the
      shipped 72% was derived against the current centre crop, and a different
      crop is a different ground. `derive-scrim.mjs` gained a `focal` option and
      a cultural entry paired with its centre-crop control: the reframe needs
      **0.40** against the control's 0.37, and the component ships 0.72. No
      component change required.
- [x] Fix the vertical rhythm the user flagged — pinned by the gate at: cut the desktop section padding
      25% **site-wide** (`tablet:py-24` → `tablet:py-18`, 96px → 72px), bringing
      the 212/231/239px gaps to roughly 160–180px.
- [x] Draft the reflowed Ngorongoro heading split and the banner subtitle copy.
- [x] Extend `scripts/verify-cultural.mjs`: ground alternation by computed
      background per section, principles cards 3-across with no orphan cell at
      >=769px, banner subtitle present and inside the over-media contrast probe,
      CTA `object-position` at the derived value, Ngorongoro `h2` at most two
      rendered lines at 1440.
- [x] Confirm every new assertion fails, and fails for the intended reason.
- **Status:** complete

### Phase 7: Implementation
- [x] `ground` prop on `StatementSection` and `MediaTextSection`, defaulting to
      `paper` so home, About and FAQs render byte-identically.
- [x] `principles` switches to `layout: 'stacked'` — the path the component
      already documents — which promotes the cards to `tablet:grid-cols-3`.
- [x] Ngorongoro heading reflow; banner subtitle; CTA focal prop at 15%.
- [x] Tighter desktop section padding — `SECTION_PADDING` in `src/lib/section.ts`
      replaces nine literal copies of `py-16 tablet:py-24` across nine
      components; the desktop step drops to `tablet:py-18`.
- [x] `src/app/cultural/page.tsx` composes the approved alternation:
      intro paper → Ngorongoro white → Lake Eyasi paper → principles white.
- **Status:** complete

### Phase 8: Green and full regression
- [x] `verify-cultural.mjs` passes with the new assertions.
- [x] Re-run every prior gate (phases 1–15), `contrast-audit.mjs`, lint, build.
      `StatementSection` and `MediaTextSection` are shared with three other
      pages; a failure there is the mechanism working, not a surprise.
- **Status:** complete

### Phase 9: Visual QA
- [x] Fresh full-page captures at 1440 and 390 with a real scroll pass before
      capture (Phase 5 learned this the hard way with the lazy Hadzabe image).
- [x] Slice and inspect at full scale: confirm the slab is broken, the principles
      row reads as three, the CTA crop keeps faces, and nothing new collides.
- **Status:** complete

## Decisions

| Decision | Rationale |
|---|---|
| Keep cultural work in `.planning/cultural/` | The root plan is an unfinished FAQ plan; overwriting it would destroy recoverable work. |
| Treat live/source content as evidence, not an invitation to clone Elementor | Existing project policy rebuilds Terra content through the approved Asilia-derived system. |
| Reuse current shared chrome and page primitives first | This is the next page in one site, not a standalone visual redesign. |
| Ship only in the current established app design | User explicitly rejected using the legacy WordPress/Elementor design; `old/` is evidence for local assets/content themes only. |
| Break the paper slab rather than leave it (user, 2026-08-21) | Four consecutive `bg-paper` sections make one 2,907px flat field — 59% of the page. No other page on the site runs more than two. |
| `ground` is a **prop**, not a content field | `imageSide` and `layout` live in content, so this cuts against precedent. Two reasons override it: ground is a property of the page's *sequence* (reorder the sections and the alternation must change), which makes it the same kind of thing as `id`, already a prop; and `src/types/content.ts` is open in concurrent FAQ work, so not editing it avoids a collision. |
| Reframe the CTA crop rather than swap the image (user, 2026-08-21) | The adumu photograph is the right subject; only the crop is wrong. Reframing keeps the derivation work to one scrim re-run instead of a fresh asset selection. |
| Section order is not up for revision (user, 2026-08-21) | The user rated the order 9/10 and named the hierarchy it serves — show me → explain it → convince me → let me enquire. "How We Travel" stays after the experiences; the CTA stays before the newsletter. |
| Tighten spacing rather than add sections to fill it (user, 2026-08-21) | The user's primary complaint is excessive vertical space, not thin structure. Gaps come down 20–30% before anything else is considered. |
| Spacing tightens site-wide, not on cultural alone (user, 2026-08-21) | Home, About and FAQs carry the identical 96px padding. A cultural-only `density` prop would buy green gates elsewhere at the price of one page drifting from the system, and would force the same decision again on the next page. |
| No third cultural experience for now (user, 2026-08-21) | It needs copy and a photograph that do not exist in the repo, and adding a section to fill space that is about to be removed solves the problem twice. Revisit when real copy and a photo exist. |
| Copy expansion deferred | Finding 5 (~200 words across 2,907px) is real but is the user's copy to write, not the build's. Recorded, not actioned. |

## Errors Encountered

| Error | Attempt | Resolution |
|---|---:|---|
| Session catch-up produced no report | 1 | Treated as no unsynced context and confirmed state through git/planning inspection. |
| Browser tool rejected a direct open of `https://terratanganyikasafaris.com/cultural/` as unsafe | 1 | Switch to indexed search discovery, then use the repository's established reconnaissance script if needed. |
| Sandboxed `curl` could not resolve the source host; escalation request was interrupted | 1 | User directed research to the local `old/` WordPress tree instead. |
| Visual companion launcher returned permission denied when executed directly | 1 | Invoke the existing script through `sh` rather than changing file permissions. |
| Visual companion launcher uses Bash syntax and failed under POSIX `sh` (`[[: not found`) | 2 | Invoke it explicitly with `bash`; do not repeat the incompatible interpreter. |
| Spec initially described the banner image as decorative, contradicting `PageBanner`'s documented informative-image behavior | 1 | Corrected the spec before planning; banner alt text remains exposed and verified. |
| Cultural browser gate could not bind `127.0.0.1:3121` in the sandbox | 1 | Reran with approved local-port escalation; do not treat the environment error as a test RED. |
| Escalated gate refused a stale `out/` because concurrent FAQ source changed after the baseline build | 1 | Rebuild the current tree, then rerun; the gate's staleness protection is working as designed. |
| Rebuild reported another `next build` already running | 1 | Do not remove its lock or terminate an unknown process; wait for the concurrent build to finish, then retry once. |
| Freshness gate rejected three successive exports as FAQ files changed immediately after each build | 3 | Confirmed an active concurrent writer; stop racing builds and wait for a longer stable-source window before the next RED attempt. |
| Concurrent FAQ writer remained active through the longer settle window | 1 | Make the cultural gate fail fast on the absent route source for RED; retain the complete server/browser suite for the later GREEN run. |
| Route-assembly build encountered the concurrent Next build lock | 1 | Preserve the unknown build; wait for its lock to clear before GREEN verification. |
| Concurrent build and FAQ writer remained active after the wait | 2 | Build a consistent `/tmp` snapshot of the current workspace, excluding generated/dependency/archive state, so GREEN verification has a stable subject without touching the active build. |
| Turbopack rejected the `/tmp` snapshot because its `node_modules` symlink pointed outside the project root | 1 | Returned to the workspace after the concurrent lock cleared; the real workspace then built cleanly. |
| First assembled cultural gate passed 33/35 | 1 | Traced failures separately: corrected the gate's top-alignment assumption to the component's center alignment, and fixed the real CTA eyebrow contrast defect at the shared component. |
| Port 3000 was already serving this workspace; port 3001 rejected a second Next dev process | 1 | Reused the healthy server already running at `http://localhost:3000` instead of terminating or duplicating it. |

## Notes

- Do not discard or rewrite the current uncommitted FAQ extraction work.
- The Next.js version is 16.2.12; read bundled docs before code changes.
- No implementation begins until the cultural-page design is approved.
