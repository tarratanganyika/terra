# Findings
- Root AGENTS.md is empty. Astro 6 with plain scoped CSS and Playwright browser audit.
- Homepage has six handwritten journeys, each href="#plan". Published catalogue has 90 actual routes with differing titles/durations.
- Catalogue has five regional filters plus All; filters do not read or write URLs.
- Mountains shortcut selects a missing `mountains` option, so cannot match journeys correctly.
- Region controls use tab semantics without panels or keyboard tab behavior; use a named button group and aria-pressed instead.
- Mobile filter sheet needs keyboard focus handling. Prefer native dialog and responsive controls.
- Existing site audit expects one Coast homepage card; update to the actual chosen catalogue mix.
- Visual inspection exposed missing Astro scope attributes on images returned through Photo: local `.shortcut-image`/`.jcard-image` CSS did not match their rendered images. Confirmed against generated HTML and CSS; use parent-scoped `:global()` selectors for these nested images.
