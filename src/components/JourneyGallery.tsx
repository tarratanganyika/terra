import Image from 'next/image';
import { CtaButton } from '@/components/Button';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import { HOME_WIDE_CONTAINER, SECTION_PADDING } from '@/lib/section';
import type { JourneyCard, JourneysContent } from '@/types/content';

export interface JourneyGalleryProps {
  content: JourneysContent;
}

/**
 * Moment 6: three journeys, as one gallery.
 *
 * ## What this replaces
 *
 * `ItineraryCarousel` fed `itineraries.cards.slice(0, 3)` — three white rounded
 * cards inside a scroll shell, each a 3:2 photograph over a title, a paragraph
 * and a gold `View Tour` pill. Three gold pills in one moment is three times the
 * page's one-filled-CTA rule, and the carousel shell is machinery for six cards
 * that only ever held three.
 *
 * This is a plain three-column gallery. Nothing scrolls, nothing is hidden, and
 * the moment's mode in the rhythm table is **Gallery** — which a carousel is
 * not, because a carousel shows one or two of three.
 *
 * ## The card is the Nomad model, and the duration is the reason
 *
 * `nomad-tanzania.com/safaris/itineraries` sets each card as a **days badge
 * reversed out over the photograph**, then the title, then the regions in small
 * caps, then a season window. The badge is the move worth taking: a duration is
 * metadata, and over the picture it reads as a label on the journey rather than
 * as the first words of a sentence. Findings §36.
 *
 * Terra's own extracted six carry no duration at all, which is why the content
 * comes from `kanuthadventures.com` instead (decision Y) — its six products each
 * state one in the title, so `10 Days` is sourced rather than estimated.
 *
 * ## There is no price, and the gate enforces it
 *
 * The Kanuth cards print `PRICE FROM $2,690 Pp`. Those are another operator's
 * numbers, and on this page they would be a claim about *Terra's* pricing with
 * no source behind it — the §30 test, failed. Nomad, which this project has
 * measured itself against since Phase 0, shows no price anywhere on that page
 * and lets duration and region do the work.
 *
 * `JourneyCard` therefore has no price field, and
 * `verify-homepage-journey` fails on any currency symbol in the rendered moment,
 * so a price cannot arrive later as a string in a title either. Decision Z.
 *
 * ## The band is 16:9, and the budget is why
 *
 * The rhythm table gives moment 6 — journeys **and** the reasons strip attached
 * under them — 1.1 viewport heights together, which is 990px at the measuring
 * size. A 3:2 band put the gallery at 732px on its own and left 258 for a strip
 * that needs about 300, so one of the two had to give and it is this one: 16:9
 * takes 37px off every card and is the more editorial crop for a photograph in a
 * row of three, where 3:2 starts to read as a stack of postcards.
 *
 * The rest of the card is on a tighter step than the page's editorial sections —
 * `pb-1` / `pb-2` / `pb-4` rather than `pb-3` / `pb-5` — for the same reason a
 * caption is set tighter than body copy: four short lines under a photograph are
 * one block, and spacing them like paragraphs makes them four.
 *
 * ## Hover has to change the anchor, not only its children
 *
 * The first build's hover moved the photograph (a 5% scale) and the arrow (a
 * 1px nudge) and left the `<a>` itself untouched. Both are written here in
 * prose rather than as class strings on purpose: Tailwind v4 scans this file
 * for candidates and does not know a comment from markup, so a utility quoted
 * in a docblock is emitted as a live rule even after nothing uses it — the
 * same way `.planning/` prose was reaching the stylesheet before D16.
 * `verify-phase5` samples four affordances and reads the **hovered element's
 * own** computed style, so it reported `journey card link` as giving no
 * feedback — and it was right in a way that matters more than the check: a
 * whole-card target whose only cue is a 5% image scale is the kind of affordance
 * that quietly stops working and nobody notices, because no one property says it
 * is there.
 *
 * So the anchor carries `text-slate hover:text-ink` and the `Explore journey`
 * line takes `currentColor` instead of naming its own. The line darkens with the
 * hover, the anchor's computed `color` changes, and both the reader and the gate
 * have something to see. The title, regions and body set their own colours and
 * are deliberately unaffected — this is a cue, not a repaint.
 *
 * ## The scrim is a corner, not a band
 *
 * Unlike `ChapterMosaic`, whose overlay runs the full width of the tile's foot,
 * the only type over these photographs is a two-line badge in the top-left. A
 * full band would darken a picture for the sake of 90px of it, so this is a
 * corner wash: `brown-deep` at 0.86 — the alpha the mosaic derived for white
 * 12px type over the same kind of photograph, reused rather than re-derived
 * because the run, the colour and the floor are identical.
 *
 * The badge's second line, `Days`, is 12px white like the mosaic's `CHAPTER 0N`
 * and answers to the same 9.22 `read-over-photo` floor. The number itself is
 * larger and lighter-weight, so it clears by more.
 *
 * ⚠ **It is a radial with a flat centre, and the first build was neither.**
 * That one ramped `to bottom right` from 0.86 straight down to 40% at 120px and
 * clear at 220px, which has two faults the screenshot showed and no gate did —
 * the same pair as the mosaic's percentage stops (decision W):
 *
 * - **The type ran off the end of its own scrim.** The badge's far corner sits
 *   about 84px along that axis, where a linear ramp from 0.86 to 0.40 has
 *   already fallen to ~0.53. The contrast gate passed on all three photographs,
 *   but on the pixels underneath rather than on the alpha that was chosen.
 * - **It washed a quarter of the card** to serve a 60x60 badge, which on the
 *   Kilimanjaro frame read as a dark diagonal across the picture.
 *
 * So the shape follows the mosaic's: **flat 0.86 across the region the type
 * occupies — 95px of radius, against the badge's 84 — then a ramp out, clear by
 * 170.** Derived from the badge rather than from the card, which is why it is
 * both darker where the words are and lighter everywhere else.
 */

