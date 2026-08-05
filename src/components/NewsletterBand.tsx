import Image from 'next/image';
import { Button } from '@/components/Button';
import { TextField } from '@/components/FormField';
import { InertForm } from '@/components/InertForm';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
import type { ImageAsset, NewsletterContent } from '@/types/content';

/**
 * § 8 — "Subscribe to Our Newsletter for the Latest Safaris Updates and Offers".
 * New for Terra: asilia's newsletter is a button that opens a Gravity Forms
 * panel, which was on the do-not-clone list, so there was no form to port.
 *
 * A full-bleed background photograph (a dhow at sunset) with the heading and an
 * inline field + Subscribe button centred over it, which is the original's
 * layout. The scrim is the same requirement as the hero's: white display type
 * over a sunset fails contrast without it.
 *
 * **The form does not post.** No backend is in scope. It validates in the browser
 * and stops — see `FormField`.
 *
 * ⚠ The original's field is `name="form_fields[name]"` with `type="text"`, while
 * both its label and its placeholder read "Enter Your Email Address": a name
 * field collecting email addresses with no validation. That is open decision F,
 * and it lives in the *content data*, not here — whatever `field.type` says is
 * what renders, so resolving F is a one-line content edit either way.
 *
 * The field is `flex-1` against an `auto` button so the two sit on one line above
 * the phone breakpoint and stack below it, where a 130px-minimum button beside an
 * input leaves the input too narrow to read what you typed.
 */

export interface NewsletterBandProps {
  content: NewsletterContent;
  /** The band's background photograph. Not part of `NewsletterContent`. */
  image?: ImageAsset;
}

export function NewsletterBand({ content, image }: NewsletterBandProps) {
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
        />
      ) : null}
      <div aria-hidden className="absolute inset-0 bg-slate/65" />

      {/* `data-over-media` — measured by the gate's pixel probe, not by walking
          CSS backgrounds. See `HeroSlider`. */}
      <div
        data-over-media
        className="relative mx-auto max-w-[860px] px-[5%] py-16 text-center text-white tablet:py-20"
      >
        <h2 className="pb-8 text-white">
          <SplitHeadingRuns heading={content.heading} />
        </h2>

        <InertForm className="flex flex-col items-stretch gap-3 leading-none phone:flex-row phone:items-center">
          {content.fields.map((field) => (
            <div key={field.name} className="flex-1">
              <TextField field={field} tone="light" />
            </div>
          ))}
          <Button label={content.submitLabel} variant="primary" type="submit" className="shrink-0" />
        </InertForm>
      </div>
    </section>
  );
}
