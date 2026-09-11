# Supplied pictures

## Goal
Integrate the six user-supplied JPEGs from `some picture/` into the existing site.

## Phases
1. Inspect the photographs and existing image pipeline — complete.
2. Record descriptive asset names and suitable placements — complete.
3. Copy the originals into the source image library and update existing photo slots — complete.
4. Run Astro checks/build and inspect desktop/mobile crops — complete.

## Decisions
- This is a content asset update using existing components, with no new layout or behavior.
- User was asked asynchronously for intended pages or confirmed locations. Default to general homepage safari sections when no location notes are supplied.
- Preserve originals, existing assets, and the user's current destination-page edits.
- Use Astro's existing responsive WebP pipeline; it already caps output at source dimensions.
- Describe visible subjects without assigning unconfirmed parks or rhino species.

## Errors
- Initial file discovery included nonexistent `public/images`, `src/data`, and `src/lib`; confirmed active paths are `src/assets/images` and `src/content`.
- Localhost probe initially failed because the sandbox does not allow sockets; repeated with the approved escalated curl command and received HTTP 200.
- Chromium launch was blocked by the sandbox; the same browser verification ran successfully with approved escalation.
