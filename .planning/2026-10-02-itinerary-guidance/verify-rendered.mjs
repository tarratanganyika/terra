import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'parse5';

const root = new URL('../../', import.meta.url);
const text = node => node.nodeName === '#text' ? node.value : (node.childNodes ?? []).map(text).join('');
const all = node => [node, ...(node.childNodes ?? []).flatMap(all)];
const attr = (node, name) => node.attrs?.find(item => item.name === name)?.value;
const report = [];
const catalogue = parse(readFileSync(new URL('dist/itineraries/index.html', root), 'utf8'));
const cards = all(catalogue).filter(node => node.tagName === 'article' && attr(node, 'data-journey') !== undefined);
assert.equal(cards.length, 90);
const timing = new Set();
for (const card of cards) {
  const href = attr(all(card).find(node => node.tagName === 'a'), 'href');
  const document = parse(readFileSync(new URL(`dist${href}index.html`, root), 'utf8'));
  const nodes = all(document);
  const glance = Object.fromEntries(nodes.filter(node => node.tagName === 'dt' && attr(node, 'class') === 'kicker gold').map(node => [
    text(node).trim(), text(node.parentNode.childNodes.find(sibling => sibling.tagName === 'dd')).trim(),
  ]));
  assert.ok(glance['Best time to travel'].length > 40, href);
  timing.add(glance['Best time to travel']);
  assert.doesNotMatch(glance['Best time to travel'], /easiest game viewing|rivers shrink|Good all year\./i, href);
  if (['Climbing', 'Hiking', 'Culture & history, Hiking', 'Hiking, Culture & history'].includes(glance['Best for'])) {
    assert.doesNotMatch(glance['Best time to travel'], /Serengeti|calving|animals concentrate/i, href);
  }
  if (glance['Best for'] === 'Climbing') {
    assert.match(glance['Travel style'], /trek.*foot.*road transfers/i, href);
    assert.doesNotMatch(glance['Travel style'], /Mid-range|Budget|Luxury/, href);
    const hero = nodes.find(node => attr(node, 'class') === 'head-meta');
    assert.match(text(hero), /Mountain camping|Mountain huts/, href);
    const section = nodes.find(node => node.tagName === 'section' && node.childNodes?.some(child => child.tagName === 'h2' && text(child) === 'Stay and travel'));
    assert.doesNotMatch(text(section), /mid-range lodges|driven by your guide throughout|roof hatch/i, href);
    assert.match(text(card), /Mountain camping|Mountain huts/, href);
  }
  if (glance['Best for'].startsWith('Climbing,')) {
    const section = nodes.find(node => node.tagName === 'section' && node.childNodes?.some(child => child.tagName === 'h2' && text(child) === 'Stay and travel'));
    assert.match(text(section), /mountain|Meru|Machame|Lemosho/i, href);
    assert.match(text(section), /foot|Walk/i, href);
    assert.doesNotMatch(text(section), /driven by your guide throughout/i, href);
  }
  report.push({ href, timing: glance['Best time to travel'], travelStyle: glance['Travel style'] });
}
assert.equal(timing.size, 90, 'Every published timing paragraph is individually authored');
writeFileSync(new URL('rendered-report.json', import.meta.url), JSON.stringify(report, null, 2) + '\n');
console.log(`Verified timing and travel style on ${report.length} built pages and their catalogue cards; ${timing.size} distinct timing paragraphs.`);
