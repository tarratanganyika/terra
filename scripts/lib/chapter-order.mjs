/**
 * The chapter-mosaic ordering predicates, in one place.
 *
 * ## Why these are a library and not two copies
 *
 * Phase 1 of `.planning/2026-09-01-homepage-credibility-fixes/` measured the
 * printed chapter numbers at 18 widths and found them ascending in visual
 * reading order at every one — so the brief's seventh item is **not a defect**.
 * That leaves Phase 8 with a pin rather than a fix, and a pin is only worth
 * anything if the thing it pins cannot drift away from it. `readingOrder` was
 * written twice for that measurement — once inside the gate, once inside the
 * throwaway sweep in the plan directory — and two copies of a predicate are how
 * a gate ends up agreeing with itself about a page that changed.
 *
 * Pure functions, no DOM: the geometry arrives from a page probe, which is what
 * lets the negative tests feed them mutated fixtures instead of a mutated site.
 */

/**
 * The four tiles in the order a reader meets them, derived by **vertical
 * overlap** rather than by equal `y`.
 *
 * The mosaic's top-row tiles have different heights at `nav` (8/4 columns over
 * 5/7), so a `y` tolerance either splits one row or merges two depending on the
 * constant picked — the tolerance would be tuned against one layout and wrong at
 * the other. Overlap is the property a reader actually uses: two tiles are on
 * the same row when they share more than half the shorter one's height.
 *
 * Accepts either `{ rect: { x, y, w, h } }` (the shape the credibility gate's
 * probe returns) or a flat `{ x, y, w, h }`.
 */
export function readingOrder(tiles) {
  const box = (t) => t.rect ?? t;
  const rows = [];
  for (const t of [...tiles].sort((a, b) => box(a).y - box(b).y)) {
    const bt = box(t);
    const row = rows.find((r) =>
      r.some((o) => {
        const bo = box(o);
        const top = Math.max(bo.y, bt.y);
        const bottom = Math.min(bo.y + bo.h, bt.y + bt.h);
        return bottom - top > Math.min(bo.h, bt.h) * 0.5;
      }),
    );
    if (row) row.push(t);
    else rows.push([t]);
  }
  return rows.flatMap((row) => [...row].sort((a, b) => box(a).x - box(b).x));
}

/**
 * Strictly ascending, read as numbers so `'01' → '02'` compares as 1 → 2 and a
 * repeat fails. An empty or single-tile sequence is vacuously ascending — the
 * "the mosaic renders" check is what owns a missing gallery.
 */
export function ascends(numbers) {
  return numbers.every((n, i) => i === 0 || Number(n) > Number(numbers[i - 1]));
}

/**
 * What is wrong with the declared numbering, as sentences — empty when nothing
 * is.
 *
 * This is the half of the pin that needs no browser, and it is the half most
 * likely to fire: the numbers are typed by hand in `home.ts` beside the ids, and
 * the mosaic fills its fixed slots from that array by **index**. Reordering the
 * array without renumbering it, or renumbering it without reordering, both put a
 * wrong number on screen — and the rendered checks only see it at the widths
 * they happen to visit, whereas this sees it every run.
 */
export function numberingIssues(chapters) {
  if (!Array.isArray(chapters) || chapters.length === 0) return ['no chapters declared'];

  const issues = chapters.flatMap((chapter, index) => {
    const expected = String(index + 1).padStart(2, '0');
    return chapter.number === expected
      ? []
      : [`${chapter.id ?? `#${index}`}: number "${chapter.number}" at declaration position ${index + 1} (expected "${expected}")`];
  });

  const ids = chapters.map((c) => c.id);
  const duplicates = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
  if (duplicates.length) issues.push(`duplicate chapter id(s): ${duplicates.join(', ')}`);

  return issues;
}
