/* Animation-plan Phase 6 probe: the editorial scroll reveal, measured.
   Four viewports, because the threshold is the one value in this phase that
   cannot be reasoned about from a single width, plus a reduced-motion pass and
   a JavaScript-disabled pass — the settled state has to be the served page. */
import { chromium } from 'playwright';
import { startStaticServer } from '../../../scripts/lib/server.mjs';

const PORT = 3166;
const BASE = `http://127.0.0.1:${PORT}`;
const out = [];
const check = (n, pass, d = '') => {
  out.push({ n, pass });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${n}${d ? ` — ${d}` : ''}`);
};

const REVEALED = [
  'manifesto',
  'beyond-iconic',
  'destinations',
  'experiences',
  'itineraries',
  'reasons',
  'trust',
  'plan',
];

/* Snapshot every reveal wrapper: its state, its box, and what it is painting. */
const snapshot = (page) =>
  page.evaluate(() => {
    const H = window.innerHeight;
    return [...document.querySelectorAll('.reveal')].map((el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return {
        moment:
          el.getAttribute('data-home-section') ??
          el.closest('[data-home-section]')?.getAttribute('data-home-section') + ':copy',
        state: el.dataset.reveal ?? '(none)',
        opacity: Number(s.opacity),
        translate: s.translate,
        top: Math.round(r.top),
        bottom: Math.round(r.bottom),
        onScreen: r.top < H && r.bottom > 0,
        topPct: +(r.top / H).toFixed(3),
      };
    });
  });

/* Put a moment's top edge at `pct` of the viewport height and let the observer
   run. 250ms is longer than a frame and shorter than the 600ms transition, so a
   reveal that has fired is caught mid-flight rather than settled.

   **`behavior: 'instant'` is load-bearing, and cost this probe a run.** The site
   sets `scroll-behavior: smooth` on `<html>` (globals.css:342), so a bare
   `scrollBy` animates over hundreds of milliseconds and the 250ms wait measured
   a page that was still travelling. Thirteen checks failed against correct code
   — the threshold looked late at every viewport — because the instrument, not
   the site, had not arrived. `instant` overrides the root's behaviour for a
   programmatic scroll; the wait then confirms it. */
async function parkAt(page, moment, pct) {
  await page.evaluate(
    ([m, p]) => {
      const el =
        document.querySelector(`[data-home-section="${m}"].reveal`) ??
        document.querySelector(`[data-home-section="${m}"] .reveal`);
      const r = el.getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + r.top - window.innerHeight * p, behavior: 'instant' });
    },
    [moment, pct],
  );
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        let last = -1;
        const settle = () => {
          if (window.scrollY === last) return resolve();
          last = window.scrollY;
          requestAnimationFrame(settle);
        };
        requestAnimationFrame(settle);
      }),
  );
  await page.waitForTimeout(250);
}

const stateOf = (page, moment) =>
  page.evaluate((m) => {
    const el =
      document.querySelector(`[data-home-section="${m}"].reveal`) ??
      document.querySelector(`[data-home-section="${m}"] .reveal`);
    return el.dataset.reveal ?? '(none)';
  }, moment);

const server = await startStaticServer(PORT);
const browser = await chromium.launch();

/* ---------- 1. structure, once ---------- */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });

  const shape = await page.evaluate(() => {
    const hooks = [...document.querySelectorAll('[data-home-section]')];
    return {
      hooks: hooks.map((el) => el.getAttribute('data-home-section')),
      revealedHooks: hooks
        .filter((el) => el.classList.contains('reveal'))
        .map((el) => el.getAttribute('data-home-section')),
      totalReveals: document.querySelectorAll('.reveal').length,
      heroIsReveal: !!document.querySelector('[data-home-section="hero"].reveal'),
      purposeSectionIsReveal: !!document.querySelector('[data-home-section="travel-purpose"].reveal'),
      purposeCopyIsReveal: !!document.querySelector('[data-home-section="travel-purpose"] .reveal'),
      staggered: [...document.querySelectorAll('.reveal-stagger')].map((el) =>
        el.getAttribute('data-home-section'),
      ),
      /* A new DOM level under the hook would move what nine gates measure. */
      hookChildCounts: hooks.map((el) => el.children.length),
    };
  });

  check('all ten section hooks still present', shape.hooks.length === 10, shape.hooks.join(' '));
  check(
    'the eight revealed moments carry the reveal on the hook itself',
    REVEALED.every((m) => shape.revealedHooks.includes(m)) && shape.revealedHooks.length === 8,
    shape.revealedHooks.join(' '),
  );
  check('nine reveal wrappers in total (8 sections + the cinematic copy block)',
    shape.totalReveals === 9, String(shape.totalReveals));
  check('hero is not revealed (D2 — LCP and the measured scrim)', !shape.heroIsReveal);
  check('travel-purpose reveals its copy block, not its section',
    !shape.purposeSectionIsReveal && shape.purposeCopyIsReveal,
    `section=${shape.purposeSectionIsReveal} copy=${shape.purposeCopyIsReveal}`);
  check('four card grids stagger',
    shape.staggered.join(' ') === 'destinations experiences itineraries reasons',
    shape.staggered.join(' '));
  check('no wrapper introduced a new DOM level under a hook',
    shape.hookChildCounts.every((n) => n === 1), shape.hookChildCounts.join(','));

  await ctx.close();
}

/* ---------- 1b. which moments are actually taller than a phone ----------
   The plan and findings 9.7 both say "the two full-bleed CtaBands". At 390x844
   only one CtaBand is: `travel-purpose` is `min-h-screen`, and `plan` renders
   the `close` variant, which is 480px of paper. The assertion is written against
   the shape that decides the attachment point — content sitting far below the
   section's own top edge — rather than against the count. */
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });

  const heights = await page.evaluate(() => {
    const H = window.innerHeight;
    return Object.fromEntries(
      [...document.querySelectorAll('[data-home-section]')].map((el) => [
        el.getAttribute('data-home-section'),
        +(el.getBoundingClientRect().height / H).toFixed(2),
      ]),
    );
  });

  check('travel-purpose is the only CtaBand taller than a phone screen',
    heights['travel-purpose'] >= 1 && heights.plan < 1,
    `travel-purpose ${heights['travel-purpose']}x, plan ${heights.plan}x`);
  check('the moment revealed on its copy block is the one that needed it',
    heights['travel-purpose'] >= 1,
    JSON.stringify(heights));

  await ctx.close();
}

/* ---------- 2. the served page is the settled page ---------- */
{
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    javaScriptEnabled: false,
  });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'load' });
  const noJs = await snapshot(page);
  check('no-JS: nine wrappers render, none carries a reveal state',
    noJs.length === 9 && noJs.every((r) => r.state === '(none)'),
    noJs.map((r) => r.state).join(','));
  check('no-JS: every wrapper is fully opaque and untranslated',
    noJs.every((r) => r.opacity === 1 && r.translate === 'none'),
    noJs.map((r) => `${r.opacity}/${r.translate}`).join(' '));
  await ctx.close();
}

/* ---------- 3. per viewport ---------- */
for (const [w, h] of [
  [390, 844],
  [768, 1024],
  [1241, 900],
  [1800, 1000],
]) {
  const label = `${w}x${h}`;
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);

  const first = await snapshot(page);

  /* The property the design turns on: nothing the reader can already see is
     ever taken away and given back. */
  check(`${label}: nothing on screen at load is hidden`,
    first.filter((r) => r.onScreen).every((r) => r.state === 'shown' && r.opacity === 1),
    first.filter((r) => r.onScreen).map((r) => `${r.moment}=${r.state}/${r.opacity}`).join(' '));
  check(`${label}: everything below the fold is parked hidden`,
    first.filter((r) => !r.onScreen).every((r) => r.state === 'hidden' && r.opacity === 0),
    first.filter((r) => !r.onScreen).map((r) => `${r.moment}=${r.state}`).join(' '));

  /* The threshold, both sides of it. `-15%` shrinks the observer root to
     [0.15H, 0.85H], so a top edge at 0.95H is still outside it. */
  const target = 'itineraries';
  await parkAt(page, target, 0.95);
  check(`${label}: still hidden with its top edge at 95% of the viewport`,
    (await stateOf(page, target)) === 'hidden');
  await parkAt(page, target, 0.8);
  check(`${label}: revealed once its top edge passes 85%`,
    (await stateOf(page, target)) === 'shown');

  /* Mid-flight: the transition is running, not a cut. */
  const mid = await page.evaluate(() => {
    const el = document.querySelector('[data-home-section="itineraries"]');
    const s = getComputedStyle(el);
    return { dur: s.transitionDuration, prop: s.transitionProperty, ease: s.transitionTimingFunction };
  });
  check(`${label}: 600ms on opacity and translate, on --ease-out`,
    mid.dur === '0.6s, 0.6s' &&
      mid.prop === 'opacity, translate' &&
      mid.ease === 'cubic-bezier(0.23, 1, 0.32, 1), cubic-bezier(0.23, 1, 0.32, 1)',
    `${mid.prop} / ${mid.dur} / ${mid.ease}`);

  await page.waitForTimeout(700);
  const settled = await page.evaluate(() => {
    const el = document.querySelector('[data-home-section="itineraries"]');
    const s = getComputedStyle(el);
    return { opacity: Number(s.opacity), translate: s.translate };
  });
  /* `translate: 0 0` is not `none`, and any non-`none` value makes the element a
     containing block for `fixed` descendants. It has to end undeclared. */
  check(`${label}: settles at opacity 1 with translate back to none`,
    settled.opacity === 1 && settled.translate === 'none',
    `${settled.opacity} / ${settled.translate}`);

  /* Once. Scroll well past, come back, and it must not re-run. */
  await page.evaluate(() =>
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }),
  );
  await page.waitForTimeout(300);
  await parkAt(page, target, 0.9);
  check(`${label}: does not re-animate on scroll-by`,
    (await stateOf(page, target)) === 'shown');

  /* The cascade. */
  const cascade = await page.evaluate(() => {
    const el = document.querySelector('[data-home-section="destinations"]');
    el.dataset.reveal = 'shown';
    return [...el.querySelectorAll('li')].map((li) => {
      const s = getComputedStyle(li);
      return { delay: s.transitionDelay, prop: s.transitionProperty, dur: s.transitionDuration };
    });
  });
  const delays = cascade.map((c) => c.delay);
  const expected = ['0s', '0.05s', '0.1s', '0.15s', '0.2s', '0.25s'];
  check(`${label}: cards cascade in 50ms steps`,
    delays.slice(0, Math.min(6, delays.length)).every((d, i) => d === expected[i]),
    delays.join(' '));
  /* No grid on the homepage has a seventh card today — destinations has four
     and the other three have three — so asserting the cap against real content
     is a check that passes by having nothing to look at. It is asserted against
     a synthetic list instead, so the rule stays tested until content grows into
     it. */
  const cap = await page.evaluate(() => {
    const host = document.querySelector('.reveal-stagger');
    host.dataset.reveal = 'shown';
    const ul = document.createElement('ul');
    ul.innerHTML = '<li></li>'.repeat(9);
    host.appendChild(ul);
    const d = [...ul.children].map((li) => getComputedStyle(li).transitionDelay);
    ul.remove();
    return d;
  });
  check(`${label}: the cascade is capped at the sixth card`,
    cap.join(' ') === '0s 0.05s 0.1s 0.15s 0.2s 0.25s 0.3s 0.3s 0.3s',
    cap.join(' '));
  check(`${label}: the cascade fades the cards and does not move them`,
    cascade.every((c) => c.prop === 'opacity'),
    [...new Set(cascade.map((c) => c.prop))].join(' | '));

  /* The regression this rule exists for. A staggered *translate* leaves every
     card in a row at a different `y` for the ~750ms it plays, and a geometric
     gate that groups tiles by rounded top then counts one row too many — which
     `verify-homepage-journey` did, once in ten runs. Sampled across the whole
     cascade: the grid's row structure must never change while it plays. */
  const rowsDuring = await page.evaluate(async () => {
    const host = document.querySelector('[data-home-section="destinations"]');
    host.dataset.reveal = 'hidden';
    await new Promise((r) => requestAnimationFrame(r));
    host.dataset.reveal = 'shown';
    const seen = new Set();
    for (let i = 0; i < 18; i++) {
      const tops = [...host.querySelectorAll('li')].map((li) =>
        Math.round(li.getBoundingClientRect().top),
      );
      seen.add(new Set(tops).size);
      await new Promise((r) => setTimeout(r, 50));
    }
    return [...seen];
  });
  check(`${label}: the grid's row structure never changes while the cascade plays`,
    rowsDuring.length === 1, `row counts seen: ${rowsDuring.join(', ')}`);

  /* Every below-fold moment reaches the settled state on a full scroll. */
  await page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += window.innerHeight / 2) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 120));
    }
  });
  await page.waitForTimeout(900);
  const end = await snapshot(page);
  check(`${label}: all nine settle opaque and untranslated after a full scroll`,
    end.every((r) => r.state === 'shown' && r.opacity === 1 && r.translate === 'none'),
    end.filter((r) => r.opacity !== 1 || r.translate !== 'none')
      .map((r) => `${r.moment}=${r.state}/${r.opacity}/${r.translate}`).join(' ') || 'all settled');

  await ctx.close();
}

