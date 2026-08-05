import type { SVGProps } from 'react';
import type { IconKey, SocialNetwork } from '@/types/content';

/**
 * Every glyph the homepage needs, drawn as paths.
 *
 * The original pulls these from three separate icon fonts — Material Design
 * Icons (`mdi-check-decagram`, `mdi-numeric-1..3`), Ionicons (`ion-md-call`,
 * `ion-md-mail`) and Font Awesome (the footer socials) — roughly 900KB of font
 * files to render eleven marks. They are redrawn here so no icon font ships.
 *
 * `fill`/`stroke` are `currentColor` throughout, so one component covers every
 * colour the design puts a glyph in.
 *
 * There is deliberately **no logo component.** Terra has no vector logo: zero
 * `.svg` files exist across the 2,812 files in `old/wp-content/uploads`, and
 * every inline `<svg>` on the live page is an icon-font glyph or a third-party
 * widget. The mark is a raster asset carried in the content layer as an
 * `ImageAsset` — see `src/content/home.ts`. Its wordmark is white, which is a
 * live constraint on the header treatment (open decision D).
 *
 * The numeric marks in "Exclusive Experiences" (`mdi-numeric-1..3`) are not here
 * either: they are digits, and `ExperienceCard.index` renders them as text in the
 * display face rather than as glyphs.
 */

type IconProps = SVGProps<SVGSVGElement>;

/* -------------------------------------------------------------------------- */
/* Content glyphs                                                             */
/* -------------------------------------------------------------------------- */

/**
 * `mdi-check-decagram` — the badge beside each "Welcome to Terra Tanganyika"
 * feature. Path verbatim from Material Design Icons (Apache-2.0).
 */
export function CheckDecagramIcon(props: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <path
        fill="currentColor"
        d="M23 12l-2.44-2.78.34-3.68-3.61-.82L15.4 1.54 12 3 8.6 1.54 6.71 4.72l-3.61.81.34 3.68L1 12l2.44 2.78-.34 3.69 3.61.82 1.89 3.18L12 21l3.4 1.45 1.89-3.18 3.61-.82-.34-3.68L23 12zm-13 5l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"
      />
    </svg>
  );
}

/** `ion-md-call` — the header contact strip and the footer's phone line. */
export function PhoneIcon(props: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <path
        fill="currentColor"
        d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1c-9.39 0-17-7.61-17-17a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z"
      />
    </svg>
  );
}

/** `ion-md-mail` — the header contact strip and the footer's email line. */
export function MailIcon(props: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <path
        fill="currentColor"
        d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"
      />
    </svg>
  );
}

/** The footer's "Arusha, Tanzania" line. The original ships this one iconless. */
export function MapPinIcon(props: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <path
        fill="currentColor"
        d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* UI chrome                                                                  */
/* -------------------------------------------------------------------------- */

export function MenuIcon(props: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="12"
      viewBox="0 0 18 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M1 1h16M1 6h16M1 11h16" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="-8 -8 32 32"
      width="16"
      height="16"
      aria-hidden="true"
      {...props}
    >
      <path
        fill="currentColor"
        d="M16 2.67L13.33 0 8 5.33 2.67 0 0 2.67 5.33 8 0 13.33 2.67 16 8 10.67 13.33 16 16 13.33 10.67 8 16 2.67z"
      />
    </svg>
  );
}

/**
 * Carousel control. Drawn rather than pulled from Swiper's icon font.
 *
 * The orientation prop is `facing`, not `direction`: SVG already has a
 * `direction` attribute (`string | number` in `SVGProps`), so narrowing that
 * name to `'left' | 'right'` makes the component unassignable to the shared
 * `IconComponent` type in the registry below.
 */
export function ChevronIcon({
  facing = 'right',
  ...props
}: IconProps & { facing?: 'left' | 'right' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="12"
      height="20"
      viewBox="0 0 12 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={facing === 'left' ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
      {...props}
    >
      <path d="m2 2 8 8-8 8" />
    </svg>
  );
}

/**
 * Pause / play, for the hero slideshow's WCAG 2.2.2 control. Two bars and a
 * triangle, drawn rather than pulled from an icon font like the other eleven —
 * the original has no such control, so there was no glyph to redraw.
 */
export function PauseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={14} height={14} fill="currentColor" aria-hidden {...props}>
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={14} height={14} fill="currentColor" aria-hidden {...props}>
      <path d="M8 5.14v13.72a1 1 0 0 0 1.53.85l10.8-6.86a1 1 0 0 0 0-1.7L9.53 4.29A1 1 0 0 0 8 5.14Z" />
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="16"
      viewBox="0 0 20 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M1 8h17M12 2l6 6-6 6" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Social                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * The four networks the footer renders. Terra has no LinkedIn, so asilia's
 * fifth mark is not carried over.
 *
 * All four `href`s are `null` on the live site — the icons render but link
 * nowhere. That is open decision F, and it is a content problem, not an icon one.
 */

