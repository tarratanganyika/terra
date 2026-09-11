import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const browser = await chromium.launch({headless:true});
try {
  const page = await browser.newPage({viewport:{width:844,height:390}});
  await page.goto(process.env.TERRA_URL || 'http://127.0.0.1:4321',{waitUntil:'networkidle'});
  await page.getByRole('button',{name:'Open menu',exact:true}).click();
  await page.waitForTimeout(350);
  const shown = await page.locator('.drawer-links a').evaluateAll(links => links.filter(link => {
    const r=link.getBoundingClientRect();
    const container=link.parentElement.getBoundingClientRect();
    return r.top >= Math.max(0,container.top) && r.bottom <= Math.min(innerHeight,container.bottom);
  }).length);
  assert(shown >= 3, `Landscape menu should show at least three complete links; currently ${shown}`);
  await page.locator('.drawer-cta button').scrollIntoViewIfNeeded();
  await page.locator('.drawer-cta button').click();
  await page.waitForTimeout(100);
  assert(await page.locator('#enquiry').isVisible());
  assert.equal(await page.evaluate(()=>getComputedStyle(document.body).overflow), 'hidden', 'Enquiry handoff keeps background scroll locked');
  await page.keyboard.press('Escape');
  assert(await page.locator('.drawer-toggle').evaluate(el=>el===document.activeElement),'Focus returns to the menu trigger after enquiry');
  console.log('PASS: landscape navigation and enquiry handoff');
} finally {await browser.close();}
