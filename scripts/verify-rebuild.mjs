import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.TERRA_URL || 'http://127.0.0.1:3000';
const artifactDir = process.env.TERRA_ARTIFACT_DIR || '.planning/2026-09-05-terra-rebuild/browser';
const routes = ['/', '/destinations/northern-tanzania/', '/destinations/southern-tanzania/', '/destinations/western-tanzania/', '/itineraries/', '/mt-trekking/', '/cultural/', '/terra-tanganyika/', '/faqs/', '/contacts/', '/travel-with-purpose/save-the-mountains/'];
await mkdir(artifactDir, { recursive: true });
const browser = await chromium.launch({ headless: true });
const failures = [];
const results = [];
const localLinks = new Set();
const staticAssets = new Map();
try {
  for (const width of [390, 768, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', error => failures.push({ width, error: error.message }));
    page.on('response', response => {
      if (new URL(response.url()).origin === new URL(base).origin && response.status() >= 400) {
        failures.push({ width, resource: response.url(), status: response.status() });
      }
    });
    for (const route of routes) {
      const response = await page.goto(base + route, { waitUntil: 'networkidle' });
      assert.equal(response.status(), 200, `${route} returns 200`);
      await page.evaluate(async () => {
        document.querySelectorAll('img').forEach(img => { img.loading = 'eager'; });
        await Promise.all(Array.from(document.images, img => img.decode().catch(() => {})));
        await document.fonts.ready;
      });
      const state = await page.evaluate(() => ({
        title: document.title,
        headings: document.querySelectorAll('main h1').length,
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
        overflowElements: Array.from(document.querySelectorAll('main *')).filter(el => el.getBoundingClientRect().right > innerWidth + 1).slice(0, 5).map(el => ({ tag: el.tagName, class: el.className })),
        images: Array.from(document.images).filter(img => !img.complete || img.naturalWidth === 0).map(img => img.src),
        links: Array.from(document.querySelectorAll('a[href]')).map(a => a.getAttribute('href')).filter(href => href.startsWith('/') || href.startsWith('#')),
        staticAssets: [
          ...Array.from(document.querySelectorAll('link[rel="icon"], link[as="font"]'), link => ({ url: link.href, type: link.type })),
          { url: document.querySelector('meta[property="og:image"]').content, type: 'image/' },
          ...Array.from(document.styleSheets).flatMap(sheet => {
            const rules = Array.from(sheet.cssRules);
            return rules.filter(rule => rule instanceof CSSFontFaceRule).flatMap(rule => {
              const url = rule.style.getPropertyValue('src').match(/url\(["']?([^"')]+)["']?\)/)?.[1];
              return url ? [{ url: new URL(url, sheet.href || location.href).href, type: 'font/' }] : [];
            });
          }),
        ],
        horizontalWidth: document.documentElement.scrollWidth,
      }));
      state.links.forEach(link => localLinks.add(new URL(link, base + route).href));
      state.staticAssets.forEach(asset => staticAssets.set(new URL(asset.url).pathname, asset.type));
      const { links, staticAssets: assets, ...summary } = state;
      results.push({ width, route, ...summary });
      if (state.headings !== 1 || state.overflow || state.images.length) failures.push({ width, route, ...summary });
      const slug = route === '/' ? 'home' : route.split('/').filter(Boolean).at(-1);
      await page.screenshot({ path: `${artifactDir}/${slug}-${width}.png`, fullPage: true });
      if (route === '/') await page.screenshot({ path: `${artifactDir}/home-hero-${width}.png` });
      if (route === '/') {
        for (const scene of ['kilimanjaro', 'natron', 'mahale', 'ruaha', 'kitulo', 'mafia']) {
          await page.locator(`[data-manifesto-scene="${scene}"]`).click();
          await page.waitForFunction(id => document.querySelector(`[data-manifesto-image="${id}"]`)?.getAttribute('data-active') === 'true', scene);
          assert.equal(await page.locator(`[data-manifesto-image="${scene}"] img`).evaluate(img => img.complete && img.naturalWidth > 0), true, `${scene} photograph loads at ${width}px`);
          assert.equal(await page.locator(`[data-manifesto-caption="${scene}"]`).isVisible(), true, `${scene} caption appears`);
        }
      }
    }
    if (width === 390) {
      await page.goto(base);
      const toggle = page.getByRole('button', { name: 'Open menu' });
      await toggle.focus();
      await page.keyboard.press('Enter');
      assert.equal(await page.getByRole('dialog', { name: 'Site menu' }).isVisible(), true);
      await page.screenshot({ path: `${artifactDir}/mobile-menu.png` });
      await page.keyboard.press('Escape');
      // The dialog closes synchronously; its close event, which resets the toggle, lands a tick later.
      await page.waitForFunction(() => document.querySelector('.drawer-toggle').getAttribute('aria-expanded') === 'false');
      assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
      assert.equal(await toggle.evaluate(el => el === document.activeElement), true);
      await page.goto(`${base}/contacts/?region=West`);
      assert.equal(await page.getByLabel('Where are you drawn to?').inputValue(), 'Western Tanzania');
      await page.getByRole('button', { name: 'Prepare my email' }).click();
      assert.equal(await page.locator('#enquiry-form').isVisible(), true);
      await page.getByLabel('Your name').fill('Test Traveller');
      await page.getByLabel('Email address').fill('traveller@example.com');
      await page.getByLabel('How many people?').fill('2');
      await page.getByLabel('What would make this your kind of journey?').fill('Lake & forest, with time to walk.');
      await page.getByRole('button', { name: 'Prepare my email' }).click();
      const mailto = await page.getByRole('link', { name: 'Open email draft' }).getAttribute('href');
      assert(mailto.startsWith('mailto:info@terratanganyikasafaris.com?'));
      assert(decodeURIComponent(mailto).includes('Lake & forest, with time to walk.'));
      assert.equal(await page.locator('#enquiry-form').isVisible(), false);
      await page.screenshot({ path: `${artifactDir}/enquiry-draft.png`, fullPage: true });
      await page.getByRole('button', { name: 'Edit your details' }).click();
      assert.equal(await page.getByLabel('Your name').inputValue(), 'Test Traveller');
      await page.goto(`${base}/faqs/`);
      const question = page.locator('main details').first();
      await question.locator('summary').focus();
      await page.keyboard.press('Enter');
      assert.equal(await question.getAttribute('open'), '');
    }
    if (width === 1440) {
      await page.goto(base);
      const header = page.locator('.site-header');
      assert.equal(await page.locator('.site-header nav.primary a').count(), 5, 'Primary navigation lists three regions, itineraries and travel with purpose');
      assert.equal(await header.evaluate(el => el.classList.contains('stuck')), false, 'Header starts transparent over the hero');
      await page.evaluate(() => window.scrollTo(0, 400));
      await page.waitForFunction(() => document.querySelector('.site-header').classList.contains('stuck'));
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.getByRole('button', { name: 'Enquire' }).first().click();
      const enquiry = page.getByRole('dialog', { name: 'Let’s plan your journey' });
      assert.equal(await enquiry.isVisible(), true, 'Enquire opens the booking dialog');
      await page.keyboard.press('Escape');
      assert.equal(await enquiry.isVisible(), false, 'Escape closes the booking dialog');
      await page.locator('[data-panel-dot="2"]').click();
      // The swap waits for the next photograph to decode, so read it once the dot says it landed.
      await page.waitForFunction(() => document.querySelector('[data-panel-dot="2"]')?.getAttribute('aria-current') === 'true');
      assert.equal(await page.locator('.panel-media [data-panel="2"]').isVisible(), true, 'Experience panels cycle');
      // The media layer keeps panel 0 painted underneath as the base of the crossfade, so the copy is what proves the swap.
      assert.equal(await page.locator('.panel-copy [data-panel="0"]').isVisible(), false, 'Only one experience shows at a time');
      await page.locator('[data-filter="western"]').click();
      assert.equal(await page.locator('.journey:visible').count(), 1, 'Journey filters narrow the grid');
      await page.goto(`${base}/mt-trekking/`);
      await page.locator('[data-route="5"]').click();
      // The route leaving stays visible for its 180ms exit, so read the swap once it has finished.
      await page.waitForTimeout(300);
      assert.equal(await page.locator('[data-detail="5"]').isVisible(), true, 'Trekking routes swap the detail panel');
      assert.equal(await page.locator('[data-detail="0"]').isVisible(), false, 'Only one trekking route shows at a time');
    }
    await context.close();
  }
  const page = await browser.newPage();
  for (const [pathname, type] of staticAssets) {
    const response = await page.request.get(new URL(pathname, base).href);
    if (response.status() !== 200 || !response.headers()['content-type']?.startsWith(type)) {
      failures.push({ asset: pathname, status: response.status(), contentType: response.headers()['content-type'], expectedType: type });
    }
  }
  const missingPage = await page.goto(`${base}/this-page-does-not-exist/`);
  assert.equal(missingPage.status(), 404, 'Unknown routes return 404');
  assert.equal(await page.locator('main h1').count(), 1, 'Custom 404 page renders');
  for (const href of localLinks) {
    const url = new URL(href);
    const response = await page.request.get(href);
    if (response.status() !== 200) { failures.push({ href, status: response.status() }); continue; }
    if (url.hash) {
      await page.goto(href);
      const exists = await page.evaluate(hash => document.getElementById(decodeURIComponent(hash.slice(1))) !== null, url.hash);
      if (!exists) failures.push({ href, missingAnchor: true });
    }
  }
  await page.close();
} catch (error) {
  failures.push({ error: error.message });
  throw error;
} finally {
  await browser.close();
  await writeFile(`${artifactDir}/report.json`, JSON.stringify({ base, results, linksChecked: localLinks.size, staticAssetsChecked: staticAssets.size, failures }, null, 2));
}
console.log(JSON.stringify({ pages: routes.length, viewports: 3, screenshots: results.length, linksChecked: localLinks.size, staticAssetsChecked: staticAssets.size, failures }, null, 2));
assert.equal(failures.length, 0, 'Browser verification must have no failures');
