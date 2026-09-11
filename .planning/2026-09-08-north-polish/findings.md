# Findings

- Root AGENTS.md is empty. Page has an existing uncommitted redesign with seven numbered chapters, SVG atlas, practical table, photographic compositions and explicit shot briefs.
- northern.md calls for geological/seasonal editorial storytelling, varied horizontal/vertical compositions, restrained motion and accurate geography.
- Astro and plain CSS; shared typography already balances headings, prettifies body text and smooths fonts. Shared reduced-motion handling exists.
- Atlas SVG labels are 11–13 viewBox units and shrink considerably with its container. SVG role=img contains interactive links; needs accessible grouping and usable targets.
- Practical table forces 660px minimum width on phones; nights column never wraps even for Kilimanjaro's long value.
- Chapter rail is hidden below 1440px, has tiny link targets, and only sets data-current. Ngorongoro image sequences are outside its observed section.
- Existing placeholder images are intentional art-direction briefs. Available photo assets must be inspected before substitutions.
- User subsequently confirmed remaining images will be supplied later; do not replace or remove slots.
- Baseline: page is 14,329px tall at 1440px and 20,242px tall at 390px. Phone atlas is 620px wide in a 342px container; whole page width check alone misses clipped map content.
- Source received additional mobile map/table styling during initial inspection. Preserved the latest source in before.astro before edits; current mobile table already stacks rows.
- Chosen polish: fitted mobile map with numbered key, stronger atlas targets, sticky 44px+ chapter links at all sizes, persistent accessible chapter state, labelled practical rows, mobile Tarangire paired photos, more measured Ngorongoro/Kilimanjaro composition, and an actual Manyara heading.
