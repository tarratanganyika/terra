import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const base = 'http://127.0.0.1:3000';
const dir = '.planning/2026-09-07-itineraries-polish/browser';
await mkdir(dir, { recursive: true });
const browser = await chromium.launch({ headless: true });
const failures = [];
const reports = [];
const loadImages = async page => {
  for (const img of await page.locator('main img:visible').all()) {
    await img.scrollIntoViewIfNeeded();
    await img.evaluate(image => image.decode().catch(() => {}));
  }
};
const checkLayout = async (page, label) => {
  const state = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > innerWidth + 1,
    h1: document.querySelectorAll('h1').length,
    broken: [...document.querySelectorAll('main img')].filter(img => img.getClientRects().length && img.complete && !img.naturalWidth).map(img => img.src),
  }));
  assert.equal(state.overflow, false, `${label}: no horizontal page overflow`);
  assert.equal(state.h1, 1, `${label}: one main heading`);
  assert.deepEqual(state.broken, [], `${label}: images load`);
  return state;
};
try {
  for (const width of [1440, 768, 390]) {
    console.log(`Checking ${width}px`);
    const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
    page.on('pageerror', error => failures.push({ width, message: error.message }));
    await page.goto(base);
    assert.equal(await page.locator('.journey').count(), 8, 'Eight homepage journeys');
    const homeCards = await page.locator('.journey').evaluateAll(cards => cards.map(card => ({
      href: card.getAttribute('href'), title: card.querySelector('.card-name').textContent,
      days: card.querySelector('.card-tag').textContent, region: card.dataset.region,
    })));
    assert.equal(new Set(homeCards.map(card => card.href)).size, 8, 'Eight distinct itinerary links');
    await page.locator('#journeys').scrollIntoViewIfNeeded();
    for (const img of await page.locator('.journey img').all()) {
      await img.scrollIntoViewIfNeeded();
      await img.evaluate(image => image.decode());
    }
    await page.locator('.journey-grid').evaluate(track => track.scrollLeft = 0);
    await page.screenshot({ path: `${dir}/home-${width}.png` });
    await checkLayout(page, `Homepage ${width}`);
    await page.locator('[data-filter="South"]').click();
    assert.equal(await page.locator('.journey:visible').count(), 2);
    await page.locator('#browse-journeys').click();
    await page.waitForFunction(() => document.querySelector('[data-region-tab="southern"]').getAttribute('aria-pressed') === 'true');
    assert.equal(await page.locator('[data-journey]:visible').evaluateAll(cards => cards.every(card => card.dataset.region === 'southern')), true, 'Homepage regional link applies the matching filter');
    await page.goto(`${base}/itineraries/`);
    console.log(`${width}px: homepage links and filters passed`);
    await page.waitForFunction(() => document.querySelector('[data-region-tab="all"]').getAttribute('aria-pressed') === 'true');
    await loadImages(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `${dir}/catalogue-${width}.png`, fullPage: true });
    await page.locator('#journeys').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${dir}/finder-${width}.png` });
    await checkLayout(page, `Catalogue ${width}`);
    for (const [selector, expected] of [['.shortcut-image', 4 / 3], ['.jcard-image', 3 / 2]]) {
      const ratios = await page.locator(`${selector}:visible`).evaluateAll(images => images.map(image => image.clientWidth / image.clientHeight));
      assert(ratios.every(ratio => Math.abs(ratio - expected) < 0.02), `${selector}: consistent image proportions`);
    }
    assert.equal(await page.locator('[data-journey]:visible').count(), 12);
    await page.locator('#show-more').click();
    assert.equal(await page.locator('[data-journey]:visible').count(), 24);
    await page.locator('[data-shortcut="experience:mountains"]').click();
    const mountains = await page.locator('[data-journey]:visible').evaluateAll(cards => cards.map(card => card.dataset.experience));
    assert(mountains.length > 0 && mountains.every(tags => /climbing|hiking/.test(tags)), 'Mountains shortcut includes climbs and hikes');
    assert.equal(new URL(page.url()).searchParams.get('experience'), 'mountains');
    await page.reload();
    assert.equal(await page.locator('select[name="experience"]').inputValue(), 'mountains', 'Filter survives reload');
    await page.locator('.clear').click();
    console.log(`${width}px: pagination, mountain shortcut and reload passed`);
    for (const region of ['northern', 'southern', 'western', 'coast', 'across']) {
      await page.goto(`${base}/itineraries/?region=${region}#journeys`);
      await page.waitForFunction(region => document.querySelector(`[data-region-tab="${region}"]`).getAttribute('aria-pressed') === 'true', region);
      assert.equal(await page.locator('[data-journey]:visible').evaluateAll((cards, region) => cards.length > 0 && cards.every(card => card.dataset.region === region), region), true);
      assert.equal(await page.locator(`[data-region-tab="${region}"]`).evaluate(tab => {
        const strip = tab.parentElement.getBoundingClientRect();
        const bounds = tab.getBoundingClientRect();
        return bounds.left >= strip.left - 1 && bounds.right <= strip.right + 1;
      }), true, 'Region selected by URL is visible in the horizontal strip');
    }
    await page.locator('[data-region-tab="southern"]').click();
    if (width === 390) {
      await page.locator('.filter-toggle').click();
      assert.equal(await page.locator('#filter-sheet').evaluate(dialog => dialog.open), true);
      assert.equal(await page.locator('#filter-sheet').evaluate(dialog => dialog.contains(document.activeElement)), true, 'Focus enters filters');
    }
    await page.locator('select[name="duration"]').selectOption('day');
    await page.locator('select[name="comfort"]').selectOption('luxury');
    if (width === 390) {
      await page.screenshot({ path: `${dir}/mobile-filters.png` });
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('.filter-toggle').evaluate(el => el === document.activeElement), true, 'Escape returns focus');
    }
    assert.equal(await page.locator('.empty').isVisible(), true, 'Helpful empty state');
    await page.locator('[data-reset]').click();
    assert.equal(await page.locator('[data-journey]:visible').count(), 12);
    await page.locator('[data-region-tab="western"]').click();
    await page.locator('[data-region-tab="coast"]').click();
    await page.goBack();
    assert.equal(await page.locator('[data-region-tab="western"]').getAttribute('aria-pressed'), 'true', 'Back restores filters');
    if (width === 1440) {
      for (const card of homeCards) {
        const response = await page.goto(`${base}${card.href}`);
        assert.equal(response.status(), 200, card.href);
        assert.equal(await page.locator('h1').textContent(), card.title, 'Homepage title matches detail');
        assert((await page.locator('.head-meta').textContent()).startsWith(card.days), 'Homepage duration matches detail');
        const regionalLink = page.locator('.crumbs a').last();
        assert((await regionalLink.getAttribute('href')).startsWith('/itineraries/?region='));
      }
      await loadImages(page);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `${dir}/detail-desktop.png` });
    }
    console.log(`${width}px: regional links, empty state, mobile focus and history passed`);
    reports.push({ width, homeCards: homeCards.length, regions: 5, shortcuts: 'mountains verified', navigation: 'detail links, region links, reload and back passed', layout: 'passed' });
    await page.close();
  }
  const noJS = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 1000 } });
  await noJS.goto(base);
  assert.equal(await noJS.locator('.journey[href^="/itineraries/"]').count(), 8, 'Homepage links work without JS');
  await noJS.goto(`${base}/itineraries/`);
  assert.equal(await noJS.locator('[data-journey]:visible').count(), 12, 'Catalogue baseline without JS');
  assert.equal(await noJS.locator('[data-journey] a').count(), 90, 'All published itineraries remain crawlable');
  assert.deepEqual(failures, [], 'No browser exceptions');
  await writeFile(`${dir}/report.json`, JSON.stringify({ reports, failures }, null, 2));
  console.log(JSON.stringify({ reports, failures }, null, 2));
} finally { await browser.close(); }
