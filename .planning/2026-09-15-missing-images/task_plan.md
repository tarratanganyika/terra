# Fill missing website photographs

## Goal and design
Source real internet photographs for the existing empty frames, preserving the established layout and matching the named location. Each placement needs a different photograph not already used on the site (user clarification). Store sources under src/assets/images, use Photo for responsive output, and add source/photographer/licence attribution to the existing credits page. The user's request authorizes sourcing and placing these assets.

## Tasks
- [x] Inspect project, current changes, existing design briefs and attribution pattern.
- [x] Research and visually inspect correctly identified reusable photographs for all 17 empty placements (16 distinct briefs).
- [x] Download selected images, wire frames and itinerary records, and record source credits.
- [x] Run Astro checks/build and browser inspection at desktop and phone widths.
- [x] Report placements and any verified sourcing limitations.

## Errors
- Sandbox DNS blocked Commons access; escalated curl succeeds.
- functions.exec lacks URLSearchParams; construct encoded query parameters directly.
- Batch source queries were interrupted by user; inspect existing outputs and resume only missing queries.

## Final validation
- 17 new photographs; 136 existing assets checked for duplication.
- Astro check/build and both browser audits pass. Source map: sources.md.
- User approved illustrative wildlife imagery for Wami-Mbiki; caption identifies Mikumi.
- No remaining active image-needed briefs or rendered placeholders.

## Additional resolved errors
- Filling the final ascent zone made step.brief obsolete; removed the unreachable fallback.
- Chromium requires escalation because the sandbox blocks its launch.
- Duplicate CLI port flags caused Astro preview to use 4321; audited that actual port.
- First impala candidate used GFDL; selected a CC BY-SA photograph instead.
