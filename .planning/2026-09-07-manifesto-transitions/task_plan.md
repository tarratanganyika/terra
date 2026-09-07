# Manifesto image transitions

Goal: bring the three images supplied in `assets/` into the homepage manifesto, alongside the existing Lake Natron flamingo photograph, with responsive transitions.

Architecture: extract the existing manifesto into `src/components/Manifesto.astro`, preserving its typography, shell and closing copy. Use Astro image optimization on the supplied assets. Keep the interaction and scoped CSS in that component, without additional dependencies.

- [x] Read current Astro implementation, project instructions, recent planning and asset contents. Root AGENTS.md is empty. Preserve the large pre-existing dirty Astro migration in place.
- [x] Snapshot current homepage and Photo component for a scoped comparison.
- [x] Settle the interaction; proceeded with the stated default of line selection after allowing time for the optional question. Keep Natron as the starting image.
- [x] Implement the four-image sequence with matching captions, selected states, image readiness handling and reduced-motion behavior.
- [x] Verify real desktop, keyboard and emulated touch interactions, rapid changes, image availability, stable bounds, mobile crop, reduced motion and no-JS fallback in Chromium.
- [x] Run `npm run check` and the production build with task-local output/cache directories; document results and inspect final changes.

Motion purpose: prevent jarring changes as visitors explore the manifesto. Marketing interaction; CSS opacity crossfades using a strong ease-out. No new library. Keyboard changes should be immediate and reduced-motion preferences respected.

Scope: homepage manifesto only; the rest of the Astro rebuild remains as found. No commit or deployment requested.

Errors: sandbox denied the local HTTP socket. Repeated the read-only check with escalation; existing preview returned 200.

Chromium launch also required escalation after the sandbox denied its socket. The same scoped browser verification is now running outside the sandbox.

First browser pass was interrupted by a concurrent homepage edit/HMR reset; it passed mobile and tablet before this reset. Original production build lost a temporary manifest, consistent with shared output being cleared by concurrent work. Using `/tmp` for separate output then failed with EXDEV when Astro renamed generated assets across filesystem boundaries. Use a task-local build config and output/cache directories on the same filesystem instead.

Final status: complete. Type check passed with zero diagnostics. Isolated production build passed (13 pages, 116 optimized image variants). Final production browser pass on port 4321 passed all checks. Preview initially used Astro's default 4321 after duplicate CLI port flags, so the attempted 3011 connection was refused; verified against the actual listening port.
