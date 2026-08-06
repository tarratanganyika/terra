import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import type { TeamContent, TeamMember } from '@/types/content';

/**
 * "Meet our expert team behind your safari" — four cards under an eyebrow and a
 * heading.
 *
 * ## Decision G: the cards are typographic because the photograph is not theirs
 *
 * On the live site all four members share one image, `Hadzabe.jpg` — a close-up
 * of an identifiable Hadzabe man drawing on a carved stone pipe, captioned as
 * four different named employees. That is not a portrait reused; it is
 * documentary photography of an unrelated person under real staff names. So the
 * card keeps the original's two-part shape — a tile above a caption block — and
 * puts a monogram where the face was.
 *
 * The monogram comes from the content layer rather than from the name, and that
 * is not fussiness: "Eng. Isam" and "Isam" are two different people on this team
 * and the obvious rule gives them the same tile. `verify-phase7.mjs` asserts the
 * four are distinct.
 *
 * `member.image` is honoured when present. Nothing on this page supplies one,
 * but real headshots should be a content edit rather than a rebuild, and the
 * type has said so since Phase 7.
 *
 * ## Three colour choices, all forced by measurement
 *
 *   - **Eyebrow in slate, not the original's gold.** Gold on paper is 2.59:1.
 *     `contrast-audit.mjs` states the rule; three Phase 3 components broke it
 *     anyway, which is why it is repeated at every call site.
 *   - **Role in `gold-hover`, not `gold`.** The role is 12px on a brown ground,
 *     so it needs 4.5:1. Gold on brown is 3.64:1 — legal for large text only.
 *     `--color-gold-hover` is 4.63:1 on brown and was created in Phase 2 for
 *     exactly this case; nothing had used it until now.
 *   - **The monogram keeps plain gold** on the brown-deep tile, at 5.55:1. On
 *     the `brown` the tile started as it would have been 3.64:1 — legal, since
 *     it is display-sized, but only just, and only as large text. See the note
 *     on the tile for why the fill changed, which was a measurement problem
 *     rather than a contrast one.
 */

export interface TeamGridProps {
  content: TeamContent;
  id?: string;
}

function TeamCard({ member }: { member: TeamMember }) {
  return (
    <li className="overflow-hidden rounded-card bg-white shadow-[0_3px_10px_rgba(0,0,0,0.1)]">
      {/* The tile holds the aspect the photograph held, so a later content edit
          that supplies real headshots drops into a box the layout already
          reserves rather than reflowing the row.

          **A flat fill, not the gradient this started as**, and the reason is a
          blind spot rather than a preference. `CONTRAST_PROBE` gives up on any
          element with a `background-image` — a gradient has no single ground
          colour to resolve — and `measureOverMedia` only looks inside
          `data-over-media`. Under a gradient the monogram was measured by
          *neither* probe: the same shape as the Phase 5 finding where the nav
          fell between both and nine labels went unchecked while the numbers
          still looked healthy.

          brown-deep against the caption's brown is the step Phase 2 calibrated
          for the copyright bar (1.53:1), so the card still reads as two areas
          the way the original's photo-over-caption does, and gold on brown-deep
          measures 5.55:1 instead of the 3.64:1 it had on brown. */}
      <div className="relative flex aspect-[4/3] items-center justify-center bg-brown-deep">
        {member.image ? (
          /* eslint-disable-next-line @next/next/no-img-element -- unreachable on
             this page (decision G); kept so a headshot is a content edit. Sizing
             is unknown until one exists, which is what `next/image` needs. */
          <img
            src={member.image.src}
            alt={member.image.alt}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          /* `opsz 11` because globals.css binds the optical-size calibration to
             `h1..h4, blockquote`, and display type set in any other tag silently
             gets Bodoni's high-opsz cut — hairlines too thin at these sizes, which
             Phase 2 calibrated 11 specifically to hold. `ExperienceCarousel` and
             `NavDrawer` already carry the same escape hatch. */
          <span
            aria-hidden
            className="font-display text-[3.5rem] leading-none text-gold [font-variation-settings:'opsz'_11]"
          >
            {member.monogram}
          </span>
        )}
      </div>

      <div className="bg-brown px-4 py-5 text-center">
        <p className="font-display text-h3 leading-none text-white [font-variation-settings:'opsz'_11]">
          {member.name}
        </p>
        <p className="label-ui-light pt-1 text-gold-hover">{member.role}</p>
      </div>
    </li>
  );
}

export function TeamGrid({ content, id }: TeamGridProps) {
  const { eyebrow, heading, members } = content;

  return (
    <section id={id} className="w-full bg-paper">
      <div className="mx-auto max-w-[1280px] px-[5%] py-16 tablet:py-24">
        <div className="mx-auto max-w-[720px] pb-12 text-center">
          {eyebrow ? <p className="label-ui pb-3 text-slate">{eyebrow}</p> : null}
          <h2>
            <SplitHeadingRuns heading={heading} />
          </h2>
        </div>

        <ul className="grid grid-cols-1 gap-6 phone:grid-cols-2 tablet:grid-cols-4 tablet:gap-8">
          {members.map((member) => (
            <TeamCard key={member.id} member={member} />
          ))}
        </ul>
      </div>
    </section>
  );
}
