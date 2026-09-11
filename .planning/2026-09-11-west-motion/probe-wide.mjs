// Sample a reveal's computed clip-path every few frames, to see whether it interpolates or jumps.
// TERRA_URL=http://127.0.0.1:3231 node .planning/2026-09-11-west-motion/probe-wide.mjs [selector] [fraction]
import { chromium } from 'playwright';

const base = process.env.TERRA_URL || 'http://127.0.0.1:3231';
const [selector = '.katavi-wide [data-reveal="wide"]', fraction = '.6'] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(`${base}/destinations/western-tanzania/`, { waitUntil: 'networkidle' });
const samples = await page.evaluate(async ([selector, fraction]) => {
  const el = document.querySelector(selector);
  const box = el.getBoundingClientRect();
  scrollBy({ top: box.top - (innerHeight - 32 - box.height * fraction), behavior: 'instant' });
  const out = [];
  const start = performance.now();
  while (performance.now() - start < 1400) {
    await new Promise(resolve => requestAnimationFrame(resolve));
    out.push(`${Math.round(performance.now() - start)}ms ${el.dataset.revealState} ${getComputedStyle(el).clipPath}`);
  }
  return out.filter((_, index) => index % 6 === 0);
}, [selector, Number(fraction)]);
console.log(samples.join('\n'));
await browser.close();