/* ---------- 4. reduced motion ---------- */
{
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);

  const hidden = await page.evaluate(() => {
    const el = document.querySelector('[data-home-section="itineraries"]');
    const s = getComputedStyle(el);
    const li = el.querySelector('li');
    return {
      state: el.dataset.reveal,
      opacity: Number(s.opacity),
      translate: s.translate,
      liTranslate: li ? getComputedStyle(li).translate : 'none',
      liOpacity: li ? Number(getComputedStyle(li).opacity) : 1,
    };
  });
  check('reduce: the section still fades in, so the entrance survives',
    hidden.state === 'hidden' && hidden.opacity === 0, `${hidden.state}/${hidden.opacity}`);
  check('reduce: the section does not translate',
    hidden.translate === 'none', hidden.translate);
  check('reduce: the cards do not fade separately from the section',
    hidden.liOpacity === 1, String(hidden.liOpacity));

  await parkAt(page, 'itineraries', 0.8);
  const shown = await page.evaluate(() => {
    const el = document.querySelector('[data-home-section="itineraries"]');
    const s = getComputedStyle(el);
    const li = el.querySelector('li');
    return {
      dur: s.transitionDuration,
      prop: s.transitionProperty,
      liProp: li ? getComputedStyle(li).transitionProperty : 'none',
      liDur: li ? getComputedStyle(li).transitionDuration : '0s',
    };
  });
  check('reduce: 300ms, opacity only',
    shown.dur === '0.3s' && shown.prop === 'opacity', `${shown.prop} / ${shown.dur}`);
  check('reduce: the cascade is gone entirely',
    shown.liProp === 'all' || shown.liDur === '0s', `${shown.liProp} / ${shown.liDur}`);

  await page.waitForTimeout(500);
  const done = await snapshot(page);
  check('reduce: revealed moments settle opaque',
    done.filter((r) => r.state === 'shown').every((r) => r.opacity === 1),
    done.map((r) => `${r.moment}=${r.opacity}`).join(' '));

  await ctx.close();
}

