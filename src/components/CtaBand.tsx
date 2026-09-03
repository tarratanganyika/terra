import Image from 'next/image';
import { BTN_CONTAINER_MARGIN, CtaButton } from '@/components/Button';
import { Reveal } from '@/components/Reveal';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import { HOME_WIDE_CONTAINER, SECTION_PADDING } from '@/lib/section';
import type { MediaTextContent } from '@/types/content';

/**
 * A full-bleed image band with a heading and one call to action.
 *
 * The spec gave `CtaBand` two jobs: § 10 "Help me plan My next safari
 * Adventure!" and "Make your booking today with us.". Only the first is a band —
 * Phase 1 found the second is Elementor popup 842, a Name/Email/Message form
 * opened by the header's Enquire button, which is `EnquiryModal`'s job. This
 * component keeps the half that is actually a band.
 *
 * § 10 is one of the three sections the live site has switched off
 * (`elementor-hidden-desktop` + `-tablet` + `-mobile`), so whether it renders is
 * **open decision A**. It is built now because the alternative is discovering in
 * Phase 4 that turning a section on is a component-writing exercise rather than a
 * content edit — and unlike the other two hidden sections, this one has real copy
 * rather than lorem ipsum, so it is the one most likely to be switched on.
 *
 * Takes `MediaTextContent` rather than a shape of its own: § 10 is typed as one,
 * and a band is a `MediaTextSection` with the image behind the copy instead of
 * beside it. Only `heading`, `image`, `body` and `cta` are read; `cards` and
 * `imageSide` have no meaning here and are ignored rather than being made
 * impossible, since the same content entry may render either way.
 */

/**
 * Which of the three shapes this band renders.
 *
 * `band` is what it has always been and what every other route still passes:
 * a short full-bleed photographic strip, washed to `brown-deep/87`, with the
 * copy centred over it. `/faqs`, `/cultural` and `/terra-tanganyika` all take
 * it, which is why the two new shapes are variants rather than a rewrite.
 *
 * `cinematic` and `close` are the homepage editorial refinement's moments 7 and
 * 9, and they are deliberately the two halves of one decision. Moment 7 is the
 * page's **only** dark screen, so it takes the whole viewport and the
 * photograph is the composition; moment 9 closes on the warm ground with no
 * photograph at all, because a second full-bleed photographic band at the foot
 * of the page would undermine both the palette share and the rhythm (decision
 * O). One component holds both so the argument stays in one file.
 */
export type CtaBandVariant = 'band' | 'cinematic' | 'close';

export interface CtaBandProps {
  content: MediaTextContent;
  /** Which shape to render. Defaults to the photographic band. */
  variant?: CtaBandVariant;
  /**
   * Which horizontal band of the photograph `object-cover` shows, as a fraction
   * from 0 (top) to 1 (bottom). `0.5` is the browser default and what every band
   * carried before the cultural page.
   *
   * It exists because this band is short and full-bleed — at 1912x372 it shows
   * about 300 of `image-69.jpg`'s 1013 rows — so the default centre crop cut the
   * adumu dancers off at the neck. `0.15` keeps every head in frame down to a
   * 2560px viewport.
   *
   * A number rather than an `object-[50%_15%]` class, for the reason Phase 13
   * gave when it moved the scrim out of a class name: a value nothing can read
   * is a value no gate can pin. `verify-cultural.mjs` asserts the computed
   * `object-position` against the derivation.
   *
   * Moving the window is a contrast question as well as an editorial one — the
   * upper third of that file is blown-out sky, the ground that broke the hero in
   * Phase 5. `derive-scrim.mjs` carries the cultural entry and its centre-crop
   * control: the reframe needs alpha 0.40 against 0.37, and this band ships
   * 0.72, so it costs nothing.
   */
  focalY?: number;
}

export function CtaBand({ content, variant = 'band', focalY = 0.5 }: CtaBandProps) {
  if (variant === 'cinematic') return <CinematicScreen content={content} focalY={focalY} />;
  if (variant === 'close') return <EditorialClose content={content} />;
  return <PhotographicBand content={content} focalY={focalY} />;
}