function Card({ card }: { card: JourneyCard }) {
  return (
    <li data-journey={card.id} className="h-full">
      <a
        href={card.href}
        /* `card-press` carries both timings this card needs — the hover colour
           crossfade at the site default and the 160ms press — because an element
           has one transition-property list and the colour utility, being in the
           utilities layer, would win against a shorthand written in components.
           The crossfade is unchanged; it moved, it did not go. See globals.css. */
        className="card-press group flex h-full flex-col rounded-card text-slate hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        <div className="relative overflow-hidden rounded-card bg-ink">
          <Image
            src={card.image.src}
            alt={card.image.alt}
            width={card.image.width}
            height={card.image.height}
            loading="lazy"
            sizes="(max-width: 768px) 90vw, (max-width: 1240px) 45vw, 30vw"
            className="aspect-[16/9] w-full object-cover transition-transform duration-300 motion-safe:pointer-fine:group-hover:scale-105"
          />

          {/* Corner wash rather than a foot band — see the docblock. `color-mix`
              on the theme variable because a gradient stop cannot take a `/86`
              opacity modifier.

              ⚠ **`rem`, not `px`, and the unit is the fix.** The stops were
              literals — flat to 95px, out by 170 — while everything they exist
              to cover is `rem`: the badge's `left-5 top-4` offsets, its 24px
              numeral and its 12px `Days`. At `wide` the page sets
              `html { font-size: 120% }`, so the type and its offsets grew and
              the wash did not. Measured: the badge's ink reaches **104px** along
              the radial's own diagonal at 1800 against a **95px** flat radius —
              +9px of type sitting on the ramp, where the alpha has already begun
              falling from 0.86 toward 0.30. Below `wide` it clears by 4–5px.

              This is `ChapterMosaic`'s `--scrim-band` overflow in a second
              component, and it survived because nothing could see it: the
              geometry is a literal inside a class string rather than a custom
              property a gate can read, and `verify-contrast` runs at 1440 only.
              It never became a *contrast* failure — the band samples 11.13–13.74
              against a 9.22 floor at 1800, because these three photographs
              happen to be dark in that corner — so it was a defect waiting on a
              lighter photograph, not one on the page today. Findings §10.6.

              10.625 / 5.9375 / 8.125rem are 170 / 95 / 130px at a 16px root, so
              the rendered geometry below `wide` is unchanged to the pixel; at
              1800 they become 204 / 114 / 156px and the ink's 104px reach clears
              the flat band by 10. */}
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(circle_10.625rem_at_top_left,color-mix(in_srgb,--theme(--color-brown-deep)_86%,transparent)_0px,color-mix(in_srgb,--theme(--color-brown-deep)_86%,transparent)_5.9375rem,color-mix(in_srgb,--theme(--color-brown-deep)_30%,transparent)_8.125rem,transparent_10.625rem)]"
          />

          {/* `data-over-media` — the ground is a gradient over a photograph,
              which the DOM-walking probe cannot resolve, so this subtree goes to
              the pixel sampler. See `scripts/lib/contrast-probe.mjs`. */}
          <p
            data-over-media="journey"
            data-journey-duration
            className="absolute left-5 top-4 leading-none text-white"
          >
            <span className="font-display text-h3">{card.duration.replace(/\s*days?$/i, '')}</span>
            <span className="label-ui block pt-1 text-white">Days</span>
          </p>
        </div>

        <div className="flex flex-1 flex-col pt-4">
          <h3 className="pb-1 text-h3 text-ink">{card.title}</h3>
          {/* The regions, as one line. `·` is drawn by the component rather than
              typed into the content, the same rule `ReviewsCarousel` follows for
              its quote marks: punctuation the design supplies is not copy. */}
          <p data-journey-regions className="label-ui pb-2 text-slate">
            {card.regions.join(' · ')}
          </p>
          <p data-journey-body className="pb-4 text-body text-ink">
            {card.body}
          </p>

          {/* Not a `Button`: the card is already the link, and a link inside a
              link is invalid. This is the same arrow treatment `text-arrow`
              draws, rendered as text that moves on the card's hover. */}
          {/* No colour of its own: it inherits the link's, which is what makes
              the hover visible *on the anchor* rather than only on its children.
              See the docblock. */}
          <span className="mt-auto inline-flex items-center gap-2 text-[0.9rem] font-semibold uppercase leading-none">
            Explore journey
            <span aria-hidden className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none">
              →
            </span>
          </span>
        </div>
      </a>
    </li>
  );
}

