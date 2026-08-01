/**
 * Re-probe of the mobile nav. The first pass in probe-behaviors.mjs reported
 * `opens: false` with only 2 items, but the screenshot taken in the same run
 * clearly showed a 9-item panel — `document.querySelector` had matched the
 * first of several `.elementor-nav-menu--dropdown` nodes, and that one is inert.
 * This resolves the panel by picking the widest/tallest visible match instead.
 *
 * Also records the hero's script-face heading, which the screenshot revealed is
 * already set in a handwriting font on the live site.
 *
 * Usage: node scripts/probe-nav.mjs
 */
import { chromium } from 'playwright';
import { readFile, writeFile } from 'node:fs/promises';

const URL = 'https://terratanganyikasafaris.com/';
const RAW = 'docs/research/terratanganyikasafaris.com/raw';

const browser = await chromium.launch();

// ------------------------------------------------------------ mobile nav ---
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  userAgent:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
});
const page = await ctx.newPage();
await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 90_000 });
await page.waitForLoadState('load', { timeout: 60_000 }).catch(() => {});
await page.waitForTimeout(2500);

/** The visible dropdown is whichever candidate actually has a box. */
const readPanel = () =>
  page.evaluate(() => {
    const cands = [...document.querySelectorAll('.elementor-nav-menu--dropdown, nav.elementor-nav-menu--dropdown, .elementor-nav-menu__container')];
    const scored = cands
      .map((el) => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return { el, area: r.width * r.height, r, s };
      })
      .sort((a, b) => b.area - a.area);
    const best = scored[0];
    if (!best) return null;
    const { el, r, s } = best;
    return {
      candidateCount: cands.length,
      display: s.display,
      position: s.position,
      visibility: s.visibility,
      opacity: s.opacity,
      background: s.backgroundColor,
      transition: s.transition,
      transform: s.transform === 'none' ? null : s.transform,
      box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
      itemCount: el.querySelectorAll('a').length,
      items: [...el.querySelectorAll('a')].slice(0, 15).map((a) => ({
        text: (a.innerText || '').replace(/\s+/g, ' ').trim(),
        href: a.getAttribute('href'),
        color: getComputedStyle(a).color,
        bg: getComputedStyle(a).backgroundColor,
        fontSize: getComputedStyle(a).fontSize,
        fontFamily: getComputedStyle(a).fontFamily.split(',')[0],
        padding: getComputedStyle(a).padding,
      })),
    };
  });

const before = await readPanel();
const toggleStyle = await page.evaluate(() => {
  const t = document.querySelector('.elementor-menu-toggle');
  if (!t) return null;
  const s = getComputedStyle(t);
  const r = t.getBoundingClientRect();
  return {
    aria: t.getAttribute('aria-expanded'),
    background: s.backgroundColor,
    color: s.color,
    size: `${Math.round(r.width)}x${Math.round(r.height)}`,
    borderRadius: s.borderRadius,
  };
});

await page.click('.elementor-menu-toggle', { timeout: 8000 });
await page.waitForTimeout(1200);
const after = await readPanel();
const toggleAfter = await page.evaluate(() => {
  const t = document.querySelector('.elementor-menu-toggle');
  const s = t ? getComputedStyle(t) : null;
  return t ? { aria: t.getAttribute('aria-expanded'), background: s.backgroundColor, color: s.color } : null;
});

// --------------------------------------------------- hero script heading ---
await ctx.close();
const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page2 = await ctx2.newPage();
await page2.goto(URL, { waitUntil: 'domcontentloaded', timeout: 90_000 });
await page2.waitForLoadState('load', { timeout: 60_000 }).catch(() => {});
await page2.evaluate(() => document.fonts.ready).catch(() => {});
await page2.waitForTimeout(2500);

const typography = await page2.evaluate(() => {
  const read = (el, label) => {
    if (!el) return null;
    const s = getComputedStyle(el);
    return {
      label,
      text: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 70),
      tag: el.tagName.toLowerCase(),
      fontFamily: s.fontFamily,
      fontSize: s.fontSize,
      fontWeight: s.fontWeight,
      fontStyle: s.fontStyle,
      lineHeight: s.lineHeight,
      letterSpacing: s.letterSpacing,
      textTransform: s.textTransform,
      color: s.color,
    };
  };
  const out = [];
  const hero = document.querySelector('.elementor-element-4b6e8d06');
  if (hero) {
    for (const h of hero.querySelectorAll('h1, .elementor-heading-title')) {
      out.push(read(h, 'hero'));
    }
  }
  for (const sel of ['h1', 'h2', 'h3', 'h5', 'h6', 'p', '.elementor-button-text']) {
    out.push(read(document.querySelector(sel), `first ${sel}`));
  }
  return out.filter(Boolean);
});

await browser.close();

const existing = JSON.parse(await readFile(`${RAW}/behaviors.json`, 'utf8'));
existing.mobileNav = { toggleBefore: toggleStyle, toggleAfter, before, after, opens: (after?.box.h ?? 0) > (before?.box.h ?? 0) };
existing.typography = typography;
await writeFile(`${RAW}/behaviors.json`, JSON.stringify(existing, null, 2));

console.log('=== mobile nav ===');
console.log('toggle before:', JSON.stringify(toggleStyle));
console.log('toggle after :', JSON.stringify(toggleAfter));
console.log('panel before :', JSON.stringify(before && { display: before.display, box: before.box, items: before.itemCount }));
console.log('panel after  :', JSON.stringify(after && { display: after.display, position: after.position, box: after.box, items: after.itemCount, bg: after.background, transition: after.transition }));
console.log('items:', (after?.items ?? []).map((i) => i.text).join(' | '));
console.log('\n=== typography ===');
for (const t of typography) {
  console.log(`${t.label.padEnd(18)} ${t.tag.padEnd(4)} ${t.fontFamily.split(',')[0].padEnd(22)} ${t.fontSize.padStart(7)}/${t.lineHeight.padEnd(8)} w${t.fontWeight} ${t.color}  "${t.text.slice(0, 38)}"`);
}
