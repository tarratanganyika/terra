import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const baseline = process.argv.includes('--baseline');
const base = process.env.TERRA_URL ?? 'http://127.0.0.1:3000';
const dir = `.planning/2026-10-02-action-clarity/${baseline ? 'before' : 'after'}`;
await mkdir(dir, { recursive: true });
const browser = await chromium.launch({ headless: true });
const checks = [];
const errors = [];
async function check(name, run) {
  try {
    await run();
    checks.push({ name, passed: true });
  } catch (error) {
    checks.push({ name, passed: false, error: error.message });
  }
}

try {
  for (const width of [1920, 1800, 1440, 1280, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    page.on('pageerror', error => errors.push({ width, message: error.message }));
    await page.goto(base, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const hero = page.locator('.hero-actions [data-enquire]');
    await check(`${width}: hero planning link opens enquiry immediately`, async () => {
      assert.equal(await hero.getAttribute('href'), '/contacts/');
      const scrollBefore = await page.evaluate(() => scrollY);
      await hero.click();
      assert.equal(await page.locator('#enquiry').evaluate(dialog => dialog.open), true);
      assert.equal(await page.evaluate(() => document.body.classList.contains('no-scroll')), true);
      assert.ok(Math.abs(await page.evaluate(() => scrollY) - scrollBefore) < 3, 'Planning should not scroll to the bottom CTA');
    });
    await check(`${width}: enquiry invites journey planning`, async () => {
      const headline = await page.locator('#enquiry h2').innerText();
      assert.match(headline, /plan.*journey/i);
      assert.doesNotMatch(headline, /book.*today/i);
    });
    await check(`${width}: enquiry fits the viewport`, async () => {
      const bounds = await page.locator('#enquiry').boundingBox();
      assert.ok(bounds && bounds.x >= 0 && bounds.x + bounds.width <= width + 1);
      assert.equal(await page.locator('#enquiry').evaluate(dialog => dialog.scrollWidth > dialog.clientWidth), false);
    });
    if (!baseline) await page.screenshot({ path: `${dir}/enquiry-${width}.png` });
    await check(`${width}: Escape closes enquiry and restores hero focus`, async () => {
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('#enquiry').open);
      assert.equal(await hero.evaluate(element => document.activeElement === element), true);
      assert.equal(await page.evaluate(() => document.body.classList.contains('no-scroll')), false);
    });
    await check(`${width}: Italy line is labeled in all homepage contact links`, async () => {
      const phones = await page.locator('a[href^="tel:"]').allTextContents();
      assert.equal(phones.length, 3);
      phones.forEach(text => assert.match(text, /Italy line.*\+39/i));
    });
    await check(`${width}: header layout has no clipped or overlapping actions`, async () => {
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
      const overlapping = await page.evaluate(() => {
        const elements = [...document.querySelectorAll('.bar .brand, .bar .primary, .bar .phone, .bar .pill')]
          .filter(element => getComputedStyle(element).display !== 'none')
          .map(element => element.getBoundingClientRect());
        return elements.some((a, index) => elements.slice(index + 1).some(b => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top));
      });
      assert.equal(overlapping, false);
    });
    if (width <= 390) {
      await check(`${width}: mobile drawer shows the Italy contact and hands off to enquiry`, async () => {
        await page.getByRole('button', { name: 'Open menu', exact: true }).click();
        const phone = page.locator('.drawer-contact a[href^="tel:"]');
        assert.match(await phone.innerText(), /Italy line.*\+39/i);
        await page.locator('.drawer-cta [data-enquire]').click();
        assert.equal(await page.locator('#site-drawer').evaluate(dialog => dialog.open), false);
        assert.equal(await page.locator('#enquiry').evaluate(dialog => dialog.open), true);
        assert.equal(await page.evaluate(() => document.body.classList.contains('no-scroll')), true);
        await page.keyboard.press('Escape');
      });
    }
    await page.goto(`${base}/contacts/`, { waitUntil: 'networkidle' });
    await check(`${width}: direct contact pairs Italy line with the Arusha location`, async () => {
      assert.match(await page.locator('.direct-contact a[href^="tel:"]').innerText(), /Italy line.*\+39/i);
      assert.match(await page.locator('.direct-contact').innerText(), /Arusha, Tanzania/);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
    });
    if (!baseline) await page.screenshot({ path: `${dir}/contacts-${width}.png` });
    await page.goto(`${base}/itineraries/mahale-4-day/`, { waitUntil: 'networkidle' });
    await check(`${width}: itinerary action clearly describes printing and PDF saving`, async () => {
      assert.match(await page.locator('[data-print]').innerText(), /print.*pdf/i);
      const description = await page.locator('[data-print]').getAttribute('aria-describedby');
      assert.ok(description, 'Print action should explain the browser dialog');
      assert.match(await page.locator(`#${description}`).innerText(), /print dialog.*save as pdf/i);
    });
    await check(`${width}: itinerary action expands every day and invokes printing once`, async () => {
      await page.evaluate(() => {
        window.__printCalls = 0;
        window.print = () => { window.__printCalls += 1; };
      });
      await page.locator('[data-print]').click();
      assert.equal(await page.evaluate(() => window.__printCalls), 1);
      assert.ok(await page.locator('.day').count());
      assert.equal(await page.locator('.day:not([open])').count(), 0);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
    });
    if (!baseline) await page.screenshot({ path: `${dir}/itinerary-${width}.png` });
    if (!baseline && width === 1440) {
      await page.emulateMedia({ media: 'print' });
      await check('print view omits browser-dialog instructions', async () => {
        assert.equal(await page.locator('#print-help').isVisible(), false);
        assert.equal(await page.locator('.head-actions').isVisible(), false);
      });
      await page.pdf({ path: `${dir}/mahale-itinerary.pdf`, format: 'A4', printBackground: true });
    }
    await page.close();
  }
  const noScript = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 900 } });
  await noScript.goto(base);
  await check('homepage planning action works without JavaScript', async () => {
    await noScript.getByRole('link', { name: 'Plan my journey', exact: true }).click();
    await noScript.waitForURL('**/contacts/');
    assert.equal(await noScript.locator('#enquiry-form').isVisible(), true);
  });
  await noScript.close();
  await check('no browser JavaScript errors', async () => assert.deepEqual(errors, []));
} finally {
  await browser.close();
}
const failures = checks.filter(check => !check.passed);
await writeFile(`${dir}/report.json`, JSON.stringify({ baseline, checks, errors }, null, 2));
console.log(JSON.stringify({ baseline, passed: checks.length - failures.length, total: checks.length, failures }, null, 2));
if (failures.length) process.exitCode = 1;
