# Landing page motion

## Goal and design
Animate the landing page across phone, tablet and desktop while preserving its editorial layout and existing photography crossfades. Work in the current clean checkout and leave changes uncommitted.

Use CSS transform/opacity with the existing image-fade tokens and one added shared ease-out token. Hero copy enters over 600ms with 60ms staggering. Content reveals once over 600ms with 20px travel (450ms/12px on small screens). A single IntersectionObserver enhances explicitly marked content; default HTML stays visible without JavaScript. Focus, hash navigation, reduced motion and printing expose content immediately. No dependencies or scroll interception.

The existing automatic journey row stays, with time-based speed, visible-card recycling and pause controls. Stop work offscreen, in background tabs, during hover/focus, on touch and after manual scrolling/filtering. Preserve native horizontal scrolling. Hero and experience autoplay also stop offscreen/in background tabs; add experience playback control and decode photographs before changing them.

## Tasks
- [x] Inspect landing page, shared styles, manifesto and previous verification patterns.
- [x] Add reusable reveal script/styles and explicit landing/manifesto reveal targets.
- [x] Refine landing autoplay, controls and pointer/reduced-motion behavior.
- [x] Run Astro check/build and focused browser verification at 320/390/768/1440/1800; exercise reveal lifecycle, anchor/focus, filters, autoplay pause, reduced motion, no-JS and print.
- [x] Review screenshots and diff, then record evidence.

## File boundaries
- src/scripts/reveal.ts: progressive enhancement and reveal lifecycle.
- src/styles/reveal.css: reveal transitions, responsive distances and accessibility overrides.
- src/styles/global.css: extend existing motion token definitions only.
- src/pages/index.astro: landing reveal targets, autoplay lifecycle and local interaction styling.
- src/components/Manifesto.astro: mark existing editorial blocks for reveals.
- .planning/2026-09-11-landing-motion/: browser audit, evidence and progress.

## Validation
Use a focused Playwright script to verify actual browser behavior, rather than unit tests mirroring CSS. Check one-time reveal completion, no layout overflow, keyboard target visibility, reduced-motion changes, no-JS readability, correct filtered looping and autoplay suspension. Check build and Astro types. Keep source edits scoped to landing behavior.

## Errors
- Initial discovery produced truncated combined output; narrowed subsequent reads.
- Initial source patch rejected an incomplete context line atomically; reapplied with exact markup, no partial edits.
- Chromium cannot launch in the sandbox; escalated browser check succeeded.
- Sandbox denied local HTTP sockets; start the development server through its approved command and run browser verification with escalation if required.
