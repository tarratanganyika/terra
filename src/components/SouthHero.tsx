import { RiverSystem } from '@/components/RiverSystem';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import type { SouthernPageContent } from '@/types/content';

/**
 * The Southern Circuit's opening: a drawing of the river system, and two lines.
 *
 * ## Why there is no photograph here
 *
 * Because there is not one to use. The frame this hero wants — open country
 * reading as *scale* rather than an animal portrait — does not exist in
 * `public/assets/`, and the one candidate (`ruaha.png`: baobabs, two lionesses,
 * the valley running out behind them) is still blocked on provenance under
 * decision K. The brief rules out the usual substitution, correctly: a Serengeti
 * photograph at the top of a page about the south would undermine every sourced
 * sentence below it.
 *
 * Which turned a constraint into the better composition. "Large title,
 * paragraph and yellow button centred over a darkened photograph" is the exact
 * arrangement the brief asks this page to avoid, and a page whose whole argument
 * is that the south is one river system can open by *drawing that river system*.
 * The thesis is on screen before a word of it is read.
 *
 * ## Why the ground is dark
 *
 * Not for drama — for contrast, and the drama is a dividend. `SiteHeader` is
 * `bg-transparent` above the fold and its labels are `text-white` at every
 * scroll position (decision D). A hero on `paper` would put white 12px nav type
 * on `#fcf6ec`, around 1.1:1, which is not a scrim problem to be tuned but a
 * composition this system cannot render at all.
 *
 * `brown-deep` rather than `slate`: slate is the site's chrome colour and the
 * scrolled header's fill, so a slate hero would dissolve into the header the
 * moment the reader scrolled. Brown is the brand's other dark and it is warm,
 * which is what makes the page's ivory feel like arriving somewhere when
 * chapter 01 opens under it.
 *
 * ## The scrim, and why a thin drawing still needs one
 *
 * The rivers are hairlines at low opacity and the `h1` is 52–86px, so the
 * heading was never at risk. The eyebrow is 12px, and 12px needs 4.5:1 — the
 * same finding `PageBanner` records, where an `h1` and a tagline passed on every
 * slide while the eyebrow failed on two of four. The left-to-right gradient
 * guarantees the copy column sits on flat `brown-deep` whatever the drawing does
 * behind it, rather than on brown-plus-whatever-line-happens-to-pass.
 *
 * ## The index strip
 *
 * The bottom rule is the hero's edge and the page's contents at once: four parks
 * with the water each chapter is named for. It is real in-page navigation on a
 * long page, it previews the structure, and it states the river idea a second
 * time in a different register — all without a card, an icon or a second button.
 */

export interface SouthHeroProps {
  content: SouthernPageContent['hero'];
  /** The chapter anchors, in order, so the index strip can link into the page. */
  index: { id: string; park: string; river: string }[];
}

