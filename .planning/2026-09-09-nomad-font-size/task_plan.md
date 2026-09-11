# Match Nomad font size

User direction: enlarge Terra typography to the Nomad reference scale across the site.

## Design and implementation

Keep the existing font families and plain CSS styling. Increase shared body copy to 20px, desktop section headings to 60px, and give compact titles/supporting text a proportionate increase. Use responsive heading sizes on narrow screens, while keeping body copy comfortably large. Replace smaller local heading overrides with the shared tokens where they undermine the scale. Preserve existing content and all concurrent workspace changes.

Alternatives considered: only increasing the root font size would also resize rem-based layout; increasing only headings would leave the main readability concern unresolved. Use role-based typography tokens instead.

- [x] Measure reference and current rendered text; snapshot changed source files.
- [x] Update global typography and inconsistent component/page overrides.
- [x] Inspect desktop/mobile rendering and repair clipping or overflow caused by enlarged text.
- [x] Run Astro check, production build, and appropriate browser verification.

## Errors

- Sandboxed local-preview curl failed to open a socket. Escalated retry succeeded (HTTP 200).

- Sandboxed Chromium launch failed; the approved escalation allowed the baseline and final browser checks to run.
- Live Nomad navigation produced no measurable heading nodes. Used the saved Nomad theme CSS: desktop h1 80px, h2 60px, h3 40px, body 20px.
