#!/usr/bin/env node
/**
 * Gate for the route chooser on `/mt-trekking/`.
 *
 * The chooser is pinned while six empty steps of track scroll through it, so the
 * route changes under a view that never moves. Two things can break silently
 * there: the pin (a stray `overflow` on any ancestor kills `position:sticky`
 * with no error), and the step-to-route mapping (a step that never crosses the
 * observer's band leaves a route unreachable by scrolling).
 *
 * Run against a preview server: npm run preview & node scripts/verify-trek-chooser.mjs
 */
import { chromium } from 'playwright';

const base = process.env.TERRA_URL || 'http://127.0.0.1:3000';
const results = [];
const check = (ok, name, detail = '') => results.push({ ok, name, detail });

const state = () => ({
  pressed: [...document.querySelectorAll('[data-route]')].findIndex(button => button.getAttribute('aria-pressed') === 'true'),
  shown: [...document.querySelectorAll('[data-detail]')].filter(detail => !detail.hasAttribute('data-off')).map(detail => Number(detail.dataset.detail)),
  stageTop: Math.round(document.querySelector('.chooser-stage').getBoundingClientRect().top),
  cardBottom: Math.round(document.querySelector('[data-detail]:not([data-off]) .cta-row')?.getBoundingClientRect().bottom ?? 0),
});