export function SouthHero({ content, index }: SouthHeroProps) {
  return (
    <section className="relative isolate overflow-hidden bg-brown-deep text-paper">
      {/* ⚠ **The drawing behind the type is a tablet-and-up composition.**
          It fills the band's height and anchors east — see `RiverSystem`'s note
          on why it fits rather than bleeds — so the Rufiji and the coast sit
          clear to the right of the copy with the Great Ruaha's headwaters
          running back underneath it.

          On a phone that arrangement fails completely, and stacking it would
          not have fixed it: at 390px the band is far taller than it is wide, so
          a system 1.3 times wider than it is tall fits to almost nothing and
          anchoring it east puts most of what is left off the left edge. What
          rendered was three unreadable diagonals crossing the word "optional."
          The map moves instead — see the in-flow copy below. */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-[6.5rem] top-[4rem] hidden tablet:bottom-[8.5rem] tablet:block"
      >
        <RiverSystem rivers={content.rivers} variant="hero" tone="on-dark" />
      </div>

      {/* See the note above: this exists for the 12px eyebrow, not the display
          type. It clears well before the eastern half so the Rufiji, the
          confluence and the coast are never sitting under a wash. Absent on
          phones, where there is nothing behind the copy to wash out. */}
      <div
        aria-hidden
        className="absolute inset-0 hidden bg-gradient-to-r from-brown-deep from-30% to-transparent to-62% tablet:block tablet:from-38% tablet:to-58%"
      />

      <div className="relative mx-auto flex min-h-[38rem] w-[90%] max-w-[1440px] flex-col justify-end pt-[calc(60px+5rem)] pb-0 tablet:min-h-[44rem] nav:min-h-[46rem] nav:pt-[calc(77px+7rem)]">
        <div className="pb-14 tablet:pb-20 nav:max-w-[62%]">
          <p className="label-ui text-gold-hover">{content.eyebrow}</p>

          {/* No size utility — `globals.css` owns the h1 ladder, and this is the
              page's only h1.

              ⚠ The measure is on the `h1`, not on the wrapper, and that is a
              bug fix rather than a preference. `ch` resolves against the
              element's own font: on the wrapper it was 18px Montserrat, so
              `max-w-[26ch]` came out around 250px and set a 72px display line
              six words tall. On the heading it is 72px Petrona, where the same
              unit means what it says. */}
          <h1 className="mt-5 max-w-[21ch] text-paper">
            <SplitHeadingRuns heading={content.heading} />
          </h1>

          <hr className="mt-8 w-16 border-0 border-t border-gold-hover" />

          {/* Full strength, like every other reversed run on this page — the
              site de-emphasises with size and weight, not with alpha. */}
          <p className="mt-6 max-w-[38ch] text-lead text-paper">{content.standfirst}</p>
        </div>

        {/* The phone's map: a band of its own, at the drawing's own proportion,
            where the whole system is legible.

            This is a **recomposition, not a stack**. The desktop arrangement
            puts the drawing behind the type, and at 390px that fails outright:
            the band is far taller than it is wide, a system 1.3 times wider than
            it is tall fits to almost nothing inside it, and anchoring east
            pushes most of what survives off the left edge. What rendered was
            three unreadable diagonals crossing the word "optional." A shape
            nobody can make out is not a smaller version of the argument; it is
            the absence of one. */}
        <div aria-hidden className="mb-14 aspect-[13/10] w-full tablet:hidden">
          <RiverSystem rivers={content.rivers} variant="hero" tone="on-dark" />
        </div>

        {/* The index. `nav` rather than a plain list: on a page this long these
            are the primary way back to a chapter, and a screen-reader user
            should be able to find them as navigation. */}
        <nav aria-label="Chapters" className="border-t border-paper/35">
          <ul className="grid grid-cols-2 tablet:grid-cols-4">
            {index.map((item, i) => (
              <li
                key={item.id}
                className="border-paper/25 not-last:border-r [&:nth-child(-n+2)]:border-b tablet:[&:nth-child(-n+2)]:border-b-0"
              >
                <a
                  href={`#${item.id}`}
                  className="group block py-5 pr-4 transition-colors hover:text-gold-hover focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-gold-hover tablet:py-7"
                >
                  {/* Full `paper` throughout, for the reason `SouthChapter`
                      records: `paper/55` measured 5.79:1 here against a 9.22
                      floor. The three tiers are carried by size and weight —
                      12px/400, 24px display, 12px/400 — which is how the rest
                      of this site separates a label from what it labels. */}
                  <span className="label-ui-light text-paper group-hover:text-gold-hover">
                    {String(i + 2).padStart(2, '0')}
                  </span>
                  <span className="mt-1 block font-display text-h3 text-paper group-hover:text-gold-hover">
                    {/* The park name without its "NATIONAL PARK" tail: the strip
                        is an index, and four repetitions of the same two words
                        is noise at 24px. */}
                    {item.park.replace(/\s+(NATIONAL PARK|MOUNTAINS NATIONAL PARK)$/, '')}
                  </span>
                  <span className="label-ui-light mt-1 block text-paper">
                    {/* Mikumi's river carries the clause that closes the page's
                        idea; at index size only the name of the water fits. */}
                    {item.river.split('—')[0].trim()}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
