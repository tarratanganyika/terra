'use client';

import { ArrowRightIcon } from '@/components/icons';
import { cn } from '@/lib/utils';
import { openEnquiry } from '@/lib/enquiry';
import type { ButtonVariant, CtaLink } from '@/types/content';

/**
 * The site's only button. Four variants, three of them pill-shaped, all
 * uppercase. Ported from asilia's `Button`, retokenised to the Terra palette.
 *
 * **The palette collapse lands here.** asilia filled `primary` with terracotta
 * and `outline-dark` with navy — two different hues doing two different jobs.
 * Terra's kit has one accent, so locked decision #5 makes the variants differ by
 * *fill and weight* rather than by hue:
 *
 *   primary        gold fill,     ink label      the page's one call to action
 *   outline-white  1px white,     white label    over photography
 *   outline-dark   1px slate,     slate label    on paper / stone grounds
 *
 * The label colour on `primary` is the single most load-bearing line in the
 * repaint: asilia's white-on-terracotta is 4.6:1, but white on `#C78C00` is
 * **2.92:1** and fails AA. Ink on gold is 5.98:1. Verified by
 * `scripts/contrast-audit.mjs`, which is a phase gate — do not "fix" this to
 * white.
 *
 * `line-height` is deliberately unset, exactly as in asilia: the original leaves
 * it inherited, which is why the same button renders at different heights in the
 * header, the hero and the footer. Call sites own the leading. `text-[0.9rem]`
 * is an arbitrary value rather than the `text-small` token for the same reason —
 * the token would drag its paired line-height along with it.
 *
 * `'use client'` is here rather than at every call site. `opensEnquiry` CTAs need
 * an onClick, and putting the boundary on this leaf lets every section that
 * merely *contains* a button stay a server component. See `lib/enquiry.ts`.
 */

/**
 * The `.btn-container` margin ladder asilia measured: 8px around a button inside
 * a CTA wrapper below the tablet breakpoint, 0 at and above it. Applied by
 * `MediaTextSection` and `CtaBand`; nothing else carries it. The hero used to
 * be the third: `Hero` lays its two actions out with a flex gap instead, because
 * the ladder assumes one button in a wrapper and there are now two of different
 * shapes.
 */
export const BTN_CONTAINER_MARGIN = 'my-2 mr-2 tablet:m-0';

/**
 * The fourth variant, added by the homepage editorial refinement.
 *
 * **It carries no colour of its own.** Every other variant names both sides of
 * its pairing, because a fill has to. This one is a label and an arrow on
 * whatever is behind them, and the two grounds it serves want opposite ink:
 * white over the hero photograph, slate on the warm ground. `currentColor`
 * inherits from the section that placed it, which is one variant instead of two
 * and — more usefully — makes it impossible to ship the white one on paper.
 *
 * Gold is not available to it on either ground. `#c78c00` on paper measures
 * 2.59:1 against the 6.89 accent floor (findings §14), so the arrow is not a
 * place to reintroduce the accent.
 *
 * The pill classes are actively unset rather than absent: `cn()` merges these
 * over `BASE`, so `min-w-0`, `rounded-none` and `inline-flex` are how the shape
 * comes off. Dropping them from `BASE` instead would have moved three utilities
 * onto three other variants for one new one.
 */
const TEXT_ARROW =
  'group inline-flex min-w-0 items-center gap-2 rounded-none px-0 py-2.5 text-left font-semibold ' +
  'underline-offset-[6px] hover:underline ' +
  /* **The focus ring is part of the variant, not left to the UA.** Every pill
     has a border or a fill to change; this one has neither, so on a photograph
     the browser's 1px default is the only thing separating "focused" from "not
     focused" and it sits on whatever pixel happens to be behind it. 2px at a
     4px offset is what `ChapterMosaic` and `JourneyGallery` already draw, so the
     page has one focus treatment rather than three.

     `outline-current`, like the label and the arrow: this variant carries no
     colour of its own precisely so it can serve the white-over-photograph and
     the slate-on-paper grounds from one definition, and a fixed outline colour
     would be the one property that broke that. */
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current';

const VARIANTS: Record<ButtonVariant, string> = {
  /* Ground is `gold-hover`, not `gold`. Ink on gold is 5.98:1 — clears AA, sits
     under nomad's 6.89:1 accent floor, which is what its own filled button
     measures (white on #b2191a). Ink on gold-hover is 7.61:1.

     Hover inverts to an ink fill with gold-hover text, also 7.61:1, so the ratio
     is identical in both states — nomad does the same, inverting to transparent
     with red text. Terra cannot copy that literally: its accent is a light gold,
     and gold-hover on a light ground is 2.04:1. The inversion has to go to a
     dark fill for the gesture to survive the palette. */
  primary: 'bg-gold-hover text-ink px-4 py-2.5 font-semibold hover:bg-ink hover:text-gold-hover',
  'outline-white': 'border border-white text-white px-[19px] py-[9px] hover:bg-white hover:text-ink',
  'outline-dark': 'border border-slate text-slate px-4 py-2.5 hover:bg-slate hover:text-white',
  'text-arrow': TEXT_ARROW,
};

/* `btn-motion` rather than `transition-colors`: the hover crossfade and the
   0.97 press want different durations and different curves, which one
   `transition-property` list cannot express as utilities. See globals.css. */
const BASE =
  'relative inline-block align-middle min-w-[130px] cursor-pointer rounded-pill text-center text-[0.9rem] font-normal uppercase no-underline btn-motion';

export interface ButtonProps {
  label: string;
  href?: string;
  variant: ButtonVariant;
  /** Opens the enquiry modal instead of navigating. Mirrors `CtaLink.opensEnquiry`. */
  opensEnquiry?: boolean;
  /**
   * `submit` for the two form buttons. It is what makes the browser run
   * `required` and `type="email"` validation — a `type="button"` submit control
   * silently skips it, which would make the forms look validated and not be.
   */
  type?: 'button' | 'submit';
  className?: string;
  onClick?: () => void;
}

export function Button({
  label,
  href,
  variant,
  opensEnquiry,
  type = 'button',
  className,
  onClick,
}: ButtonProps) {
  const classes = cn(BASE, VARIANTS[variant], className);

  /* `aria-hidden` on the glyph and no label change: the arrow is the affordance
     drawn, not a word said. The 1px nudge on hover is the variant's whole
     feedback — it has no fill or border to invert — and rides `motion-safe:`
     because it is motion, small as it is. */
  const body =
    variant === 'text-arrow' ? (
      <>
        {label}
        <ArrowRightIcon className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
      </>
    ) : (
      label
    );

  /* An enquiry CTA is a <button>, never an <a href="#">: it does not navigate,
     so it should not read as a link to a screen reader or offer "open in new
     tab" to a mouse. This is true even when the content data carries an href —
     popup 842's trigger has one on the original and it goes nowhere. */
  if (opensEnquiry) {
    return (
      <button
        type="button"
        className={classes}
        onClick={() => {
          openEnquiry();
          onClick?.();
        }}
      >
        {body}
      </button>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} onClick={onClick}>
        {body}
      </a>
    );
  }

  return (
    <button type={type} className={classes} onClick={onClick}>
      {body}
    </button>
  );
}

/** Spreads a `CtaLink` straight from the content layer. Saves five call sites. */
export function CtaButton({ cta, className }: { cta: CtaLink; className?: string }) {
  return (
    <Button
      label={cta.label}
      href={cta.href}
      variant={cta.variant}
      opensEnquiry={cta.opensEnquiry}
      className={className}
    />
  );
}
