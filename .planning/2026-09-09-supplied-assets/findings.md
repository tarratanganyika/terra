# Findings

- 27 supplied JPEG files. Existing destination and homepage edits are present.
- README requires descriptive filenames and one canonical source per photograph under `src/assets/images/`.
- Photo.astro discovers image sources recursively and generates responsive output.
- Full SHA-256 and dimension inventory is in `inventory.json`.

- Visually inspected all 27 photos. Six are byte-identical to the existing homepage wildlife images; 21 are new.
- New subjects include leopards, cheetahs, wildebeest crossings, lions, giraffes, elephants, buffalo, hippos, and zebras. No new coast, mountain, forest, or culture imagery is supplied.
- All new filenames will describe visible subjects without unconfirmed park names. Existing section context will determine illustrative placement.
- User was asked whether to integrate suitable images or just organize the library; pending answer.

- Proceeding with default selective integration after allowing time for optional preference. Ten new images selected for existing wildlife slots and the itinerary header.
- Two baobab-strip placeholders have matching subjects in the batch; replace those using the existing Photo component. Other landscape-specific placeholders remain pending appropriate photographs.
- The six duplicate homepage photographs are already canonical library sources; reuse those existing files.
- Selected originals moved without changing bytes; mapping and original SHA-256 values saved in asset-map.json. Unselected photos remain in some assets.

- Mobile screenshot showed the third baobab image occupied half a row. Generated HTML confirmed Photo renders images without the page scope attribute, while the existing child selectors required that attribute. The visual regression probe failed as expected before the fix. Used :global child selectors within .baobabs to reach component-rendered images, preserving existing grid sizing and stagger rules. Shifted the giraffe focal position left to retain the animal.

- User challenged the count: original batch contained 27 photos; ten moved in the first pass, leaving seventeen (six already-used duplicates and eleven unused new photos). Full-batch integration is now the scope.
- Remaining images will use existing wildlife slots and itinerary image records; all 27 distinct supplied photographs must be referenced on the site.
- Full-batch browser review: all 27 images loaded at both widths. Two almost-square/tall animal compositions lost their faces under the default centred 24:9 header crop. Added optional itinerary imagePosition metadata, passed through the three existing journey photo consumers, and set 50% 10% on the standing lioness and seated cheetah. Other itineraries retain the existing centre default.
