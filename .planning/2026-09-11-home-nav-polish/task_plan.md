# Homepage and navigation polish

## Direction
Continue the existing homepage motion work in the current workspace. Preserve photography, typography, content and other in-progress page edits. Use the established CSS tokens and native dialog. No added dependencies.

The design stays editorial: quieter photo reveals, balanced mobile heading and card spacing, a consistently aligned masthead, and a menu that enters from its anchored edge. Keep the menu fully usable on short landscape screens. Motion provides spatial continuity and content hierarchy; reveal once, respect reduced motion, and keep keyboard interactions immediate.

## Tasks
- [x] Inspect current browser output at phone, tablet, desktop and short landscape sizes.
- [x] Refine homepage responsive composition and reveal targets.
- [x] Polish navigation layout, active states, drawer motion and close/focus lifecycle.
- [x] Verify responsive layout, pointer/keyboard menu behavior, reduced motion, no-JS readability, homepage playback and enquiry handoff.
- [x] Run Astro check/build, inspect screenshots and record results.

## Result
Complete. Production preview is running on port 3000. Changes are uncommitted in the existing workspace. Browser verification used Chromium; physical devices and other browser engines were not tested.

## Validation
Use real Playwright browser interactions and responsive measurements, with regression assertions for demonstrated navigation failures. Extend existing homepage checks where appropriate. Keep screenshots and reports in this directory.
