import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = 'http://127.0.0.1:3240';
const output = '.planning/2026-09-11-north-motion/browser/regression-north-polish';
const ids = ['serengeti', 'ngorongoro', 'natron', 'tarangire', 'manyara', 'mkomazi', 'kilimanjaro'];
const browser = await chromium.launch({ headless: true });
const results = [];
const failures = [];
await mkdir(output, { recursive: true });
try {
  for (const width of [320, 390, 768, 1024, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    page.on('pageerror', error => failures.push({ width, error: error.message }));
    page.on('response', response => {
      if (response.url().startsWith(base) && response.status() >= 400) failures.push({ width, url: response.url(), status: response.status() });
    });
    const response = await page.goto(`${base}/destinations/northern-tanzania/`, { waitUntil: 'networkidle' });
    assert.equal(response.status(), 200);
    await page.evaluate(async () => {
      document.querySelectorAll('img').forEach(img => { img.loading = 'eager'; });
      await Promise.all([...document.images].map(img => img.decode().catch(() => {})));
      await document.fonts.ready;
    });
    const layout = await page.evaluate(() => ({
      width: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      height: document.documentElement.scrollHeight,
      atlasWidth: document.querySelector('.atlas-map').getBoundingClientRect().width,
      atlasContainer: document.querySelector('.atlas-plate').getBoundingClientRect().width,
      brokenImages: [...document.images].filter(img => !img.complete || !img.naturalWidth).length,
      placeholders: document.querySelectorAll('main .placeholder').length,
      headings: document.querySelectorAll('main h1').length,
      missingAnchors: [...document.querySelectorAll('main a[href^="#"]')].map(a => a.getAttribute('href').slice(1)).filter(id => !document.getElementById(id)),
      overflowElements: [...document.querySelectorAll('main *')].filter(el => { const r = el.getBoundingClientRect(); return r.right > innerWidth + 1 && getComputedStyle(el).position !== 'absolute' && !el.closest('.place-rail'); }).slice(0, 12).map(el => ({ tag: el.tagName, class: el.getAttribute('class'), right: el.getBoundingClientRect().right, width: el.getBoundingClientRect().width })),
    }));
    console.log(JSON.stringify(layout));
    assert(layout.scrollWidth <= width + 1, `Page overflow at ${width}`);
    assert(layout.atlasWidth <= layout.atlasContainer + 1, `Map fits at ${width}`);
    assert.equal(layout.brokenImages, 0);
    assert.equal(layout.headings, 1);
    assert.equal(layout.missingAnchors.length, 0);
    results.push(layout);
    await page.screenshot({ path: `${output}/after-${width}.png`, fullPage: true });
    if ([390, 1440].includes(width)) {
      await page.screenshot({ path: `${output}/hero-${width}.png` });
      for (const [name, selector] of [['atlas', '.atlas-plate'], ['practical', '.facts-scroll'], ['tarangire', '#tarangire'], ['caldera', '.caldera'], ['kilimanjaro', '#kilimanjaro']]) {
        await page.locator(selector).evaluate(el => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 150, behavior: 'instant' }));
        await page.screenshot({ path: `${output}/${name}-${width}.png` });
      }
    }
    for (const id of ids) {
      const link = page.locator(`[data-place-link="${id}"]`);
      await link.focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(id => document.querySelector(`[data-place-link="${id}"]`).getAttribute('aria-current') === 'location', id);
      assert.equal(new URL(page.url()).hash, `#${id}`);
      const state = await page.evaluate(id => {
        const rail = document.querySelector('.place-rail').getBoundingClientRect();
        const link = document.querySelector(`[data-place-link="${id}"]`).getBoundingClientRect();
        return { chapterTop: document.getElementById(id).getBoundingClientRect().top, railBottom: rail.bottom, linkLeft: link.left, linkRight: link.right, height: link.height };
      }, id);
      assert(state.chapterTop >= state.railBottom - 1, `Chapter ${id} clears rail at ${width}`);
      assert(state.linkLeft >= 0 && state.linkRight <= width, `Current ${id} stays visible at ${width}`);
      assert(state.height >= 44, 'Chapter touch target');
    }
    if (width === 1440) {
      await page.setViewportSize({ width: 390, height: 900 });
      await page.locator('#kilimanjaro').evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
      await page.waitForFunction(() => {
        const active = document.querySelector('[data-place-link="kilimanjaro"]');
        const rect = active.getBoundingClientRect();
        return active.getAttribute('aria-current') === 'location' && rect.left >= 0 && rect.right <= innerWidth;
      });
      await page.setViewportSize({ width, height: 900 });
    }
    // The crater's supporting photographs belong to its chapter too.
    await page.locator('.shared').evaluate(el => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 170, behavior: 'instant' }));
    await page.waitForFunction(() => document.querySelector('[data-place-link="ngorongoro"]').getAttribute('aria-current') === 'location');
    // Mobile map key and desktop SVG links both support keyboard navigation.
    const mapLink = page.locator(width <= 700 ? '.atlas-key a[href="#manyara"]' : '.atlas-pin[href="#manyara"]');
    await mapLink.focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.querySelector('[data-place-link="manyara"]').getAttribute('aria-current') === 'location');
    await page.getByRole('button', { name: 'Plan the north', exact: true }).click();
    assert(await page.getByRole('dialog', { name: 'Make an enquiry' }).isVisible());
    await page.keyboard.press('Escape');
    assert.equal(await page.getByRole('dialog', { name: 'Make an enquiry' }).isVisible(), false);
    assert.equal(await page.getByRole('button', { name: 'Plan the north', exact: true }).evaluate(el => el === document.activeElement), true);
    await page.close();
  }
  const standard = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await standard.goto(`${base}/destinations/northern-tanzania/#north-atlas`, { waitUntil: 'networkidle' });
  const pin = standard.locator('.atlas-pin').first();
  await pin.hover();
  await pin.evaluate(el => el.querySelector('.atlas-hit').getAnimations().forEach(animation => animation.updatePlaybackRate(.1)));
  await standard.waitForTimeout(1600);
  assert.notEqual(await pin.locator('.atlas-hit').evaluate(el => getComputedStyle(el).stroke), 'rgba(0, 0, 0, 0)');
  await standard.screenshot({ path: `${output}/map-hover-1440.png` });
  await pin.focus();
  await standard.keyboard.press('Enter');
  await standard.waitForFunction(() => document.querySelector('[data-place-link="serengeti"]').getAttribute('aria-current') === 'location');
  await standard.locator('[data-place-link="serengeti"]').focus();
  assert.equal(await standard.locator('[data-place-link="serengeti"]').evaluate(el => getComputedStyle(el).outlineStyle), 'solid');
  await standard.close();
  const noScript = await browser.newPage({ viewport: { width: 390, height: 900 }, javaScriptEnabled: false, reducedMotion: 'reduce' });
  await noScript.goto(`${base}/destinations/northern-tanzania/`, { waitUntil: 'networkidle' });
  await noScript.locator('.atlas-key a[href="#manyara"]').click();
  assert.equal(new URL(noScript.url()).hash, '#manyara');
  assert.equal(await noScript.locator('.place-rail').isVisible(), true);
  await noScript.close();
  assert.equal(failures.length, 0, JSON.stringify(failures));
} finally {
  await writeFile(`${output}/report.json`, JSON.stringify({ results, failures }, null, 2));
  await browser.close();
}
console.log(JSON.stringify({ results, failures }));
