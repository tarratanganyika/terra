import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const baseURL = 'http://localhost:3000';
const output = new URL('./assets/states/', import.meta.url);
await mkdir(output, { recursive: true });

const browser = await chromium.launch({ headless: true });
const report = {};

const sample = async (locator, pseudo = null) =>
  locator.evaluate(
    (element, pseudoElement) => {
      const style = getComputedStyle(element, pseudoElement);
      const rect = element.getBoundingClientRect();
      return {
        tag: element.tagName.toLowerCase(),
        label: element.getAttribute('aria-label') || element.textContent?.replace(/\s+/g, ' ').trim(),
        width: Math.round(rect.width * 10) / 10,
        height: Math.round(rect.height * 10) / 10,
        color: style.color,
        backgroundColor: style.backgroundColor,
        borderColor: style.borderColor,
        outline: `${style.outlineWidth} ${style.outlineStyle} ${style.outlineColor}`,
        outlineOffset: style.outlineOffset,
        transform: style.transform,
        scale: style.scale,
        opacity: style.opacity,
        filter: style.filter,
        transitionProperty: style.transitionProperty,
        transitionDuration: style.transitionDuration,
        fontVariantNumeric: style.fontVariantNumeric,
      };
    },
    pseudo,
  );

{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto(`${baseURL}/`, { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
  const cdp = await context.newCDPSession(page);
  await cdp.send('Animation.enable');
  await cdp.send('Animation.setPlaybackRate', { playbackRate: 0.1 });

  const nav = page
    .getByRole('navigation', { name: 'Primary' })
    .getByRole('link', { name: 'ITINERARIES', exact: true });
  report.nav = { rest: await sample(nav), underlineRest: await sample(nav.locator('..'), '::after') };
  await nav.hover();
  await page.waitForTimeout(250);
  report.nav.hover025 = await sample(nav);
  report.nav.underlineHover025 = await sample(nav.locator('..'), '::after');
  await nav.focus();
  report.nav.focus = await sample(nav);
  await page.screenshot({ path: new URL('desktop-nav-focus.png', output).pathname });

  const heroPrimary = page.locator('[data-home-section="hero"] a[href="#explore-tanzania"]');
  await heroPrimary.focus();
  report.heroPrimary = { focus: await sample(heroPrimary) };
  const primaryBox = await heroPrimary.boundingBox();
  if (primaryBox) {
    await page.mouse.move(primaryBox.x + primaryBox.width / 2, primaryBox.y + primaryBox.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(800);
    report.heroPrimary.activeHalfway = await sample(heroPrimary);
    await page.screenshot({ path: new URL('desktop-button-active-halfway.png', output).pathname });
    await page.mouse.up();
  }
  await page.evaluate(() => document.getAnimations().forEach((animation) => animation.finish()));

  const card = page.locator('a.card-press').first();
  await card.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.getAnimations().forEach((animation) => animation.finish()));
  await card.focus();
  report.card = { focus: await sample(card) };
  await card.hover();
  await page.waitForTimeout(250);
  report.card.imageHover025 = await sample(card.locator('img'));
  const cardBox = await card.boundingBox();
  if (cardBox) {
    await card.evaluate((element) =>
      element.addEventListener('click', (event) => event.preventDefault(), { once: true }),
    );
    await page.mouse.move(cardBox.x + cardBox.width / 2, cardBox.y + Math.min(cardBox.height / 2, 100));
    await page.mouse.down();
    await page.waitForTimeout(800);
    report.card.activeHalfway = await sample(card);
    await page.mouse.up();
  }
  await page.evaluate(() => document.getAnimations().forEach((animation) => animation.finish()));
  await page.screenshot({ path: new URL('desktop-card-hover-focus.png', output).pathname });
  await context.close();
}

{
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(`${baseURL}/faqs/`, { waitUntil: 'networkidle' });
  const cdp = await context.newCDPSession(page);
  await cdp.send('Animation.enable');
  await cdp.send('Animation.setPlaybackRate', { playbackRate: 0.1 });

  const menu = page.getByRole('button', { name: 'Open menu' });
  await menu.focus();
  report.mobileMenu = { focus: await sample(menu) };
  await menu.click();
  await page.waitForTimeout(250);
  report.drawerSlow = {
    panel: await sample(page.getByRole('dialog', { name: 'Site menu' }).locator(':scope > div').last()),
  };
  await page.evaluate(() => document.getAnimations().forEach((animation) => animation.finish()));
  const drawerClose = page.getByRole('dialog', { name: 'Site menu' }).getByRole('button', { name: 'Close menu' }).last();
  await drawerClose.focus();
  report.drawerClose = { focus: await sample(drawerClose) };
  await page.screenshot({ path: new URL('mobile-drawer-close-focus.png', output).pathname });
  await drawerClose.click();
  await page.evaluate(() => document.getAnimations().forEach((animation) => animation.finish()));

  const question = page.locator('main button[aria-expanded][aria-controls]').first();
  await question.scrollIntoViewIfNeeded();
  await question.focus();
  report.faqQuestion = { focus: await sample(question) };
  await question.click();
  await page.waitForTimeout(300);
  report.faqQuestion.openSlow = await sample(question);
  report.faqQuestion.panelSlow = await sample(page.locator(`#${await question.getAttribute('aria-controls')}`).locator('..'));
  await page.screenshot({ path: new URL('mobile-faq-open-slow.png', output).pathname });
  await context.close();
}

{
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(`${baseURL}/terra-tanganyika/`, { waitUntil: 'networkidle' });
  const figure = page.locator('section[aria-label="Terra Tanganyika in numbers"] p').first();
  await figure.scrollIntoViewIfNeeded();
  const visualNumber = figure.locator('span[aria-hidden]');
  report.counter = {
    paragraph: await sample(figure),
    visualNumber: await sample(visualNumber),
  };
  report.emptyStates = {
    socialLists: await page.locator('footer ul').count(),
    socialLinks: await page.locator('footer a[aria-label="facebook"], footer a[aria-label="instagram"], footer a[aria-label="youtube"], footer a[aria-label="tripadvisor"]').count(),
    teamFallbacks: await page.locator('#team [role="img"]').count(),
    brokenImages: await page.locator('img').evaluateAll((images) => images.filter((image) => image.complete && image.naturalWidth === 0).length),
  };
  await context.close();
}

for (const viewport of [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'desktop', width: 1440, height: 900 },
]) {
  const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height } });
  const page = await context.newPage();
  await page.route('**/_next/image**', (route) => route.abort());
  await page.route('**/assets/**', (route) => route.abort());
  await page.goto(`${baseURL}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);
  const hero = page.locator('main section').first();
  report[`imageLoading-${viewport.name}`] = {
    hero: await sample(hero),
    heading: await sample(page.locator('h1')),
    brokenImages: await page.locator('img').evaluateAll((images) => images.filter((image) => image.complete && image.naturalWidth === 0).length),
  };
  await page.screenshot({ path: new URL(`${viewport.name}-images-blocked.png`, output).pathname });
  await context.close();
}

await writeFile(new URL('report.json', output), JSON.stringify(report, null, 2));
await browser.close();
