import type { ReactNode } from 'react';

import type { SplitHeading } from '@/types/content';

/**
 * Renders a `SplitHeading`'s two runs in the order the data declares.
 *
 * Ported unchanged from asilia — the type it consumes was already carried across
 * in Phase 2, so there was nothing to retokenise.
 *
 * The difference is upstream, in the data. asilia's originals wrap one run in
 * `<em>` in the source HTML, so its splits were *extracted*. Terra's headings are
 * plain strings — Phase 1 found no `<em>` in any of them — so adopting the design
 * language means *choosing* which word takes the script face ("Welcome to
 * *Terra Tanganyika*"). Those choices are content, recorded per heading in
 * `src/content/home.ts`, and a component cannot infer them.
 *
 * The `<em>` carries no styling here: globals.css owns the site-wide
 * `<em>`-in-heading rule (script family, `font-style: normal`, 1.4em inside `h1`
 * only). Components needing a different scale override on the heading element,
 * not on this.
 */
export function SplitHeadingRuns({ heading }: { heading: SplitHeading }) {
  const script: ReactNode = heading.script ? <em>{heading.script}</em> : null;
  const serif: ReactNode = heading.serif ?? null;
  const [first, second] = heading.scriptFirst ? [script, serif] : [serif, script];

  const joiner: ReactNode = heading.lineBreak ? <br /> : heading.separator === 'none' ? null : ' ';

  return (
    <>
      {first}
      {first && second ? joiner : null}
      {second}
    </>
  );
}
