# Findings

- Active site is Astro, with 12 main routes and a 404 page. Existing dirty changes include a large Next-to-Astro migration; do not revert these.
- AGENTS.md is empty. No applicable nested instructions found in active source directories.
- Three Manifesto imports point outside src to old filenames; the restored PNGs exist at root assets under different names.
- Photo.astro currently uses a flat import glob for 35 source photos. Public assets also contain copies of most of those photos alongside logos; only the social preview needs a publicly addressable photograph.
- Fonts currently live in public/fonts; favicon is public/favicon.svg.
- scripts/copy-assets.mjs is a legacy WordPress intake script, not wired into the Astro build. Its old flat public output must not recreate the retired layout.

- Confirmed all three restored PNGs visually: summit snow, three chimpanzees on a branch, elephants at the Ruaha river. Existing alt text still describes them correctly.
- All 35 previous source image files are retained and categorized alongside the 3 restored images. All referenced Photo filenames were present before the move; the issue was confined to Manifesto imports.
- Every redundant public photo was byte-identical to its source counterpart. Kept the social preview as a separate stable URL; archived the other 33 public copies and retired intake script in git-ignored `old/assets-before-organization-2026-09-07/`.
- Moved fonts, brand and partner logos into public/assets subfolders and updated CSS, preloads and image URLs. Favicon remains at the conventional root location.
- Saved the exact 80-file move map with SHA-256 checksums in asset-moves.json. Source snapshot before replacements is `/tmp/terra-assets-before-2026-09-07/src`.
