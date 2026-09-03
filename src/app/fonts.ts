import localFont from 'next/font/local';

/**
 * Three self-hosted faces. No runtime request leaves the origin.
 *
 * The display serif and body sans were both replaced in Phase 3 of the homepage
 * redesign (decision J): Bodoni Moda → **Petrona**, Open Sans → **Montserrat**.
 * Sacramento stays, demoted from a per-heading device to a rare accent.
 *
 * Every `size-adjust` below is a **measured** number, not an inherited one.
 * `scripts/measure-typefaces.mjs` renders each face at 100px from these exact
 * woff2 files and reports x-height, cap-height and specimen width;
 * `scripts/measure-type-scale.mjs` then checks the choice against real copy on
 * real pages, which is where a line break actually happens.
 */

/**
 * Display serif. Headings h1-h4 and blockquote.
 *
 * `size-adjust: 106.2%` matches **x-height** to the outgoing Bodoni Moda as it
 * shipped (itself adjusted to 102.3%). The two faces are differently
 * proportioned — x:cap is 0.613 for Bodoni against 0.691 for Petrona — so no
 * single value can match both: x-height wants 106.2%, cap-height wants 119.7%,
 * a 13.5-point disagreement. x-height wins because it is what the eye reads as
 * "size", and because it moves display line length by only −0.9%, which is what
 * lets the measured rem scale in `globals.css` and its 541/768px step-downs
 * survive the swap. Matching cap-height instead would set every heading 11.7%
 * wider and break every measured line break. Findings §29.
 *
 * Petrona is a normally proportioned text serif where Bodoni is a Didone with an
 * unusually small x-height; that difference is exactly why Petrona reads warmer,
 * so it is not a defect to correct away.
 *
 * **No `opsz`.** Petrona's `fvar` carries `wght` alone (100–900). The
 * `font-variation-settings: "opsz" 11` that `globals.css` bound to every heading
 * was a property of Bodoni Moda and is removed with it — findings §56.
 */
export const displaySerif = localFont({
  src: './fonts/Petrona-Variable.woff2',
  weight: '100 900',
  style: 'normal',
  variable: '--font-display-serif',
  display: 'swap',
  declarations: [{ prop: 'size-adjust', value: '106.2%' }],
  fallback: ['Georgia', 'Times New Roman', 'serif'],
});

/**
 * Script accent — a rare accent, not a per-heading device.
 *
 * Terra's live site already runs a script face in this role ("Oooh Baby" at
 * 61px, for the hero tagline "Remarkable Safari Territory"), so Sacramento is a
 * substitution of one script for another rather than a new device. Its
 * `size-adjust` is inherited from the asilia build and is **left untouched**:
 * unlike the two faces above, this one is not being replaced, so the value still
 * describes the face it was calibrated against.
 */
export const displayScript = localFont({
  src: './fonts/Sacramento-Regular.woff2',
  weight: '400',
  style: 'normal',
  variable: '--font-display-script',
  display: 'swap',
  declarations: [{ prop: 'size-adjust', value: '112.2%' }],
  fallback: ['Segoe Script', 'cursive'],
});

/**
 * Body sans — latin subset of the Montserrat variable font.
 *
 * `size-adjust: 102%` matches Open Sans's vertical size cleanly, and unusually
 * the two targets agree: both faces run x:cap 0.750, so x-height and cap-height
 * ask for the same adjustment to 0.0 points. Nothing is being traded here.
 *
 * **What is not free is width.** Montserrat sets the same specimen **+11.0%
 * wider** than Open Sans, and `size-adjust` scales both axes together so it
 * cannot correct one without undoing the other. Roughly 10% fewer characters
 * per line at any container width, and noticeably wider uppercase runs in the
 * nav and the eyebrows. That cost is measured rather than adjusted away —
 * `scripts/measure-type-scale.mjs` for the paragraph measures,
 * `scripts/measure-nav-fit.mjs` for the header's horizontal budget.
 *
 * The `weight` range spans the face's full `wght` axis. It has to: Montserrat's
 * default instance is **Thin (100)**, where Open Sans's was 400, so a range
 * copied from the outgoing face would clamp the mapping and body copy could
 * render at a weight nobody asked for. Findings §56.
 */
export const bodySans = localFont({
  src: './fonts/Montserrat-Variable.woff2',
  weight: '100 900',
  style: 'normal',
  variable: '--font-body-sans',
  display: 'swap',
  // Montserrat's `fvar` has no `wdth` axis, so any `font-stretch` other than
  // 100% would be synthesised. Declaring it stops a UA from doing that.
  declarations: [{ prop: 'font-stretch', value: '100%' }],
  fallback: ['Segoe UI', 'Helvetica Neue', 'Arial', 'sans-serif'],
});
