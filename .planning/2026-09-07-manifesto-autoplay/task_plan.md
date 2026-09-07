# Manifesto automatic transitions

Scope: add automatic animated transitions to the existing four manifesto photographs, including the user's replacement Kilimanjaro image. The user has requested implementation; routine motion choices proceed within that authorization.

Design: retain Natron as the initial scene and existing hover/click/keyboard selection. Cycle in document order every 6 seconds with an 800ms opacity crossfade using the existing strong ease-out. Update photograph, caption and selected line together after image decoding. Pause on interaction, offscreen, hidden document, explicit pause and reduced motion. A small Pause slideshow / Play slideshow button provides persistent control. No new dependencies, no unrelated changes or deployment.

- [x] Inspect existing implementation and motion guidance; snapshot component.
- [x] Verify the missing autoplay behavior with a focused browser check.
- [x] Implement scheduling, pause/play control and animated crossfades.
- [x] Verify desktop/mobile cycling, manual interruption, pause/resume, offscreen and reduced-motion behavior; inspect screenshots.
- [x] Run Astro checks and production build; review scoped diff.

Verification uses the existing Playwright installation and real browser interactions. Task notes and artifacts stay here.

Environment: Chromium's sandbox socket was denied in the workspace sandbox. The same local browser check was rerun with escalation. The baseline then failed for the expected reason: Natron stayed selected after 6.8 seconds.

Complete: final Astro check passed with zero diagnostics, production build passed (13 pages, 117 image variants), and browser checks passed on desktop and mobile. Scoped source review shows changes only to slideshow scheduling, playback control and the fade duration. No commit or deployment requested.

## Follow-up: autoplay appears stopped on localhost:3000

- [x] Reproduce with the mouse resting over the visible photograph, using real six-second waits.
- [x] Remove the section-wide hover pause. Hover can still select a photograph; the normal six-second dwell resumes automatically even if the pointer stays in place.
- [x] Rerun the exact real-time reproduction and the broader desktop/mobile checks.
- [x] Run fresh type checking and build.

The initial test moved the mouse outside the section before waiting, so it missed this everyday viewing condition. Future checks leave the pointer over the photograph, scene text, and Play control.

Follow-up complete: fresh real-time browser check shows Natron → Mahale while the pointer rests on the image, then Ruaha after moving it away. Full desktop/mobile checks passed with zero page errors. Astro check passed with zero diagnostics and production build passed (13 pages).
