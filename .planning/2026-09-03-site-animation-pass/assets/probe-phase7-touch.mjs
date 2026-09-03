/* Animation-plan Phase 7 probe: touch and viewport-change behaviour.

   Everything this phase ships is invisible on a desktop with a mouse, which is
   exactly why it survived the first survey. So the probe drives the three
   things a person cannot see:

   1. the scroll lock, as a *touch* lock — position, restore, and the fact that
      the restore does not travel;
   2. the card press, in all four states that matter (rest, held, reduced
      motion, and a hybrid device that reports coarse pointer *and* hover);
   3. the carousel dot's hit area, which is a pseudo-element and therefore
      invisible to every selector-based check.

   Two premises the plan carried are tested rather than assumed, following
   §14.1 and §14.7: that the card wrappers need an explicit `cursor: pointer`,
   and that iOS's tap highlight needs suppressing. */
import { chromium, devices } from 'playwright';
import { startStaticServer } from '../../../scripts/lib/server.mjs';

const PORT = 3177;
const BASE = `http://127.0.0.1:${PORT}`;
const out = [];
const check = (n, pass, d = '') => {
  out.push({ n, pass });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${n}${d ? ` — ${d}` : ''}`);
};

/* The three card wrappers that take `.card-press`, and where each one lives. */
const CARDS = [
  { name: 'ChapterMosaic', url: '/', sel: '[data-chapter] a.card-press' },
  { name: 'JourneyGallery', url: '/', sel: '[data-journey] a.card-press' },
  { name: 'FeaturedExperiences', url: '/', sel: '[data-experience] a.card-press' },
];

/* `scroll-behavior: smooth` on <html> applies to programmatic scrolls, so every
   scroll in this probe is `instant` and then waited on. §15.5 cost Phase 6 a
   whole run to this. */
/* `transition-timing-function` lists `cubic-bezier(0.23, 1, 0.32, 1)`, whose own
   commas are indistinguishable from the list separator under a naive split. This
   splits on top-level commas only, and its absence cost this probe a run against
   correct code. */
const parts = (list) => list.split(/,(?![^(]*\))/).map((s) => s.trim());

const scrollTo = (page, y) =>
  page.evaluate(async (target) => {
    window.scrollTo({ top: target, left: 0, behavior: 'instant' });
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  }, y);

async function run() {
  const server = await startStaticServer(PORT);
  const browser = await chromium.launch();

  try {
    /* ---- 1. the scroll lock ------------------------------------------- */
    {
      const context = await browser.newContext({ ...devices['iPhone 13'] });
      const page = await context.newPage();
      await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });

      await scrollTo(page, 1200);
      const before = await page.evaluate(() => window.scrollY);
      check('lock · the page is scrolled before the drawer opens', before > 900, `y=${before}`);

      /* The reference point: something in the page, not in the drawer. If the
         lock leaks, this moves. */
      const anchorTop = () =>
        page.evaluate(() => {
          const el = document.querySelector('[data-home-section="itineraries"]');
          return Math.round(el.getBoundingClientRect().top);
        });
      const parkedAt = await anchorTop();

      await page.locator('header button[aria-label*="enu" i], header button[aria-expanded]').first().click();
      await page.waitForTimeout(600);

      const locked = await page.evaluate(() => ({
        position: document.body.style.position,
        top: document.body.style.top,
        width: document.body.style.width,
        overflow: document.body.style.overflow,
        bodyTop: Math.round(document.body.getBoundingClientRect().top),
      }));
      check('lock · body is position-fixed while the drawer is open', locked.position === 'fixed', locked.position || '(unset)');
      check('lock · body is pinned at -scrollY', locked.top === `-${before}px`, `top=${locked.top}`);
      check('lock · overflow: hidden is kept alongside it', locked.overflow === 'hidden', locked.overflow || '(unset)');
      check('lock · the body is held at 100% width, not collapsed', locked.width === '100%', locked.width || '(unset)');
      check(
        'lock · the page does not appear to move when it locks',
        Math.abs((await anchorTop()) - parkedAt) <= 1,
        `${parkedAt} -> ${await anchorTop()}`,
      );

      /* The defect itself: with `overflow: hidden` alone, this scroll lands. */
      const dragged = await page.evaluate(async () => {
        window.scrollBy({ top: 400, behavior: 'instant' });
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        return window.scrollY;
      });
      check('lock · the page behind the drawer cannot scroll', dragged === 0, `scrollY=${dragged}`);

      await page.keyboard.press('Escape');
      /* Read within a frame of the close: a smooth restore would still be in
         flight here, an instant one has already landed. */
      const restoredImmediately = await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => r(window.scrollY))),
      );
      check(
        'lock · scroll position is handed back, and instantly',
        restoredImmediately === before,
        `${restoredImmediately} vs ${before}`,
      );

      await page.waitForTimeout(700);
      const after = await page.evaluate(() => ({
        y: window.scrollY,
        position: document.body.style.position,
        top: document.body.style.top,
        overflow: document.body.style.overflow,
        width: document.body.style.width,
      }));
      check('lock · it stays where it was handed back', after.y === before, `y=${after.y}`);
      check(
        'lock · every body style is restored, not just overflow',
        after.position === '' && after.top === '' && after.overflow === '' && after.width === '',
        JSON.stringify(after),
      );
      check(
        'lock · the page is where the reader left it',
        Math.abs((await anchorTop()) - parkedAt) <= 1,
        `${parkedAt} -> ${await anchorTop()}`,
      );

      await context.close();
    }

    /* ---- 1b. what the new lock could have broken ------------------------
       `position: fixed` on <body> is a bigger instrument than `overflow:
       hidden`, and it has two ways to cost something the old lock did not:
       the drawer's own scroller, which is the one thing that still has to
       move; and the page's horizontal position on a desktop, where losing the
       scrollbar reflows the content under a fixed header. */
    {
      /* 480px tall, not the iPhone's 844: at full height the seven-item list
         fits and the check passes without ever touching a scroller. A short
         landscape phone is where it overflows, and where a body-level lock
         that leaked into the panel would show. */
      const context = await browser.newContext({
        ...devices['iPhone 13'],
        viewport: { width: 390, height: 480 },
      });
      const page = await context.newPage();
      await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });

      await page.locator('header button[aria-label*="enu" i], header button[aria-expanded]').first().click();
      await page.waitForTimeout(600);

      const panel = await page.evaluate(async () => {
        const list = [...document.querySelectorAll('ul.overflow-y-auto')].find(
          (el) => el.scrollHeight > el.clientHeight + 4,
        );
        if (!list) return { scrollable: false };
        list.scrollTop = 60;
        await new Promise((r) => requestAnimationFrame(r));
        return { scrollable: true, top: Math.round(list.scrollTop) };
      });
      check(
        'lock · the drawer’s list overflows at this height, so the check has something to prove',
        panel.scrollable === true,
        panel.scrollable ? 'overflows' : 'the list still fits — the check is vacuous',
      );
      check(
        'lock · the drawer’s own list still scrolls under the lock',
        panel.scrollable === true && panel.top > 0,
        `scrollTop=${panel.top}`,
      );

      await context.close();
    }

    {
      /* **1240, not 1440.** The drawer toggle is `nav:hidden`, so above 1241px
         there is no way to open the drawer at all and the lock cannot run
         there — a check at 1440 waits 30s for an invisible button, which is how
         this was found. 1240 is the widest viewport the lock actually reaches,
         and it is wide enough to carry a classic scrollbar in a real browser. */
      const context = await browser.newContext({ viewport: { width: 1240, height: 900 } });
      const page = await context.newPage();
      await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });

      const reachable = await page.evaluate(() => {
        const wide = matchMedia('(min-width: 1241px)').matches;
        const toggle = document.querySelector('header button[aria-label="Open menu"]');
        return { wide, visible: !!toggle && toggle.getClientRects().length > 0 };
      });
      check(
        'lock · the drawer is reachable at 1240 and the lock is in play there',
        !reachable.wide && reachable.visible,
        JSON.stringify(reachable),
      );

      const gutter = await page.evaluate(
        () => window.innerWidth - document.documentElement.clientWidth,
      );
      const before = await page.evaluate(() =>
        Math.round(document.querySelector('main, [data-home-section]').getBoundingClientRect().right),
      );
      await page.locator('header button[aria-label*="enu" i], header button[aria-expanded]').first().click();
      await page.waitForTimeout(600);
      const during = await page.evaluate(() =>
        Math.round(document.querySelector('main, [data-home-section]').getBoundingClientRect().right),
      );
      await page.keyboard.press('Escape');
      await page.waitForTimeout(600);
      const after = await page.evaluate(() =>
        Math.round(document.querySelector('main, [data-home-section]').getBoundingClientRect().right),
      );

      /* Honest about its own reach: this engine paints an overlay scrollbar, so
         a zero gutter means the test cannot see the reflow it is looking for
         and the desktop feel-check still owes this one a real browser. The
         old lock removed the same scrollbar, so a regression here would be a
         change of degree, not a new defect. */
      check(
        'lock · the page does not shift sideways when the drawer opens',
        before === during && during === after,
        `${before} -> ${during} -> ${after}${gutter === 0 ? ' (scrollbar gutter is 0 in this engine — weak evidence)' : ` (gutter ${gutter}px)`}`,
      );

      await context.close();
    }

    /* ---- 2. the card press -------------------------------------------- */
    {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      /* `mouse.up()` on a card completes a real click and navigates, which
         ended the first run of this probe mid-loop. The press is `:active`, a
         mousedown state, so cancelling the *click* leaves what is being
         measured untouched. */
      await page.addInitScript(() => {
        addEventListener('click', (e) => e.preventDefault(), true);
      });
      await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });

      for (const card of CARDS) {
        const el = page.locator(card.sel).first();
        check(`press · ${card.name} carries .card-press`, (await el.count()) > 0);
        if ((await el.count()) === 0) continue;

        const s = await el.evaluate((node) => {
          const c = getComputedStyle(node);
          return {
            tag: node.tagName,
            href: node.getAttribute('href'),
            cursor: c.cursor,
            transform: c.transform,
            props: c.transitionProperty,
            durations: c.transitionDuration,
            timings: c.transitionTimingFunction,
            tap: c.webkitTapHighlightColor,
          };
        });

        check(`press · ${card.name} is a real link`, s.tag === 'A' && !!s.href, `${s.tag} href=${s.href}`);
        /* The plan's premise: these four wrappers need `cursor: pointer` added
           or `:active` never fires on iOS Safari. An <a href> has it from the
           UA sheet, so the premise holds for the rule and not for these cards. */
        check(`press · ${card.name} already computes cursor: pointer`, s.cursor === 'pointer', s.cursor);
        check(
          `press · ${card.name} declares no resting transform (no containing block)`,
          s.transform === 'none',
          s.transform,
        );
        check(
          `press · ${card.name} transitions transform at 160ms --ease-out`,
          parts(s.props).indexOf('transform') >= 0 &&
            parts(s.durations)[parts(s.props).indexOf('transform')] === '0.16s' &&
            parts(s.timings)[parts(s.props).indexOf('transform')] ===
              'cubic-bezier(0.23, 1, 0.32, 1)',
          `${s.props} / ${s.durations} / ${s.timings}`,
        );
        check(
          `press · ${card.name} suppresses the platform tap highlight`,
          s.tap === 'rgba(0, 0, 0, 0)',
          s.tap,
        );

        /* Hold the button down and read the transform live. This is the only
           way to see `:active` — no selector can force it. */
        await el.scrollIntoViewIfNeeded();
        const box = await el.boundingBox();
        await page.mouse.move(box.x + box.width / 2, box.y + Math.min(30, box.height / 2));
        await page.mouse.down();
        await page.waitForTimeout(260);
        const held = await el.evaluate((node) => getComputedStyle(node).transform);
        await page.mouse.up();
        await page.waitForTimeout(260);
        const released = await el.evaluate((node) => getComputedStyle(node).transform);

        check(
          `press · ${card.name} scales to 0.98 while held`,
          held === 'matrix(0.98, 0, 0, 0.98, 0, 0)',
          held,
        );
        check(`press · ${card.name} returns to none on release`, released === 'none', released);
      }

      /* The colour crossfade JourneyGallery had before this phase moved it into
         the component class. It has to have survived the move. */
      const journey = page.locator(CARDS[1].sel).first();
      const colour = await journey.evaluate((node) => {
        const c = getComputedStyle(node);
        const split = (list) => list.split(/,(?![^(]*\))/).map((s) => s.trim());
        const i = split(c.transitionProperty).indexOf('color');
        return { i, duration: split(c.transitionDuration)[i], resting: c.color };
      });
      check(
        'press · JourneyGallery keeps its colour crossfade, at the site default',
        colour.i >= 0 && colour.duration === '0.25s',
        `index=${colour.i} duration=${colour.duration}`,
      );

      await journey.hover();
      await page.waitForTimeout(400);
      const hovered = await journey.evaluate((node) => getComputedStyle(node).color);
      check(
        'press · JourneyGallery still changes colour on hover',
        hovered !== colour.resting,
        `${colour.resting} -> ${hovered}`,
      );

      await context.close();
    }

    /* ---- 3. reduced motion -------------------------------------------- */
    {
      const context = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      /* `mouse.up()` on a card completes a real click and navigates, which
         ended the first run of this probe mid-loop. The press is `:active`, a
         mousedown state, so cancelling the *click* leaves what is being
         measured untouched. */
      await page.addInitScript(() => {
        addEventListener('click', (e) => e.preventDefault(), true);
      });
      await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });

      const el = page.locator(CARDS[0].sel).first();
      const s = await el.evaluate((node) => getComputedStyle(node).transitionProperty);
      check('reduce · the press transition is colour only', s === 'color', s);

      await el.scrollIntoViewIfNeeded();
      const box = await el.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + 30);
      await page.mouse.down();
      await page.waitForTimeout(200);
      const held = await el.evaluate((node) => getComputedStyle(node).transform);
      await page.mouse.up();
      check('reduce · the press does not scale', held === 'none', held);

      await context.close();
    }

    /* ---- 4. the hybrid device ------------------------------------------
       A touchscreen laptop matches `pointer: coarse` on the panel and
       `hover: hover` from its mouse, and the plan asks for confirmation that
       nothing new fires when both are true at once.

       **This is asserted from the CSSOM, not from emulation, and that is not a
       shortcut.** Chromium derives `pointer` and `hover` from the input devices
       it believes are attached; `Emulation.setEmulatedMedia` cannot override
       them (it carries `prefers-*`, `forced-colors` and `color-gamut` and
       silently ignores the rest), and Playwright's `hasTouch` produces
       `any-pointer: coarse` with `pointer: fine` — a third shape, not this one.
       An emulation that cannot be made to report the state under test can only
       ever produce a check that passes for the wrong reason. Reading the media
       conditions the rules are actually nested in answers the question exactly:
       a rule inside `(pointer: fine)` cannot match a coarse device whatever
       `hover` reports, and a rule inside no pointer condition always can.

       The `hasTouch` context afterwards is the half that can be driven, and it
       confirms the press survives a device that reports touch at all. */
    {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });

      /* Every media condition a rule is nested inside, innermost last. */
      const conditions = await page.evaluate(() => {
        const found = { zoom: null, press: null, pressReduced: null };
        /* A `CSSStyleRule` also carries a (usually empty) `cssRules` list now
           that nested CSS is shipped, so a `cssRules`-first branch descends
           into every style rule and reads none of them. This walk reads the
           selector first and then descends unconditionally, which is also what
           lets a nested rule inside a style rule be seen at all. */
        const walk = (rules, stack) => {
          for (const rule of rules) {
            if (rule.selectorText) {
              if (rule.selectorText.includes('scale-105') && found.zoom === null) found.zoom = stack;
              if (rule.selectorText === '.card-press:active') {
                if (stack.some((c) => c.includes('reduced-motion'))) found.pressReduced ??= stack;
                else found.press ??= stack;
              }
            }
            if (!rule.cssRules) continue;
            const nested = rule.constructor.name === 'CSSMediaRule';
            walk(rule.cssRules, nested ? [...stack, rule.conditionText] : stack);
          }
        };
        for (const sheet of document.styleSheets) {
          try {
            walk(sheet.cssRules, []);
          } catch {
            /* a cross-origin sheet has no readable rules; there are none here */
          }
        }
        return found;
      });

      const zoom = conditions.zoom ?? [];
      check(
        'hybrid · the image zoom is nested inside (pointer: fine) as well as (hover: hover)',
        zoom.some((c) => /pointer:\s*fine/.test(c)) && zoom.some((c) => /hover:\s*hover/.test(c)),
        zoom.join(' / ') || '(rule not found)',
      );
      check(
        'hybrid · so a coarse pointer cannot reach it, whatever hover reports',
        zoom.some((c) => /pointer:\s*fine/.test(c)),
        zoom.join(' / ') || '(rule not found)',
      );
      check(
        'hybrid · the press is gated by no pointer or hover condition at all',
        conditions.press !== null &&
          !conditions.press.some((c) => /pointer|hover/.test(c)),
        (conditions.press ?? ['(rule not found)']).join(' / ') || '(unconditional)',
      );
      check(
        'hybrid · and its only override is reduced motion',
        conditions.pressReduced !== null &&
          conditions.pressReduced.every((c) => /reduced-motion/.test(c)),
        (conditions.pressReduced ?? ['(rule not found)']).join(' / '),
      );

      await context.close();
    }

    /* The half of the hybrid case a browser can be made to report: a desktop
       viewport that also has touch. */
    {
      const context = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        hasTouch: true,
      });
      const page = await context.newPage();
      await page.addInitScript(() => {
        addEventListener('click', (e) => e.preventDefault(), true);
      });
      await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });

      const matched = await page.evaluate(() => ({
        anyCoarse: matchMedia('(any-pointer: coarse)').matches,
        pointer: matchMedia('(pointer: coarse)').matches ? 'coarse' : 'fine',
        hover: matchMedia('(hover: hover)').matches,
      }));
      check(
        'hybrid · the context really reports touch',
        matched.anyCoarse,
        JSON.stringify(matched),
      );

      const el = page.locator(CARDS[0].sel).first();
      await el.scrollIntoViewIfNeeded();
      const box = await el.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + 30);
      await page.mouse.down();
      await page.waitForTimeout(240);
      const held = await el.evaluate((node) => getComputedStyle(node).transform);
      await page.mouse.up();
      check('hybrid · the press fires there', held === 'matrix(0.98, 0, 0, 0.98, 0, 0)', held);

      await context.close();
    }

    /* ---- 5. the carousel dots ------------------------------------------
       The dots are client-rendered and only appear once the track overflows,
       so this runs at a phone width against the one route that mounts a
       Carousel. The hit box is a pseudo-element: nothing but a computed style
       read and a hit test can see it. */
    {
      const context = await browser.newContext({ ...devices['iPhone 13'] });
      const page = await context.newPage();
      await page.goto(`${BASE}/components`, { waitUntil: 'networkidle' });

      const dot = page.locator('button[aria-label^="Go to page"]').first();
      await dot.scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
      check('dots · the carousel paints its dots', (await dot.count()) > 0);

      const m = await dot.evaluate((node) => {
        const r = node.getBoundingClientRect();
        const b = getComputedStyle(node, '::before');
        const row = node.closest('div').parentElement;
        return {
          painted: [Math.round(r.width), Math.round(r.height)],
          hit: [parseFloat(b.width), parseFloat(b.height)],
          content: b.content,
          rowHeight: Math.round(row.getBoundingClientRect().height),
          centre: [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)],
        };
      });

      check('dots · the painted dot is still 8 x 8', m.painted[0] === 8 && m.painted[1] === 8, m.painted.join(' x '));
      check('dots · the hit box is at least 44px tall', m.hit[1] >= 44, `${m.hit[0]} x ${m.hit[1]}`);
      check('dots · the hit box is exactly the dot pitch wide, so no dot steals a neighbour’s tap', m.hit[0] === 16, `${m.hit[0]}px`);
      check('dots · the controls row is unchanged at 40px — the fix costs no layout', m.rowHeight === 40, `${m.rowHeight}px`);

      /* The point of the whole item: a tap 18px above the painted dot has to
         reach the button. Before this, it hit whatever was behind it. */
      const [cx, cy] = m.centre;
      const hits = await page.evaluate(
        ([x, y]) =>
          [-18, -10, 0, 10, 18].map((dy) => {
            const el = document.elementFromPoint(x, y + dy);
            return el?.closest('button[aria-label^="Go to page"]') ? 'dot' : (el?.tagName ?? 'none');
          }),
        [cx, cy],
      );
      check(
        'dots · a tap 18px off the dot centre still lands on the dot, vertically',
        hits.every((h) => h === 'dot'),
        hits.join(', '),
      );

      /* And it must actually work as a control, not merely hit-test. */
      const pageBefore = await page.evaluate(
        () => document.querySelectorAll('button[aria-label^="Go to page"]').length,
      );
      if (pageBefore > 1) {
        await page.mouse.click(cx, cy - 18);
        await page.waitForTimeout(700);
        const current = await page.evaluate(() =>
          [...document.querySelectorAll('button[aria-label^="Go to page"]')].findIndex(
            (b) => b.getAttribute('aria-current') === 'true',
          ),
        );
        check('dots · clicking the extended area actually pages the carousel', current === 0, `page index ${current}`);
      }

      await context.close();
    }
  } finally {
    await browser.close();
    await server.close();
  }

  const failed = out.filter((r) => !r.pass);
  console.log(`\n${out.length - failed.length}/${out.length} checks pass`);
  if (failed.length) {
    console.log('failing:');
    for (const f of failed) console.log(`  - ${f.n}`);
    process.exitCode = 1;
  }
}

run();