export function JourneyGallery({ content }: JourneyGalleryProps) {
  return (
    <section className="w-full bg-paper">
      {/* `HOME_WIDE_CONTAINER` — the one grid this moment shares with every
          interior homepage section. The three-card treatment and its internal
          spacing are unchanged.

          This moment had W11 worst: 215,460px² of photograph at 1440 and
          **196,296px² at 1800**, which is 0.17 and 0.11 screen-fulls — the least
          photographic moment on the page that contains a photograph at all, and
          shrinking. Findings §10.2. Phase 7 raised the shared cap 1600 → 1824
          (decision AE), which Phase 10 supersedes with the shared 1440px cap. */}
      <div className={`${HOME_WIDE_CONTAINER} ${SECTION_PADDING}`}>
        {/* No intro paragraph. The chapters lost theirs in Phase 5 for the same
            reason: the label and the heading are the whole of the section's
            prose, and every card below carries its own sentence. */}
        <div className="flex flex-wrap items-end justify-between gap-6 pb-8">
          <div className="max-w-[760px]">
            <p className="label-ui pb-3 text-slate">{content.eyebrow}</p>
            <h2 className="text-ink">
              <SplitHeadingRuns heading={content.heading} />
            </h2>
          </div>
          {/* The moment's one action, beside the heading rather than under the
              gallery — under it, a fourth full-width element reads as a fourth
              card. */}
          <div className="leading-none">
            <CtaButton cta={content.cta} />
          </div>
        </div>

        <ul
          data-journey-gallery
          className="grid list-none grid-cols-1 gap-8 phone:grid-cols-2 nav:grid-cols-3"
        >
          {content.cards.map((card) => (
            <Card key={card.id} card={card} />
          ))}
        </ul>
      </div>
    </section>
  );
}
