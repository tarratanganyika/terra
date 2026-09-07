import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { startStaticServer } from '../../scripts/lib/server.mjs';

const port = 3191;
const route = `http://127.0.0.1:${port}/destinations/southern-tanzania/`;
const output = new URL('./assets/polish-mode-audit/', import.meta.url);

const modes = [
  {
    name: 'reduced-motion',
    context: { reducedMotion: 'reduce' },
    css: 'html{scroll-behavior:auto!important}',
  },
  {
    name: 'no-logo',
    css: 'html{scroll-behavior:auto!important} img[alt^="Terra Tanganyika"]{visibility:hidden!important}',
  },
  {
    name: 'grayscale',
    css: 'html{scroll-behavior:auto!important;filter:grayscale(1)!important}',
  },
  {
    name: 'blur',
    css: 'html{scroll-behavior:auto!important} body{filter:blur(2px)!important} [data-reveal]{opacity:1!important;transform:none!important}',
  },
];

await mkdir(output, { recursive: true });
const server = await startStaticServer(port);
const browser = await chromium.launch({ headless: true });
const report = {};

for (const mode of modes) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    ...mode.context,
  });
  const page = await context.newPage();
  await page.goto(route, { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: mode.css });
  await page.evaluate(async () => {
    const pause = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.7) {
      scrollTo({ top: y, behavior: 'instant' });
      await pause(35);
    }
    scrollTo({ top: 0, behavior: 'instant' });
    await pause(900);
  });

  report[mode.name] = await page.evaluate(() => ({
    pageHeight: document.documentElement.scrollHeight,
    overflowX: document.documentElement.scrollWidth - innerWidth,
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    hiddenLogos: [...document.querySelectorAll('img[alt^="Terra Tanganyika"]')].filter(
      (image) => getComputedStyle(image).visibility === 'hidden',
    ).length,
    revealStates: [...document.querySelectorAll('[data-reveal]')].map((element) => ({
      state: element.getAttribute('data-reveal'),
      opacity: getComputedStyle(element).opacity,
      transform: getComputedStyle(element).transform,
    })),
  }));

  await page.screenshot({
    path: new URL(`${mode.name}-1440.png`, output).pathname,
    fullPage: true,
  });
  await context.close();
}

await writeFile(new URL('report.json', output), JSON.stringify(report, null, 2));
await browser.close();
await server.close();
