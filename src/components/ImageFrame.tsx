import Image from 'next/image';
import type { CSSProperties } from 'react';
import { cn } from '@/lib/utils';
import type { ImageSlot } from '@/types/content';

/**
 * A photograph, or the brief for the photograph that is missing.
 *
 * ## Why a missing image is drawn rather than dropped
 *
 * The Southern Circuit page needs about eight photographs and the repository
 * owns three. `ruaha.png` — the one frame that would carry the hero and Ruaha's
 * scale — is still blocked on provenance, and decision K does not bend for a
 * good picture. The brief forbids the usual escape: no Serengeti or generic
 * African wildlife standing in for the south, no AI-generated filler.
 *
 * That leaves two honest options, and hiding the gap is not one of them. A page
 * that silently drops what it is missing **looks finished and is not**, and the
 * next person to open it has to rediscover what was wanted and from where. So
 * the gap is rendered, with the commissioning brief inside it: subject, place,
 * and the minimum long edge that stops a thumbnail being accepted for a band.
 * The frame can be handed to a photographer as it stands.
 *
 * ## It must not read as a broken image
 *
 * A dashed grey box reads as a failure; corner crop marks read as art direction,
 * which is what this is. The marks are the printer's convention for "the picture
 * goes here, this big", they are drawn in the page's own hairline colour, and
 * they make the panel look considered at a glance rather than unfinished. The
 * ground is `stone`, a surface the design system already has, not a placeholder
 * grey it does not.
 *
 * ## Both branches reserve the same space
 *
 * A real `ImageAsset` sizes from its intrinsic `width`/`height`; a brief sizes
 * from `ratio`. Either way the box is `aspect-ratio`-bound before any pixel
 * arrives, so nothing on this page shifts as images load and dropping a real
 * file in later changes no layout. That matters more here than usual:
 * `next.config.ts` turns the optimizer off for the static export, so these are
 * full-size originals over whatever connection the reader has.
 *
 * ## One component, so callers never branch
 *
 * `ImageSlot` is the union and this is the only thing that discriminates it. If
 * every section asked "did I get a picture or a brief?" the answer would
 * eventually be wrong in one of them.
 */

export interface ImageFrameProps {
  slot: ImageSlot;
  /** Applied to the frame in both branches, so callers can size it once. */
  className?: string;
  /** Passed to `next/image`. The one above-the-fold frame sets this. */
  preload?: boolean;
  /** Responsive hint for `next/image`; ignored by a brief. */
  sizes?: string;
  /**
   * `object-position`, for the two real photographs whose subject is off-centre.
   * A number, not a class, because Tailwind cannot emit an arbitrary value that
   * only exists at a call site.
   */
  focalY?: number;
}

function isBrief(slot: ImageSlot): slot is Extract<ImageSlot, { kind: 'brief' }> {
  return slot.kind === 'brief';
}

export function ImageFrame({ slot, className, preload, sizes = '100vw', focalY }: ImageFrameProps) {
  if (isBrief(slot)) {
    return (
      <figure
        data-image-brief
        /* The ratio goes through a custom property rather than an inline
           `aspect-ratio`, and that is a fix rather than a flourish. An inline
           style beats any class, so a caller passing `aspect-[1/1]` to shape a
           frame was silently overruled on briefs and obeyed on photographs — the
           four travel modes came out staggered for the real images and not for
           the briefs, which is exactly the arrangement that composition exists
           to avoid. Routed through `cn`, both are `aspect-*` utilities in one
           conflict group and the caller's wins, on both branches. */
        /* `@container`, because the same brief has to sit in a 1,121px band and
           in a 300px travel-mode frame, and one type size cannot do both: at
           `text-lead` the longest brief overran its own crop marks in the narrow
           slot. Container queries size the caption to the box it is in rather
           than to the viewport, which is the only measurement that matters here
           — a frame's width is set by its grid column, not by the screen. */
        className={cn(
          '@container relative w-full overflow-hidden bg-stone aspect-[var(--frame-ratio)]',
          className,
        )}
        style={{ '--frame-ratio': String(slot.ratio) } as CSSProperties}
      >
        {/* Crop marks. `aria-hidden` because they are a printer's convention,
            not information — the caption below says everything they imply. */}
        <span aria-hidden className="pointer-events-none absolute inset-4 tablet:inset-6">
          {(['left-0 top-0 border-l border-t', 'right-0 top-0 border-r border-t', 'left-0 bottom-0 border-l border-b', 'right-0 bottom-0 border-r border-b'] as const).map(
            (corner) => (
              <span
                key={corner}
                className={cn('absolute size-6 border-stone-dark tablet:size-8', corner)}
              />
            ),
          )}
        </span>

        {/* Centred, not pinned top-and-bottom. `justify-between` was the first
            arrangement and it reads as unfinished at size: the widest frame on
            the page is 1,121px across, and pushing two short runs of type to
            opposite ends of it leaves 450px of blank stone between them that
            looks like a failure rather than a reservation. Centred, the panel
            reads the way a plate caption in a book proof does. */}
        <figcaption className="absolute inset-0 flex flex-col items-start justify-center gap-2 p-6 @sm:gap-4 @sm:p-8 @lg:p-10">
          {/* ⚠ `text-ink`, not `text-slate`. The panel's ground is `stone`,
              and `contrast-audit.mjs` records slate-on-stone at **11.22:1**
              against a 12.57 primary floor with the note "do not put a slate
              heading on stone". Ink on the same ground measures 13.33:1. The
              rule already existed; this panel is simply the first thing on this
              page to sit on that surface. */}
          <p className="label-ui text-ink">Photograph to commission</p>

          <div className="max-w-[46ch]">
            {/* `text-lead` rather than a heading: this is a note about the page,
                not a section of it, and an `h*` here would put the production
                process into the document outline. */}
            <p className="font-display text-small leading-snug text-ink @sm:text-body @lg:text-lead">
              {slot.brief}
            </p>
            <p className="label-ui-light mt-2 text-ink @sm:mt-3">
              {slot.place} · minimum {slot.minWidth.toLocaleString('en-GB')} px wide
            </p>
          </div>
        </figcaption>
      </figure>
    );
  }

  return (
    <Image
      src={slot.src}
      alt={slot.alt}
      width={slot.width}
      height={slot.height}
      /* Next 16 deprecates `priority` for `preload`; see the same note in
         `PageBanner`. */
      preload={preload}
      sizes={sizes}
      className={cn('w-full object-cover', className)}
      style={focalY === undefined ? undefined : { objectPosition: `50% ${focalY * 100}%` }}
    />
  );
}
