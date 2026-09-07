# Findings

- Root AGENTS.md is empty; the workspace contains a large pre-existing Astro migration. Only Manifesto.astro is in implementation scope.
- Existing component has four images, Natron initially active, decode-before-select handling, a revision counter and 500ms manual crossfades. There is no timer or pause control.
- Existing CSS disables transitions globally for reduced motion. Preserve that behavior and disable automatic cycling for that preference.
- CSS opacity transitions are sufficient for this marketing scene change: prevent jarring changes and indicate the currently selected scene. No animation library or per-frame JavaScript is needed.
- Previous task reports a dev server at port 3000; use an isolated production preview for final verification if shared builds interfere.

- Browser checks confirmed automatic looping and actual intermediate opacity. An initial test selector also matched the existing hero pause button; scoped it to the manifesto.
- Keyboard regression: programmatic/native focus after pointer use may not match :focus-visible until the next keyboard event, so focusin alone left keyboardFocused false. Enter activation now explicitly records keyboard interaction before selecting. The existing failing browser scenario covers this exact path.

- User confirmed the failure on localhost:3000. Real browser reproduction: Natron remained selected for 6.8 seconds with the pointer over the fully visible image, then changed to Mahale 6.8 seconds after moving the pointer away. Document was visible, reduced motion false, explicit pause false, and no JS errors. This isolates the section-wide hover pause as the cause.
- Removed that pause condition and its pointerenter/pointerleave handlers. Explicit pause, keyboard interaction, reduced motion and offscreen/hidden-page behavior remain. Regression coverage now expects autoplay while pointing at the photo, scene text, and Play button.
