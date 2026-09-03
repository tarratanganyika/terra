#!/usr/bin/env node
/**
 * The header's horizontal budget, measured.
 *
 * `SiteHeader`'s own note carries numbers from the first cut of that component
 * ("at 1800px the header's inner width is 1492px, the seven nav items need
 * 743px"), and Phase 2 replaced those seven items with six longer ones and the
 * `Enquire` CTA with `PLAN MY JOURNEY`. Both gates that guard this
 * (`verify-phase3`, `verify-navigation`) assert a boolean — one row, no overflow
 * — which tells you *whether* it fits and never *by how much*. A menu that fits
 * with 4px to spare passes both and breaks on the next label.
 *
 * This prints the margin. Run it after any change to nav labels, the CTA label,
 * or the header's column template.
 */
import { chromium } from 'playwright';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3199;
const WIDTHS = [1241, 1300, 1440, 1600, 1800];

const server = await startStaticServer(PORT);
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${server.base}/`, { waitUntil: 'networkidle' });
    /* `document.fonts.ready` resolves before a face that is still swapping has
       repainted; a first pass measured 662px at 1600 and 743px at 1800 for the
       same six labels, which is the fallback face and the real one. */
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    const m = await page.evaluate(() => {
      const list = document.querySelector('header nav ul');
      const items = [...list.querySelectorAll(':scope > li')];
      const grid = document.querySelector('header > div > div');
      /* Four cells, not three: drawer toggle, logo, nav, then the contacts +
         CTA group. The toggle is `nav:hidden` but still occupies its cell. */
      const cells = [...grid.children];
      const navCell = cells.find((c) => c.tagName === 'NAV');
      const ctaCell = cells[cells.length - 1];
      return {
        rows: new Set(items.map((i) => Math.round(i.getBoundingClientRect().top))).size,
        items: items.length,
        navInk: Math.round(list.getBoundingClientRect().width),
        navColumn: Math.round(navCell?.getBoundingClientRect().width ?? 0),
        ctaColumn: Math.round(ctaCell?.getBoundingClientRect().width ?? 0),
        inner: Math.round(grid.getBoundingClientRect().width),
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        logo: Math.round(cells.find((c) => c.tagName === 'A')?.getBoundingClientRect().width ?? 0),
        /* Scoped past the contact `ul`: at `wide:` its phone link is the first
           `a` in this cell, and an unscoped query reported the phone's width as
           the button's. */
        button: Math.round(
          [...(ctaCell?.querySelectorAll('a,button') ?? [])]
            .filter((el) => !el.closest('ul'))
            .at(0)
            ?.getBoundingClientRect().width ?? 0,
        ),
        contactStrip: Math.round(ctaCell?.querySelector('ul')?.getBoundingClientRect().width ?? 0),
      };
    });
    const slack = m.navColumn - m.navInk;
    console.log(
      `${String(width).padStart(4)}px  inner ${m.inner}  nav column ${m.navColumn}  ` +
        `nav ink ${m.navInk}  slack ${slack >= 0 ? '+' : ''}${slack}  ` +
        `logo ${m.logo}  cta col ${m.ctaColumn} (button ${m.button}, contacts ${m.contactStrip})  ` +
        `rows ${m.rows}${m.overflow ? '  ⚠ OVERFLOW' : ''}`,
    );
  }
} finally {
  await browser.close();
  await server.close();
}
