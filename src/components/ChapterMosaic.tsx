import Image from 'next/image';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import { cn } from '@/lib/utils';
import { HOME_WIDE_CONTAINER, SECTION_PADDING } from '@/lib/section';
import type { ChapterTile, DestinationsContent } from '@/types/content';

export interface ChapterMosaicProps {
  content: DestinationsContent;
}

/**
 * Moment 4: the four chapters, as one asymmetric gallery.
 *
 * ## What this replaces
 *
 * `DestinationGrid` — four equal columns, each a 4:5 panel carrying an `h3`, a
 * tagline, a paragraph and an outline button reversed out over a photograph
 * under a flat `brown-deep/86` wash. It is the exact shape the brief objects to:
 * "a collection of equally weighted sections and cards", with the photograph
 * decorating the card rather than carrying the section. Equal columns also mean
 * equal *ideas*, and the regions of Tanzania are not equal ideas — the north is
 * where almost every visitor goes.
 *
 * The replacement says that with geometry instead of copy. Two rows of two, at
 * 8/4 and then 5/7, so no tile shares a width or a height with the tile beside
 * it and The North — the row-one 8 — is the largest thing on the screen.
 * `verify-homepage-journey` requires four distinct rendered areas with The North
 * at least half again the largest of the others, so "asymmetric" is a measured
 * property rather than a claim in this comment.
 *
 * ## Why the two rows are `1.55fr / 1fr` inside one stated shape
 *
 * A grid whose rows size to content cannot be held to a budget without capping
 * the tiles, and a cap that fights an aspect ratio is how an earlier pass
 * shipped a crop tuned against a ratio that was not in effect. So desktop states
 * the gallery's shape once and lets the rows divide it.
 *
 * ⚠ **It states a ratio, not a height, and that is the Final Premium Polish
 * correction.** It used to state `nav:h-[680px]` — one literal, at every
 * viewport from 1241px up. Paired with a container that *narrowed* as the screen
 * grew (below), it made this the only photographic moment on the page that got
 * **smaller** on a bigger screen: 0.57 screenfuls of photograph at 1440 and
 * **0.40** at 1800, while the manifesto went 0.65 → 0.71 and Beyond the Iconic
 * 0.38 → 0.43. Findings §9.4.
 *
 * `nav:aspect-[1136/680]` is not a new proportion — it is exactly the shape the
 * 680px literal produced at 1440, which is the composition that was approved.
 * Every tile keeps its aspect ratio at every width; only the scale changes. The
 * North stays 1.86:1 and The Coast 2.52:1, where widening on a frozen height
 * would have taken them to 2.64 and 3.50 and turned the bottom row into a pair
 * of banners.
 *
 * The moment's budget moved with it, **deliberately and once**: 1.2 viewport
 * heights → **1.5**, the number the manifesto already carries, asserted in
 * `verify-homepage-journey.mjs`. 1.2vh left the gallery 66px of headroom at
 * 1440, which made Phase 4's own target — a 35–50% larger mosaic — arithmetically
 * unreachable. Decision D-7; the alternatives are priced in findings §9.6. The
 * moment now measures 1.28vh at 1440 and 1.36vh at 1800.
 *
 * Below `nav` the tiles are sized by **aspect ratio** instead, which is what
 * keeps the crop identical from 320px to 1240px: one band per tile to derive
 * rather than one per breakpoint. `nav:aspect-auto` hands the height back to the
 * rows above that.
 *
 * ## The numbers are not a size ranking
 *
 * The 2026-09-01 brief read the chapter numbering as inconsistent. Measured, it
 * is not: `01 → 02 → 03 → 04` ascends in visual reading order at 18 widths from
 * 320 to 2560, and reading order equals DOM order at every one.
 *
 * What the brief almost certainly saw is that **area does not track number** at
 * the wide layouts. At 1440 the tiles run 01 (397k px²) → 02 (195k) → 04 (223k)
 * → 03 (158k): chapter 04 is the larger tile of the bottom row and chapter 03 is
 * the smallest thing in the gallery. That is this component's whole argument —
 * the 5/7 row is deliberately not 7/5 — and `verify-homepage-journey` requires
 * the four rendered areas to stay distinct. Making size descend with number
 * would rebuild the four-equal-cards grid the docblock above says this replaces.
 *
 * So the numbers are a reading order, not a ranking, and they are pinned as one:
 * `verify-homepage-credibility` asserts the declared numbering in `home.ts`
 * (declaration order, zero-padded, contiguous, unique ids) plus the printed
 * numbers in visual reading order at **twelve** widths — the four plan widths
 * and eight more, including both sides of the `nav` breakpoint where the grid
 * changes. Findings §10.1, §15.1.
 *
 * ## The scrim is 0.86, derived
 *
 * `scripts/derive-scrim.mjs "chapter tile"` measures every chapter photograph
 * over the **band the gradient actually paints** in every tile at three rendered
 * sizes each. The worst case is 0.81, on `zebra-at-mikumi.jpg` at all three, and
 * `zanzibar-3.jpg` — the coast, back under decision X — solved at 0.85 in the
 * same run. 0.86 is the worse of those plus this build's usual margin, so the
 * restored tile needed no re-derivation.
 *
 * Both runs answer to the 9.22 `read-over-photo` floor, and that is not an
 * oversight about the big one. The region name is `text-h2` at `nav` and above,
 * but `text-h3` — 24px — below it, and 24 is under the gate's 40px display
 * threshold. On a phone the name is reading copy over a photograph like the
 * label above it.
 *
 * A gradient rather than the outgoing flat wash, because unlike a card whose copy
 * ran its full height, this tile has type only in the bottom corner.
 *
 * ⚠ **Its stops are in pixels, and that is the correction the render forced.**
 * The first build ramped in percentages — solid to 50%, clear by 88% — which is
 * a perfectly good description of the shortest tile and a bad one of the tallest.
 * The overlay is 113px tall on desktop whatever tile it sits in, so 50% is 130px
 * of scrim on The West's 261px tile and **340px** on The North's 680px one. Every
 * gate passed and the screenshot showed a brown wash over half of the largest
 * photograph on the page — a picture behind a dark rectangle, which is precisely
 * the thing three paragraphs up says this component exists not to be.
 *
 * In px the band is the same height in every tile, whatever the tile's own
 * height. It is **not** one number across breakpoints, though, and the reason is
 * the type: the overlay is 113px tall at `nav` where the name is `text-h2`, and
 * 80px below it where the name is `text-h3`. A single 130px band would put 61%
 * of scrim on a 212px phone tile, which is the percentage error again wearing a
 * pixel value. So `--scrim-band` is **95px below `nav` and 130px at it**, and the
 * ramp stops are multiples of it.
 *
 * `SCRIM_BAND_PX` in `derive-scrim.mjs` carries the same two numbers, and the
 * derivation slices are computed from them — one value in two files, which have
 * to move together.
 *
 * Caught by looking at the render, which is the only instrument that can see it —
 * the same lesson, and the same failure shape, as Phase 4's flamingos.
 *
 * ## The whole tile is the link
 *
 * Not a button inside a card: there is no other action on a chapter tile, and a
 * small target inside a large photograph is a worse one. `focus-visible` draws an
 * offset ink outline on the paper ground rather than a gold one — gold measures
 * 2.59:1 on paper (findings §5), which is under the 3:1 WCAG asks of a non-text
 * indicator, and a focus ring nobody can see is the accessibility equivalent of
 * hover-only copy.
 *
 * **Nothing is revealed on hover.** Decision E: the chapter descriptions live on
 * the destination pages. Hover moves the photograph a little and that is all it
 * does, so a keyboard, a touch screen and a mouse all meet the same content.
 */

