import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { startStaticServer } from '../../scripts/lib/server.mjs';

const port = 3192;
const route = `http://127.0.0.1:${port}/destinations/southern-tanzania/`;
const output = new URL('./assets/polish-interaction-audit/', import.meta.url);

await mkdir(output, { recursive: true });
const server = await startStaticServer(port);
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

const errors = [];
page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
page.on('pageerror', (error) => errors.push(String(error)));
await page.goto(route, { waitUntil: 'networkidle' });

const describe = (element) => {
  if (!element) return null;
  const box = element.getBoundingClientRect();
  const styles = getComputedStyle(element);
  return {
    tag: element.tagName.toLowerCase(),
    label: element.getAttribute('aria-label') || element.textContent?.replace(/\s+/g, ' ').trim(),
    width: Math.round(box.width),
    height: Math.round(box.height),
    outlineWidth: styles.outlineWidth,
    outlineStyle: styles.outlineStyle,
    outlineColor: styles.outlineColor,
    background: styles.backgroundColor,
  };
};

await page.keyboard.press('Tab');
const firstFocus = await page.evaluate(() => {
  const element = document.activeElement;
  const box = element.getBoundingClientRect();
  const styles = getComputedStyle(element);
  return {
    tag: element.tagName.toLowerCase(),
    label: element.getAttribute('aria-label') || element.textContent?.replace(/\s+/g, ' ').trim(),
    width: Math.round(box.width),
    height: Math.round(box.height),
    outlineWidth: styles.outlineWidth,
    outlineStyle: styles.outlineStyle,
    outlineColor: styles.outlineColor,
    background: styles.backgroundColor,
  };
});

const toggle = page.getByRole('button', { name: 'Open menu' });
const cta = page.getByRole('button', { name: /plan my journey/i }).first();
const touchTargets = {
  menu: await toggle.evaluate(describe),
  cta: await cta.evaluate(describe),
};

await toggle.press('Enter');
await page.waitForTimeout(550);
const drawerOpen = await page.evaluate(() => {
  const dialog = document.querySelector('[role="dialog"][aria-modal="true"]');
  return {
    exists: Boolean(dialog),
    visible: Boolean(dialog?.getClientRects().length),
    activeInside: Boolean(dialog?.contains(document.activeElement)),
    bodyPosition: getComputedStyle(document.body).position,
    bodyOverflow: getComputedStyle(document.body).overflow,
  };
});

const escapedFocus = [];
for (let index = 0; index < 18; index += 1) {
  await page.keyboard.press('Tab');
  escapedFocus.push(
    await page.evaluate(() => {
      const dialog = document.querySelector('[role="dialog"][aria-modal="true"]');
      return !dialog?.contains(document.activeElement);
    }),
  );
}

await page.keyboard.press('Escape');
await page.waitForTimeout(550);
const drawerClosed = await page.evaluate(() => ({
  dialogVisible: Boolean(
    document.querySelector('[role="dialog"][aria-modal="true"]')?.getClientRects().length,
  ),
  focusRestored: document.activeElement?.getAttribute('aria-label') === 'Open menu',
  bodyPosition: getComputedStyle(document.body).position,
  bodyOverflow: getComputedStyle(document.body).overflow,
}));

const headerStates = await page.evaluate(async () => {
  const header = document.querySelector('header');
  const read = () => {
    const styles = getComputedStyle(header);
    return {
      background: styles.backgroundColor,
      transitionProperty: styles.transitionProperty,
      transitionDuration: styles.transitionDuration,
    };
  };
  const initial = read();
  scrollTo({ top: 180, behavior: 'instant' });
  await new Promise((resolve) => setTimeout(resolve, 550));
  return { initial, sticky: read() };
});

const report = {
  firstFocus,
  touchTargets,
  drawerOpen,
  focusStayedInside: escapedFocus.every((escaped) => !escaped),
  drawerClosed,
  headerStates,
  consoleErrors: errors,
};

await writeFile(new URL('report.json', output), JSON.stringify(report, null, 2));
await browser.close();
await server.close();

const failures = [];
if (firstFocus?.outlineStyle === 'none' || parseFloat(firstFocus?.outlineWidth ?? '0') < 2) {
  failures.push('first keyboard focus is not visibly outlined');
}
if (touchTargets.menu.height < 44 || touchTargets.menu.width < 44 || touchTargets.cta.height < 44) {
  failures.push('a compact header control is below 44px');
}
if (!drawerOpen.exists || !drawerOpen.visible || !drawerOpen.activeInside) failures.push('drawer focus-in failed');
if (drawerOpen.bodyPosition !== 'fixed' || drawerOpen.bodyOverflow !== 'hidden') failures.push('drawer scroll lock failed');
if (!report.focusStayedInside) failures.push('drawer focus trap failed');
if (drawerClosed.dialogVisible) failures.push('drawer remained visible after Escape');
if (!drawerClosed.focusRestored) failures.push('drawer focus restore failed');
if (drawerClosed.bodyPosition === 'fixed') failures.push('body remained fixed after close');
if (drawerClosed.bodyOverflow !== 'visible') failures.push('body overflow did not restore after close');
if (headerStates.initial.background !== 'rgba(0, 0, 0, 0)') failures.push('header is not transparent over hero');
if (headerStates.sticky.background !== 'rgb(36, 43, 48)') failures.push('header did not settle to slate');
if (errors.length) failures.push('console errors were emitted');

console.log(JSON.stringify(report, null, 2));
console.log(`\nINTERACTION AUDIT: ${failures.length ? `FAIL — ${failures.join('; ')}` : 'PASS'}\n`);
process.exit(failures.length ? 1 : 0);
