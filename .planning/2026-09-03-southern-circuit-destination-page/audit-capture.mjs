import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { startStaticServer } from "../../scripts/lib/server.mjs";

const port = 3190;
const route = `http://127.0.0.1:${port}/destinations/southern-tanzania/`;
const output = new URL("./assets/polish-audit-final/", import.meta.url);
const viewports = [
  { name: "1440", width: 1440, height: 900 },
  { name: "1280", width: 1280, height: 800 },
  { name: "1024", width: 1024, height: 768 },
  { name: "768", width: 768, height: 1024 },
  { name: "430", width: 430, height: 932 },
  { name: "390", width: 390, height: 844 },
  { name: "360", width: 360, height: 800 },
];

await mkdir(output, { recursive: true });
const server = await startStaticServer(port);
const browser = await chromium.launch({ headless: true });
const report = {};

for (const viewport of viewports) {
  const page = await browser.newPage({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 1,
  });
  await page.goto(route, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "html{scroll-behavior:auto!important}" });
  await page.evaluate(async () => {
    const pause = (milliseconds) =>
      new Promise((resolve) => setTimeout(resolve, milliseconds));
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.62) {
      scrollTo({ top: y, behavior: "instant" });
      await pause(70);
    }
    scrollTo({ top: 0, behavior: "instant" });
    await pause(120);
  });

  report[viewport.name] = await page.evaluate(() => {
    const visibleText = (element) => element?.textContent?.replace(/\s+/g, " ").trim() ?? "";
    const boxes = [...document.querySelectorAll("main > *")].map((element, index) => {
      const box = element.getBoundingClientRect();
      const heading = element.querySelector("h1, h2, h3");
      const styles = getComputedStyle(element);
      return {
        index,
        tag: element.tagName.toLowerCase(),
        id: element.id || null,
        heading: visibleText(heading),
        top: Math.round(box.top + scrollY),
        height: Math.round(box.height),
        background: styles.backgroundColor,
      };
    });
    const headings = [...document.querySelectorAll("main h1, main h2, main h3")].map((heading) => {
      const box = heading.getBoundingClientRect();
      const styles = getComputedStyle(heading);
      return {
        tag: heading.tagName.toLowerCase(),
        text: visibleText(heading),
        top: Math.round(box.top + scrollY),
        left: Math.round(box.left),
        width: Math.round(box.width),
        height: Math.round(box.height),
        fontSize: styles.fontSize,
        lineHeight: styles.lineHeight,
      };
    });
    const images = [...document.images].map((image) => {
      const box = image.getBoundingClientRect();
      const styles = getComputedStyle(image);
      return {
        alt: image.alt,
        src: image.currentSrc.split("/").at(-1),
        top: Math.round(box.top + scrollY),
        left: Math.round(box.left),
        width: Math.round(box.width),
        height: Math.round(box.height),
        naturalWidth: image.naturalWidth,
        naturalHeight: image.naturalHeight,
        objectFit: styles.objectFit,
        objectPosition: styles.objectPosition,
      };
    });
    return {
      pageHeight: document.documentElement.scrollHeight,
      overflowX: document.documentElement.scrollWidth - innerWidth,
      boxes,
      headings,
      images,
    };
  });

  await page.screenshot({ path: new URL(`full-${viewport.name}.png`, output).pathname, fullPage: true });

  const stops = [0, ...report[viewport.name].boxes.slice(1).map((box) => Math.max(0, box.top - 72))];
  for (let index = 0; index < stops.length; index += 1) {
    await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), stops[index]);
    await page.waitForTimeout(40);
    await page.screenshot({ path: new URL(`frame-${viewport.name}-${String(index).padStart(2, "0")}.png`, output).pathname });
  }
  await page.close();
}

await writeFile(new URL("report.json", output), JSON.stringify(report, null, 2));
await browser.close();
await server.close();
