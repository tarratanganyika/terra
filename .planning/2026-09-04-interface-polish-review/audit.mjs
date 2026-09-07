import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const baseURL = 'http://localhost:3000';
const routes = [
  { name: 'home', path: '/' },
  { name: 'cultural', path: '/cultural/' },
  { name: 'faqs', path: '/faqs/' },
  { name: 'about', path: '/terra-tanganyika/' },
  { name: 'southern', path: '/destinations/southern-tanzania/' },
];
const viewports = [
  { name: 'mobile', width: 390, height: 844, minTarget: 44 },
  { name: 'desktop', width: 1440, height: 900, minTarget: 40 },
];

const output = new URL('./assets/runtime/', import.meta.url);
await mkdir(output, { recursive: true });

const browser = await chromium.launch({ headless: true });
const report = {};

const settleReveals = async (page) => {
  await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
  await page.evaluate(async () => {
    const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.72) {
      scrollTo({ top: y, behavior: 'instant' });
      await pause(45);
    }
    scrollTo({ top: 0, behavior: 'instant' });
    await pause(100);
  });
};

const inspect = (minTarget) => {
  const visible = (element) => {
    const style = getComputedStyle(element);
    const box = element.getBoundingClientRect();
    return (
      box.width > 0 &&
      box.height > 0 &&
      style.display !== 'none' &&
      style.visibility !== 'hidden' &&
      Number(style.opacity) > 0.01 &&
      !element.closest('[inert]')
    );
  };
  const label = (element) =>
    element.getAttribute('aria-label') ||
    element.getAttribute('title') ||
    element.textContent?.replace(/\s+/g, ' ').trim().slice(0, 90) ||
    element.tagName.toLowerCase();
  const box = (element) => {
    const rect = element.getBoundingClientRect();
    return {
      width: Math.round(rect.width * 10) / 10,
      height: Math.round(rect.height * 10) / 10,
      top: Math.round((rect.top + scrollY) * 10) / 10,
      left: Math.round(rect.left * 10) / 10,
    };
  };

  const interactive = [...document.querySelectorAll('a[href],button,input,textarea,select,summary,[role="button"],[tabindex]:not([tabindex="-1"])')]
    .filter(visible)
    .map((element) => {
      const rect = box(element);
      const style = getComputedStyle(element);
      return {
        tag: element.tagName.toLowerCase(),
        label: label(element),
        ...rect,
        tooSmall: rect.width < minTarget || rect.height < minTarget,
        outline: `${style.outlineWidth} ${style.outlineStyle} ${style.outlineColor}`,
        transitionProperty: style.transitionProperty,
        transitionDuration: style.transitionDuration,
      };
    });

  const headings = [...document.querySelectorAll('h1,h2,h3,h4')].filter(visible).map((element) => {
    const style = getComputedStyle(element);
    const rect = box(element);
    const lineHeight = Number.parseFloat(style.lineHeight);
    return {
      tag: element.tagName.toLowerCase(),
      text: label(element),
      ...rect,
      fontSize: style.fontSize,
      lineHeight: style.lineHeight,
      lines: lineHeight ? Math.round(rect.height / lineHeight) : null,
      textWrap: style.textWrap,
    };
  });

  const paragraphs = [...document.querySelectorAll('p,figcaption,blockquote')].filter(visible).map((element) => {
    const style = getComputedStyle(element);
    const rect = box(element);
    const lineHeight = Number.parseFloat(style.lineHeight);
    return {
      tag: element.tagName.toLowerCase(),
      text: label(element),
      ...rect,
      lines: lineHeight ? Math.round(rect.height / lineHeight) : null,
      textWrap: style.textWrap,
    };
  });

  const images = [...document.images].filter(visible).map((element) => {
    const style = getComputedStyle(element);
    const rect = box(element);
    return {
      alt: element.alt,
      ...rect,
      fullBleed: rect.width >= innerWidth * 0.95,
      outline: `${style.outlineWidth} ${style.outlineStyle} ${style.outlineColor}`,
      outlineOffset: style.outlineOffset,
      borderRadius: style.borderRadius,
      objectFit: style.objectFit,
    };
  });

  const animated = [...document.querySelectorAll('body *')].filter(visible).flatMap((element) => {
    const style = getComputedStyle(element);
    const durations = style.transitionDuration.split(',').map((value) => Number.parseFloat(value) * (value.includes('ms') ? 1 : 1000));
    const hasTransition = durations.some((value) => value > 0);
    const hasAnimation = style.animationName !== 'none';
    if (!hasTransition && !hasAnimation && style.willChange === 'auto') return [];
    return [{
      tag: element.tagName.toLowerCase(),
      label: label(element),
      transitionProperty: style.transitionProperty,
      transitionDuration: style.transitionDuration,
      animationName: style.animationName,
      willChange: style.willChange,
    }];
  });

  return {
    title: document.title,
    pageHeight: document.documentElement.scrollHeight,
    overflowX: document.documentElement.scrollWidth - innerWidth,
    interactive,
    headings,
    paragraphs,
    images,
    animated,
  };
};

