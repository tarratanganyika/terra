import Image from 'next/image';
import { CtaButton } from '@/components/Button';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import { cn } from '@/lib/utils';
import type { SignatureContent, SignatureTile } from '@/types/content';
import { SECTION_PADDING } from '@/lib/section';

/**
 * § 6 — "Our Signature Safari Experience". Four full-bleed photo tiles in a
 * staggered mosaic.
 *
 * **The spec assigned this section to `MediaTextSection`, and that was wrong.**
 * The spec was written before extraction, from an inventory that read the section
 * as image-beside-text. Phase 1 measured Elementor grid `9330953`: four
 * `call-to-action` widgets, each a background photograph with its title and blurb
 * reversed out in white, sitting at differing vertical offsets — no body copy
 * column, no single image, and no buttons. Phase 2 typed it accordingly as its
 * own `SignatureContent`, so the type system had already recorded the correction.
 * Built to the measurement.
 *
 * The stagger is `tablet:mt-16` on odd tiles rather than a masonry library: with
 * four tiles of identical aspect ratio, "staggered" is one offset applied to
 * alternate columns, and it collapses to a plain stack below the breakpoint where
 * a two-column offset would just look like a mistake.
 *
 * Text over photography always needs a scrim; these four images include bright
 * sky and pale sand. The gradient is bottom-weighted because the copy sits at the
 * foot of each tile, and it is the reason white type over them clears contrast.
 *
 * `cta` is optional in the type and absent in the data — the original's tiles
 * carry no buttons. It is rendered when present because a tile that links
 * somewhere is the obvious next thing Phase B will want, and honouring the type
 * costs three lines.
 */

export interface SignatureMosaicProps {
  content: SignatureContent;
}

function Tile({ tile, offset }: { tile: SignatureTile; offset: boolean }) {
  return (
    <article
      className={cn(
        'group relative aspect-[4/3] w-full overflow-hidden rounded-card',
        offset && 'tablet:mt-16',
      )}
    >
      <Image
        src={tile.image.src}
        alt={tile.image.alt}
        width={tile.image.width}
        height={tile.image.height}
        loading="lazy"
        sizes="(max-width: 768px) 90vw, 45vw"
        className="h-full w-full object-cover transition-transform duration-300 motion-safe:pointer-fine:group-hover:scale-105"
      />

      {/* Now a brown-deep ramp, and a much steeper one: `via` at /88 and the top
          stop at /45, where it was `via-slate/70 to-slate/20`.

          This is the component nomad would not build at all — its camp cards put
          the title and description on a white ground *below* the photograph, and
          overlay nothing. Keeping the overlay was a deliberate choice, so the
          overlay has to do the work the layout does on nomad: the tile bodies run
          to three lines and the upper lines were sitting at 6.39-8.27:1 against
          the 9.22:1 floor nomad's washed bands hold. Raising the mid stop is what
          reaches those lines; the bottom stop was never the problem.

          The earlier history, still the reason this gradient is measured at all:
          strengthened in Phase 5 from `from-slate/85 via-slate/25 to-transparent`.
          That ramp was set against Phase 3's fixture copy, which was paraphrased
          and shorter; the real bodies run to three lines and push the text up
          into the part of the gradient that was still nearly clear, where the
          pixel probe measured 2.59–4.18:1 against a 4.5 requirement. The scrim
          is load-bearing for legibility here, not atmosphere — see `Hero`,
          which learned the same thing about its own. */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(to_top,--theme(--color-brown-deep)_0%,color-mix(in_srgb,--theme(--color-brown-deep)_88%,transparent)_52%,color-mix(in_srgb,--theme(--color-brown-deep)_25%,transparent)_78%,transparent_100%)]"
      />

      {/* `data-over-media` — the gate samples the pixels behind this copy rather
          than walking CSS backgrounds, because the ground is a gradient over a
          photograph. See `Hero` and scripts/verify-phase3.mjs. */}
      <div data-over-media className="absolute inset-x-0 bottom-0 p-6 text-white tablet:p-8">
        <h3 className="pb-2 text-white">{tile.title}</h3>
        <p className="text-body text-white/85">{tile.body}</p>
        {tile.cta ? (
          <div className="pt-5 leading-none">
            <CtaButton cta={tile.cta} />
          </div>
        ) : null}
      </div>
    </article>
  );
}

export function SignatureMosaic({ content }: SignatureMosaicProps) {
  return (
    <section className="w-full bg-paper">
      <div className={`mx-auto max-w-[1280px] px-[5%] ${SECTION_PADDING}`}>
        <div className="max-w-[560px] pb-12">
          <h2>
            <SplitHeadingRuns heading={content.heading} />
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 tablet:grid-cols-2 tablet:gap-8">
          {content.tiles.map((tile, i) => (
            <Tile key={tile.id} tile={tile} offset={i % 2 === 1} />
          ))}
        </div>
      </div>
    </section>
  );
}
