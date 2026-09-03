import { cn } from '@/lib/utils';
import type { MapPlace, RiverGeometry } from '@/types/content';

/**
 * The Southern Circuit's river system, drawn from coordinates.
 *
 * ## Why this is a drawing and not a map component
 *
 * The page's argument is that the south is a drainage rather than a plain: the
 * Great Ruaha crosses Ruaha National Park and runs east, the Kilombero collects
 * what falls off the Udzungwa escarpment and meets the Luwegu, and from there
 * the river is the Rufiji, which crosses Nyerere and reaches the sea opposite
 * Mafia. That argument is a *shape*. A tiled basemap would bury it under roads,
 * borders and place names nobody asked for, and a static export has no server to
 * put behind one anyway.
 *
 * So: four rivers and one coastline, and nothing else. **No roads at all** —
 * which is how the brief's "do not invent road geometry" is answered. Not by
 * drawing roads carefully; by drawing none. The two ways into the south are set
 * as type in `SouthAtlas`, where a distance can carry the source it came from.
 *
 * ## The geography is in the content layer, and that is the point
 *
 * `southern-tanzania.ts` stores `[lon, lat]` pairs. This component projects them.
 * The alternative — a `d="M…"` string in here — would be unauditable: a reader
 * can hold a coordinate against an atlas and cannot hold a path string against
 * anything. The published anchors are listed in
 * `docs/research/southern-circuit/SOURCES.md`; the vertices between them are a
 * generalised course, which is what makes this a diagram rather than a claim to
 * survey accuracy.
 *
 * ## Projection
 *
 * Equirectangular with a `cos(meanLat)` correction on x. At 8°S that factor is
 * 0.990, so the correction moves things by about one per cent — small, and worth
 * doing anyway, because the alternative is a drawing that is *silently* 1% wrong
 * in one axis and nobody could tell which. A conic projection would be more
 * correct still and would need a reason; over four degrees of latitude there
 * isn't one.
 *
 * `viewBox` is derived from the data rather than fixed, so adding a river or
 * moving a label cannot push anything outside the frame.
 *
 * ## Two registers, one geometry
 *
 * `hero` draws the form alone: no labels, no dots, hairline strokes, and it is
 * allowed to bleed off the frame. `atlas` labels the parks, towns and the one
 * airstrip whose coordinates are published. Sharing the geometry is what makes
 * the second one legible — by the time a reader reaches the atlas they have
 * already seen this shape once at the top of the page.
 *
 * ## Why `tone` exists and is not inferred
 *
 * The two registers sit on opposite grounds. The hero is `brown-deep`, because
 * `SiteHeader` is transparent at rest with white labels — a light hero would put
 * white 12px type on warm ivory, which is the one composition this design system
 * cannot render. The atlas sits on paper. `slate/45` is a tributary on ivory and
 * is invisible on brown, so the palette has to switch with the ground.
 *
 * It is a prop rather than something derived from `variant` because ground is a
 * property of the *page's sequence*, not of the drawing — the same argument
 * `SectionGround` makes in `lib/section.ts`. A future caller wanting the labelled
 * map on a dark band should not have to fork the component to get it.
 *
 * ## Motion
 *
 * The rivers draw themselves in, once, when the section arrives — but no
 * JavaScript here does it. Every path carries `pathLength="100"`, which
 * renormalises its length to 100 user units whatever its real geometry, so one
 * CSS rule can dash every river without this component measuring anything. The
 * states hang off `[data-reveal]`, the attribute `Reveal` already sets, so the
 * map inherits the page's existing entrance vocabulary instead of inventing a
 * second one. See `.river-draw` in `globals.css`.
 *
 * The served HTML has no `data-reveal` attribute, so the settled drawing is what
 * a crawler and a no-JS reader get — the same rule the rest of the site's reveal
 * follows.
 */

/**
 * Padding around the data bounds, in projected units.
 *
 * **Per side, because the labels are not symmetrical.** A uniform pad clipped
 * *Mafia* to "MAF" — it is the easternmost place on the map and its label runs
 * outward from the last coordinate in the data, so the room it needs is room the
 * bounds cannot know about. West is padded less, and top and bottom least,
 * because nothing there sets type outside the drawing.
 */
const PAD = {
  hero: { top: 6, right: 6, bottom: 6, left: 6 },
  atlas: { top: 22, right: 130, bottom: 34, left: 64 },
} as const;

