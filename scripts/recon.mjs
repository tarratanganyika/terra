// Phase 1 Reconnaissance: screenshots + global extraction + page topology.
// Adapted from the asilia build's recon.mjs. The material difference: this site
// is Elementor in flexbox-container mode, so top-level sections are addressable
// as `.e-con.e-parent` rather than guessed at by geometry.
// Usage: node scripts/recon.mjs [url]
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { rawDir, shotsDir, pageUrl, positionals } from './lib/paths.mjs';

const URL = positionals()[0] ?? pageUrl();
const SHOTS = shotsDir();
const RAW = rawDir();

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
];

/** Scroll the full page in steps so lazy-loaded content and IO animations fire. */
async function fullScroll(page) {
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.8;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 250));
    }
    window.scrollTo(0, document.body.scrollHeight);
    await new Promise((r) => setTimeout(r, 800));
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 600));
  });
}

/** Everything we can read off the live DOM in one evaluate call. */
function extractGlobals() {
  const norm = (c) => (!c || c === 'rgba(0, 0, 0, 0)' || c === 'transparent' ? null : c);

  const tally = (map, key) => {
    if (!key) return;
    map.set(key, (map.get(key) ?? 0) + 1);
  };
  const sorted = (map) =>
    [...map.entries()].sort((a, b) => b[1] - a[1]).map(([v, n]) => ({ value: v, count: n }));

  const els = [...document.querySelectorAll('body *')];
  const fonts = new Map();
  const textColors = new Map();
  const bgColors = new Map();
  const borderColors = new Map();
  const fontSizes = new Map();
  const radii = new Map();
  const shadows = new Map();
  const transitions = new Map();
  const letterSpacings = new Map();

  for (const el of els) {
    const s = getComputedStyle(el);
    const hasText = [...el.childNodes].some(
      (n) => n.nodeType === 3 && n.textContent.trim().length > 0
    );
    if (hasText) {
      tally(fonts, s.fontFamily);
      tally(textColors, norm(s.color));
      tally(fontSizes, `${s.fontSize} / ${s.fontWeight} / lh:${s.lineHeight}`);
      tally(letterSpacings, s.letterSpacing);
    }
    tally(bgColors, norm(s.backgroundColor));
    if (s.borderTopWidth !== '0px') tally(borderColors, norm(s.borderTopColor));
    if (s.borderRadius !== '0px') tally(radii, s.borderRadius);
    if (s.boxShadow !== 'none') tally(shadows, s.boxShadow);
    if (s.transition !== 'all 0s ease 0s' && s.transition) tally(transitions, s.transition);
  }

  // @font-face + @keyframes from same-origin stylesheets
  const fontFaces = [];
  const keyframes = [];
  const cssVars = {};
  for (const sheet of document.styleSheets) {
    let rules;
    try {
      rules = sheet.cssRules;
    } catch {
      continue; // cross-origin
    }
    const walk = (list) => {
      for (const r of list) {
        if (r.constructor.name === 'CSSFontFaceRule') fontFaces.push(r.cssText);
        else if (r.constructor.name === 'CSSKeyframesRule') keyframes.push(r.cssText);
        else if (r.cssRules) walk(r.cssRules);
      }
    };
    walk(rules);
  }

  // CSS custom properties declared on :root / html / body — this is where the
  // Elementor global palette (--e-global-color-*) surfaces at runtime.
  for (const el of [document.documentElement, document.body]) {
    const s = getComputedStyle(el);
    for (const prop of s) {
      if (prop.startsWith('--')) cssVars[prop] = s.getPropertyValue(prop).trim();
    }
  }

  const meta = [...document.querySelectorAll('meta')].map((m) => ({
    name: m.getAttribute('name') ?? m.getAttribute('property') ?? m.getAttribute('http-equiv'),
    content: m.getAttribute('content'),
  }));

  const links = [...document.querySelectorAll('link')].map((l) => ({
    rel: l.rel,
    href: l.href,
    type: l.type,
    sizes: l.getAttribute('sizes'),
  }));

  const scripts = [...document.querySelectorAll('script[src]')].map((s) => s.src);

  return {
    title: document.title,
    lang: document.documentElement.lang,
    scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
    htmlClasses: document.documentElement.className,
    bodyClasses: document.body.className,
    fonts: sorted(fonts),
    fontSizes: sorted(fontSizes).slice(0, 40),
    letterSpacings: sorted(letterSpacings).slice(0, 15),
    textColors: sorted(textColors),
    bgColors: sorted(bgColors),
    borderColors: sorted(borderColors).slice(0, 20),
    radii: sorted(radii).slice(0, 20),
    shadows: sorted(shadows).slice(0, 20),
    transitions: sorted(transitions).slice(0, 25),
    fontFaces,
    keyframes,
    cssVars,
    meta,
    links,
    scripts,
    pageHeight: document.body.scrollHeight,
  };
}

/**
 * Elementor flexbox-container topology. Top-level page sections are
 * `.e-con.e-parent`; the header/footer come from ElementsKit template markup.
 * Geometry is still recorded, but identity comes from the class contract.
 */
