/*
 * Prices candidate manifesto runs against the ≤2-line contract, by rewriting the
 * live <ul> in the rendered page rather than rebuilding per candidate. Same
 * font, same frame, same wrap rules the gate measures.
 */
import { chromium } from 'playwright';
import { withServer } from '../../scripts/lib/server.mjs';

const PORT = 3278;
const WIDTHS = [390, 768, 1241, 1440, 1800];

/* Each candidate is a list of [place, detail]. */
const CANDIDATES = {
  'current (6)': [
    ['Kilimanjaro', 'in snow'],
    ['Lake Natron', 'pink with flamingos'],
    ['Mahale', 'chimpanzees at the shore'],
    ['Ruaha', 'wild and almost empty'],
    ['Udzungwa', 'rainforest into cloud'],
    ['Mafia', 'reef the mainland forgot'],
  ],
  'C: +2, three tightened': [
    ['Kilimanjaro', 'in snow'],
    ['Lake Natron', 'pink with flamingos'],
    ['Mahale', 'chimpanzees ashore'],
    ['Ruaha', 'wild and almost empty'],
    ['Kitulo', 'in flower'],
    ['Udzungwa', 'rainforest into cloud'],
    ['Pangani', 'dhows and ruins'],
    ['Mafia', 'the forgotten reef'],
  ],
  'E: +2, echo pair, one tightened': [
    ['Kilimanjaro', 'in snow'],
    ['Kitulo', 'in flower'],
    ['Lake Natron', 'pink with flamingos'],
    ['Mahale', 'chimpanzees ashore'],
    ['Ruaha', 'wild and almost empty'],
    ['Udzungwa', 'rainforest into cloud'],
    ['Pangani', 'at the river mouth'],
    ['Mafia', 'the reef the mainland forgot'],
  ],
  'F: +2, echo pair, none tightened': [
    ['Kilimanjaro', 'in snow'],
    ['Kitulo', 'in flower'],
    ['Lake Natron', 'pink with flamingos'],
    ['Mahale', 'chimpanzees at the shore'],
    ['Ruaha', 'wild and almost empty'],
    ['Udzungwa', 'rainforest into cloud'],
    ['Pangani', 'at the river mouth'],
    ['Mafia', 'reef the mainland forgot'],
  ],
  'G: +2, two tightened': [
    ['Kilimanjaro', 'in snow'],
    ['Kitulo', 'in flower'],
    ['Lake Natron', 'pink with flamingos'],
    ['Mahale', 'chimpanzees ashore'],
    ['Ruaha', 'wild and almost empty'],
    ['Udzungwa', 'rainforest into cloud'],
    ['Pangani', 'at the river mouth'],
    ['Mafia', 'the reef the mainland forgot'],
  ],
  'H: 7, Mafia out': [
    ['Kilimanjaro', 'in snow'],
    ['Kitulo', 'in flower'],
    ['Lake Natron', 'pink with flamingos'],
    ['Mahale', 'chimpanzees at the shore'],
    ['Ruaha', 'wild and almost empty'],
    ['Udzungwa', 'rainforest into cloud'],
    ['Pangani', 'dhows at the river mouth'],
  ],
};

await withServer(PORT, async (base) => {
  const browser = await chromium.launch();
  for (const width of WIDTHS) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
    await page.goto(`${base}/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    console.log(`\n================ ${width}px ================`);
    for (const [name, items] of Object.entries(CANDIDATES)) {
      const out = await page.evaluate((payload) => {
        const ul = document.querySelector('[data-manifesto] ul');
        ul.innerHTML = '';
        payload.forEach(([place, detail], i) => {
          const li = document.createElement('li');
          li.className =
            i === 0 ? 'inline' : "inline before:px-3 before:text-stone-dark before:content-['/']";
          li.innerHTML = `<span class="font-semibold">${place}</span> ${detail}`;
          ul.appendChild(li);
        });
        const range = document.createRange();
        const rects = [];
        const walk = document.createTreeWalker(ul, NodeFilter.SHOW_TEXT);
        let n;
        while ((n = walk.nextNode())) {
          range.selectNodeContents(n);
          for (const r of range.getClientRects())
            if (r.width > 0) rects.push({ top: Math.round(r.top), left: r.left, right: r.right });
        }
        const lines = [];
        for (const r of rects) {
          let L = lines.find((l) => Math.abs(l.top - r.top) <= 2);
          if (!L) { L = { top: r.top, left: r.left, right: r.right }; lines.push(L); }
          L.left = Math.min(L.left, r.left);
          L.right = Math.max(L.right, r.right);
        }
        lines.sort((a, b) => a.top - b.top);
        const box = ul.getBoundingClientRect();
        return {
          lineCount: lines.length,
          frame: Math.round(box.width),
          used: lines.map((l) => Math.round(l.right - l.left)),
          words: ul.textContent.replace(/\s+/g, ' ').trim().split(' ').length,
        };
      }, items);
      const lastFree = out.frame - out.used[out.used.length - 1];
      console.log(
        `${out.lineCount <= 2 ? '  ok ' : ' OVER'} ${name.padEnd(30)} ${out.lineCount} line(s), ` +
          `used ${out.used.join(' + ')} of ${out.frame}, last-line free ${lastFree}px, run ${out.words}w`,
      );
      await page.reload({ waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
    }
    await page.close();
  }
  await browser.close();
});
