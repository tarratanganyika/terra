/* Eight examples, priced at the binding widths. `sep` is the separator padding
   utility — a lever that buys space without editing a word. */
import { chromium } from 'playwright';
import { withServer } from '../../scripts/lib/server.mjs';

const PORT = 3280;
const WIDTHS = [1241, 1280, 1366, 1440, 1800];
const SIX = {
  kilimanjaro: ['Kilimanjaro', 'in snow'],
  natron: ['Lake Natron', 'pink with flamingos'],
  mahale: ['Mahale', 'chimpanzees at the shore'],
  ruaha: ['Ruaha', 'wild and almost empty'],
  udzungwa: ['Udzungwa', 'rainforest into cloud'],
  mafia: ['Mafia', 'reef the mainland forgot'],
};
const run = (over = {}) => {
  const s = { ...SIX, ...over };
  return [s.kilimanjaro, s.natron, s.mahale, s.ruaha, s.kitulo, s.udzungwa, s.pangani, s.mafia].filter(Boolean);
};
const Kshort = ['Kitulo', 'in flower'];
const P = ['Pangani', 'dhows at the river mouth'];
const Pshort = ['Pangani', 'at the river mouth'];

/* Separator padding in px, per side. The shipped value is 12 (`before:px-3`).
   Applied through a stylesheet because a pseudo-element cannot take an inline
   style — and because a `before:px-2` class string only works if Tailwind
   generated it, which it has not: measured, that spelling produced *zero*
   padding, not 8px, and inflated the first pass of this table by 168px. */
const CASES = [
  ['A  both short, everything else verbatim, 12px (plan as written, short details)', run({ kitulo: Kshort, pangani: Pshort }), 12],
  ['B  both short, verbatim, 8px separators', run({ kitulo: Kshort, pangani: Pshort }), 8],
  ['C  both short + Mafia tightened, 12px', run({ kitulo: Kshort, pangani: Pshort, mafia: ['Mafia', 'the forgotten reef'] }), 12],
  ['D  both short + Mahale tightened, 12px', run({ kitulo: Kshort, pangani: Pshort, mahale: ['Mahale', 'chimpanzees ashore'] }), 12],
  ['E  both short + Mahale tightened, 10px', run({ kitulo: Kshort, pangani: Pshort, mahale: ['Mahale', 'chimpanzees ashore'] }), 10],
  ['F  both short + Mahale and Mafia tightened, 12px', run({ kitulo: Kshort, pangani: Pshort, mahale: ['Mahale', 'chimpanzees ashore'], mafia: ['Mafia', 'the forgotten reef'] }), 12],
  ['G  full Pangani + Mahale and Mafia tightened, 12px', run({ kitulo: Kshort, pangani: P, mahale: ['Mahale', 'chimpanzees ashore'], mafia: ['Mafia', 'the forgotten reef'] }), 12],
];

await withServer(PORT, async (base) => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1241, height: 900 }, deviceScaleFactor: 1 });
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  for (const [name, items, sep] of CASES) {
    const cells = [];
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(60);
      const r = await page.evaluate(({ payload, sep }) => {
        const ul = document.querySelector('[data-manifesto] ul');
        let sheet = document.getElementById('sep-probe');
        if (!sheet) { sheet = document.createElement('style'); sheet.id = 'sep-probe'; document.head.appendChild(sheet); }
        sheet.textContent = `[data-manifesto] ul li::before { padding-left:${sep}px !important; padding-right:${sep}px !important; }`;
        ul.innerHTML = '';
        payload.forEach(([place, detail], i) => {
          const li = document.createElement('li');
          li.className = i === 0 ? 'inline' : "inline before:px-3 before:text-stone-dark before:content-['/']";
          li.innerHTML = `<span class="font-semibold">${place}</span> ${detail}`;
          ul.appendChild(li);
        });
        const range = document.createRange();
        const lines = [];
        const walk = document.createTreeWalker(ul, NodeFilter.SHOW_TEXT);
        let n;
        while ((n = walk.nextNode())) {
          range.selectNodeContents(n);
          for (const rect of range.getClientRects()) {
            if (rect.width <= 0) continue;
            let L = lines.find((l) => Math.abs(l.top - rect.top) <= 2);
            if (!L) { L = { top: rect.top, left: rect.left, right: rect.right }; lines.push(L); }
            L.left = Math.min(L.left, rect.left); L.right = Math.max(L.right, rect.right);
          }
        }
        lines.sort((a, b) => a.top - b.top);
        const last = lines[lines.length - 1];
        return { n: lines.length, free: Math.round(ul.getBoundingClientRect().width - (last.right - last.left)) };
      }, { payload: items, sep });
      cells.push(`${width} ${r.n}L${r.n <= 2 ? `/${String(r.free).padStart(4)}px` : ' ✗    '}`);
    }
    console.log(`${cells.join('  ')}   ${name}`);
  }
  await browser.close();
});
