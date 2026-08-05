#!/usr/bin/env node
/**
 * Phase 4 gate. Drives the built homepage (`/`) with Playwright.
 *
 * Phases 2 and 3 each learned the same lesson from a different direction: a
 * green build proves the code compiles and nothing else. Phase 2 shipped a token
 * that was silently absent; Phase 3 shipped a nav that silently wrapped to two
 * rows. Phase 4's version of that failure is **invented copy**, and it already
 * happened once — `app/components/fixtures.ts` says "verbatim" and is
 * paraphrased, well enough that every Phase 3 check passed over it.
 *
 * So the central check here is not "does the page render" but "is the text on it
 * the text the live site serves". Expected strings are derived from
 * `raw/content.json` at run time rather than restated, which means this file
 * cannot drift from the extraction — and every string that is deliberately *not*
 * carried has to be named in `NOT_CARRIED` with a reason, so an edit nobody
 * decided on fails the gate.
 *
 * Checks:
 *   1. verbatim copy — every carried string from content.json is on the page,
 *      character for character (whitespace collapsed, punctuation not)
 *   2. section order matches the live site
 *   3. decision A — plan CTA renders, "Your Trust, Our Commitment…" does not
 *   4. decision B — the counters do not render
 *   5. decision E — no third-party requests
 *   6. decision F — the four mechanical fixes applied, the four carried defects
 *      still present
 *   7. images — every `img` resolves, and home.ts agrees with the Phase 2 manifest
 *   8. no horizontal overflow at 390 / 768 / 1440
 *   9. no failed or 4xx/5xx requests
 *
 * Usage: node scripts/verify-phase4.mjs   (run `npm run build` first)
 */
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const PORT = 3114;
const BASE = `http://127.0.0.1:${PORT}`;
const RESEARCH = 'docs/research/terratanganyikasafaris.com/raw';

const content = JSON.parse(readFileSync(`${RESEARCH}/content.json`, 'utf8'));
const manifest = JSON.parse(readFileSync(`${RESEARCH}/public-assets.json`, 'utf8'));

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

/** Collapse HTML whitespace. Punctuation, casing and typos are left alone. */
const norm = (s) => s.replace(/\s+/g, ' ').trim();

const byEid = Object.fromEntries(
  [...content.sections, content.header, content.footer].filter(Boolean).map((s) => [s.eid, s]),
);

/* -------------------------------------------------------------------------- */
/* What the page is expected to say                                           */
/* -------------------------------------------------------------------------- */

/**
 * Sections that render, in live-site document order. The two hidden containers
 * that stay hidden are absent by construction; `a535eb8` is here because
 * decision A switched it on.
 */
const RENDERED = [
  '2b949343', // header
  '4b6e8d06', // hero
  '551cdd64', // trust strip
  '6cc34c09', // welcome
  '28ad716b', // experiences
  '8ffb412', //  itineraries
  '79a9f82d', // signature
  '288035ef', // reviews
  'a535eb8', //  plan CTA — decision A
  '7df635', //   newsletter
  'a053b', //    footer
];

/**
 * Strings present in content.json that the page deliberately does **not** carry.
 * Every entry is a decision, and naming it here is what makes check 1 strict:
 * anything else missing from the page is a failure rather than an oversight.
 *
 * The four social icons are absent from this map because `social-icons.default`
 * carries no copy — its "labels" are Elementor's own network names, not text a
 * visitor reads. That they do not render is asserted directly, in decision F.
 */
const NOT_CARRIED = new Map([
  ['Copyright © 2024 Terra Tanganyika, All rights reserved.', 'decision F — stale year, now 2026'],
]);

/** Nav labels: the widget emits the 11-item menu twice, caps then title case. */
const NAV_LABELS = [
  'HOME',
  'ABOUT US',
  'Terra Tanganyika',
  'FAQ’s',
  'WILDLIFE',
  'MT-TREKKING',
  'ZANZIBAR',
  'CULTURAL',
  'ARTICLES',
  'GALLERY',
  'CONTACTS',
];

