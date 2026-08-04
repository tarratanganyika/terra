'use client';

import { cn } from '@/lib/utils';
import { openEnquiry } from '@/lib/enquiry';
import type { ButtonVariant, CtaLink } from '@/types/content';

/**
 * The site's only button. Three variants, all pill-shaped, all uppercase.
 * Ported from asilia's `Button`, retokenised to the Terra palette.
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
 * `HeroSlider` and `MediaTextSection`; nothing else carries it.
 */
export const BTN_CONTAINER_MARGIN = 'my-2 mr-2 tablet:m-0';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-gold text-ink px-4 py-2.5 font-semibold hover:bg-gold-hover',
  'outline-white': 'border border-white text-white px-[19px] py-[9px] hover:bg-white hover:text-ink',
  'outline-dark': 'border border-slate text-slate px-4 py-2.5 hover:bg-slate hover:text-white',
};

const BASE =
  'relative inline-block align-middle min-w-[130px] cursor-pointer rounded-pill text-center text-[0.9rem] font-normal uppercase no-underline transition-all';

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
        {label}
      </button>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} onClick={onClick}>
        {label}
      </a>
    );
  }

  return (
    <button type={type} className={classes} onClick={onClick}>
      {label}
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
