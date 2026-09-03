# Findings: Full-width editorial content

- The supplied 1545px-wide reference uses about 22px of horizontal inset,
  roughly 1.4% of the viewport, for both the text block and the image.
- The desired composition is left-aligned and nearly full bleed; it is not a
  centered narrow reading column.
- The repository has extensive pre-existing modified and untracked work. This
  task must make only tightly scoped changes after identifying the responsible
  page and width rule.
- The pictured content is rendered by `ManifestoSection` on the homepage.
- Its text and image both consume `HOME_WIDE_CONTAINER`; the image then adds a
  desktop-only `w-[90%]`, making it narrower than the shared frame by design.
- The reference instead aligns the eyebrow, heading, inline place list, and
  photograph to the same approximately 22px desktop inset.
- Existing verification scripts already collect exact gutter and width metrics,
  so the regression can be expressed as a rendered-layout assertion rather
  than a source-string check.
- `HOME_WIDE_CONTAINER` is currently `mx-auto w-[90%] max-w-[1440px]`.
  At 1440px this yields 72px gutters and 1296px content; the supplied reference
  shows a much smaller inset.
- The existing Phase 10 gate explicitly locks the old 90%/1440px shared frame,
  including the manifesto. A scoped change must update or add the assertion that
  expresses the newly requested manifesto geometry, rather than silently
  invalidating the old contract.
- The installed Next.js 16.2 documentation confirms that Tailwind utility
  classes are the project-supported styling mechanism and that `next/image`
  intrinsic dimensions preserve aspect ratio while CSS controls rendered size.
- User clarification: widen only the manifesto section. Do not change
  `HOME_WIDE_CONTAINER`, because it intentionally controls multiple homepage
  sections.
- The current `max-w-[68ch]` on the examples list is a direct cause of its
  three-line desktop layout. The requested behavior requires removing that
  readable-measure cap at desktop while retaining normal wrapping below the
  fitting breakpoint.
- Browser measurement with the real loaded font found an unwrapped width of
  1771px at 1241–1545px viewports and 1885.9px at the 1800px wide type step.
  A near-full-width frame alone therefore cannot satisfy the one-line request.
- The existing five separators spend 120px total at ordinary desktop size
  because each has `before:px-3`. A desktop fluid font near 1vw, capped at the
  current 18px body size, plus tighter fluid separator padding fits the complete
  line from the 1241px desktop breakpoint through 1800px without changing copy.
- The 1241px acceptance criterion is met by three rules acting together, and
  none of them is sufficient alone: the `nav`-and-up frame, dropping the 68ch
  cap with `whitespace-nowrap`, and `clamp(0.75rem,1vw,1.125rem)` on the run
  with `clamp(0.25rem,0.4vw,0.5rem)` on the separators.
- Measured result: the run fits its frame to the pixel — 1201px in 1201px at
  1241, 1400 in 1400 at 1440, 1760 in 1760 at 1800.
- **The design is copy-tuned, and that is a property to carry forward.** No CSS
  length shrinks to fit an unknown string, so the clamp only guarantees one line
  for the exact six phrases in `home.ts`. `/components/homepage` proved it by
  overflowing the document 469px at 1440 with its deliberately longer fixture
  copy. `nav:overflow-x-auto` bounds the failure to that element instead of the
  page. Any future edit to the six phrases must re-run
  `scripts/verify-manifesto-width.mjs`.
- The photograph's narrow-screen treatment changes at `--breakpoint-tablet`
  (769), not at `--breakpoint-nav` (1241): edge to edge below 769, shared frame
  from 769 to 1240, manifesto frame from 1241. A gate asserting "edge to edge"
  for the whole sub-1241 band would be wrong across 769–1240.
- `verify-phase10-wide-container` remains 92/92 after the change because the
  three manifesto rows moved to a new expectation rather than being removed. The
  other eight rows are what now prove the rest of the page did not widen.
