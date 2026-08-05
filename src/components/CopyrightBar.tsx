/**
 * The band at the very bottom of the page. A sibling of the footer, not a child
 * of it — asilia's structure, kept.
 *
 * **`brown-deep` is where the second palette collapse is spent.** asilia's
 * copyright bar is `teal-deep` against a `forest` footer: two different hues, a
 * 1.49:1 step apart. Terra's kit has one dark warm tone, so the spec called for a
 * *lightness* step to replace the hue step. This bar is the only place on the
 * homepage that step is visible, and `contrast-audit.mjs` pins it at 1.53:1 —
 * marginally more separation than the original had.
 *
 * Fully static. asilia's carries four legal links; `FooterContent` has none —
 * Phase 1 found no privacy, terms or cookie links anywhere on the page — so this
 * is one line of text.
 *
 * ⚠ The copyright reads **2024**, two years stale as of this rebuild. Carried
 * verbatim per the spec, and flagged as open decision F. It is a content edit.
 */

export interface CopyrightBarProps {
  copyright: string;
}

export function CopyrightBar({ copyright }: CopyrightBarProps) {
  return (
    <div className="w-full bg-brown-deep py-6 text-white">
      <div className="mx-auto max-w-[1280px] px-[5%] text-center">
        {/* `tracking-[0.28px]` is asilia's: this element is one of the handful on
            the page with a non-`normal` letter-spacing, and it is what keeps the
            small uppercase line from setting too tight. */}
        <p className="text-small tracking-[0.28px] text-white/85 uppercase">{copyright}</p>
      </div>
    </div>
  );
}
