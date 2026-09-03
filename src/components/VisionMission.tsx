import Image from 'next/image';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import type { VisionMissionContent } from '@/types/content';

/**
 * Two panels of copy side by side over one photograph.
 *
 * ## The `row-reverse` is not reproduced, and that is the point
 *
 * The original's container carries `--flex-direction:row-reverse`, so its DOM
 * order is **Mission, Vision** and it renders **Vision, Mission**. A screen
 * reader and a tab key both follow the DOM, so the original reads its two
 * panels in the opposite order to the one a sighted visitor sees — for no
 * reason, since neither order carries meaning the other lacks.
 *
 * `about.ts` stores `panels` in **visual** order and this renders them in that
 * order. Reading order and visual order therefore agree, which is what the
 * original's `row-reverse` broke. The trap the finding warns about is in the
 * *transcription*, not in the layout: from the screenshot you write the copy
 * into the wrong column, from the HTML you render it in the wrong order, and
 * only storing visual order is wrong in neither direction. `verify-phase7.mjs`
 * pins both halves — ours Vision-first, the extraction still Mission-first — so
 * a re-authored source announces itself instead of quietly inverting the page.
 *
 * ## Two scrims, one derived and one inherited from the original
 *
 * The flat layer is what makes the copy legible and it is solved for, not
 * chosen. The body is 16px, so it needs 4.5:1, and this photograph is shot into
 * the light — a sunlit track and open sky sit directly behind the Mission
 * column. `scripts/derive-scrim.mjs` puts the floor at **brown-deep at 59%**, and
 * shipping at **64%** carries p5 5.31:1.
 *
 * The component now ships **80%**. The derivation is still the floor and 80%
 * clears it; what changed is the kind of overlay. This is a read-heavy band, and
 * the contrast uplift moved every read-heavy band from a derived minimum scrim
 * to a nomad-style wash — see the note at the overlay itself.
 *
 * Two choices inside that number are worth naming:
 *
 *   - **`brown-deep`, not `brown`.** The original tints this band warm and the
 *     warmth is worth keeping, but `brown` is the *lighter* of the two warm
 *     tokens (L 0.049 against 0.015) and has to be laid on at 69% to darken
 *     anything. brown-deep reaches the same requirement at 64% and leaves ten
 *     points more photograph visible.
 *   - **The body is full white, not `white/85`.** 85% white over a bright sky is
 *     not white: it needs 66% coverage where full white needs 59%. The opacity
 *     buys nothing here and costs seven points of photograph. This band was the
 *     exception when it was written — every other section set body copy at 85%.
 *     The contrast uplift made it the rule: nomad has no faded tier anywhere on
 *     its page, and `CtaBand` now matches this one.
 *
 * The **radial** on top is the original's own device —
 * `radial-gradient(at center center, #1316194D 0%, <global> 100%)`, darkest at
 * the edges, which is the opposite of a centre-weighted scrim and is right
 * because the copy sits at the outer edges of both columns. It only ever adds to
 * the flat layer, so the derived floor holds everywhere including dead centre,
 * where the radial contributes nothing and the sky is brightest.
 */

export interface VisionMissionProps {
  content: VisionMissionContent;
}

export function VisionMission({ content }: VisionMissionProps) {
  const { panels, image } = content;

  return (
    <section className="relative w-full overflow-hidden bg-brown-deep">
      {/* `alt=""` — ground for copy that stands on its own, unlike `PageBanner`
          where the photograph is the section. */}
      <Image
        src={image.src}
        alt=""
        width={image.width}
        height={image.height}
        loading="lazy"
        sizes="100vw"
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* Derived — see the note above. Do not tune this down. */}
      {/* /85, up from the derived /64. nomad washes its read-heavy photographic
          bands to a brand colour rather than scrimming them, so the copy's
          legibility stops depending on the photograph behind it. Tuned to the
          measured floor rather than to the worst case on paper — see the long
          note in `CtaBand`, which carries the reasoning for all three bands. */}
      <div aria-hidden className="absolute inset-0 bg-brown-deep/80" />
      {/* The original's edge-weighting, additive over the flat layer. */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(43,30,10,0.45)_100%)]"
      />

      <div className="relative mx-auto grid max-w-[1280px] grid-cols-1 gap-12 px-[5%] py-16 tablet:grid-cols-2 tablet:gap-16 tablet:py-28">
        {panels.map((panel) => (
          /* `data-over-media` per panel rather than once on the grid: the two
             columns sit on different parts of the frame — one on a shaded track,
             one on open sky — and one measurement covering both would report the
             easier of the two. Phase 5's hero made the same mistake across four
             slides. */
          <div key={panel.id} data-over-media={panel.id} className="text-white">
            <h2 className="pb-5 text-white">
              <SplitHeadingRuns heading={panel.heading} />
            </h2>
            <p className="text-body text-white">{panel.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
