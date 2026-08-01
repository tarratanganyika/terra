/**
 * Three headings present in the served HTML did not appear in the desktop
 * topology, and the sections around them leave no vertical gap. Before writing
 * anything into content.json this asks the live DOM what actually happened to
 * them: hidden by an Elementor responsive class, zero-height, or outside the
 * `.e-con.e-parent` contract the topology walker relies on.
 *
 * Checked at all three viewports because `elementor-hidden-*` is per-breakpoint.
 * Usage: node scripts/probe-missing-sections.mjs
 */
import { chromium } from 'playwright';

const URL = 'https://terratanganyikasafaris.com/';
const NEEDLES = [
  'Your Trust, Our Commitment',
  'Help me plan My next safari',
  'Make your booking today',
  // Controls: two headings that DID show up, to prove the probe itself works.
  'Welcome to Terra Tanganyika',
  'Trip Advisor Reviews here',
];

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
];

const browser = await chromium.launch();

for (const vp of VIEWPORTS) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 90_000 });
  await page.waitForLoadState('load', { timeout: 60_000 }).catch(() => {});
  await page.waitForTimeout(2500);

  const report = await page.evaluate((needles) => {
    const out = [];
    for (const needle of needles) {
      const h = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].find((e) =>
        (e.textContent || '').includes(needle)
      );
      if (!h) {
        out.push({ needle, found: false });
        continue;
      }
      // Walk up recording why this might not render, and where it sits.
      const chain = [];
      let el = h;
      let hiddenBy = null;
      while (el && el !== document.documentElement) {
        const s = getComputedStyle(el);
        const cls = (typeof el.className === 'string' ? el.className : '') || '';
        const r = el.getBoundingClientRect();
        chain.push({
          tag: el.tagName.toLowerCase(),
          eid: cls.match(/elementor-element-([a-z0-9]+)/)?.[1] ?? null,
          isParent: cls.includes('e-parent'),
          isChild: cls.includes('e-child'),
          hiddenClasses: (cls.match(/elementor-hidden-[a-z_]+/g) || []).join(' ') || null,
          display: s.display,
          visibility: s.visibility,
          opacity: s.opacity,
          h: Math.round(r.height),
          w: Math.round(r.width),
        });
        if (!hiddenBy && (s.display === 'none' || s.visibility === 'hidden')) {
          hiddenBy = { tag: el.tagName.toLowerCase(), cls: cls.slice(0, 160), display: s.display };
        }
        el = el.parentElement;
      }
      const hr = h.getBoundingClientRect();
      out.push({
        needle,
        found: true,
        text: h.textContent.trim().replace(/\s+/g, ' '),
        tag: h.tagName,
        rendered: hr.height > 0 && hr.width > 0,
        y: Math.round(hr.top + window.scrollY),
        h: Math.round(hr.height),
        hiddenBy,
        chain: chain.slice(0, 8),
      });
    }
    return out;
  }, NEEDLES);

  console.log(`\n================ ${vp.name} (${vp.width}px) ================`);
  for (const r of report) {
    if (!r.found) {
      console.log(`\n"${r.needle}" — NOT IN DOM`);
      continue;
    }
    console.log(`\n"${r.needle}" — ${r.tag} rendered=${r.rendered} y=${r.y} h=${r.h}`);
    if (r.hiddenBy) console.log(`  HIDDEN BY: <${r.hiddenBy.tag}> display=${r.hiddenBy.display}`);
    if (r.hiddenBy) console.log(`             class="${r.hiddenBy.cls}"`);
    for (const c of r.chain) {
      const flags = [
        c.isParent ? 'e-parent' : null,
        c.isChild ? 'e-child' : null,
        c.hiddenClasses,
        c.display === 'none' ? 'DISPLAY:NONE' : null,
      ]
        .filter(Boolean)
        .join(' | ');
      console.log(`    ${c.tag}#${c.eid ?? '-'} ${c.w}x${c.h} ${flags}`);
    }
  }

  await ctx.close();
}

await browser.close();
