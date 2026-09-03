/* Sweeps the full-measure band to find where an eight-example run breaks to
   three lines — the gate samples 1241/1440/1800 and a band between them would
   be invisible to it. */
import { chromium } from 'playwright';
import { withServer } from '../../scripts/lib/server.mjs';

const PORT = 3279;
const RUNS = {
  'A  Kitulo a plateau in flower / Pangani dhows at the river mouth': [
    ['Kilimanjaro', 'in snow'], ['Lake Natron', 'pink with flamingos'],
    ['Mahale', 'chimpanzees at the shore'], ['Ruaha', 'wild and almost empty'],
    ['Kitulo', 'a plateau in flower'], ['Udzungwa', 'rainforest into cloud'],
    ['Pangani', 'dhows at the river mouth'], ['Mafia', 'reef the mainland forgot'],
  ],
  'B  Kitulo in flower / Pangani dhows at the river mouth': [
    ['Kilimanjaro', 'in snow'], ['Lake Natron', 'pink with flamingos'],
    ['Mahale', 'chimpanzees at the shore'], ['Ruaha', 'wild and almost empty'],
    ['Kitulo', 'in flower'], ['Udzungwa', 'rainforest into cloud'],
    ['Pangani', 'dhows at the river mouth'], ['Mafia', 'reef the mainland forgot'],
  ],
  'C  Kitulo in flower / Pangani at the river mouth': [
    ['Kilimanjaro', 'in snow'], ['Lake Natron', 'pink with flamingos'],
    ['Mahale', 'chimpanzees at the shore'], ['Ruaha', 'wild and almost empty'],
    ['Kitulo', 'in flower'], ['Udzungwa', 'rainforest into cloud'],
    ['Pangani', 'at the river mouth'], ['Mafia', 'reef the mainland forgot'],
  ],
};
const WIDTHS = [1241, 1260, 1280, 1300, 1320, 1340, 1366, 1400, 1440, 1536, 1600, 1680, 1800, 1920, 2560];

await withServer(PORT, async (base) => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1241, height: 900 }, deviceScaleFactor: 1 });
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  for (const [name, items] of Object.entries(RUNS)) {
    const row = [];
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(60);
      const r = await page.evaluate((payload) => {
        const ul = document.querySelector('[data-manifesto] ul');
        ul.innerHTML = '';
        payload.forEach(([place, detail], i) => {
          const li = document.createElement('li');
          li.className = i === 0 ? 'inline' : "inline before:px-3 before:text-stone-dark before:content-['/']";
          li.innerHTML = `<span class="font-semibold">${place}</span> ${detail}`;
          ul.appendChild(li);
        });
        const range = document.createRange();
        const tops = [];
        const walk = document.createTreeWalker(ul, NodeFilter.SHOW_TEXT);
        let n;
        while ((n = walk.nextNode())) {
          range.selectNodeContents(n);
          for (const rect of range.getClientRects()) {
            if (rect.width <= 0) continue;
            const t = Math.round(rect.top);
            if (!tops.some((x) => Math.abs(x - t) <= 2)) tops.push(t);
          }
        }
        return tops.length;
      }, items);
      row.push(`${width}:${r}${r > 2 ? '!' : ''}`);
    }
    console.log(`${name}\n   ${row.join('  ')}`);
  }
  await browser.close();
});