interface Projected {
  paths: {
    id: string;
    d: string;
    trunk: boolean;
    coast: boolean;
    name: string;
    label?: { x: number; y: number; anchor: 'start' | 'middle' | 'end' };
  }[];
  dots: (MapPlace & { x: number; y: number })[];
  viewBox: string;
}

type Pad = { top: number; right: number; bottom: number; left: number };

function project(rivers: RiverGeometry[], places: MapPlace[], pad: Pad): Projected {
  const all = rivers.flatMap((r) => r.points);
  const meanLat = all.reduce((sum, [, lat]) => sum + lat, 0) / all.length;
  /* Degrees of longitude are shorter than degrees of latitude everywhere but the
     equator, by exactly this factor. Without it the drawing is stretched east to
     west and the Rufiji's run to the coast reads longer than it is. */
  const k = Math.cos((meanLat * Math.PI) / 180);

  /* ×100 so the viewBox lands in a range where a 1px stroke is a sensible
     hairline, rather than in degrees where it would swamp the drawing. */
  const x = (lon: number) => lon * k * 100;
  /* Latitude is negative in Tanzania and y grows downward in SVG, so north is
     up by negating once here rather than flipping the whole group later. */
  const y = (lat: number) => -lat * 100;

  const xs = all.map(([lon]) => x(lon));
  const ys = all.map(([, lat]) => y(lat));
  const minX = Math.min(...xs) - pad.left;
  const minY = Math.min(...ys) - pad.top;
  const w = Math.max(...xs) - Math.min(...xs) + pad.left + pad.right;
  const h = Math.max(...ys) - Math.min(...ys) + pad.top + pad.bottom;

  return {
    paths: rivers.map((r) => {
      const anchorPoint = r.label ? r.points[r.label.at] : undefined;
      return {
        id: r.id,
        name: r.name,
        trunk: Boolean(r.trunk),
        coast: r.kind === 'coast',
        d: r.points
          .map(([lon, lat], i) => `${i === 0 ? 'M' : 'L'}${x(lon).toFixed(1)} ${y(lat).toFixed(1)}`)
          .join(' '),
        label:
          r.label && anchorPoint
            ? {
                x: x(anchorPoint[0]) + (r.label.dx ?? 0),
                y: y(anchorPoint[1]) + (r.label.dy ?? 0),
                anchor: r.label.anchor ?? 'middle',
              }
            : undefined,
      };
    }),
    dots: places.map((p) => ({ ...p, x: x(p.at[0]), y: y(p.at[1]) })),
    viewBox: `${minX.toFixed(1)} ${minY.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`,
  };
}

export interface RiverSystemProps {
  rivers: RiverGeometry[];
  /** Only the `atlas` variant draws these. */
  places?: MapPlace[];
  variant: 'hero' | 'atlas';
  /** Which ground the drawing sits on. See the note above. */
  tone?: 'on-light' | 'on-dark';
  className?: string;
}

