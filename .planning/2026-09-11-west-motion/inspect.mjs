// West page probe: horizontal overflow culprits and per-section screenshots (reduced motion, so nothing is pending).
// TERRA_URL=http://127.0.0.1:3231 node .planning/2026-09-11-west-motion/inspect.mjs [label]
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.TERRA_URL || 'http://127.0.0.1:3231';
const shots = `.planning/2026-09-11-west-motion/browser/${process.argv[2] || 'inspect'}`;
await mkdir(shots, { recursive: true });
const browser = await chromium.launch();
const sections = { hero: '.west-hero', water: '#tanganyika', panorama: '.approach-wide', mahale: '#mahale', gombe: '#gombe', kigoma: '#kigoma', kataviWide: '.katavi-wide', katavi: '#katavi', journeys: '.journeys', cta: '.cta' };

for (const [width, height] of [[320, 640], [390, 844], [768, 1024], [1440, 900]]) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  await page.goto(`${base}/destinations/western-tanzania/`, { waitUntil: 'networkidle' });
  const wide = await page.evaluate(() => [...document.querySelectorAll('main *')]
    .map(el => ({ el, right: el.getBoundingClientRect().right }))
    .filter(({ right }) => right > innerWidth + .5)
    .sort((a, b) => b.right - a.right).slice(0, 8)
    .map(({ el, right }) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')} right=${Math.round(right)} text="${(el.textContent || '').trim().slice(0, 40)}"`));
  console.log(width, 'overflow', await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), wide);
  for (const [name, selector] of Object.entries(sections)) {
    await page.locator(selector).first().screenshot({ path: `${shots}/${width}-${name}.png` });
  }
  await page.close();
}
await browser.close();