for (const route of routes) {
  report[route.name] = {};
  for (const viewport of viewports) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      reducedMotion: 'no-preference',
    });
    const page = await context.newPage();
    const consoleErrors = [];
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    page.on('pageerror', (error) => consoleErrors.push(error.message));

    await page.goto(`${baseURL}${route.path}`, { waitUntil: 'networkidle' });
    const cdp = await context.newCDPSession(page);
    await cdp.send('Animation.enable');
    await cdp.send('Animation.setPlaybackRate', { playbackRate: 0.1 });
    await settleReveals(page);

    const state = await page.evaluate(inspect, viewport.minTarget);
    state.consoleErrors = consoleErrors;

    if (viewport.name === 'mobile') {
      const menu = page.getByRole('button', { name: 'Open menu' });
      await menu.click();
      await page.waitForTimeout(120);
      state.drawer = await page.evaluate(inspect, viewport.minTarget);
      await page.screenshot({ path: new URL(`${route.name}-${viewport.name}-drawer.png`, output).pathname });

      // The drawer's 500ms transition intentionally lasts 5s at 0.1×. Preserve
      // that slowed mid-state above, then settle it before clicking a descendant.
      await page.evaluate(() => document.getAnimations().forEach((animation) => animation.finish()));

      const drawerCta = page
        .getByRole('dialog', { name: 'Site menu' })
        .getByRole('button', { name: /plan my journey/i });
      if (await drawerCta.count()) {
        await drawerCta.click();
        await page.waitForTimeout(120);
        state.modal = await page.evaluate(inspect, viewport.minTarget);
        await page.screenshot({ path: new URL(`${route.name}-${viewport.name}-modal.png`, output).pathname });
        await page.evaluate(() => document.getAnimations().forEach((animation) => animation.finish()));
        const close = page.getByRole('button', { name: 'Close' }).last();
        if (await close.count()) {
          await close.click();
          await page.evaluate(() => document.getAnimations().forEach((animation) => animation.finish()));
        }
      }
    }

    if (route.name === 'faqs') {
      const firstQuestion = page.locator('main button[aria-expanded][aria-controls]').first();
      if (await firstQuestion.count()) {
        await firstQuestion.scrollIntoViewIfNeeded();
        await firstQuestion.click();
        await page.waitForTimeout(120);
        state.faqOpen = await page.evaluate(inspect, viewport.minTarget);
        await page.screenshot({ path: new URL(`${route.name}-${viewport.name}-faq-open.png`, output).pathname });
      }
    }

    // Drawer/modal/FAQ screenshots above intentionally preserve the 0.1x state.
    // The route screenshots below are the separate, fully settled visual baseline.
    await page.evaluate(() => document.getAnimations().forEach((animation) => animation.finish()));
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await page.screenshot({ path: new URL(`${route.name}-${viewport.name}-top.png`, output).pathname });
    await page.screenshot({ path: new URL(`${route.name}-${viewport.name}-full.png`, output).pathname, fullPage: true });
    report[route.name][viewport.name] = state;
    await context.close();
  }

  const reduced = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const reducedPage = await reduced.newPage();
  await reducedPage.goto(`${baseURL}${route.path}`, { waitUntil: 'networkidle' });
  await settleReveals(reducedPage);
  report[route.name].reducedMotion = await reducedPage.evaluate(inspect, 44);
  await reduced.close();
}

await writeFile(new URL('report.json', output), JSON.stringify(report, null, 2));
await browser.close();