/**
 * Moment 7 — Travel With Purpose, and the page's only dark screen.
 *
 * ## Why it is a screen and not a band
 *
 * It was a `split` band: photograph on one side, three paragraphs and a gold
 * pill on the other, 779px tall. The approved rhythm gives moment 7 the
 * **Cinematic** mode at a full viewport height, and the argument is the same one
 * the hero makes — a photograph that shares its row with a column of body copy
 * is an illustration, not a composition. This is the one place on the page where
 * the plan asks for the picture to take the screen.
 *
 * ## The copy sits in a panel — decision D-2, 2026-09-03
 *
 * The moment carries the user's full Save the Mountains copy: two paragraphs,
 * 56 words, where it used to carry 25. Everything below this section is the
 * record of what those 25 words cost, and it is kept because it is the argument
 * for the panel rather than a relic of what the panel replaced.
 *
 * The short version: under a scrim, **copy is paid for in photograph**. Each
 * rendered line is another band of frame the overlay has to darken, so the copy
 * length and the amount of visible mountain are one quantity. 103 words became
 * 46, 46 became 25, and at 390 even 46 could not be made to work — the
 * measurement below records 70% of the phone frame's light removed and 3 of 24
 * bands untouched. Its own conclusion was *"the copy was the constraint, not the
 * gradient."*
 *
 * A panel breaks that coupling. The copy sits on its own ground at
 * `--panel-alpha`, so the ratio it reads at is a property of the panel and not
 * of how much frame it crosses. **Length stops costing photograph.** The
 * photograph reads above, below and beside the panel instead of underneath the
 * type, and how much of it survives is now set by the panel's inset — a layout
 * number — rather than by an editor's word count.
 *
 * ⚠ **The 9.22 floor did not move.** `purpose` is still `data-over-media` and
 * still absent from `verify-contrast`'s `DISPLAY_BLOCKS`, so the eyebrow and
 * body still answer to `read-over-photo`. `--panel-alpha` is derived against
 * that floor in `derive-scrim.mjs`. What changed is that the derivation now has
 * a single answer instead of one per width, per crop and per copy length.
 *
 * ---- the scrim derivation this replaced, and why it is kept ----
 *
 * ## The scrim was a bottom band, derived twice
 *
 * `kilimanjaro-ascent.jpg` puts bright sky and the summit ridge across the top
 * third and **every human figure between 51% and 96% of the frame height**. Copy
 * over a photograph answers to `verify-contrast`'s 9.22 `read-over-photo` floor
 * for anything under 40px, and this moment carries a 12px eyebrow and an 18px
 * body by specification. Derived flat over the whole screen that is **0.85**
 * slate or **0.81** brown-deep — at which point there is no photograph left at
 * all, only texture behind a dark rectangle.
 *
 * So the overlay pays for the scrim where the type is, which is findings §21's
 * lever 2 for the third time in this plan. `scripts/derive-scrim.mjs` solves the
 * band the copy actually crosses, at both shapes the block takes:
 *
 *   desktop 1440x900   copy in the bottom ~340px   rows 62-100%   needs 0.78
 *   phone    390x844   copy in the bottom ~560px   rows 34-100%   needs 0.77
 *
 * **0.83 ships** — the worse of the two plus this build's usual 0.05 — measuring
 * p5 10.82:1 and 11.02:1 against the 9.22 floor. Findings §41.
 *
 * ⚠ **Not `ChapterMosaic`'s 0.86.** One page-wide density for the two dark
 * photographic overlays was the tempting move and is the one `derive-scrim`
 * exists to prevent: 0.86 was solved for a 130px label band on four other
 * photographs. The saving here was never in the alpha — it is in the **area**. A
 * flat wash covers the whole screen; this covers 38% of it on desktop and leaves
 * the sky, the ridge and the open plain untouched.
 *
 * ## The band was px and stepped at `nav`. Phase 6 anchors it to the block
 *
 * Decision W's reasoning was right and its implementation was one level too far
 * from the thing it describes. *"A percentage stop scales the scrim with the
 * viewport; the copy block it serves does not"* — true, so the band was written
 * in px and stepped at `nav`, because the block is a two-column row above that
 * breakpoint and a stack below it. Two hand-measured numbers, 580 and 400, for
 * a block whose height is neither of them.
 *
 * Measured at four widths (findings §11.4), the two numbers were wrong in both
 * directions at once:
 *
 *     390    ink starts **13px above** the flat band, in the ramp
 *     768    band overhangs the ink by 73px
 *     1440   band overhangs the ink by 68px
 *     1800   band overhangs the ink by 33px
 *
 * and at 390 the arithmetic could not fit at all: 580 flat + 90 + 200 of ramp is
 * **870px of scrim in an 844px frame**, so the falloff never completed and the
 * whole photograph — sky, summit ridge and all — was painted at no less than
 * 28%. The profile says it plainly: **69.6% of the phone frame's light removed,
 * 2 of 24 bands untouched, the top third down 38.5%**, against 0% at both
 * desktop widths. A gate that measures 1440 could not see it and a derivation
 * that never renders the page could not either.
 *
 * ## So the gradient is painted by the copy block itself
 *
 * The scrim is no longer an `absolute inset-0` sibling with a band measured up
 * from the section floor. It is the **background of the wrapper the copy sits
 * in**, whose box is by construction `18vh` + the copy + `10vh`. The flat
 * portion runs from the section floor to `--scrim-lead` above the copy's own
 * box, and the ramp is the rest of the top padding:
 *
 *     flat        0 → calc(100% - var(--scrim-pad) + var(--scrim-lead))
 *     28% stop    calc(100% - var(--scrim-pad) * 0.45)
 *     clear       100%
 *
 * Three properties follow, and they are the whole argument:
 *
 * - **There is no `nav` step, because there is nothing left to step.** The
 *   two-column row and the stack are different heights, and the wrapper is
 *   already both of them.
 * - **The flat band cannot miss the ink and cannot overhang it**, at any width
 *   or any copy length. `--scrim-lead: 3rem` is the margin above the copy box,
 *   and it is the same 48px everywhere by construction rather than by luck.
 * - **The scrim cannot reach past the block it serves.** Whatever the stops say,
 *   the paint stops at the wrapper, so `paintedBoxPctOfSection` is an upper
 *   bound the instrument records directly.
 *
 * ⚠ **The alpha is unchanged at 0.83.** This is a change of *where*, not of *how
 * dark* — the derivation in the section above still holds, every ink row still
 * sits on the flat 0.83 band, and `verify-contrast` measures the same
 * `data-over-media` subtree it always has. Re-deriving the alpha as well would
 * have made the two effects impossible to separate.
 *
 * ---- end of the superseded derivation ----
 *
 * Anchoring the gradient to the block was the right last move under a scrim and
 * it is what made the 390 failure legible: once the paint could not miss the ink
 * or overhang it, the only remaining variable was how much ink there was. That
 * is the measurement D-2 acts on. `--scrim-lead` and `--scrim-pad` are gone;
 * `18vh` / `10vh` survive as the panel's inset and no longer set any gradient.
 */
