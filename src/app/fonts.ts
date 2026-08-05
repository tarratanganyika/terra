import localFont from 'next/font/local';

/**
 * Three self-hosted faces. No runtime request leaves the origin.
 *
 * The two display faces come from the asilia clone (locked decision #4: the
 * display voice is asilia's, the body voice is Terra's). The body sans is
 * Terra's own Open Sans, which replaces asilia's `Helvetica Neue` stack —
 * that stack was a system fallback, not a brand choice.
 */

/**
 * Display serif. Headings h1-h4 and blockquote.
 *
 * The `size-adjust` is inherited from asilia, where it was calibrated by DOM
 * measurement to match PP Fragment — a commercial face Terra has never used.
 * It is kept anyway, and the reason is worth stating: the whole rem type scale
 * in globals.css was measured against Bodoni Moda *as adjusted*. Dropping the
 * adjustment while keeping the scale would shift every heading by 2.3% against
 * the design it is meant to reproduce. The value is now a property of this type
 * system's calibration, not a leftover of the substitution it came from.
 */
export const displaySerif = localFont({
  src: './fonts/BodoniModa-Variable.woff2',
  weight: '400 700',
  style: 'normal',
  variable: '--font-display-serif',
  display: 'swap',
  declarations: [{ prop: 'size-adjust', value: '102.3%' }],
  fallback: ['Georgia', 'Times New Roman', 'serif'],
});

/**
 * Script accent — every `<em>` inside a heading.
 *
 * Terra's live site already runs a script face in this exact role ("Oooh Baby"
 * at 61px, for the hero tagline "Remarkable Safari Territory"), so this is a
 * substitution of one script for another rather than a new device. Same
 * reasoning as above for keeping asilia's `size-adjust`.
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
 * Body sans — Terra's brand face, latin subset of the Open Sans variable font.
 *
 * Deliberately carries **no** `size-adjust`. The display faces are stand-ins for
 * something else and are corrected towards it; Open Sans is the intended face
 * and is left at its own metrics. Its x-height runs larger than the Helvetica
 * stack asilia measured its body scale against, so body copy will read slightly
 * larger at the same nominal size. That is the expected cost of decision #4 and
 * is absorbed in the line-height rather than by squeezing the face.
 */
export const bodySans = localFont({
  src: './fonts/OpenSans-Variable.woff2',
  weight: '300 800',
  style: 'normal',
  variable: '--font-body-sans',
  display: 'swap',
  // Google serves this instance pinned to the default width axis; declaring it
  // stops a UA from synthesising a condensed cut for `font-stretch` values.
  declarations: [{ prop: 'font-stretch', value: '100%' }],
  fallback: ['Segoe UI', 'Helvetica Neue', 'Arial', 'sans-serif'],
});
