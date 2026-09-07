import { chromium } from 'playwright';
import { startStaticServer } from '../../scripts/lib/server.mjs';

const server = await startStaticServer(3193);
const browser = await chromium.launch({ headless: true });

try {
  for (const width of [360, 390, 430, 768, 1024, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto('http://127.0.0.1:3193/destinations/southern-tanzania/', {
      waitUntil: 'networkidle',
    });
    const result = await page.evaluate(() => {
      const labels = [...document.querySelectorAll('#understand-the-south svg text')].map(
        (label) => {
          const box = label.getBoundingClientRect();
          return {
            text: label.textContent?.trim(),
            left: box.left,
            top: box.top,
            right: box.right,
            bottom: box.bottom,
            width: box.width,
            height: box.height,
          };
        },
      );
      const overlaps = [];
      for (let a = 0; a < labels.length; a += 1) {
        for (let b = a + 1; b < labels.length; b += 1) {
          const x = Math.min(labels[a].right, labels[b].right) - Math.max(labels[a].left, labels[b].left);
          const y = Math.min(labels[a].bottom, labels[b].bottom) - Math.max(labels[a].top, labels[b].top);
          if (x > 1 && y > 1) overlaps.push(`${labels[a].text} / ${labels[b].text}`);
        }
      }
      return {
        smallest: Math.min(...labels.map((label) => label.height)),
        largest: Math.max(...labels.map((label) => label.height)),
        overlaps,
        labels,
      };
    });
    console.log(`${width}px ${JSON.stringify(result)}`);
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