/** Pull every user-visible string out of one extracted section. */
const stringsOf = (section) => {
  const out = [];
  for (const w of section.widgets ?? []) {
    switch (w.type) {
      case 'heading.default':
        if (w.text) out.push(w.text);
        break;
      case 'text-editor.default':
        out.push(...(w.paragraphs ?? []), ...(w.listItems ?? []));
        break;
      case 'icon-box.default':
      case 'image-box.default':
      case 'call-to-action.default':
        if (w.title) out.push(w.title);
        if (w.description) out.push(w.description);
        break;
      case 'button.default':
        if (w.text) out.push(w.text);
        break;
      case 'testimonial-carousel.default':
        for (const s of w.slides ?? []) {
          /* The original types its quote marks into the copy; the component
             draws its own with `before:/after:content`. Compare bare. */
          if (s.content) out.push(s.content.replace(/^"|"$/g, ''));
          if (s.name) out.push(s.name);
          if (s.title) out.push(s.title);
        }
        break;
      case 'form.default':
        for (const f of w.fields ?? []) if (f.label) out.push(f.label);
        if (w.submitText) out.push(w.submitText);
        break;
      case 'icon-list.default':
        for (const i of w.items ?? []) if (i.text) out.push(i.text);
        break;
      case 'nav-menu.default':
        out.push(...NAV_LABELS);
        break;
      default:
        break; // divider, image, image-carousel, social-icons carry no copy
    }
  }
  return out;
};

const waitForServer = async (url, timeoutMs = 60000) => {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(2000) });
      if (res.ok) return true;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  return false;
};

