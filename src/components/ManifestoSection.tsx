import Image from 'next/image';
import { HOME_WIDE_CONTAINER } from '@/lib/section';
import { cn } from '@/lib/utils';
import type { ManifestoContent } from '@/types/content';

export interface ManifestoSectionProps {
  content: ManifestoContent;
}

/**
 * The manifesto's own frame, and the one place on the homepage that leaves the
 * shared one.
 *
 * `HOME_WIDE_CONTAINER` is unchanged and still governs every other interior
 * moment; this adds a `nav`-and-up override on top of it, so the section keeps
 * the shared geometry everywhere below 1241px and takes 20px gutters above it.
 * Widening the shared constant instead would have moved eight other sections
 * that nobody asked to move.
 *
 * `nav:max-w-none` is not decoration. Without it the 1440px cap still binds at
 * 1800px and the frame would stop growing exactly where the run most needs the
 * room.
 */
const MANIFESTO_CONTAINER = `${HOME_WIDE_CONTAINER} nav:w-[calc(100%-40px)] nav:max-w-none`;

/**
 * Moment 2: the compact manifesto. One dominant idea, one photograph, ≤1.5vh.
 *
 * ## What this replaces
 *
 * Six `{place, line, image}` beats, each a full-width text band alternating
 * paper/stone followed by a 16:9 photograph with a derived caption scrim.
 * Measured on the shipped page it ran **7,251px — 8.06 viewport heights, 44% of
 * the entire homepage by itself** (findings §15). It was also the source of six
 * of the page's twenty-six photographs; the brief's "use fewer images" is
 * almost entirely a statement about this section and the hero (findings §16).
 *
 * The replacement is the same argument at a twentieth of the height: the claim,
 * the six things that evidence it, the number, and the hand-off.
 *
 * ## Why the six examples are one paragraph and not six anything
 *
 * A list, a grid or a row of cards would rebuild the problem in miniature — six
 * repeated units reading as a template, which is what the brief objects to in
 * the first place. Set as one continuous run separated by a thin rule glyph,
 * they read as a single breath of copy. Below `nav` they wrap inside a readable
 * measure; from 1241px up they set on one line, which is the approved design and
 * the reason the run is sized fluidly rather than capped.
 * The `<ul>`/`<li>` markup survives underneath because it *is* a list
 * semantically and a screen reader should say so; only the visual treatment is
 * inline. `list-none` plus `inline` on the items is what makes those two facts
 * compatible.
 *
 * The separator is drawn by a `::before` on every item after the first, so it is
 * never announced and never copied into the clipboard when the run is selected.
 *
 * ## The photograph is contained, not full-bleed
 *
 * This is the one deliberate departure from "make the images much larger", and
 * the height budget is the reason. A full-bleed 16:9 frame at 1440px is 810px
 * on its own, which spends 60% of a 1,350px budget on one picture and leaves
 * the statement nowhere to go. It sits instead as a wide band under the copy —
 * `aspect-[2/1]` in the section frame, 90% of the viewport below `nav` and
 * `calc(100% - 40px)` above it — so the moment keeps a photograph without the
 * photograph becoming the moment. The full-bleed cinematic share the palette
 * budget asks for is paid by the hero and by Travel With Purpose, which are the
 * two moments typed as cinematic photography.
 *
 * ⚠ **`object-bottom`, and it is not a preference.** This started at
 * `aspect-[21/9]` with the default centred crop, which on `natron.jpg` — a 3:2
 * frame whose flock of flamingos occupies roughly the bottom third — took the
 * middle band and threw the birds away. Rendered, it was a hazy blue mountain
 * over empty water: a photograph that no longer showed the thing the copy two
 * lines above it names. That is the failure decision B exists to prevent,
 * arrived at through a crop rather than through a filename.
 *
 * 2:1 rather than 21:9 leaves 1,024 of the source's 1,366 rows in play instead
 * of 878, and anchoring to the bottom spends the discarded rows on the empty
 * sky at the top. The flock, its reflection and the base of the escarpment all
 * survive.
 *
 * A `max-h-[46vh]` cap went with the old ratio. It was doing more than it
 * looked: at 1440x900 it held the 21:9 band to 414px rather than the 555px the
 * ratio asked for, so the *rendered* frame was 1.34:1, not 2.33:1, and the
 * declared aspect was decorative. Two rules deciding one height, with the
 * quieter one winning, is how a crop gets tuned against a number that is not the
 * one in effect. The ratio decides it now.
 *
 * Measured after both changes: **1,230px, 1.37vh against the 1.5 budget** — up
 * from 996px, and the right trade. The alternative was a compliant height
 * carrying a picture of nothing. It is the tightest moment in the plan against
 * its ceiling, so a later phase adding a line here should re-measure rather than
 * assume the headroom.
 *
 * Any future change of `image` should re-check the crop rather than assume it.
 * The ratio is fixed and the subjects are not.
 *
 * **No scrim, and no `data-over-media`.** Nothing is set over this photograph —
 * the old section's caption is gone with the six beats it captioned — so there
 * is no contrast pairing here for `verify-contrast` to measure and nothing for
 * `derive-scrim.mjs` to solve. That is the cheapest possible answer to findings
 * §21, which recorded the derived scrims as costing the brief more than it could
 * pay: the ones that survive are the ones with type on top of them.
 *
 * ## Ground
 *
 * `bg-paper` throughout — one unbroken W2 linen field. The alternating
 * paper/stone bands the old beats used are exactly the "neutral-grey bands" the
 * plan's palette gate now forbids in the homepage body, and they left with the
 * beats rather than being separately removed.
 */
