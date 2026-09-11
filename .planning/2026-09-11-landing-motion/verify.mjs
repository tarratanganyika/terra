import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.TERRA_URL || 'http://127.0.0.1:4321';
const artifacts = '.planning/2026-09-11-landing-motion/browser';
await mkdir(artifacts, { recursive: true });
const browser = await chromium.launch({ headless: true });
const report = { viewports: [], checks: [], errors: [] };
const scrollTo = async (page, selector) => {
  await page.locator(selector).first().evaluate(el => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 110, behavior: 'instant' }));
  await page.waitForTimeout(900);
};

try {
  for (const width of [320, 390, 768, 1440, 1800]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, isMobile: width < 700, hasTouch: width < 700 });
    const page = await context.newPage();
    page.on('pageerror', error => report.errors.push(error.message));
    await page.goto(base, { waitUntil: 'networkidle' });
    await page.waitForTimeout(850);
    assert(await page.locator('[data-reveal-state="pending"]').count() > 0, 'offscreen content is prepared for reveal');
    assert.equal(await page.locator('.hero-copy h1').evaluate(el => getComputedStyle(el).opacity), '1');
    await page.screenshot({ path: `${artifacts}/hero-${width}.png` });
    const heroTapTargets = await page.locator('.hero-controls button').evaluateAll(els => els.map(el => ({ width: el.offsetWidth, height: el.offsetHeight })));
    assert(heroTapTargets.every(size => size.width >= 44 && size.height >= 44), 'hero controls have 44px tap targets');

    // Scroll incrementally so every reveal is visited, including tall phone sections.
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 500; y < height; y += 650) {
      await page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), y);
      await page.waitForTimeout(80);
    }
    await page.waitForTimeout(900);
    await page.waitForFunction(() => !document.querySelector('[data-reveal-state="pending"]'), undefined, { timeout: 10000 });
    assert.equal(await page.locator('[data-reveal-state="pending"]').count(), 0, 'every reveal is reachable');
    const metrics = await page.evaluate(() => ({
      width: innerWidth, scrollWidth: document.documentElement.scrollWidth,
      invisibleReveals: [...document.querySelectorAll('[data-reveal]')].filter(el => getComputedStyle(el).opacity !== '1').length,
      brokenImages: [...document.images].filter(img => img.complete && img.naturalWidth === 0).map(img => img.src),
    }));
    assert(metrics.scrollWidth <= width + 1, `no horizontal overflow at ${width}: ${JSON.stringify(metrics)}`);
    assert.equal(metrics.invisibleReveals, 0);
    assert.equal(metrics.brokenImages.length, 0);
    report.viewports.push(metrics);
    await page.screenshot({ path: `${artifacts}/full-${width}.png`, fullPage: true });
    await scrollTo(page, '.experiences');
    await page.locator('[data-panel-dot="2"]').click();
    await page.waitForFunction(() => document.querySelector('[data-panel-dot="2"]').getAttribute('aria-current') === 'true');
    assert(await page.locator('.panel-links [data-panel="0"]').evaluate(el => el.inert), 'outgoing experience link is inert');
    assert.equal(await page.locator('.panel-copy [data-panel="0"]').evaluate(el => getComputedStyle(el).visibility), 'hidden', 'headings never overlap during the transition');
    await page.waitForTimeout(1600);
    await scrollTo(page, '.panel');
    await page.screenshot({ path: `${artifacts}/experiences-${width}.png` });

    await page.locator('[data-filter="Coast"]').click();
    assert.equal(await page.locator('.journey:not([hidden])').count(), 1);
    assert.equal(await page.locator('[data-journey-playback]').isVisible(), false);
    await page.locator('[data-filter="All"]').click();
    await page.locator('#journey-search').fill('no-matching-journey');
    assert.equal(await page.locator('.journey:not([hidden])').count(), 0);
    assert.match(await page.locator('#journey-count').innerText(), /No featured journeys/);
    await page.locator('#journey-search').fill('');
    assert.equal(await page.locator('.journey:not([hidden])').count(), 8);
    if (width < 700) {
      await page.locator('.journey').first().dispatchEvent('pointerdown', { pointerType: 'touch' });
      assert.equal(await page.locator('[data-journey-playback]').getAttribute('aria-pressed'), 'true');
      assert.equal(await page.locator('.journey img').first().evaluate(el => getComputedStyle(el).transform), 'none', 'touch does not zoom cards');
      await page.getByRole('button', { name: 'Open menu', exact: true }).click();
      assert(await page.locator('#site-drawer').isVisible());
      await page.keyboard.press('Escape');
    }
    await page.locator('#plan [data-enquire]').click();
    assert(await page.locator('#enquiry').isVisible());
    await page.keyboard.press('Escape');
    assert(await page.locator('#plan [data-enquire]').evaluate(el => el === document.activeElement));
    await context.close();
  }

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on('pageerror', error => report.errors.push(error.message));
  await page.goto(base, { waitUntil: 'networkidle' });
  // View a reveal at 10% speed, then check the settled and revisit states.
  await page.addStyleTag({ content: '[data-reveal-state]{transition-duration:6000ms!important}' });
  await scrollTo(page, '#regions h2');
  const reveal = page.locator('#regions h2');
  const slowed = await reveal.evaluate(el => ({ opacity: +getComputedStyle(el).opacity, transform: getComputedStyle(el).transform }));
  assert(slowed.opacity > 0 && slowed.opacity < 1 && slowed.transform !== 'none');
  await page.screenshot({ path: `${artifacts}/reveal-slowed.png` });
  await page.evaluate(() => document.querySelector('style:last-of-type')?.remove());
  // Explicitly finish transitions without relying on a long wall-clock wait.
  await page.evaluate(() => document.getAnimations().filter(animation => animation instanceof CSSTransition).forEach(animation => animation.finish()));
  await scrollTo(page, '#plan');
  await scrollTo(page, '#regions h2');
  assert.equal(await reveal.getAttribute('data-reveal-state'), 'visible');
  assert.equal(await reveal.evaluate(el => getComputedStyle(el).opacity), '1', 'reveals do not replay');
  report.checks.push('one-time reveals, 10% speed intermediate transform/opacity, revisit');

  await page.goto(base, { waitUntil: 'networkidle' });
  await page.locator('#plan button').evaluate(el => el.focus({ preventScroll: true }));
  assert.equal(await page.locator('#plan button').evaluate(el => getComputedStyle(el.parentElement).opacity), '1', 'keyboard focus exposes content immediately');
  await page.goto(`${base}/#plan`, { waitUntil: 'networkidle' });
  assert.equal(await page.locator('#plan [data-reveal-state="pending"]').count(), 0);
  report.checks.push('keyboard focus and initial hash expose targets');

  await page.goto(base, { waitUntil: 'networkidle' });
  await scrollTo(page, '.journey-grid');
  await page.mouse.move(0, 0);
  const start = await page.locator('.journey-grid').evaluate(el => el.scrollLeft);
  await page.waitForTimeout(1000);
  const end = await page.locator('.journey-grid').evaluate(el => el.scrollLeft);
  assert(end - start > 15 && end - start < 32, `24px/s journey glide: ${end - start}`);
  await page.locator('[data-journey-playback]').click();
  await page.mouse.move(0, 0);
  const pausedAt = await page.locator('.journey-grid').evaluate(el => el.scrollLeft);
  await page.waitForTimeout(600);
  assert.equal(await page.locator('.journey-grid').evaluate(el => el.scrollLeft), pausedAt);
  await page.locator('[data-journey-playback]').click();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(800);
  assert(await page.locator('.journey-grid').evaluate(el => el.scrollLeft) > pausedAt + 10, 'Play resumes while its button retains focus');
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  const backgroundAt = await page.locator('.journey-grid').evaluate(el => el.scrollLeft);
  await page.waitForTimeout(400);
  assert.equal(await page.locator('.journey-grid').evaluate(el => el.scrollLeft), backgroundAt);
  await page.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
  report.checks.push('time-based journey speed, pause/resume with focused control, background suspension');

  await page.setViewportSize({ width: 390, height: 900 });
  await page.locator('[data-filter="North"]').click();
  for (let cycle = 0; cycle < 3; cycle++) {
    const firstFiltered = await page.locator('.journey:not([hidden])').first().getAttribute('href');
    await page.locator('.journey-grid').evaluate(el => { el.scrollLeft = el.querySelector('.journey:not([hidden])').getBoundingClientRect().width + 15; });
    await page.locator('[data-journey-playback]').click();
    await page.mouse.move(0, 0);
    await page.waitForTimeout(1000);
    assert.notEqual(await page.locator('.journey:not([hidden])').first().getAttribute('href'), firstFiltered, 'filtered loop recycles the first visible card');
    await page.locator('[data-journey-playback]').click();
  }
  assert.equal(await page.locator('.journey:not([hidden])').count(), 3);
  report.checks.push('filtered carousel skips hidden cards and loops without a seam');
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.goto(base, { waitUntil: 'networkidle' });
  await scrollTo(page, '#plan');
  const heroIndex = await page.locator('[data-hero-dot][aria-current="true"]').getAttribute('data-hero-dot');
  await page.waitForTimeout(5300);
  assert.equal(await page.locator('[data-hero-dot][aria-current="true"]').getAttribute('data-hero-dot'), heroIndex, 'offscreen hero stays still');
  assert.equal(await page.locator('.home-hero').getAttribute('data-playing'), 'false');
  report.checks.push('offscreen autoplay suspension');

  await page.goto(base, { waitUntil: 'networkidle' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await page.locator('[data-reveal-state="pending"]').count(), 0);
  assert.equal(await page.locator('.hero-toggle').isVisible(), false);
  assert.equal(await page.locator('.slide img').first().evaluate(el => getComputedStyle(el).animationName), 'none');
  assert.equal(await page.locator('.home-hero').getAttribute('data-playing'), 'false');
  await page.goto(base, { waitUntil: 'networkidle' });
  assert.equal(await page.locator('[data-reveal-state]').count(), 0);
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'auto');
  report.checks.push('initial and live reduced motion, autoplay off, native instant scrolling');

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.emulateMedia({ media: 'print' });
  assert.equal(await page.locator('[data-reveal]').evaluateAll(els => els.filter(el => getComputedStyle(el).opacity !== '1').length), 0);
  report.checks.push('print readability');
  await page.close();

  const noJS = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const fallback = await noJS.newPage();
  await fallback.goto(base, { waitUntil: 'networkidle' });
  // Let the intentional CSS entrance settle before native-link actionability checks.
  await fallback.locator('.hero-copy').evaluate(el => Promise.allSettled(el.getAnimations({ subtree: true }).map(animation => animation.finished)));
  assert.equal(await fallback.locator('[data-reveal]').evaluateAll(els => els.filter(el => getComputedStyle(el).opacity !== '1').length), 0);
  await fallback.getByRole('link', { name: 'Explore Tanzania', exact: true }).click();
  assert.match(fallback.url(), /#regions$/);
  report.checks.push('no-JavaScript content and anchor navigation');
  await noJS.close();
  assert.deepEqual(report.errors, []);
} catch (error) {
  report.errors.push(error.stack);
  throw error;
} finally {
  await browser.close();
  await writeFile(`${artifacts}/report.json`, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}