/**
 * The four slots, in composition order. Index-keyed rather than id-keyed: the
 * mosaic is a fixed arrangement of shapes and the content decides which chapter
 * fills each one, the same way `imageSide` alternates by position elsewhere in
 * this build.
 *
 * **Four, then three, then four again.** The coast was removed on 2026-08-31
 * (decision V) and restored the same day (decision X), and the round trip is
 * worth a note because the two arrangements are not the same idea:
 *
 * - With **three**, The North took 8 columns across *both* rows and the other
 *   two stacked beside it — one dominant chapter, two subordinate. That made
 *   The North 3.4x its nearest rival, and it made width useless as a measure of
 *   asymmetry, because the stacked pair shared a column.
 * - With **four**, it is two rows of two — 8/4 above, 5/7 below — and the
 *   asymmetry lives in the differing spans instead. Every tile has its own
 *   width, its own height and its own area; The North is 1.78x the coast, which
 *   is a composition rather than a hierarchy.
 *
 * Area still separates all four and is still what `verify-homepage-journey`
 * asserts. The three-tile version's lesson survives the revert: it is the
 * property that holds under *both* arrangements, which is why it was worth
 * moving to.
 *
 * The row-two order matters. 5 then 7 puts the wide tile under the narrow one
 * and the narrow tile under the wide one, so the seam between the rows never
 * lines up — a 8/4 over 4/8 would draw a single vertical rule down the middle
 * of the gallery and read as two columns rather than four tiles.
 */
