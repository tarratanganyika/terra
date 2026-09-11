import { chromium } from 'playwright';
const browser = await chromium.launch({ headless: true });
const output = '.planning/2026-09-10-coast-rebuild/browser';
try {
  for (const width of (process.argv.includes('resize') ? [] : [768, 1440, 390])) {
    const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
    await page.goto('http://127.0.0.1:3000/destinations/coast-and-islands/', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    console.log(JSON.stringify(await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth, overflow: [...document.querySelectorAll('main *')].filter(el => { const r = el.getBoundingClientRect(); return r.right > innerWidth + 1 && getComputedStyle(el).position !== 'absolute' && !el.closest('.rail-links'); }).map(el => ({ tag: el.tagName, class: el.className, right: el.getBoundingClientRect().right, width: el.getBoundingClientRect().width, text: el.textContent.trim().slice(0, 70) })).slice(0, 30) }))));
    for (const selector of ['.coast-hero', '.coast-atlas', '.town-opening', '.pemba-spread', '.marine-heading', '.kilwa-reading', '.mainland-row', '.season-table']) {
      await page.locator(selector).first().screenshot({ path: `${output}/inspect-${selector.slice(1)}-${width}.png` });
    }
    await page.close();
  }
  if (process.argv.includes('resize')) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto('http://127.0.0.1:3000/destinations/coast-and-islands/', { waitUntil: 'networkidle' });
    const state = () => page.evaluate(() => ({ width: innerWidth, y: scrollY, hash: location.hash, focused: document.activeElement?.getAttribute('data-coast-link'), active: document.querySelector('[aria-current="location"]')?.getAttribute('data-coast-link'), links: [...document.querySelectorAll('[data-coast-link]')].map(el => ({ id: el.getAttribute('data-coast-link'), x: el.getBoundingClientRect().x, right: el.getBoundingClientRect().right })), chapterTops: [...document.querySelectorAll('[data-coast-chapter]')].map(el => ({ id: el.id, top: el.getBoundingClientRect().top })) }));
    await page.locator('[data-coast-link="kilwa"]').focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(2000);
    console.log('before', JSON.stringify(await state()));
    await page.setViewportSize({ width: 390, height: 900 });
    await page.waitForTimeout(100);
    console.log('100ms', JSON.stringify(await state()));
    await page.waitForTimeout(1000);
    console.log('settled', JSON.stringify(await state()));
    await page.close();
  }
} finally { await browser.close(); }