export function FacebookIcon(props: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="m16.345 13.049.518-3.233h-3.242V7.718c0-.884.452-1.747 1.904-1.747H17V3.218S15.662 3 14.384 3c-2.672 0-4.416 1.549-4.416 4.351v2.465H7v3.232h2.968v7.817a12.288 12.288 0 0 0 3.653 0v-7.816h2.724Z"
      />
    </svg>
  );
}

export function InstagramIcon(props: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M21.945 7.877c-.048-1.065-.22-1.793-.464-2.43a4.876 4.876 0 0 0-1.153-1.77 4.907 4.907 0 0 0-1.768-1.152c-.636-.248-1.364-.416-2.428-.464C15.063 2.013 14.722 2 12.01 2c-2.717 0-3.057.012-4.121.06-1.064.048-1.792.22-2.429.464-.66.256-1.22.596-1.772 1.153a4.91 4.91 0 0 0-1.152 1.77c-.244.636-.416 1.364-.464 2.43-.048 1.068-.06 1.408-.06 4.123 0 2.718.012 3.058.06 4.123.048 1.065.22 1.793.464 2.43a4.875 4.875 0 0 0 1.152 1.77 4.82 4.82 0 0 0 1.768 1.152c.637.248 1.365.416 2.429.464 1.068.048 1.408.06 4.12.06 2.717 0 3.057-.012 4.122-.06 1.064-.048 1.792-.216 2.428-.464a5.1 5.1 0 0 0 2.921-2.922c.244-.637.416-1.365.464-2.43.048-1.065.06-1.405.06-4.123 0-2.715-.016-3.055-.064-4.123ZM12.01 17.155a5.155 5.155 0 1 1 0-10.31 5.155 5.155 0 0 1 0 10.31Zm5.36-9.31a1.205 1.205 0 1 1 0-2.41 1.205 1.205 0 0 1 0 2.41Z"
      />
      <circle cx="12.01" cy="12" r="3.35" fill="currentColor" />
    </svg>
  );
}

export function YouTubeIcon(props: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M21.39 3.52a3.025 3.025 0 0 1 2.116 2.14c.514 1.9.494 5.86.494 5.86s0 3.94-.494 5.84a3.025 3.025 0 0 1-2.116 2.14C19.512 20 12 20 12 20s-7.493 0-9.39-.52a3.025 3.025 0 0 1-2.116-2.14C0 15.46 0 11.5 0 11.5s0-3.94.494-5.84C.771 4.62 1.601 3.78 2.61 3.5 4.488 3 12 3 12 3s7.512 0 9.39.52Zm-5.536 7.98-6.247 3.64V7.86l6.248 3.64Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function TripadvisorIcon(props: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M5.943 12.07c-.549 0-1.006.406-1.006.992 0 .54.411.991 1.006.991.594 0 1.005-.405 1.005-.991s-.457-.992-1.005-.992ZM17.965 12.07c-.548 0-1.006.406-1.006.992 0 .54.412.991 1.006.991.549 0 1.006-.405 1.006-.991s-.457-.992-1.006-.992Z"
      />
      <path
        fill="currentColor"
        d="M22.811 9.597C23.086 8.425 24 7.208 24 7.208h-3.977C17.783 5.766 15.04 5 12.069 5 8.96 5 6.08 5.811 3.84 7.208L0 7.254s.914 1.171 1.189 2.343A5.695 5.695 0 0 0 0 13.067c0 3.29 2.743 5.905 5.989 5.905 1.92 0 3.565-.901 4.708-2.208l1.28 1.893 1.28-1.939c.549.767 1.326 1.308 2.194 1.713a5.89 5.89 0 0 0 2.514.541c3.246 0 5.989-2.66 5.989-5.905a5.98 5.98 0 0 0-1.143-3.47ZM5.989 17.484c-2.423 0-4.388-1.983-4.388-4.417 0-2.435 1.965-4.372 4.388-4.372 2.422 0 4.388 1.937 4.388 4.372 0 2.434-1.966 4.417-4.388 4.417Zm12.022 0c-2.423 0-4.389-1.983-4.389-4.417 0-2.435 1.966-4.372 4.389-4.372 2.422 0 4.388 1.937 4.388 4.372 0 2.434-1.966 4.417-4.388 4.417Z"
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Registries                                                                 */
/* -------------------------------------------------------------------------- */

type IconComponent = (props: IconProps) => React.ReactElement;

/** Keyed by `SocialNetwork`, so a missing network is a type error, not a blank. */
export const socialIcons: Record<SocialNetwork, IconComponent> = {
  facebook: FacebookIcon,
  instagram: InstagramIcon,
  youtube: YouTubeIcon,
  tripadvisor: TripadvisorIcon,
};

/** Keyed by `IconKey`, so content can name a glyph and get it checked. */
export const icons: Record<IconKey, IconComponent> = {
  'check-decagram': CheckDecagramIcon,
  phone: PhoneIcon,
  mail: MailIcon,
  'map-pin': MapPinIcon,
  menu: MenuIcon,
  close: CloseIcon,
  chevron: ChevronIcon,
  'arrow-right': ArrowRightIcon,
};