const SLOTS = [
  {
    /* Dominant: 8 of 12 on the tall row. */
    span: 'col-span-2 aspect-[7/6] nav:col-span-8 nav:aspect-auto',
    sizes: '(max-width: 1240px) 90vw, 53vw',
  },
  {
    span: 'col-span-1 aspect-[4/5] nav:col-span-4 nav:aspect-auto',
    sizes: '(max-width: 1240px) 45vw, 27vw',
  },
  {
    span: 'col-span-1 aspect-[4/5] nav:col-span-5 nav:aspect-auto',
    sizes: '(max-width: 1240px) 45vw, 33vw',
  },
  {
    /* Full-width again below `nav`, at 16/9 rather than the opener's 7/6: the
       coast is the wide, low tile in both layouts, which is what stops the
       phone stack reading as four identical bands. */
    span: 'col-span-2 aspect-[16/9] nav:col-span-7 nav:aspect-auto',
    sizes: '(max-width: 1240px) 90vw, 46vw',
  },
] as const;

function Chapter({ chapter, slot }: { chapter: ChapterTile; slot: (typeof SLOTS)[number] }) {
  return (
    <li data-chapter={chapter.id} className={slot.span}>
      <a
        href={chapter.href}
        /* `card-press` — the press feedback touch gets in place of the zoom,
           which is gated to fine pointers. See globals.css. */
        className="card-press group relative block h-full w-full overflow-hidden rounded-card bg-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        <Image
          src={chapter.image.src}
          alt={chapter.image.alt}
          width={chapter.image.width}
          height={chapter.image.height}
          loading="lazy"
          sizes={slot.sizes}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 motion-safe:pointer-fine:group-hover:scale-105"
        />

        {/* 0.86 held flat across the bottom `--scrim-band` — the region
            `derive-scrim.mjs` solved, at `SCRIM_BAND_PX` — then cleared by 2.3x
            it. Stops in px, not %, so a tall tile is not washed to serve a short
            one; and the band steps with the type at `nav`, so a short one is not
            washed to serve a tall one. See the docblock.

            `color-mix` on the theme variable rather than a `/86` opacity
            modifier, because a gradient stop cannot take one. */}
        <div
          aria-hidden
          className="absolute inset-0 [--scrim-band:95px] bg-[linear-gradient(to_top,color-mix(in_srgb,--theme(--color-brown-deep)_86%,transparent)_0px,color-mix(in_srgb,--theme(--color-brown-deep)_86%,transparent)_var(--scrim-band),color-mix(in_srgb,--theme(--color-brown-deep)_28%,transparent)_calc(var(--scrim-band)*1.7),transparent_calc(var(--scrim-band)*2.3))] nav:[--scrim-band:130px]"
        />

        {/* `data-over-media` — the ground is a gradient over a photograph, which
            the DOM-walking probe cannot resolve, so this subtree goes to the
            pixel sampler instead. See `Hero` and `scripts/lib/contrast-probe.mjs`. */}
        <div
          data-over-media="chapter"
          className="absolute inset-x-0 bottom-0 p-5 text-white tablet:p-6"
        >
          {/* Literal `CHAPTER`, not a lowercase string uppercased by CSS: the
              journey gate reads `textContent`, which does not see
              `text-transform`, and decision A is about what the page says. */}
          <p className="label-ui pb-2 text-white">CHAPTER {chapter.number}</p>
          <h3 className="text-h3 text-white nav:text-h2">{chapter.name}</h3>
        </div>
      </a>
    </li>
  );
}

export function ChapterMosaic({ content }: ChapterMosaicProps) {
  return (
    <section className="w-full bg-paper">
      {/* The heading and asymmetric mosaic share the homepage frame. The 8/4
          then 5/7 tile hierarchy and the heading's 760px readable measure stay
          internal to it. */}
      <div className={`${HOME_WIDE_CONTAINER} ${SECTION_PADDING}`}>
        {/* `pb-10`, not `DestinationGrid`'s `pb-12` over a 760px block with an
            intro paragraph in it. The intro left with the card copy — the label
            and the heading are the whole of the section's prose now. */}
        <div className="max-w-[760px] pb-10">
          <p className="label-ui pb-3 text-slate">{content.eyebrow}</p>
          <h2 className="text-ink">
            <SplitHeadingRuns heading={content.heading} />
          </h2>
        </div>

        <ul
          data-chapter-gallery
          className={cn(
            'grid list-none grid-cols-2 gap-3 tablet:gap-4',
            /* The shape the 680px literal produced at 1440, stated as a ratio so
               it scales. See the docblock — this is decision D-7. */
            'nav:aspect-[1136/680] nav:grid-cols-12 nav:grid-rows-[1.55fr_1fr]',
          )}
        >
          {content.chapters.map((chapter, index) => (
            <Chapter
              key={chapter.id}
              chapter={chapter}
              /* Falls back to the last slot rather than crashing if the content
                 ever carries a fifth chapter. The gates hold the count at four;
                 this only decides what a violation looks like on screen. */
              slot={SLOTS[index] ?? SLOTS[SLOTS.length - 1]}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
