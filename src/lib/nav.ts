/**
 * Does a nav item point at the page currently being viewed?
 *
 * Phase 10 found neither nav surface marked the current page, in the first build
 * where the question could be asked at all: until `/terra-tanganyika/` shipped
 * there was one page, and "which of these links is the one you are on" had no
 * answer to get wrong. The live site does mark it — WordPress emits
 * `aria-current="page"` and `.elementor-item-active` on the menu item for the
 * page being viewed, and `verify-phase10.mjs` derives the expected set from the
 * extracted DOM rather than from this comment.
 *
 * **Both sides are normalised.** Every href in the content layer ends in a slash,
 * because the live site is WordPress and the extraction was carried verbatim;
 * `usePathname()` does not promise the same form, and `trailingSlash: true`
 * means the two can disagree without anything looking wrong. A mismatch here
 * would be invisible — the link simply would not be marked — which is the same
 * class of silence Phase 9's 404 was.
 */
export function isCurrentPath(href: string | null | undefined, pathname: string | null): boolean {
  if (!href || !pathname) return false;
  const trim = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p);
  return trim(href) === trim(pathname);
}
