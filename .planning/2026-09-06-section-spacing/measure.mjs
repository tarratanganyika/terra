import { chromium } from '/home/clinton/dev/terra/node_modules/playwright/index.mjs';
import { mkdir, writeFile } from 'node:fs/promises';

const out = process.env.SPACING_OUT || '/home/clinton/dev/terra/.planning/2026-09-06-section-spacing';
const widths = (process.env.SPACING_WIDTHS || '1440,390').split(',').map(Number);
await mkdir(out, { recursive: true });
const routes = ['/', '/destinations/northern-tanzania/', '/destinations/southern-tanzania/', '/destinations/western-tanzania/', '/destinations/coast-and-islands/', '/itineraries/', '/mt-trekking/', '/cultural/', '/terra-tanganyika/', '/faqs/', '/contacts/', '/travel-with-purpose/save-the-mountains/', '/404/'];
const browser = await chromium.launch({ headless: true });
const results = [];
try {
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    for (const route of routes) {
      const response = await page.goto('http://127.0.0.1:3000' + route, { waitUntil: 'networkidle' });
      await page.evaluate(async () => {
        document.querySelectorAll('img').forEach(img => img.loading = 'eager');
        await Promise.all([...document.images].map(img => img.decode().catch(() => {})));
        await document.fonts.ready;
      });
      const data = await page.evaluate(() => {
        const round = n => Math.round(n * 10) / 10;
        const rect = el => el.getBoundingClientRect();
        const visible = el => {
          if (rect(el).height <= 0 || rect(el).width <= 0) return false;
          for (let n = el; n; n = n.parentElement) {
            const cs = getComputedStyle(n);
            if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return false;
          }
          return true;
        };
        const selector = 'h1,h2,h3,h4,p,img,button,a,input,textarea,select,summary,dt,dd,figcaption,span,li,td,th,.placeholder,.eyebrow,.kicker';
        const describe = el => {
          const box = rect(el), cs = getComputedStyle(el);
          const labelEl = el.querySelector('.kicker,.eyebrow,h1,h2,h3') || el.querySelector('img');
        const label = (labelEl?.textContent.trim() || labelEl?.getAttribute('alt') || el.className || el.tagName).replace(/\s+/g, ' ').slice(0, 85);
          const parts = [ ...(el.matches(selector) ? [el] : []), ...el.querySelectorAll(selector)].filter(visible);
          const hasFullBackground = el.matches('.hero,.purpose');
          const contentTop = hasFullBackground || !parts.length ? box.top : Math.max(box.top, Math.min(...parts.map(n => rect(n).top)));
          const contentBottom = hasFullBackground || !parts.length ? box.bottom : Math.min(box.bottom, Math.max(...parts.map(n => rect(n).bottom)));
          return { tag: el.tagName, class: el.className, label, top: round(box.top), bottom: round(box.bottom), height: round(box.height), contentTop: round(contentTop), contentBottom: round(contentBottom), blankTop: round(contentTop - box.top), blankBottom: round(box.bottom - contentBottom), paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, marginTop: cs.marginTop, marginBottom: cs.marginBottom, background: cs.backgroundColor };
        };
        const main = document.querySelector('main');
        const sections = main.matches('.section-space') ? [describe(main)] : [...main.children].flatMap(el => el.matches('.journey-stories') ? [...el.children] : [el]).filter(el => !['SCRIPT','STYLE'].includes(el.tagName) && visible(el)).map(describe);
        const footer = describe(document.querySelector('footer'));
        footer.label = 'Footer';
        const blocks = [...sections, footer];
        const transitions = blocks.slice(1).map((block, i) => ({ from: blocks[i].label, to: block.label, outsideGap: round(block.top - blocks[i].bottom), previousBottom: blocks[i].blankBottom, nextTop: block.blankTop, contentGap: round(block.contentTop - blocks[i].contentBottom) }));
        const faqGroups = [...document.querySelectorAll('.faq-group')].map(describe);
        const westCta = document.querySelector('.west-cta');
        return { title: document.title, height: document.documentElement.scrollHeight, overflow: document.documentElement.scrollWidth > innerWidth + 1, sections, footer, transitions, faqGroups, westCta: westCta ? describe(westCta) : null };
      });
      results.push({ width, route, status: response.status(), ...data });
      if (width !== 768 && ['/', '/terra-tanganyika/', '/destinations/southern-tanzania/', '/itineraries/', '/cultural/', '/destinations/western-tanzania/', '/travel-with-purpose/save-the-mountains/'].includes(route)) {
        const slug = route === '/' ? 'home' : route.split('/').filter(Boolean).at(-1);
        const maxGap = data.transitions.filter(t => t.to !== 'Footer').sort((a,b) => b.contentGap - a.contentGap)[0];
        const section = data.sections.find(s => s.label === maxGap.to);
        const y = Math.max(0, section.contentTop - 410);
        await page.evaluate(y => window.scrollTo(0,y), y);
        await page.screenshot({ path: `${out}/${slug}-${width}-largest-gap.png` });
        await page.screenshot({ path: `${out}/${slug}-${width}-full.png`, fullPage: true });
      }
      console.log(JSON.stringify({ width, route, status: response.status(), gaps: data.transitions.map(t => t.contentGap) }));
    }
    await page.close();
  }
} finally { await browser.close(); }
await writeFile(`${out}/measurements.json`, JSON.stringify(results, null, 2));
let report = '# Measured section gaps\n\nMeasured at 1440×900 desktop and 390×900 mobile. Values are CSS pixels between visible content block bounds, including the previous section’s bottom padding, any outside margin, and the next section’s top padding. Background color changes can divide this space into different surfaces. Text bounds include line height; photographs count as visible content. Default page states, FAQs collapsed.\n\n';
for (const desktop of results.filter(r => r.width === 1440)) {
  const mobile = results.find(r => r.route === desktop.route && r.width === 390);
  report += `## ${desktop.route}\n\n| Transition | Desktop | Mobile | Desktop breakdown (bottom + outside + top) |\n| --- | ---: | ---: | --- |\n`;
  desktop.transitions.forEach((t,i) => {
    report += `| ${t.from} → ${t.to} | ${t.contentGap}px | ${mobile.transitions[i]?.contentGap}px | ${t.previousBottom} + ${t.outsideGap} + ${t.nextTop} |\n`;
  });
  report += `\nFirst block top padding: ${desktop.sections[0].paddingTop} desktop / ${mobile.sections[0].paddingTop} mobile. Footer content inset: ${desktop.footer.blankTop}px / ${mobile.footer.blankTop}px.\n\n`;
}
await writeFile(`${out}/report.md`, report);