export function ManifestoSection({ content }: ManifestoSectionProps) {
  const { eyebrow, lead, examples, statement, kicker, image } = content;

  return (
    <section data-manifesto className="w-full bg-paper">
      {/* Tighter than `SECTION_PADDING`'s py-16/py-18 on the bottom, because the
          photograph carries its own visual weight into the boundary and the
          shared step would put ~190px of nothing between this moment and Beyond
          the Iconic — the exact complaint `src/lib/section.ts` was created to
          answer, one section earlier. */}
      <div className={`${MANIFESTO_CONTAINER} pt-16 pb-10 tablet:pt-18 tablet:pb-12`}>
        <p className="label-ui pb-4 text-slate">{eyebrow}</p>

        {/* `text-display`, and it used to be `text-hero`.
            Phase 2's reasoning was that no display tier was needed because
            `--text-hero` already rendered inside the cinematic band. The flaw was
            in the steps, not the sizes: the base `h1` rule steps 52 → 60 → 72
            across the two breakpoints, but the `text-hero` *utility* resolves one
            token at every width, so this heading held 72px down to 390px while
            the hero above it dropped to 52 — the manifesto rendered 38% larger
            than the hero on a phone, and tied with it at 1440 and 1800. The hero
            was never the largest heading on the page. Measured in
            findings.md §6.1; the tier and its ladder are in `globals.css`.
            `max-w-[16ch]` breaks the line where the sentence does rather than
            where the container ends. */}
        <h2 className="max-w-[16ch] text-display-sm text-ink phone:text-display-md tablet:text-display">
          {lead}
        </h2>

        {/* 68ch below `nav`, and nothing above it.
            The readable measure is right for a wrapping run: unconstrained at
            1280px it sets ~110 characters, well past the 85 the composition gate
            holds Beyond the Iconic to. But the approved design asks for the six
            places on *one* line from 1241px up, and a measure cap and a one-line
            requirement cannot both hold — 68ch is what put the run on three
            lines at 1440. Above `nav` the cap goes, wrapping is off, and the run
            is sized to fit instead of wrapped to fit.

            The fluid size is the whole trick. Measured in the loaded project
            font, the unwrapped run is 1771px at 1241–1545px and 1885.9px at the
            1800px wide-type step — wider than the frame at every desktop width,
            so widening alone could never have delivered one line. `clamp` sizes
            it at ~12.4px where the frame is narrowest and reaches exactly the
            18px body size at 1800, which is the range in which all six unchanged
            phrases fit without clipping.

            The separators are the other half. Five of them at `before:px-3`
            spend 120px on padding alone; the fluid step gives that back on the
            narrow end without letting the slashes close up.

            ⚠ **`nav:overflow-x-auto`, and it is load-bearing.** The clamp is
            tuned to the six phrases `home.ts` ships; it is not a rule that fits
            arbitrary copy, because no CSS length can shrink to an unknown
            string. `whitespace-nowrap` without containment therefore pushes any
            longer run straight through the frame and out into the document —
            which is exactly what `/components/homepage` does, since that route
            exists to hand every section copy *longer* than it ships with. It
            overflowed the page by 469px at 1440 and 633px at 1800 before this
            was added. The run now scrolls inside its own box instead of widening
            the document; on the shipping copy it fits to the pixel and the
            scroll never engages. A longer future run degrades to a scrollable
            line rather than a horizontal scrollbar on the whole homepage. */}
        <ul className="max-w-[68ch] list-none pt-8 text-body text-ink nav:max-w-none nav:overflow-x-auto nav:whitespace-nowrap nav:text-[clamp(0.75rem,1vw,1.125rem)]">
          {examples.map((example, index) => (
            <li
              key={example.id}
              className={
                index === 0
                  ? 'inline'
                  : "inline before:px-3 before:text-stone-dark before:content-['/'] nav:before:px-[clamp(0.25rem,0.4vw,0.5rem)]"
              }
            >
              <span className="font-semibold">{example.place}</span> {example.detail}
            </li>
          ))}
        </ul>
      </div>

      {/* Natron remains edge to edge below `tablet`, matching Beyond's stacked
          narrow-screen treatment. From `tablet` to 1240 it uses the shared body
          frame; from `nav` up it takes the manifesto's own 20px gutters with the
          heading and the closing copy, so all four align on one edge. The radius
          returns only when the photograph no longer touches the viewport edge. */}
      <figure
        className={cn(
          MANIFESTO_CONTAINER,
          'relative w-full overflow-hidden tablet:w-[90%] tablet:rounded-card',
        )}
      >
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading="lazy"
          sizes="(max-width: 768px) 100vw, (max-width: 1240px) 90vw, calc(100vw - 40px)"
          className="aspect-[2/1] h-full w-full object-cover object-bottom"
        />
      </figure>

      <div className={`${MANIFESTO_CONTAINER} pt-10 pb-16 tablet:pt-12 tablet:pb-18`}>
        {/* `--text-statement`, the tier Phase 2 added for exactly this line.
            ⚠ The figure is sourced — findings §30, World Bank `AG.SRF.TOTL.K2` —
            and `src/content/home.ts` carries the citation beside the string. An
            edit that changes the number has to re-run that check. */}
        <p className="max-w-[20ch] text-statement text-ink">{statement}</p>
        <p className="max-w-[42ch] pt-5 text-body text-slate">{kicker}</p>
      </div>
    </section>
  );
}
