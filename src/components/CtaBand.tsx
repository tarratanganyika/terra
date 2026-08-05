import Image from 'next/image';
import { BTN_CONTAINER_MARGIN, CtaButton } from '@/components/Button';
import { SplitHeadingRuns } from '@/components/SplitHeadingRuns';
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

export interface CtaBandProps {
  content: MediaTextContent;
}

export function CtaBand({ content }: CtaBandProps) {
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
        />
      ) : null}
      {/* Same requirement as the hero and the newsletter band: white display
          type over photography does not clear contrast unaided. */}
      <div aria-hidden className="absolute inset-0 bg-slate/65" />

      {/* `data-over-media` — measured by the gate's pixel probe. See `HeroSlider`. */}
      <div
        data-over-media
        className="relative mx-auto max-w-[860px] px-[5%] py-20 text-center text-white tablet:py-28"
      >
        {/* Gold is legal here and only here among the eyebrows: the ground is a
            scrimmed photograph at slate/65, not paper. */}
        {eyebrow ? <p className="label-ui pb-3 text-gold">{eyebrow}</p> : null}

        <h2 className="pb-6 text-white">
          <SplitHeadingRuns heading={heading} />
        </h2>

        {body.map((paragraph) => (
          <p key={paragraph.slice(0, 48)} className="pb-4 text-body text-white/85 last:pb-0">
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
