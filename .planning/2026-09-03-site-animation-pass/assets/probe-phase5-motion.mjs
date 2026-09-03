/* Animation-plan Phase 5 probe: press + hover discipline, measured.
   Order matters: the press test is last because activating a CTA can scroll or
   open the modal, and both change what the earlier checks are looking at. */
import { chromium } from 'playwright';
import { startStaticServer } from '../../../scripts/lib/server.mjs';

const PORT = 3155;
const BASE = `http://127.0.0.1:${PORT}`;
const out = [];
const check = (n, pass, d = '') => {
  out.push({ n, pass });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${n}${d ? ` — ${d}` : ''}`);
};

/* An in-page anchor: pressing it cannot navigate away or open the modal. */
const PRESS = 'a.btn-motion[href="#explore-tanzania"]';

async function press(page, sel) {
  const el = page.locator(sel).first();
  await el.scrollIntoViewIfNeeded();
  const b = await el.boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(300);
  const pressed = await el.evaluate((n) => getComputedStyle(n).transform);
  await page.mouse.move(4, 4);
  await page.mouse.up();
  await page.waitForTimeout(300);
  const released = await el.evaluate((n) => getComputedStyle(n).transform);
  return { pressed, released };
}

const server = await startStaticServer(PORT);
const browser = await chromium.launch();

/* ---------- 1. desktop, motion allowed ---------- */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });

  // --- header underline ---
  const li = page.locator('header nav li').first();
  const u = await li.evaluate((el) => {
    const s = getComputedStyle(el, '::after');
    return { prop: s.transitionProperty, scale: s.scale, origin: s.transformOrigin,
             left: s.left, width: s.width, height: s.height,
             liw: el.getBoundingClientRect().width };
  });
  check('underline transitions transform, not left/width',
    u.prop === 'transform, translate, scale, rotate', u.prop);
  check('underline is parked at scale-x 0', u.scale.startsWith('0'), u.scale);
  /* `transform-origin` resolves to used pixels, not the authored `50%`, so the
     assertion is that the origin sits at the centre of the bar's own box. */
  {
     const [ox, oy] = u.origin.split(' ').map(parseFloat);
     check('underline scales about its centre',
       Math.abs(ox - parseFloat(u.width) / 2) < 0.01 && Math.abs(oy - parseFloat(u.height) / 2) < 0.01,
       `${u.origin} vs box ${u.width} x ${u.height}`);
  }
  check('underline box is laid out at full size in both states (no layout animation)',
    u.left === '8px' && Math.abs(parseFloat(u.width) - (u.liw - 16)) < 0.6,
    `left ${u.left}, width ${u.width}, li ${u.liw.toFixed(1)}`);
  await li.hover();
  await page.waitForTimeout(500);
  const uh = await li.evaluate((el) => {
    const s = getComputedStyle(el, '::after');
    return { scale: s.scale, left: s.left, width: s.width };
  });
  check('underline reaches scale-x 1 on hover', uh.scale.startsWith('1'), uh.scale);
  check('hovering moves no layout — left/width identical to rest',
    uh.left === u.left && uh.width === u.width, `${uh.left} / ${uh.width}`);

  // --- image hover zoom ---
  const img = page.locator('.group img.transition-transform').first();
  await img.waitFor();
  const idur = await img.evaluate((el) => getComputedStyle(el).transitionDuration);
  check('card image zoom is 300ms, not 500ms', idur === '0.3s', idur);
  const before = await img.evaluate((el) => getComputedStyle(el).scale);
  await img.hover();
  await page.waitForTimeout(500);
  const after = await img.evaluate((el) => getComputedStyle(el).scale);
  check('card image zooms on a fine pointer', before === 'none' && after.startsWith('1.05'),
    `${before} -> ${after}`);

  // --- button press ---
  const btn = page.locator(PRESS).first();
  const t = await btn.evaluate((el) => {
    const s = getComputedStyle(el);
    return { prop: s.transitionProperty, dur: s.transitionDuration, ease: s.transitionTimingFunction };
  });
  check('button transitions 3 colours + transform, nothing else',
    t.prop === 'color, background-color, border-color, transform', t.prop);
  check('button transform half is 160ms', /(^|, )0\.16s$/.test(t.dur), t.dur);
  check('button transform half uses --ease-out',
    t.ease.endsWith('cubic-bezier(0.23, 1, 0.32, 1)'), t.ease);
  check('button colour half stays on the site default 250ms + built-in curve',
    t.dur.startsWith('0.25s, 0.25s, 0.25s') && t.ease.startsWith('cubic-bezier(0.4, 0, 0.2, 1)'),
    `${t.dur} / ${t.ease}`);
  const p1 = await press(page, PRESS);
  const m = p1.pressed.match(/matrix\(([\d.]+)/);
  check('button scales to 0.97 while pressed', !!m && Math.abs(+m[1] - 0.97) < 0.005, p1.pressed);
  check('button returns to 1 on release',
    p1.released === 'none' || /^matrix\(1,\s*0,\s*0,\s*1/.test(p1.released), p1.released);
  await ctx.close();
}

/* ---------- 2. reduced motion ---------- */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });

  const li = page.locator('header nav li').first();
  const up = await li.evaluate((el) => getComputedStyle(el, '::after').transitionProperty);
  check('[reduce] underline transition is off', up === 'none', up);
  await li.hover();
  await page.waitForTimeout(200);
  const us = await li.evaluate((el) => getComputedStyle(el, '::after').scale);
  check('[reduce] underline still appears on hover (affordance kept)', us.startsWith('1'), us);

  const img = page.locator('.group img.transition-transform').first();
  await img.hover();
  await page.waitForTimeout(400);
  const s = await img.evaluate((el) => getComputedStyle(el).scale);
  check('[reduce] card image does not zoom at all', s === 'none', s);

  const rp = await page.locator(PRESS).first().evaluate((el) => getComputedStyle(el).transitionProperty);
  check('[reduce] button drops transform from the transition',
    rp === 'color, background-color, border-color', rp);
  const p2 = await press(page, PRESS);
  check('[reduce] button does not scale on press', p2.pressed === 'none', p2.pressed);
  await ctx.close();
}

/* ---------- 3. touch / coarse pointer ---------- */
{
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true,
  });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  const q = await page.evaluate(() => ({
    fine: matchMedia('(pointer: fine)').matches,
    hover: matchMedia('(hover: hover)').matches,
  }));
  check('touch context reports a coarse, hoverless pointer', !q.fine && !q.hover,
    `fine=${q.fine} hover=${q.hover}`);

  const img = page.locator('.group img.transition-transform').first();
  await img.waitFor();
  await img.scrollIntoViewIfNeeded();
  await img.dispatchEvent('touchstart');
  await img.evaluate((el) => el.closest('.group')
    ?.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })));
  await page.waitForTimeout(400);
  const s = await img.evaluate((el) => getComputedStyle(el).scale);
  check('[touch] a tap cannot leave the card zoom stuck', s === 'none', s);

  const bp = await page.locator(PRESS).first()
    .evaluate((el) => getComputedStyle(el).transitionProperty);
  check('[touch] button press feedback survives (it is not hover-gated)',
    bp === 'color, background-color, border-color, transform', bp);
  await ctx.close();
}

await browser.close();
await server.close();
const bad = out.filter((r) => !r.pass);
console.log(`\n${out.length - bad.length}/${out.length} checks passed`);
process.exit(bad.length ? 1 : 0);
