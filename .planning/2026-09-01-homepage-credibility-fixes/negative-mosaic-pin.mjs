/* Phase 8 negative tests for the chapter-ordering pin.
   The pin is green on arrival — Phase 1 found no defect — so a RED run cannot
   exercise it, and a check nobody has ever seen fail is a check nobody has
   tested. These feed the predicates mutated fixtures instead of mutating the
   site: fast, deterministic, and each case names the regression it stands for. */
import { readingOrder, ascends, numberingIssues } from '../../scripts/lib/chapter-order.mjs';

let bad = 0;
let n = 0;
const t = (name, pass, detail = '') => {
  n++;
  if (!pass) bad++;
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

/* The shipping content, as the gate loads it. */
const REAL = [
  { id: 'north', number: '01' },
  { id: 'south', number: '02' },
  { id: 'west', number: '03' },
  { id: 'coast', number: '04' },
];

console.log('\n— 5a: the content-level numbering pin —');
t('positive control: the shipping four pass', numberingIssues(REAL).length === 0,
  numberingIssues(REAL).join(' · '));

/* The mosaic fills its slots by index, so each of these puts a wrong number on
   a tile even though every number 01–04 is still present exactly once. */
const reordered = [REAL[3], REAL[0], REAL[1], REAL[2]];
t('reordered array, numbers left alone → fires', numberingIssues(reordered).length > 0,
  numberingIssues(reordered)[0]);

const renumbered = [REAL[0], REAL[1], { id: 'west', number: '04' }, { id: 'coast', number: '03' }];
t('renumbered in place, order left alone → fires', numberingIssues(renumbered).length > 0,
  numberingIssues(renumbered)[0]);

t('a gap in the sequence (01,02,03,05) → fires',
  numberingIssues([...REAL.slice(0, 3), { id: 'coast', number: '05' }]).length > 0);

t('an unpadded number ("1") → fires',
  numberingIssues([{ id: 'north', number: '1' }, ...REAL.slice(1)]).length > 0);

t('a duplicated id → fires',
  numberingIssues([...REAL.slice(0, 3), { id: 'west', number: '04' }]).some((i) => /duplicate/.test(i)));

t('a fifth chapter appended → fires', numberingIssues([...REAL, { id: 'lakes', number: '04' }]).length > 0);
t('no chapters at all → fires', numberingIssues([]).length > 0);

console.log('\n— 5/5b: reading order from geometry —');
/* Measured at 1440 in Phase 1 (findings §10.1); heights derived from the areas. */
const AT_1440 = [
  { number: '01', rect: { x: 72, y: 3046, w: 859, h: 462 } },
  { number: '02', rect: { x: 947, y: 3046, w: 421, h: 462 } },
  { number: '03', rect: { x: 72, y: 3524, w: 531, h: 298 } },
  { number: '04', rect: { x: 619, y: 3524, w: 749, h: 298 } },
];
const seq = (tiles) => readingOrder(tiles).map((x) => x.number);
t('positive control: 1440 geometry reads 01→02→03→04',
  seq(AT_1440).join() === '01,02,03,04' && ascends(seq(AT_1440)), seq(AT_1440).join('→'));

/* A slot swap inside a row — the DOM is untouched, only the geometry moves. */
const swappedRow = AT_1440.map((tile, i) =>
  i === 2 ? { ...tile, rect: { ...tile.rect, x: 619 } }
  : i === 3 ? { ...tile, rect: { ...tile.rect, x: 72 } }
  : tile);
t('bottom row swapped left-for-right → out of order', !ascends(seq(swappedRow)), seq(swappedRow).join('→'));

/* Rows swapped: 03/04 above 01/02. */
const swappedRows = AT_1440.map((tile, i) => ({
  ...tile, rect: { ...tile.rect, y: i < 2 ? 3524 : 3046 },
}));
t('rows swapped top-for-bottom → out of order', !ascends(seq(swappedRows)), seq(swappedRows).join('→'));

/* The reason reading order is overlap and not equal `y`: a row whose tiles have
   different heights and different tops must still read as one row. */
const raggedRow = [
  { number: '01', rect: { x: 72, y: 3046, w: 859, h: 462 } },
  { number: '02', rect: { x: 947, y: 3120, w: 421, h: 300 } },
  { number: '03', rect: { x: 72, y: 3524, w: 531, h: 298 } },
  { number: '04', rect: { x: 619, y: 3524, w: 749, h: 298 } },
];
t('a ragged row (different heights, different tops) still reads as one row',
  seq(raggedRow).join() === '01,02,03,04', seq(raggedRow).join('→'));

/* And the converse: a genuine four-row stack must not be collapsed into one. */
const stacked = ['01', '02', '03', '04'].map((number, i) => ({
  number, rect: { x: 20, y: 2888 + i * 320, w: 350, h: 300 },
}));
t('a four-row stack reads top-to-bottom', seq(stacked).join() === '01,02,03,04');
t('the same stack, numbered backwards → out of order',
  !ascends(seq(stacked.map((s, i) => ({ ...s, number: ['04', '03', '02', '01'][i] })))));

t('a repeated number (01,02,02,04) is not ascending', !ascends(['01', '02', '02', '04']));

console.log(bad ? `\n${bad} of ${n} negative tests did not behave` : `\nall pin predicates behave — ${n} cases`);
process.exitCode = bad ? 1 : 0;