function CinematicScreen({ content, focalY }: { content: MediaTextContent; focalY: number }) {
  const { heading, eyebrow, body, image, cta } = content;

  return (
    /* `flex … justify-end` on the section with the copy in normal flow, rather
       than the hero's `absolute inset-0 flex items-end`. The hero's shape clips
       copy that outgrows the viewport against `overflow-hidden`; this one grows
       the section instead. The staged route exists to hand every section copy
       longer than it ships with, and a moment that silently loses the overflow
       is a moment the scaffolding cannot test. */
    <section className="relative flex min-h-screen w-full flex-col justify-end overflow-hidden bg-brown-deep">
      {image ? (
        <Image
          src={image.src}
          alt=""
          width={image.width}
          height={image.height}
          loading="lazy"
          sizes="100vw"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: `50% ${focalY * 100}%` }}
        />
      ) : null}

      {/* The photograph reads **above, below and beside** the panel: `pt-[18vh]`
          and `pb-[10vh]` hold the vertical band, and `HOME_WIDE_CONTAINER`'s
          `w-[90%]` holds the side gutters.

          Those two paddings are the same numbers the gradient used, and they now
          mean something simpler. They were `--scrim-pad`, the distance the ramp
          had to fall off across; they are now just the inset that keeps this from
          being a full-bleed bar. Shrinking them does not save contrast any more —
          it only takes photograph away. */}
      {/* **The reveal attaches here, to the copy block, not to the section.**

          The section is `min-h-screen`. At 390x844 it is at least as tall as the
          viewport, so it is already covering the whole screen by the time its own
          top edge has cleared any threshold — a section-level entrance there
          fires on content the reader is already reading, which is a flash rather
          than an arrival. The panel is the thing that can still be entered.

          This is the one place on the homepage where the two differ. The other
          eight revealed moments are shorter than a screen and take the reveal on
          their `data-home-section` wrapper. Findings 9.7. */}
      <Reveal className={`${HOME_WIDE_CONTAINER} relative pb-[10vh] pt-[18vh]`}>
        {/* **The panel, and it is the whole of decision D-2.**

            `--panel-alpha` is one number on one box. Contrast here is a property
            of the panel, not of the frame under it and not of how many lines the
            copy runs to, which is the difference that lets this moment carry the
            user's full copy where the gradient could carry 25 words.

            `data-over-media` stays on this element — it marks the subtree for
            `verify-contrast`'s pixel-sampling probe, and the panel is still
            painted over a photograph, so the measurement is still the right one.
            `purpose` is **not** in `verify-contrast`'s `DISPLAY_BLOCKS`
            (`verify-contrast.mjs:69`), so the 12px eyebrow and the 18px body
            answer to the full 9.22 `read-over-photo` floor.

            **86% = 0.81 derived + this build's usual 0.05 margin.** 0.81 is the
            whole-file bound for `brown-deep` over `kilimanjaro-ascent.jpg` at
            the 9.22 floor, measured p5 9.41 (`derive-scrim.mjs`, the
            `panel ground, wash` case). Whole-file rather than a band, because
            nothing pins which rows of the photograph sit behind a panel whose
            box moves with the viewport — the reasoning is written out in
            `derive-scrim.mjs` above `PURPOSE_CASES`.

            ⚠ **The old gradient shipped 0.83 and this ships 0.86, which is not
            a regression in visible photograph — it is a large improvement.** The
            gradient's 0.83 covered 38% of the screen on desktop and effectively
            all of it at 390; the panel's 0.86 covers only its own box. Alpha
            went up 0.03 and area went down by most of a screen. Reading the two
            numbers side by side without the areas is the mistake this note
            exists to prevent.

            ⚠ **The alpha is on the marked element, not on a parent.** The probe
            samples what this subtree renders over; a panel painted one level up
            would measure the same pixels and read as a different box. */}
        <div
          data-over-media="purpose"
          className="[--panel-alpha:86%] grid gap-x-16 gap-y-8 rounded-card bg-[color-mix(in_srgb,--theme(--color-brown-deep)_var(--panel-alpha),transparent)] px-6 py-10 text-white tablet:px-12 tablet:py-14 nav:grid-cols-[1.05fr_1fr] nav:items-end"
        >
          <div>
            <p className="label-ui pb-4 text-white">{eyebrow}</p>
            <h2 className="text-white">
              <SplitHeadingRuns heading={heading} />
            </h2>
          </div>

          {/* Still the second column, and the reason is now editorial rather
              than economic. Under the gradient this saved scrim area — copy set
              beside the headline cost nothing, copy set under it cost a band of
              frame per line. The panel has removed that price, and the two-column
              row survives it because a headline and its argument reading side by
              side is the shape this moment wants either way. */}
          <div>
            {body.map((paragraph) => (
              <p
                key={paragraph.slice(0, 48)}
                className="max-w-[46ch] pb-4 text-body leading-[1.6667] text-white last:pb-0"
              >
                {paragraph}
              </p>
            ))}

            {cta ? (
              <div className="pt-6 leading-none">
                <CtaButton cta={cta} />
              </div>
            ) : null}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/**
 * Moment 9 — Plan My Journey, on the warm ground.
 *
 * **Decision O, as a component.** The closing CTA was a full-bleed photographic
 * band like the one above it. Two dark photographic screens in the last three
 * moments is a page that ends on photography rather than on an invitation, and
 * it breaks the palette share the plan gates: warm off-white has to stay 65-80%
 * of the page by rendered height, and a second 500px band of scrimmed photograph
 * at the foot of it is most of the difference.
 *
 * So this variant has no photograph and no overlay. It is `paper`, ink copy,
 * slate heading, and the page's last gold pill — the one call to action the
 * whole sequence has been walking towards, which is exactly why nothing else in
 * moment 9 is allowed to be filled.
 *
 * ## The close now uses the shared homepage frame
 *
 * The measurement this docblock has always carried is the reason the constant
 * has a floor. At an 860px container the heading takes two lines at 52px and the
 * moment grows 57px for no editorial reason; at 1080 it is one line. The copy
 * under it keeps its own much narrower `62ch` measure, so the container width
 * sets the headline and nothing else — which is what makes the headline's
 * one-line width the right thing to derive the floor from.
 *
 * Phase 8 stabilized the old taper, but Phase 10 supersedes it: recognition and
 * the final CTA now share the same outer frame as every editorial moment. The
 * copy still keeps its own 62ch measure, so the wider frame changes alignment
 * without making the paragraph harder to read.
 *
 * ## Why it takes `SECTION_PADDING` rather than its own `py-10`
 *
 * It used to use `py-10 tablet:py-12`, and that made the page's ending the most
 * cramped moment on it. Measured ink-to-ink at 1440 (findings.md §6.2), the
 * editorial half of the page holds a 135-157px gap between moments; this one
 * arrived after 69px. The plan asks the close to "feel like a strong ending
 * rather than another content section" and to be given "enough breathing room",
 * and a moment set at 40/48px padding in a page built on 64/72px reads as the
 * opposite: a footnote after the recognition strip.
 *
 * The recognition strip above it keeps its own small padding on purpose — Phase
 * 7B wants it quiet and attached to the proof it corroborates. This is the one
 * boundary in the closing sequence that should match the page.
 */