function extractTopology() {
  const describe = (el, role) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return {
      role,
      tag: el.tagName.toLowerCase(),
      id: el.id || null,
      // The Elementor element id is the stable handle across the whole build.
      elementorId:
        (typeof el.className === 'string' ? el.className : '').match(
          /elementor-element-([a-z0-9]+)/
        )?.[1] ?? null,
      classes: (typeof el.className === 'string' ? el.className : '').slice(0, 240) || null,
      top: Math.round(r.top + window.scrollY),
      height: Math.round(r.height),
      width: Math.round(r.width),
      bg: s.backgroundColor,
      bgImage: s.backgroundImage === 'none' ? null : s.backgroundImage.slice(0, 200),
      position: s.position,
      display: s.display,
      padding: `${s.paddingTop} ${s.paddingRight} ${s.paddingBottom} ${s.paddingLeft}`,
      headings: [...el.querySelectorAll('h1,h2,h3,h4,h5,h6')]
        .slice(0, 6)
        .map((h) => `${h.tagName}: ${h.innerText.trim().replace(/\s+/g, ' ').slice(0, 90)}`),
      text: (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 300),
      widgetTypes: [
        ...new Set(
          [...el.querySelectorAll('[data-widget_type]')].map((w) =>
            w.getAttribute('data-widget_type')
          )
        ),
      ],
      imgCount: el.querySelectorAll('img,picture,video').length,
      linkCount: el.querySelectorAll('a').length,
      btnCount: el.querySelectorAll('button').length,
    };
  };

  const out = [];
  const header = document.querySelector('.ekit-template-content-header, header');
  if (header) out.push(describe(header, 'header'));
  for (const el of document.querySelectorAll('.e-con.e-parent')) {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden') continue;
    out.push(describe(el, 'section'));
  }
  const footer = document.querySelector('.ekit-template-content-footer, footer');
  if (footer) out.push(describe(footer, 'footer'));

  return out.sort((a, b) => a.top - b.top);
}

/** Every media asset the page actually references. */
function extractAssets() {
  const imgs = [...document.querySelectorAll('img')].map((i) => ({
    src: i.currentSrc || i.src,
    rawSrc: i.getAttribute('src'),
    srcset: i.srcset || null,
    sizes: i.getAttribute('sizes') || null,
    alt: i.alt,
    w: i.naturalWidth,
    h: i.naturalHeight,
    displayW: Math.round(i.getBoundingClientRect().width),
    displayH: Math.round(i.getBoundingClientRect().height),
    loading: i.loading,
    classes: (typeof i.className === 'string' ? i.className : '').slice(0, 140),
  }));
  const videos = [...document.querySelectorAll('video')].map((v) => ({
    src: v.currentSrc || v.src,
    poster: v.poster,
    autoplay: v.autoplay,
    loop: v.loop,
    muted: v.muted,
    sources: [...v.querySelectorAll('source')].map((s) => s.src),
  }));
  const iframes = [...document.querySelectorAll('iframe')].map((f) => ({
    src: f.src,
    title: f.title || null,
    classes: (typeof f.className === 'string' ? f.className : '').slice(0, 120),
  }));
  const svgs = [...document.querySelectorAll('svg')].map((s) => ({
    classes: (s.className?.baseVal ?? '').slice(0, 120),
    viewBox: s.getAttribute('viewBox'),
    markup: s.outerHTML.slice(0, 400),
  }));
  const bgImages = [];
  for (const el of document.querySelectorAll('body *')) {
    const bi = getComputedStyle(el).backgroundImage;
    if (bi && bi !== 'none' && bi.includes('url(')) {
      for (const m of bi.matchAll(/url\(["']?(.*?)["']?\)/g)) bgImages.push(m[1]);
    }
  }
  return { imgs, videos, iframes, svgs, bgImages: [...new Set(bgImages)] };
}

const main = async () => {
  await mkdir(SHOTS, { recursive: true });
  await mkdir(RAW, { recursive: true });
  await mkdir(SHOTS, { recursive: true });

  const browser = await chromium.launch();
  const netlog = [];

  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1,
      userAgent:
        vp.name === 'mobile'
          ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
          : undefined,
    });
    const page = await ctx.newPage();

    if (vp.name === 'desktop') {
      page.on('response', (res) => {
        const t = res.request().resourceType();
        if (['font', 'stylesheet', 'image', 'media', 'script'].includes(t)) {
          netlog.push({ type: t, url: res.url(), status: res.status() });
        }
      });
    }

    console.log(`[${vp.name}] navigating…`);
    // WordPress sites with analytics rarely reach networkidle; wait for DOM +
    // fonts + a fixed settle instead.
    await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 90_000 });
    await page.waitForLoadState('load', { timeout: 60_000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready).catch(() => {});
    await page.waitForTimeout(3000);

    await fullScroll(page);
    await page.waitForTimeout(2000);

    console.log(`[${vp.name}] screenshotting…`);
    await page.screenshot({ path: `${SHOTS}/${vp.name}-${vp.width}-full.png`, fullPage: true });
    await page.screenshot({ path: `${SHOTS}/${vp.name}-${vp.width}-viewport.png` });

    const topology = await page.evaluate(extractTopology);
    await writeFile(
      `${RAW}/topology${vp.name === 'desktop' ? '' : `-${vp.name}`}.json`,
      JSON.stringify(topology, null, 2)
    );

    if (vp.name === 'desktop') {
      console.log('[desktop] extracting globals + assets + dom…');
      const globals = await page.evaluate(extractGlobals);
      const assets = await page.evaluate(extractAssets);
      await writeFile(`${RAW}/globals.json`, JSON.stringify(globals, null, 2));
      await writeFile(`${RAW}/assets.json`, JSON.stringify(assets, null, 2));
      await writeFile(
        `${RAW}/dom.html`,
        await page.evaluate(() => document.documentElement.outerHTML)
      );
    } else {
      const assets = await page.evaluate(extractAssets);
      await writeFile(`${RAW}/assets-${vp.name}.json`, JSON.stringify(assets, null, 2));
    }

    await ctx.close();
  }

  await writeFile(`${RAW}/network.json`, JSON.stringify(netlog, null, 2));
  await browser.close();
  console.log('recon complete');
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
