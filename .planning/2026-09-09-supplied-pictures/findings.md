# Findings

- `AGENTS.md` is empty.
- Six JPEGs found and visually inspected in `some picture/`.
- Current tracked changes predate this task: northern and southern destination pages, plus an existing browser report. Leave them intact.
- `Photo.astro` discovers source images recursively, generates WebP variants, supports focal positions, and avoids upscaling.
- The homepage has four existing hero slides and a three-photo mosaic. These provide six general wildlife slots while retaining the Kilimanjaro hero slide.

## Proposed source map
| Original suffix (2026-09-09) | Descriptive filename | Placement |
| --- | --- | --- |
| 07.53.17 | wildlife/lion-in-grassland.jpg | Homepage hero, first slide |
| 07.53.49 | wildlife/wildebeest-zebra-herd.jpg | Homepage hero, fourth slide |
| 07.53.49 (1) | wildlife/elephants-under-baobab.jpg | Homepage mosaic, tall image |
| 07.54.08 | wildlife/rhino-grazing-with-zebras.jpg | Homepage mosaic, upper small image |
| 07.54.27 | wildlife/elephants-baobabs-sunset.jpg | Homepage hero, third slide |
| 07.54.48 | wildlife/rhino-and-calf.jpg | Homepage mosaic, lower small image |

The two rhinos sit toward the lower right of their image: use a right-biased crop. The lion is centered. The small grazing-rhino image is 840 × 546 and is suitable for a mosaic slot, not a full-width hero.

- Desktop/mobile screenshots confirmed the subjects remain visible, but the tall baobab slot initially selected an undersized variant: the landscape source must cover a portrait frame. Set its responsive size to 560px on mobile/tablet and 840px on desktop to account for the crop height.
