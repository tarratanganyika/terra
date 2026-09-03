import { icons } from '@/components/icons';
import type { ContactItem, IconKey } from '@/types/content';

/**
 * The footer's middle column: "Get In Touch" over three contact lines.
 *
 * **This is the component the spec called `FooterQuicklinks`, and it is not a
 * port.** asilia's is four columns of link groups over a row of five award
 * badges. Terra's footer has neither — Phase 1 measured three columns of
 * logo+blurb / contacts / socials, and Phase 2 typed `FooterContent` to match.
 * There was no content for asilia's component to render, so it was rebuilt to
 * what the section actually holds rather than ported and left half empty.
 *
 * The glyphs are keyed by `ContactItem.kind`, so a new kind is a type error here
 * rather than a blank space in the footer. `map-pin` is drawn for the address
 * line even though the original ships that one iconless: three lines where one
 * lacks a glyph reads as a missing asset, not as a design.
 */

const KIND_ICONS: Record<ContactItem['kind'], IconKey> = {
  address: 'map-pin',
  phone: 'phone',
  email: 'mail',
};

export interface FooterContactProps {
  heading: string;
  contacts: ContactItem[];
}

export function FooterContact({ heading, contacts }: FooterContactProps) {
  return (
    <div>
      <h3 className="pb-6 text-white">{heading}</h3>

      <ul className="flex flex-col gap-4">
        {contacts.map((contact) => {
          const Icon = icons[KIND_ICONS[contact.kind]];
          const line = (
            <>
              {/* Gold on slate is 4.91:1 — one of the pairings that survives the
                  collapse intact, and why the footer is where gold still reads. */}
              <Icon width={18} height={18} className="mt-1 shrink-0 text-gold" />
              <span>{contact.label}</span>
            </>
          );

          return (
            <li key={`${contact.kind}-${contact.label}`} className="text-body text-white/85">
              {contact.href ? (
                <a
                  href={contact.href}
                  className="flex items-start gap-3 no-underline transition-colors hover:text-gold"
                >
                  {line}
                </a>
              ) : (
                <span className="flex items-start gap-3">{line}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