function EditorialClose({ content }: { content: MediaTextContent }) {
  const { heading, eyebrow, body, cta } = content;

  return (
    <section className="w-full bg-paper">
      <div className={`${HOME_WIDE_CONTAINER} text-center ${SECTION_PADDING}`}>
        {eyebrow ? <p className="label-ui pb-3 text-slate">{eyebrow}</p> : null}

        <h2 className="pb-5 text-slate">
          <SplitHeadingRuns heading={heading} />
        </h2>

        {body.map((paragraph) => (
          <p
            key={paragraph.slice(0, 48)}
            className="mx-auto max-w-[62ch] pb-4 text-body text-ink last:pb-0"
          >
            {paragraph}
          </p>
        ))}

        {cta ? (
          <div className="pt-7 leading-none">
            <CtaButton cta={cta} className={BTN_CONTAINER_MARGIN} />
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** The original shape, unchanged, and what `/faqs`, `/cultural` and
    `/terra-tanganyika` still render. */
function PhotographicBand({ content, focalY }: { content: MediaTextContent; focalY: number }) {
  const { heading, eyebrow, body, image, cta } = content;

  return (
    <section className="relative w-full overflow-hidden bg-slate">
      {image ? (
        <Image
          src={image.src}
          alt=""
          width={image.width}
          height={image.height}
          loading="lazy"
          sizes="100vw"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: `50% ${focalY * 100}%` }}
        />
      ) : null}
      {/* **80% of brown-deep — a wash, not a scrim.** The history below is the
          derivation of the 72% neutral scrim this replaced, kept because it is
          still the argument for why a scrim on this band has to be measured
          rather than guessed.

          What changed is the *kind* of overlay. `derive-scrim.mjs` computes the
          minimum neutral alpha that carries copy over one particular photograph
          — which is the treatment nomad reserves for its hero and its short CTA,
          both of which carry a handful of huge words. For a band whose copy is
          read rather than glanced, nomad does something else entirely: it washes
          the photograph out at `rgba(32,55,59,.9)`, turning the image into
          texture so legibility stops depending on which photograph was uploaded.
          That collapses its ratio spread to ~4 where a mid-strength scrim leaves
          a spread of ~18.

          `brown-deep/80` is Terra's counterpart in Terra's own colour.

          **80%, not the 85% first shipped.** 85% came from solving the worst
          case on paper — white copy over a blown-out photograph — and that is
          the wrong number to solve for when the gate measures the actual
          photographs. Against the images this band really carries, 80% puts the
          16px body at 9.4:1 against the 9.22:1 floor, and every extra point of
          alpha past that buys margin nobody asked for by deleting photograph
          nobody agreed to lose. Terra's brown-deep is also much darker than
          nomad's teal — L 0.015 against 0.037 — so the same alpha erases far
          more image here than it does there. The floor is measured, so the alpha
          is tuned to the floor.

          The derived floor is still respected: 0.80 > 0.72, so this is stricter
          than the derivation, not a substitute for it. A third photograph is
          still a re-derivation rather than a guess.

          The body copy is now full white rather than `white/85`, for the same
          reason: nomad has no faded tier anywhere on its page.

          ---- the 72% derivation this replaced ----

          **72%, raised from 65% in Phase 13 — for margin, not to fix a failure.**
          White display type over photography does not clear contrast unaided;
          65% was chosen in Phase 8 by analogy with the hero rather than derived,
          and a scrim is a property of the photograph under it, so a second
          photograph made that worth checking.

          Two numbers, and they disagree — which is the point of keeping both.

          Derived (`scripts/derive-scrim.mjs`, p5 over the **whole band**):

            vehicle-with-elephants.jpg  (About)  body white/85 needs 0.64
            mkomazi-rhino-2.jpg         (FAQs)   body white/85 needs 0.69

          Observed (`verify-phase13.mjs`, p5 over the **region the copy occupies**):

            mkomazi-rhino-2.jpg at 0.65  →  4.81:1
            mkomazi-rhino-2.jpg at 0.72  →  5.68:1

          So 65% does **not** fail here: the copy sits in a centred 860px column
          over a darker part of the frame than the band average, and the
          derivation measures the whole band. The derivation is an argument, the
          rendered measurement is the observation, and where they disagree the
          observation wins — `derive-scrim.mjs` says as much in its own docblock.

          What the derivation did establish is that the margin was thin: 0.31
          above the requirement, where Phase 5 set the hero's scrim to carry
          5.67 against 4.5 and `PageBanner` ships 60% against a 51% floor. 72%
          puts this band on the same footing. The constraint throughout is the
          16px body at `white/85`, not the 48px heading, which clears at 0.48 —
          the smallest text sets the scrim, for the fourth time in this build.

          One value for the component rather than a per-content field: two
          full-bleed photographic bands should not sit at visibly different
          densities. Derived against both photographs it is used with, and the
          gate pins the value — a third photograph is a re-derivation, not a
          guess.

          **Phase 4 took that literally: 0.80 → 0.87.** The homepage's Travel
          With Purpose band is the fourth photograph this component carries, and
          it is `kilimanjaro.jpg` — a snow cone against open sky, the brightest
          subject any of them has had. It measured **8.97:1** on the rendered
          page against `verify-contrast`'s 9.22 `read-over-photo` floor.

          Re-deriving found two faults in the older numbers as well as the new
          failure, both of which only mattered once a fourth file arrived:

            - every earlier `CtaBand` entry in `derive-scrim.mjs` derives
              **slate**, and this band has painted brown-deep since Phase 13
              changed the overlay from a scrim to a wash;
            - and every one of them asks for **4.5**, which is WCAG AA and not
              the floor the contrast gate enforces for 16px over a photograph.

          Re-derived at the right colour and the right floor, the four
          photographs need 0.72 (cultural), 0.78 (Kilimanjaro), 0.79 (About) and
          **0.82 (the FAQs rhino, which binds)**. 0.87 is that worst case plus
          the margin this build has used since Phase 5. The two bands that were
          already passing get darker by the same step, which is the price of the
          component keeping one density — and the alternative, a per-band alpha,
          is the thing the paragraph above rules out. */}
      <div aria-hidden className="absolute inset-0 bg-brown-deep/87" />

      {/* `data-over-media` — measured by the gate's pixel probe. See `Hero`. */}
      <div
        data-over-media
        className="relative mx-auto max-w-[860px] px-[5%] py-20 text-center text-white tablet:py-28"
      >
        {/* A translucent scrim does not produce a fixed slate ground: bright
            pixels can still leave gold below AA. White is measured with the
            rest of this over-media copy and stays safe across photographs. */}
        {eyebrow ? <p className="label-ui pb-3 text-white">{eyebrow}</p> : null}

        <h2 className="pb-6 text-white">
          <SplitHeadingRuns heading={heading} />
        </h2>

        {body.map((paragraph) => (
          <p key={paragraph.slice(0, 48)} className="pb-4 text-body text-white last:pb-0">
            {paragraph}
          </p>
        ))}

        {cta ? (
          <div className="pt-6 leading-none">
            <CtaButton cta={cta} className={BTN_CONTAINER_MARGIN} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