const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(String(error)));
  page.on('console', message => message.type() === 'error' && errors.push(message.text()));

  await page.goto(`${base}/mt-trekking/`, { waitUntil: 'networkidle' });
  // A scripted scroll would otherwise animate against `scroll-behavior:smooth` and outrun the observer.
  await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });

  const steps = await page.evaluate(() => document.querySelectorAll('[data-step]').length);
  const routes = await page.evaluate(() => document.querySelectorAll('[data-route]').length);
  check(steps === routes && routes === 6, 'one step of track per route', `${steps} steps, ${routes} routes`);

  // Walk the track in half-viewport increments and record every state it passes through.
  const walk = await page.evaluate(async ({ state }) => {
    const read = new Function(`return (${state})()`);
    const track = document.querySelector('.chooser-track').getBoundingClientRect();
    const from = scrollY + track.top - innerHeight / 2;
    const seen = [];
    for (let y = from; y < from + track.height + innerHeight; y += innerHeight / 4) {
      scrollTo({ top: y, behavior: 'instant' });
      // Let the swap finish: mid-transition the arriving route still carries its 28px of travel.
      await new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 360)));
      seen.push(read());
    }
    return seen;
  }, { state: state.toString() });

  const order = walk.map(frame => frame.pressed).filter((value, index, all) => value !== all[index - 1]);
  check(
    order.join(',') === '0,1,2,3,4,5',
    'scrolling the track advances the routes in order, once each',
    order.join(',') || 'nothing changed',
  );
  check(
    walk.every(frame => frame.shown.length === 1 && frame.shown[0] === frame.pressed),
    'exactly one route is shown, and it is the pressed one',
    walk.filter(frame => frame.shown.length !== 1).length + ' frames off',
  );

  // While the routes change, the chooser itself must not move: that is the whole effect.
  const pinned = walk.filter(frame => frame.pressed > 0 && frame.pressed < 5).map(frame => frame.stageTop);
  const spread = Math.max(...pinned) - Math.min(...pinned);
  check(spread <= 1, 'the chooser holds still while the routes change', `${spread}px of drift across ${pinned.length} frames`);

  // The whole card must fit the screen it is pinned in. The first build of this pinned a 920px card in a
  // 900px viewport, which put the Enquire button permanently below the fold with no way to scroll to it.
  const fit = walk.filter(frame => frame.stageTop <= 110).map(frame => frame.cardBottom);
  check(
    fit.every(bottom => bottom <= 900),
    'the pinned card fits the viewport, Enquire row included',
    `deepest ${Math.max(...fit)}px of 900`,
  );

  // A click owns the scroll position too, or the next scroll would snap the choice back.
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.click('[data-route="4"]');
  await page.waitForTimeout(400);
  const clicked = await page.evaluate(`(${state.toString()})()`);
  check(clicked.pressed === 4 && clicked.shown[0] === 4, 'clicking a route selects it', `pressed ${clicked.pressed}`);
  await page.evaluate(async () => {
    scrollBy({ top: 40, behavior: 'instant' });
    await new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 60)));
  });
  const afterNudge = await page.evaluate(`(${state.toString()})()`);
  check(afterNudge.pressed === 4, 'a nudge of the wheel does not undo the click', `pressed ${afterNudge.pressed}`);

  // Phones read the six routes in turn under a sticky rail: no pinned card (it would not fit one) and
  // nothing hidden, so every route is reachable by scrolling alone.
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const small = await phone.newPage();
  const phoneErrors = [];
  small.on('pageerror', error => phoneErrors.push(String(error)));
  await small.goto(`${base}/mt-trekking/`, { waitUntil: 'networkidle' });
  await small.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
  const stacked = await small.evaluate(() => {
    const boxes = [...document.querySelectorAll('[data-detail]')].map(detail => detail.getBoundingClientRect());
    return {
      hidden: [...document.querySelectorAll('[data-detail]')].filter(detail => getComputedStyle(detail).visibility === 'hidden').length,
      stacked: boxes.every((box, index) => index === 0 || box.top > boxes[index - 1].bottom - 1),
      track: Math.round(document.querySelector('.chooser-track').getBoundingClientRect().height - document.querySelector('.chooser-stage').getBoundingClientRect().height),
      railScrolls: (rail => rail.scrollWidth > rail.clientWidth)(document.querySelector('.route-list')),
    };
  });
  check(stacked.hidden === 0 && stacked.stacked, 'the phone reads all six routes in turn', `${stacked.hidden} hidden`);
  check(stacked.track <= 0, 'the phone gets no empty track', `${stacked.track}px`);

  // The rail is the only thing marking which route you are in, so it has to hold under the header and follow along.
  const railWalk = await small.evaluate(async ({ state }) => {
    const read = new Function(`return (${state})()`);
    const seen = [];
    const end = document.documentElement.scrollHeight;
    for (let y = 0; y < end; y += innerHeight / 3) {
      scrollTo({ top: y, behavior: 'instant' });
      await new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 120)));
      const rail = document.querySelector('.route-list').getBoundingClientRect();
      const pressed = document.querySelector('[data-route][aria-pressed="true"]').getBoundingClientRect();
      const chooser = document.querySelector('.chooser').getBoundingClientRect();
      // "Reading the routes" is the span where the chooser has passed under the header and still has a screenful left.
      seen.push({ ...read(), railTop: Math.round(rail.top), pressedVisible: pressed.left >= -1 && pressed.right <= innerWidth + 1, reading: chooser.top < 59 && chooser.bottom > 400 });
    }
    return seen;
  }, { state: state.toString() });
  const railOrder = railWalk.map(frame => frame.pressed).filter((value, index, all) => value !== all[index - 1]);
  check(
    railOrder.join(',') === '0,1,2,3,4,5',
    'scrolling the phone marks each route in turn',
    railOrder.join(',') || 'nothing changed',
  );
  const onScreen = railWalk.filter(frame => frame.reading);
  check(
    onScreen.length > 6 && onScreen.every(frame => frame.railTop === 59),
    'the rail holds under the header while the routes pass',
    `${Math.min(...onScreen.map(f => f.railTop))}–${Math.max(...onScreen.map(f => f.railTop))}px`,
  );
  check(
    onScreen.every(frame => frame.pressedVisible),
    'the route being read stays visible in the rail',
    `${onScreen.filter(frame => !frame.pressedVisible).length} frames off-screen`,
  );
  await small.tap('[data-route="3"]');
  await small.waitForTimeout(500);
  const tapped = await small.evaluate(`(${state.toString()})()`);
  check(tapped.pressed === 3, 'tapping the rail jumps to that route', `pressed ${tapped.pressed}`);
  check(phoneErrors.length === 0, 'no console errors on a phone', phoneErrors.join(' | ') || 'clean');
  await phone.close();

  check(errors.length === 0, 'no console errors', errors.join(' | ') || 'clean');
} finally {
  await browser.close();
}

const failed = results.filter(result => !result.ok);
console.log('\nTrek chooser gate\n');
for (const result of results) console.log(`  ${result.ok ? 'ok  ' : 'FAIL'}  ${result.name}${result.detail ? ` — ${result.detail}` : ''}`);
console.log(`\nTREK CHOOSER GATE: ${failed.length ? 'FAIL' : 'PASS'} — ${results.length - failed.length}/${results.length} checks\n`);
process.exit(failed.length ? 1 : 0);
