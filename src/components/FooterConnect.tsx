import { socialIcons } from '@/components/icons';
import type { SocialLink } from '@/types/content';

/**
 * The footer's right-hand column: "Follow Our Social Media", a blurb, and the
 * four network marks. Ported from asilia's `FooterConnect` with its newsletter
 * CTA and B Corp lockup removed — Terra's newsletter is its own full-bleed
 * section (§ 8) rather than a button in the footer, and there is no B Corp
 * certification to lock up.
 *
 * ⚠ **All four `href`s are `null` on the live site.** The icons render and link
 * nowhere. **Decision F** resolved that in the content layer, not here: the
 * homepage ships no social entries at all, and `home.ts` carries the four
 * networks commented out so adding a real URL restores one.
 *
 * The null-href path stays, because the data still permits it and a partial set
 * is the likely next state — three real accounts and one that has not been set
 * up. Such an entry renders as a `<span>`, not as an `<a href="#">`. A link that
 * goes nowhere is worse than a mark that was never a link: it takes tab focus,
 * announces itself as a link, and does nothing.
 *
 * `socialIcons` is keyed by `SocialNetwork`, so a network the icon set does not
 * cover is a type error rather than a hole in the row.
 */

export interface FooterConnectProps {
  heading: string;
  blurb: string;
  socials: SocialLink[];
}

const MARK =
  'flex size-10 items-center justify-center rounded-full border border-white/25 text-white transition-all';

export function FooterConnect({ heading, blurb, socials }: FooterConnectProps) {
  return (
    <div>
      <h3 className="pb-6 text-white">{heading}</h3>

      {blurb ? <p className="pb-6 text-body text-white/85">{blurb}</p> : null}

      {/* An empty `ul` is not a row of nothing, it is a list that should not be
          announced. Decision F leaves the homepage with no social entries. */}
      {socials.length ? (
        <ul className="flex items-center gap-3">
          {socials.map((social) => {
            const Icon = socialIcons[social.network];
            return (
              <li key={social.network}>
                {social.href ? (
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.network}
                    className={`${MARK} hover:border-gold hover:bg-gold hover:text-ink`}
                  >
                    <Icon width={20} height={20} />
                  </a>
                ) : (
                  /* No destination, so no link. Labelled for a screen reader all
                     the same — the mark is still meaningful content. */
                  <span role="img" aria-label={social.network} className={MARK}>
                    <Icon width={20} height={20} />
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