/* ---------- 5. the other three editorial routes ----------
   `/foundation` is deliberately absent: it is the token specimen page that
   `verify-phase2` and `verify-typography` measure, not an editorial route, and
   putting motion on the page whose job is to be measured is the one place in
   this pass where a reveal costs more than it gives. */
for (const route of ['/cultural/', '/terra-tanganyika/', '/faqs/']) {
  for (const [w, h] of [
    [390, 844],
    [1241, 900],
  ]) {
    const label = `${route}@${w}`;
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    await page.goto(BASE + route, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);

    const shape = await page.evaluate(() => ({
      reveals: document.querySelectorAll('.reveal').length,
      /* The banner is this route's hero: the LCP element, under the header's
         transparent state, with a scrim derived against its own photograph. */
      bannerRevealed: !!document.querySelector('main > .reveal:first-child'),
      /* The contract three gates pin: the page's sections are still reachable,
         and the banner is still `main`'s first child. */
      bannerIsFirst: document.querySelector('main').firstElementChild.tagName === 'SECTION',
      sectionIds: [...document.querySelectorAll('main section[id]')].map((s) => s.id),
    }));

    check(`${label}: reveals present`, shape.reveals > 0, String(shape.reveals));
    check(`${label}: the banner is not revealed and is still main's first child`,
      !shape.bannerRevealed && shape.bannerIsFirst,
      `revealed=${shape.bannerRevealed} first=${shape.bannerIsFirst}`);

    const atLoad = await snapshot(page);
    check(`${label}: nothing on screen at load is hidden`,
      atLoad.filter((r) => r.onScreen).every((r) => r.opacity === 1),
      atLoad.filter((r) => r.onScreen).map((r) => r.opacity).join(' '));

    await page.evaluate(async () => {
      for (let y = 0; y <= document.body.scrollHeight; y += window.innerHeight / 2) {
        window.scrollTo({ top: y, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 120));
      }
    });
    await page.waitForTimeout(900);
    const end = await snapshot(page);
    check(`${label}: every reveal settles opaque and untranslated`,
      end.every((r) => r.state === 'shown' && r.opacity === 1 && r.translate === 'none'),
      end.filter((r) => r.opacity !== 1 || r.translate !== 'none').length + ' unsettled');

    await ctx.close();
  }
}

await browser.close();
await server.close();

const failed = out.filter((r) => !r.pass);
console.log(`\n${out.length - failed.length}/${out.length} checks passed`);
if (failed.length) {
  console.log('FAILED:');
  for (const f of failed) console.log(`  - ${f.n}`);
}
process.exit(failed.length ? 1 : 0);
