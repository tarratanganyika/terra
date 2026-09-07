# Terra rebuild — completion and Astro cutover

## Objective
Finish the implemented 12-page Astro rebuild, verify responsive and shared behavior, and make Astro the root development/build/deployment toolchain. User explicitly authorized proceeding on 2026-09-05.

## Phases
1. Recover existing implementation and audit — complete.
2. Diagnose and fix three tablet overflow failures — complete.
3. Independently review shared code and resolve material issues — complete.
4. Promote Astro to root; preserve dirty Next.js source in a local archive; update deployment and README — complete.
5. Run type checking, production build, browser audit and deployment dry run — in progress.
6. Record results and any limitations — pending.

## Constraints
- Preserve pre-existing dirty work and supplied reference material.
- Continue on current feature branch terra-asilia-redesign.
- No live deployment or messages to third parties requested.
- Existing contact workflow creates an email draft; there is no submission backend.

## Errors
- Recovered browser report has 3px horizontal overflow at 768px on South, West and Coast pages; all 39 internal links passed.
