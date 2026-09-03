import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * The project's font-size scale, declared to `tailwind-merge`.
 *
 * These are the `--text-*` names from `globals.css`'s `@theme`. Tailwind knows
 * them because it reads the theme; `tailwind-merge` does not, and its fallback
 * for an unrecognised `text-*` class is to treat it as a **colour**. So
 * `twMerge('text-h3 text-white')` saw two colours, resolved the conflict in
 * favour of the later one, and returned `text-white` — silently deleting the
 * size.
 *
 * Phase 10 found this on the nav drawer, where 24px display serif had been
 * rendering at the inherited 16px since Phase 3, on every page, in a component
 * whose own docblock says "24px/28px display serif". Four call sites were
 * affected; nothing looked broken, because the class was in the source, the
 * build was clean, and the element still had a size.
 *
 * It surfaced from an unrelated direction. Phase 10 marked the current page in
 * the drawer, and gold-on-brown is 3.64:1 — legal above 24px, where 3:1 applies,
 * and a failure below it. The contrast probe reads the *computed* size, so it
 * asked for 4.5:1 and failed. **A typography defect found by a colour check**,
 * because the probe measures what rendered rather than what was written.
 *
 * `verify-phase10.mjs` asserts this list against `globals.css`, so a token added
 * there and forgotten here fails a gate instead of silently losing its size.
 */
const FONT_SIZES = [
  'hero',
  'hero-md',
  'hero-sm',
  'script',
  'display',
  'display-md',
  'display-sm',
  'h2',
  'h2-sm',
  'statement',
  'statement-sm',
  'h3',
  'lead',
  'body',
  'small',
  'label',
];

/**
 * `twMerge`, taught the scale above.
 *
 * Conflict resolution is unchanged in both groups — `text-h3 text-h2` still
 * yields `text-h2`, and `text-gold text-white` still yields `text-white`. The
 * only difference is that a size and a colour are no longer mistaken for each
 * other, which is the whole reason `cn` exists: to let a caller override one
 * property without erasing another.
 */
const twMerge = extendTailwindMerge({
  extend: { theme: { text: FONT_SIZES } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
