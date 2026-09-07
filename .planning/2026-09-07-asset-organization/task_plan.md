# Repair restored assets and organize web files

User requested repairing the page after restoring deleted assets and organizing all web assets. Work in the current dirty Astro workspace and preserve unrelated migration work. No deployment or commit requested.

## Plan
- [x] Reproduce failure, inventory every active asset and reference, and verify restored files.
- [x] Move photographs into categorized `src/assets/images/` folders; use stable, descriptive paths in Photo and Manifesto.
- [x] Organize unchanged public files under `public/assets/` by purpose; consolidate redundant public photograph copies while preserving originals locally.
- [x] Document the asset convention, update affected tooling, run Astro check/build and the browser audit including all manifesto scenes and static resources.

## Diagnosis
- `npm run build` fails: Could not resolve `../../assets/image.png` from `src/components/Manifesto.astro`.
- Ranked hypotheses: (1) restored filenames changed, predicting the three imports have no matching file; (2) additional images were lost, predicting Photo references absent from src/assets; (3) cached dev output still references old files, predicting clean build works once actual file paths match.
- The first hypothesis is supported by directory inspection: restored files are `snow on Kilimanjaro.png`, `chimpanzee in mahale.png`, and `wild in ruaha.png`.

## Verification
Use the failed production build as the reproduction. Extend the existing browser audit only where needed to check all slideshow scenes and public resources. No implementation-mirroring unit tests needed for path moves.

Completed: Astro check has zero diagnostics; production build generates 13 pages and 117 responsive images. Final browser audit passes all 12 main routes at 390/768/1440px, all four Manifesto scenes at each width, 35 internal links/anchors, 3 fonts, favicon and social preview, with zero failures. Custom 404 and shared navigation/enquiry/FAQ interactions pass. Existing localhost:3000 returns 200 with repaired paths. SHA-256 checks verify all 80 moves; generated HTML references 127 existing local assets. Independent code review found no issues. No commit or deployment performed.

## Errors
- Initial build failed on the missing Manifesto import, as expected.
- Chromium launch was blocked by the workspace sandbox; reran browser audit with escalation.
- First browser audit reached desktop interaction checks, then failed on a stale expectation of 8 primary links. Before/after source confirms the existing navigation intentionally has 7 links. Updated the assertion without changing navigation, and ensured fatal assertions appear in the saved report.
- Localhost:3000 HTTP probe was blocked by sandbox socket permissions; escalated probe returned 200 with the new asset paths.