export function RiverSystem({
  rivers,
  places = [],
  variant,
  tone = 'on-light',
  className,
}: RiverSystemProps) {
  const atlas = variant === 'atlas';
  const dark = tone === 'on-dark';
  const { paths, dots, viewBox } = project(rivers, atlas ? places : [], PAD[variant]);

  return (
    <svg
      viewBox={viewBox}
      /* Both registers **fit**; only the alignment differs. `slice` was the
         first instinct for the hero — let it bleed, the way a hero photograph
         would — and it destroyed the subject: the system is 1.3 times wider
         than it is tall, a hero band is not, and slicing scaled it until three
         unrecognisable diagonals were all that was left. A drawing whose whole
         job is to be read as a river system does not get cropped.

         The hero anchors **east** instead. Fitted to the band's full height and
         pushed right, the drawing lands with the Rufiji and the coast beside the
         type and the Great Ruaha's headwaters running back underneath it — so
         the composition comes from where the copy sits on the geography rather
         than from cropping it, and the reader's eye leaves the last line of the
         heading travelling downstream. */
      preserveAspectRatio={atlas ? 'xMidYMid meet' : 'xMaxYMid meet'}
      className={cn('block h-full w-full', className)}
      /* The hero's copy says what the drawing says, so there it is decoration.
         The atlas carries information — but all of it is also set as type in the
         routes and seasons beside it, so one label is the honest amount of
         alternative text rather than a transcription of every dot. */
      {...(atlas
        ? { role: 'img' as const, 'aria-label': 'Map of southern Tanzania showing the Rufiji, Great Ruaha, Kilombero and Luwegu rivers, the four national parks, and the coast.' }
        : { 'aria-hidden': true, focusable: false as const })}
    >
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {paths.map((p) => (
          <path
            key={p.id}
            d={p.d}
            /* Renormalises every path to 100 units so one CSS rule can dash
               them all without measuring geometry in JavaScript. */
            pathLength={100}
            className={cn(
              'river-draw',
              p.coast
                ? dark
                  ? 'stroke-paper/25'
                  : 'stroke-stone-dark/60'
                : p.trunk
                  ? /* `gold-hover` on the dark ground, `gold` on the light one:
                       the lighter gold is the value the palette already carries
                       for accents over brown, and the darker one holds up
                       against ivory. */
                    dark
                    ? 'stroke-gold-hover'
                    : 'stroke-gold'
                  : dark
                    ? 'stroke-paper/55'
                    : 'stroke-slate/45',
            )}
            /* Heavier in the hero: there the drawing is the composition and has
               to hold its own against 72px display type, where in the atlas it
               sits under labels and a hairline is what keeps those readable. */
            strokeWidth={p.coast ? 1.6 : p.trunk ? (atlas ? 3.4 : 4) : atlas ? 2 : 2.4}
            /* The coast is a boundary, not a river; dashing it keeps the eye on
               the water and stops it reading as a fifth tributary. */
            {...(p.coast ? { strokeDasharray: '3 4' } : {})}
            style={{ transitionDelay: p.trunk ? '0ms' : '220ms' }}
          />
        ))}
      </g>

      {atlas ? (
        <g className="map-marks">
          {/* River names, in the river's own colour, so the tie between a
              chapter's eyebrow and a line on the map is made by the drawing
              rather than by the reader. Set below the place labels in weight and
              tracked wider — a river is a long thing and its name should read
              as running along rather than sitting at a point. */}
          {paths.map((p) =>
            p.label ? (
              <text
                key={`${p.id}-label`}
                x={p.label.x}
                y={p.label.y}
                textAnchor={p.label.anchor}
                dominantBaseline="middle"
                /* ⚠ **Never gold.** The trunk's label was `fill-gold` for one
                   build, to match its line, and gold on a light ground measures
                   2.59:1 against this project's 6.89 accent floor — the exact
                   rule `Button`'s `text-arrow` variant is written around and
                   `contrast-audit.mjs` states outright. Nine-pixel type is the
                   worst possible place to break it.

                   The trunk keeps its identity where identity is free: the line
                   is gold and 3.4 units where a tributary is 2. The label
                   separates by weight instead. */
                className={cn(
                  'font-sans uppercase',
                  dark ? 'fill-paper/75' : 'fill-slate/75',
                  p.trunk && 'font-semibold',
                )}
                fontSize={p.trunk ? 10 : 9}
                letterSpacing={1.6}
              >
                {p.name}
              </text>
            ) : null,
          )}
          {dots.map((d) => (
            <g key={d.id}>
              {d.kind === 'park' ? (
                <circle
                  cx={d.x}
                  cy={d.y}
                  r={5}
                  className={cn('fill-none', dark ? 'stroke-paper' : 'stroke-slate')}
                  strokeWidth={1.6}
                />
              ) : d.kind === 'airstrip' ? (
                /* A cross, not a third dot size: an airstrip is a different kind
                   of thing from a town and should not read as a smaller one. */
                <path
                  d={`M${d.x - 3.4} ${d.y} h6.8 M${d.x} ${d.y - 3.4} v6.8`}
                  className={dark ? 'stroke-paper/70' : 'stroke-slate/70'}
                  strokeWidth={1.4}
                />
              ) : (
                <circle cx={d.x} cy={d.y} r={2.4} className={dark ? 'fill-paper' : 'fill-slate'} />
              )}
              <text
                x={d.x + (d.anchor === 'start' ? 9 : d.anchor === 'end' ? -9 : 0)}
                y={d.y + (d.dy ?? 0)}
                textAnchor={d.anchor ?? 'middle'}
                dominantBaseline="middle"
                className={cn(
                  'font-sans uppercase',
                  dark ? 'fill-paper' : 'fill-slate',
                  d.kind === 'park' ? 'font-semibold' : 'font-normal',
                )}
                /* px inside an SVG viewBox are user units, not CSS pixels, so
                   this is a size relative to the drawing and scales with it —
                   which is what a map label should do. A `text-label` utility
                   would pin it to 12 CSS px and it would swell as the map
                   shrinks. */
                fontSize={d.kind === 'park' ? 11 : 9.5}
                letterSpacing={0.6}
              >
                {d.label}
              </text>
            </g>
          ))}
        </g>
      ) : null}
    </svg>
  );
}