const main = async () => {
  /* A previous run's `next start` outliving SIGTERM served a stale build through
     the whole of Phase 2's gate and produced convincing fake failures. */
  try {
    const res = await fetch(BASE, { signal: AbortSignal.timeout(1500) });
    if (res.ok || res.status < 500) {
      console.error(
        `something is already listening on ${BASE}. It will be serving a stale build.\n` +
          `Stop it first:  fuser -k ${PORT}/tcp`,
      );
      process.exit(1);
    }
  } catch {
    /* nothing there — good */
  }

  /**
   * `detached` so the server gets its own process group, and the teardown below
   * signals the group rather than the child.
   *
   * `npx` is a shim: it spawns the real `next start` as a grandchild and does
   * not forward SIGTERM. Killing the child leaves the server listening, which is
   * exactly the stale-server failure Phase 2 spent a run diagnosing — and this
   * script hit it on its own second run, with the pre-flight check catching it.
   */
  const server = spawn('npx', ['next', 'start', '-p', String(PORT)], {
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: true,
  });
  let serverLog = '';
  server.stdout.on('data', (d) => (serverLog += d));
  server.stderr.on('data', (d) => (serverLog += d));

  const browser = await chromium.launch();
  try {
    if (!(await waitForServer(BASE))) {
      console.error('server never came up:\n' + serverLog);
      process.exit(1);
    }

    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const failedRequests = [];
    const thirdParty = [];
    page.on('requestfailed', (r) => failedRequests.push(r.url()));
    page.on('response', (r) => {
      if (r.status() >= 400) failedRequests.push(`${r.status()} ${r.url()}`);
    });
    page.on('request', (r) => {
      if (!r.url().startsWith(BASE) && !r.url().startsWith('data:')) thirdParty.push(r.url());
    });

    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    /**
     * Two readings of the same page, and the difference matters.
     *
     * `innerText` is what a visitor sees, so it is what the section-order check
     * wants. But it applies `text-transform`, and this design sets every button,
     * nav item, eyebrow and the copyright line in CSS uppercase — so "Read more
     * of us" reads back as "READ MORE OF US" and a verbatim comparison against
     * the extraction fails on copy that is in fact correct. `textContent` is the
     * authored string, unstyled, which is what "carried verbatim" means.
     *
     * The first version of this gate used `innerText` for both and reported five
     * failures, four of which were the stylesheet rather than the content.
     *
     * ⚠ Plain `document.body.textContent` is **not** the authored text either:
     * it swallows the React Server Components flight payload sitting in `<script>`
     * tags, which carries every string in the content module whether or not a
     * component rendered it. That made "Expert Local Guides" report three
     * occurrences instead of one — and, far worse, would have let check 1 pass on
     * copy that reached the page data but never reached the page. Walk the text
     * nodes and skip the non-rendering elements.
     */
    const textContentOf = () => {
      const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE']);
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode: (node) =>
          SKIP.has(node.parentElement?.tagName ?? '')
            ? NodeFilter.FILTER_REJECT
            : NodeFilter.FILTER_ACCEPT,
      });
      const parts = [];
      for (let n = walker.nextNode(); n; n = walker.nextNode()) parts.push(n.textContent);
      return parts.join(' ');
    };
    const pageText = norm(await page.evaluate(() => document.body.innerText));
    const pageSource = norm(await page.evaluate(textContentOf));

    /* The drawer holds the nav at 1440 — the header only shows part of it — and
       the enquiry modal holds popup 842's copy. Both are part of the page's
       text, so open them before reading it. */
    await page.evaluate(() => {
      const btn = [...document.querySelectorAll('button')].find((b) =>
        /menu|nav/i.test(b.getAttribute('aria-label') ?? ''),
      );
      btn?.click();
    });
    await page.waitForTimeout(400);
    const drawerText = norm(await page.evaluate(textContentOf));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    await page.evaluate(() => {
      const btn = [...document.querySelectorAll('a,button')].find(
        (b) => b.textContent.trim() === 'Enquire',
      );
      btn?.click();
    });
    await page.waitForTimeout(400);
    const modalText = norm(await page.evaluate(textContentOf));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    const allText = `${pageSource} ${drawerText} ${modalText}`;

    /* ------------------------------------------------ 1. verbatim copy */
    const missing = [];
    let carried = 0;
    for (const eid of RENDERED) {
      const section = byEid[eid];
      if (!section) {
        missing.push(`[no section ${eid} in content.json]`);
        continue;
      }
      for (const raw of stringsOf(section)) {
        const s = norm(raw);
        if (!s || NOT_CARRIED.has(raw) || NOT_CARRIED.has(s)) continue;
        carried += 1;
        if (!allText.includes(s)) missing.push(`${eid}: "${s.slice(0, 72)}"`);
      }
    }
    check(
      `verbatim copy — ${carried} strings from content.json present character for character`,
      missing.length === 0,
      missing.slice(0, 6).join(' | '),
    );

    /* The popup is extracted separately from the sections. */
    const popup = content.popups?.[0];
    const popupStrings = [
      ...(popup?.headings ?? []).map((h) => h.text),
      ...(popup?.buttonTexts ?? []),
      ...(popup?.fieldPlaceholders ?? []),
    ].filter(Boolean);
    check(
      `popup 842 — ${popupStrings.length} strings carried into the enquiry modal`,
      popupStrings.every((s) => modalText.includes(norm(s))),
      popupStrings.filter((s) => !modalText.includes(norm(s))).join(' | '),
    );

    /* ------------------------------------------------ 2. section order */
    const ORDER = [
      ['hero', 'Remarkable Safari Territory'],
      ['trust strip', 'Working under known regulatories'],
      ['welcome', 'Welcome to Terra Tanganyika'],
      ['experiences', 'Exclusive Experiences'],
      ['itineraries', 'Our Most selling Safaris Itineraries'],
      ['signature', 'Our Signature Safari Experience'],
      ['reviews', 'Trip Advisor Reviews here'],
      ['plan CTA', 'Help me plan My next safari Adventure!'],
      ['newsletter', 'Subscribe to Our Newsletter'],
      ['footer', 'Get In Touch'],
    ];
    const positions = ORDER.map(([name, needle]) => [name, pageText.indexOf(needle)]);
    const absent = positions.filter(([, i]) => i < 0).map(([n]) => n);
    const ascending = positions.every(([, i], k) => k === 0 || i > positions[k - 1][1]);
    check(
      `section order — ${ORDER.length} sections in live-site order`,
      absent.length === 0 && ascending,
      absent.length ? `absent: ${absent.join(', ')}` : ascending ? '' : 'out of order',
    );

    /* ------------------------------------------------ 3. decision A */
    check(
      'decision A — plan CTA renders with its own copy and CTA',
      pageSource.includes('Help me plan My next safari Adventure!') &&
        pageSource.includes('Are you ready to embark on the safari of a lifetime?') &&
        pageSource.includes('Reach to Us'),
    );
    const loremWords = ['Volutpat', 'consectetur curabitur', 'Your Trust, Our Commitment'];
    check(
      'decision A — "Your Trust, Our Commitment…" and its lorem ipsum do not render',
      loremWords.every((w) => !pageSource.includes(w)),
      loremWords.filter((w) => pageSource.includes(w)).join(', '),
    );

    /* ------------------------------------------------ 4. decision B */
    const counterWords = ['Amazing Project', 'Awards Winning', 'Happy Client', 'Expert Team'];
    check(
      'decision B — no counters render',
      counterWords.every((w) => !allText.includes(w)),
      counterWords.filter((w) => allText.includes(w)).join(', '),
    );

    /* ------------------------------------------------ 5. decision E */
    check(
      'decision E — no third-party requests (Joinchat/WhatsApp plugin dropped)',
      thirdParty.length === 0,
      thirdParty.slice(0, 5).join(' | '),
    );

    /* ------------------------------------------------ 6. decision F */
    const guideCount = (pageSource.match(/Expert Local Guides/g) ?? []).length;
    check(
      'decision F — "Expert Local Guides" renders once, not twice',
      guideCount === 1,
      `${guideCount} occurrences`,
    );

    const emailField = await page.evaluate(() => {
      const input = document.querySelector('input[name="email"], input[type="email"]');
      return input ? { type: input.type, name: input.name, required: input.required } : null;
    });
    check(
      'decision F — the newsletter field is type=email and required',
      emailField?.type === 'email' && emailField?.required === true,
      JSON.stringify(emailField),
    );

    const deadSocials = await page.evaluate(() => {
      const marks = [...document.querySelectorAll('[role="img"][aria-label], footer a')];
      const nets = ['facebook', 'youtube', 'instagram', 'tripadvisor'];
      return marks.filter((m) =>
        nets.includes((m.getAttribute('aria-label') ?? '').toLowerCase()),
      ).length;
    });
    check('decision F — no social marks without a destination', deadSocials === 0, `${deadSocials}`);

    check(
      'decision F — copyright reads 2026, not 2024',
      pageSource.includes('Copyright © 2026 Terra Tanganyika, All rights reserved.') &&
        !pageSource.includes('2024'),
    );

    const stillCarried = [
      'WHAT THE SAY ABVOUT US',
      'Trip Advisor Reviews here',
      'Our Most selling Safaris Itineraries',
      'Turpis id pellentesque',
    ];
    check(
      'decision F — the four editorial defects are carried, not silently rewritten',
      stillCarried.every((s) => pageSource.includes(s)),
      stillCarried.filter((s) => !pageSource.includes(s)).join(' | '),
    );

    /* The quote marks are the component's, so exactly one pair, not two. */
    check(
      'reviews — the quote is not double-quoted',
      !pageSource.includes('“"') && !pageSource.includes('"”'),
    );

    /* ------------------------------------------------ 7. images */

    /**
     * Scroll the whole page before looking at images, and before the screenshot.
     *
     * Seventeen of the twenty-four images are `loading="lazy"` and sit below the
     * fold: the four mosaic tiles, the two reviews photographs and the newsletter
     * band. At `networkidle` on a fresh load they have not started, so
     * `naturalWidth` is 0 **and `complete` is false** — which the first version of
     * this check read as "not broken". It reported "24 render, none broken" for a
     * page whose full-page screenshot showed grey rectangles where the signature
     * mosaic should be.
     *
     * So: drive them into the viewport, then require every image to have actually
     * decoded. `complete && naturalWidth === 0` tests for a *failed* load;
     * `naturalWidth > 0` tests for a successful one, which is the claim being made.
     *
     * ⚠ `behavior: 'instant'` is load-bearing. `globals.css` sets
     * `html { scroll-behavior: smooth }`, which applies to programmatic
     * `scrollTo` as well as to anchor clicks — so a bare `scrollTo(0, y)` starts
     * an *animation* the next 120ms tick does not wait for. Each step then
     * retargets an animation still in flight, and the sweep chases the page
     * without ever arriving: on a 7532px document the loop asked for y=7200 and
     * left `scrollY` at 2686, some 4000px short of the newsletter band. The last
     * lazy image was never brought within range, and the check reported
     * `plane.jpg (not decoded)` for an image that loads perfectly well the moment
     * anything actually scrolls to it. Sweeps jump; they do not glide.
     */
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo({ top: y, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
    await page.waitForLoadState('networkidle');

    const imgs = await page.evaluate(() =>
      [...document.querySelectorAll('img')].map((i) => ({
        src: new URL(i.currentSrc || i.src, location.href).searchParams.get('url') ?? i.src,
        alt: i.alt,
        loaded: i.naturalWidth > 0,
        sized: i.getBoundingClientRect().width > 0 && i.getBoundingClientRect().height > 0,
      })),
    );
    check(
      `images — ${imgs.length} render, every one decoded and laid out`,
      imgs.length > 0 && imgs.every((i) => i.loaded && i.sized),
      imgs
        .filter((i) => !i.loaded || !i.sized)
        .map((i) => `${i.src}${i.loaded ? '' : ' (not decoded)'}${i.sized ? '' : ' (zero box)'}`)
        .join(' | '),
    );

    /* Alt text is an accessibility contract, and Phase 2 got three of these wrong
       by writing them from filenames. Decorative images take `alt=""`; everything
       else must say something. */
    const altless = imgs.filter((i) => i.alt === undefined || i.alt === null);
    check('images — every img carries an alt attribute', altless.length === 0, `${altless.length}`);

    /**
     * home.ts restates dimensions and alt text rather than importing the
     * research tree, so this is what stops that copy drifting.
     *
     * Parsed into fields and compared for **equality**, not with `includes`.
     * The first version of this check asked whether the manifest's alt appeared
     * anywhere in the file, which passes when home.ts holds the manifest string
     * plus a trailing clause someone invented — and one of them did:
     * `from-serengeti.jpg` had gained "…breaking through cloud *behind*".
     * A substring test cannot see an addition, only a deletion.
     */
    const homeSrc = readFileSync('src/content/home.ts', 'utf8');
    const ENTRY =
      /src:\s*(['"])(?<src>(?:\\.|(?!\1).)*)\1,\s*alt:\s*(['"])(?<alt>(?:\\.|(?!\3).)*)\3,\s*width:\s*(?<width>\d+),\s*height:\s*(?<height>\d+),/g;
    const unquote = (s) => s.replace(/\\(['"\\])/g, '$1');
    const declared = new Map();
    for (const m of homeSrc.matchAll(ENTRY)) {
      const { src, alt, width, height } = m.groups;
      declared.set(unquote(src), {
        alt: unquote(alt),
        width: Number(width),
        height: Number(height),
      });
    }

    const bySrc = Object.fromEntries(Object.values(manifest.assets).map((e) => [e.src, e]));
    const drift = [];
    for (const [src, got] of declared) {
      const want = bySrc[src];
      if (!want) {
        drift.push(`${src}: not in the manifest`);
        continue;
      }
      if (got.width !== want.width || got.height !== want.height)
        drift.push(`${src}: ${got.width}x${got.height} declared, ${want.width}x${want.height} on disk`);
      if (got.alt !== want.alt) drift.push(`${src}: alt differs from the manifest`);
    }
    check(
      `images — ${declared.size} home.ts entries match the Phase 2 manifest exactly`,
      declared.size > 0 && drift.length === 0,
      drift.slice(0, 5).join(' | '),
    );

    /* ------------------------------------------------ 8. no overflow */
    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(300);
      const overflow = await page.evaluate(
        (w) => document.documentElement.scrollWidth - w,
        width,
      );
      check(`no horizontal overflow at ${width}px`, overflow <= 0, `${overflow}px over`);
    }

    /* ------------------------------------------------ 9. the network */
    check(
      'no failed or 4xx/5xx requests',
      failedRequests.length === 0,
      failedRequests.slice(0, 5).join(' | '),
    );

    await page.setViewportSize({ width: 1440, height: 1200 });
    /* Scrolled again: the overflow sweep resized the viewport, and `next/image`
       re-picks a `srcset` candidate per width, so the widths visited above may
       have queued fetches this one has not made. A full-page screenshot does not
       trigger them by itself — that is how the previous run produced a reference
       image with empty mosaic tiles. `behavior: 'instant'` for the reason given
       on the first sweep. */
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo({ top: y, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(400);
    await page.screenshot({
      path: 'docs/design-references/terratanganyikasafaris.com/phase4-homepage.png',
      fullPage: true,
      animations: 'disabled',
    });
  } finally {
    await browser.close();
    /* Negative pid = the whole process group, so the real `next start` behind
       the `npx` shim goes too. */
    const stop = (signal) => {
      try {
        process.kill(-server.pid, signal);
      } catch {
        /* already gone */
      }
    };
    stop('SIGTERM');
    await Promise.race([
      new Promise((r) => server.once('exit', r)),
      new Promise((r) => setTimeout(() => (stop('SIGKILL'), r()), 5000)),
    ]);
    /* Do not return until the port is actually free, or the next run trips its
       own pre-flight check. */
    for (let i = 0; i < 20; i += 1) {
      try {
        await fetch(BASE, { signal: AbortSignal.timeout(500) });
      } catch {
        break;
      }
      await new Promise((r) => setTimeout(r, 250));
    }
  }

  const failed = results.filter((r) => !r.pass);
  console.log('');
  if (failed.length) {
    console.error(`PHASE 4 GATE: FAIL — ${failed.length}/${results.length} checks failed`);
    process.exit(1);
  }
  console.log(`PHASE 4 GATE: PASS — ${results.length} checks`);
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
