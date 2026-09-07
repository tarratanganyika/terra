import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const route = "http://localhost:3000/destinations/southern-tanzania/";
const diagnostics = [];
page.on("console", (message) => diagnostics.push(`console:${message.type()}:${message.text()}`));
page.on("pageerror", (error) => diagnostics.push(`pageerror:${String(error)}`));
page.on("requestfailed", (request) =>
  diagnostics.push(`requestfailed:${request.url()}:${request.failure()?.errorText}`),
);

const sample = (label) =>
  page.evaluate((sampleLabel) => {
    const header = document.querySelector("header");
    return {
      label: sampleLabel,
      scrollY: Math.round(scrollY),
      className: header?.className,
      background: header ? getComputedStyle(header).backgroundColor : null,
    };
  }, label);

await page.goto(route, { waitUntil: "networkidle" });
const result = [await sample("initial")];

await page.evaluate(() => scrollTo({ top: 4400, behavior: "auto" }));
await page.waitForTimeout(40);
result.push(await sample("css-smooth / 40ms"));
await page.waitForTimeout(760);
result.push(await sample("css-smooth / 800ms"));

await page.goto(route, { waitUntil: "networkidle" });
await page.mouse.wheel(0, 500);
await page.waitForTimeout(40);
result.push(await sample("wheel / 40ms"));

await page.goto(route, { waitUntil: "networkidle" });
await page.addStyleTag({ content: "html{scroll-behavior:auto!important}" });
await page.evaluate(() => scrollTo({ top: 4400, behavior: "auto" }));
await page.waitForTimeout(40);
result.push(await sample("forced-auto / 40ms"));

console.log(JSON.stringify(result, null, 2));

await page.setViewportSize({ width: 1024, height: 768 });
await page.goto(route, { waitUntil: "networkidle" });
const menu = page.getByRole("button", { name: "Open menu" });
await menu.click();
await page.waitForTimeout(80);
console.log(
  JSON.stringify(
    {
      menuHydrated: await page.getByRole("dialog", { name: "Site navigation" }).isVisible(),
      bodyOverflow: await page.evaluate(() => getComputedStyle(document.body).overflow),
      scripts: await page.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .filter((entry) => entry.initiatorType === "script")
          .map((entry) => entry.name),
      ),
    },
    null,
    2,
  ),
);
console.log(JSON.stringify({ diagnostics }, null, 2));
await browser.close();
