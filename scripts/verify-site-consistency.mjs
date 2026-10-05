import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { CONTRAST_PROBE, measureOverMedia } from './lib/contrast-probe.mjs';

const baseline = process.argv.includes('--baseline');
const interactionsOnly = process.argv.includes('--interactions-only');
const widthFlag = process.argv.find(arg => arg.startsWith('--widths='));
const widths = widthFlag ? widthFlag.slice(9).split(',').map(Number) : [1440, 390, 320];
assert.ok(widths.every(width => Number.isInteger(width) && width >= 300 && width <= 2000), 'Viewport widths must be between 300 and 2000px');
const base = process.env.CONSISTENCY_URL ?? 'http://127.0.0.1:3000';
const routeFlag = process.argv.find(arg => arg.startsWith('--routes='));
const routes = routeFlag ? routeFlag.slice(9).split(',') : ['/', '/destinations/northern-tanzania/', '/destinations/southern-tanzania/', '/destinations/western-tanzania/', '/itineraries/', '/itineraries/mahale-4-day/', '/terra-tanganyika/', '/contacts/', '/photo-credits/', '/cultural/', '/mt-trekking/', '/faqs/', '/travel-with-purpose/save-the-mountains/'];
const dir = `.planning/2026-10-02-site-consistency/${baseline ? 'before' : routeFlag ? routes.includes('/coast-consistency-preview/') ? 'coast-preview' : 'route-audit' : widthFlag ? 'intermediate' : 'after'}`;
await mkdir(dir, { recursive: true });
const browser = await chromium.launch({ headless: true });
const reports = [];
const failures = [];
try {
  for (const width of interactionsOnly ? [] : baseline ? [1440] : widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const route of routes) {
      const response = await page.goto(base + route, { waitUntil: 'networkidle' });
      await page.evaluate(async () => {
        await document.fonts.ready;
        for (const image of document.querySelectorAll('main img')) image.loading = 'eager';
        await Promise.all([...document.querySelectorAll('main img')].map(img => img.decode().catch(() => {})));
        for (const root of document.querySelectorAll('.hero, .chapter, .site-header')) root.setAttribute('data-over-media', 'photograph or header surface');
      });
      const report = await page.evaluate(() => {
        const details = el => { const cs = getComputedStyle(el); return { tag: el.tagName, text: el.textContent.trim().slice(0, 100), size: parseFloat(cs.fontSize), color: cs.color, weight: cs.fontWeight, tracking: cs.letterSpacing }; };
        const visible = el => el.getBoundingClientRect().width > 0 && !el.closest('[hidden], [inert]');
        const headings = [...document.querySelectorAll('main h1, main h2, main h3, main h4')].filter(visible).map(details);
        const labels = [...document.querySelectorAll('main .kicker, main .eyebrow')].filter(visible).map(details);
        const shell = document.querySelector('main .shell, main .wrap, main .hero-copy');
        const edge = el => el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).paddingLeft);
        const sizes = new Set();
        const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const el = node.parentElement;
          if (node.textContent.trim() && visible(el) && !el.closest('svg, script, style')) sizes.add(parseFloat(getComputedStyle(el).fontSize));
        }
        return { headings, labels, sizes: [...sizes].sort((a,b) => a-b), overflow: document.documentElement.scrollWidth > innerWidth + 1, edges: { header: edge(document.querySelector('.bar')), content: shell ? edge(shell) : null, footer: edge(document.querySelector('.footer-grid')) }, words: document.querySelector('main').innerText.trim().split(/\s+/).length, brokenImages: [...document.querySelectorAll('main img')].filter(img => !img.complete || img.naturalWidth === 0).map(img => img.src) };
      });
      const contrast = await page.evaluate(CONTRAST_PROBE);
      const contrastFailures = contrast.filter(run => run.ratio < run.min);
      const media = !baseline && width !== 320 ? await measureOverMedia(page, '[data-over-media]', 'p, h1, h2, h3, blockquote, li, a, button, span, em') : null;
      await page.evaluate(() => scrollTo(0, 0));
      const row = { route, width, status: response.status(), ...report, contrastRuns: contrast.length, contrastFailures, media, errors: [...errors] };
      reports.push(row);
      console.log(`${width}px ${route}: ${contrast.length} flat + ${media?.measured ?? 0} photo runs`);
      if (!baseline) {
        if (row.status !== 200 || row.overflow || row.brokenImages.length || errors.length) failures.push({ route, width, type: 'page health', row });
        if (width === 1440 && Math.abs(row.edges.header - row.edges.footer) > 1) failures.push({ route, width, type: 'footer alignment', edges: row.edges });
        if (width === 1440 && report.headings.some(h => h.tag === 'H1' && h.size !== 80)) failures.push({ route, width, type: 'page title', headings: report.headings.filter(h => h.tag === 'H1') });
        if (width === 1440 && report.headings.some(h => h.tag === 'H2' && h.size !== 60)) failures.push({ route, width, type: 'section heading', headings: report.headings.filter(h => h.tag === 'H2' && h.size !== 60) });
        if (report.labels.some(label => label.size !== 15 || label.weight !== '600' || label.tracking !== '1.2px')) failures.push({ route, width, type: 'eyebrow typography', labels: report.labels.filter(label => label.size !== 15 || label.weight !== '600' || label.tracking !== '1.2px') });
        if (contrastFailures.length) failures.push({ route, width, type: 'flat text contrast', runs: contrastFailures });
        if (media?.failures.length) failures.push({ route, width, type: 'photo text contrast', runs: media.failures });
      }
      if (['/', '/coast-consistency-preview/', '/destinations/southern-tanzania/', '/contacts/'].includes(route) && width !== 320) {
        const name = route === '/' ? 'home' : route.split('/').filter(Boolean).at(-1);
        await page.screenshot({ path: `${dir}/${name}-${width}.png`, fullPage: true });
        await page.screenshot({ path: `${dir}/${name}-${width}-top.png` });
      }
      errors.length = 0;
    }
    await page.close();
  }
  if (!baseline) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
    await page.goto(base, { waitUntil: 'networkidle' });
    const controls = ['.hero-toggle', '[data-manifesto-playback]', '[data-panel-playback]', '[data-journey-playback]'];
    const controlStyles = [];
    for (const selector of controls) {
      const control = page.locator(selector);
      await control.scrollIntoViewIfNeeded();
      await control.click();
      assert.equal((await control.textContent()).trim(), 'Play', `${selector} uses Play after pausing`);
      assert.equal(await control.getAttribute('aria-pressed'), 'true', `${selector} exposes paused state`);
      controlStyles.push(await control.evaluate(el => {
        const cs = getComputedStyle(el);
        return [cs.fontSize, cs.fontWeight, cs.padding, cs.borderRadius, cs.minWidth, cs.minHeight];
      }));
    }
    for (const style of controlStyles) assert.deepEqual(style, controlStyles[0], 'All four playback controls share dimensions and type');
    await page.locator('[data-panel-dot="2"]').click();
    await page.waitForFunction(() => document.querySelector('.panel-copy [data-panel="2"]')?.dataset.active === 'true');
    await page.locator('[data-filter="western"]').click();
    assert.equal(await page.locator('.journey:not([hidden])').count(), 1);
    assert.match(await page.locator('#browse-journeys').getAttribute('href'), /region=western/);
    await page.locator('[data-filter="All"]').click();
    await page.locator('#journey-search').fill('Ruaha');
    assert.ok(await page.locator('.journey:not([hidden])').count() > 0);
    assert.equal(await page.locator('#featured-journeys .jcard-duration').first().evaluate(el => getComputedStyle(el).textTransform), 'none');
    await page.locator('#journey-search').fill('no matching journey');
    assert.equal(await page.locator('.journey:not([hidden])').count(), 0);
    await page.locator('#journey-search').fill('');
    await page.locator('.hero-actions [data-enquire]').click();
    assert.equal(await page.locator('#enquiry').isVisible(), true);
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${base}/contacts/?region=western`, { waitUntil: 'networkidle' });
    const toggle = page.getByRole('button', { name: 'Open menu' });
    await toggle.click();
    assert.equal(await page.getByRole('dialog', { name: 'Site menu' }).isVisible(), true);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.querySelector('.drawer-toggle').getAttribute('aria-expanded') === 'false');
    assert.equal(await page.getByLabel('Where are you drawn to?').inputValue(), 'Western Tanzania');
    await page.getByLabel('Your name').fill('Test Traveller');
    await page.getByLabel('Email address').fill('traveller@example.com');
    await page.getByLabel('What would make this your kind of journey?').fill('Forest walks and time at the lake.');
    await page.getByRole('button', { name: 'Prepare my email' }).click();
    assert.equal(await page.locator('#draft-result').isVisible(), true);
    assert.match(decodeURIComponent(await page.getByRole('link', { name: 'Open email draft' }).getAttribute('href')), /Forest walks and time at the lake/);
    await page.getByRole('button', { name: 'Edit your details' }).click();
    assert.equal(await page.getByLabel('Your name').inputValue(), 'Test Traveller');
    await page.close();
    console.log('Playback states/styles, featured journey filters/search, enquiry dialog, mobile menu and email draft: PASS');
  }
} catch (error) {
  failures.push({ type: 'verification exception', message: error.message });
} finally { await browser.close(); }
if (!interactionsOnly) await writeFile(`${dir}/report.json`, JSON.stringify({ reports, failures }, null, 2));
console.log(JSON.stringify({ pages: reports.length, sizes: [...new Set(reports.filter(r => r.width === 1440).flatMap(r => r.sizes))].sort((a,b) => a-b), contrastRuns: reports.reduce((n,r) => n+r.contrastRuns+(r.media?.measured??0),0), failures: failures.map(f => ({ route: f.route, width: f.width, type: f.type, ...(f.message ? { message: f.message } : {}), ...(f.runs ? {runs:f.runs} : {}) })) }, null, 2));
if (failures.length) process.exitCode = 1;
