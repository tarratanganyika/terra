#!/usr/bin/env node
/**
 * The homepage **credibility** gate — the 2026-09-01 brief, as executable claims.
 *
 * ## Why this gate exists at all
 *
 * The brief's charge is not that anything on the homepage is broken. Every
 * existing gate passes over the page it describes: the composition gate has its
 * twelve moments in order, the journey gate has every word budget met, the asset
 * gate has nine photographs at their measured dimensions. What the brief found
 * is that the page **argues one thing and offers another** — three separate
 * moments say Tanzania is more than the northern circuit, and then the only
 * three itineraries on the page are northern. No structural check can see that,
 * because nothing about it is structurally wrong.
 *
 * So the subject here is different from every other gate in `scripts/`: not the
 * shape of the page but whether its *claims and its offer agree*. Each check
 * below is one sentence from the brief turned into something that can fail.
 *
 * ## It is written to be RED on arrival — that is the point
 *
 * Phase 2 of the plan lands this file before any of the fixes. Six of its
 * assertions describe a page that does not exist yet, and they fail. A gate
 * written after the fix can only ever confirm what the author already believes;
 * a gate written before it has to *name the defect*, and the run output below is
 * the defect list. Phase 9 negative-tests it by mutation, because a check that
 * passes on a broken page is worse than no check.
 *
 * ## What each group asserts, and what it deliberately does not
 *
 * **1. The itinerary contradiction (decision A).** Classified from
 * `journeys.cards[].regions` — the array, not the rendered string — because
 * splitting `Tarangire · Serengeti · Lake Eyasi` back apart introduces a
 * separator dependency the content model does not have. Every region named must
 * be in the taxonomy below *before* the northern test runs: without that, a
 * misspelled or newly invented region would be silently "not northern" and the
 * gate would pass on a typo. The claim is then the strong form — at least one
 * card whose regions are **entirely** outside the northern circuit — so a
 * northern itinerary cannot satisfy it by appending one southern name.
 *
 * **2. WhatsApp (decision C).** Split into "the entry exists" and "the number is
 * Tanzanian", because those two fail for different reasons and input **I2** is
 * outstanding. Phase 4 builds the type, the glyph and both list entries; only
 * the digits are pending, and a run that says so is more useful than one that
 * says `whatsapp: FAIL`. The rendered checks target the **drawer** and the
 * **footer**, not the header bar: `SiteHeader` filters its top strip to
 * `kind === 'phone'` and only renders it at 1800px and up, so the header's full
 * contact list is only ever on screen inside `NavDrawer`.
 *
 * **3. The map (decision E).** Asserts the region ids in DOM order equal
 * `destinations.chapters` exactly — one dataset, two renderings, so the map
 * cannot drift from the tiles the way the mosaic heading once drifted from its
 * count (`home.ts:745`: *"no gate pairs them — it was caught in a screenshot"*).
 * It also asserts the drawing is **inline SVG with no `img` and no `iframe`**,
 * which is decision E's refusal of a tile service expressed as markup rather
 * than as a promise.
 *
 * **4. Lake Tanganyika (decision F).** "Described, not merely named" is only
 * checkable if the description is required to sit in the *same moment* as the
 * name — a depth sentence three sections away would satisfy a page-wide
 * `includes` while a reader still meets the bare name. And the negative check is
 * the one that matters most: the brief asked for "deepest lake on earth", which
 * is **false** (Baikal, 1,642 m, against Tanganyika's ~1,470 m). This gate fails
 * if that phrasing ever ships.
 *
 * **5. Chapter numbering (Phase 8).** A **regression pin, not a defect check**.
 * Phase 1 measured 18 widths from 320 to 2560 and the numbers ascend in reading
 * order at every one, so this group is green on arrival and its job is to stay
 * that way. Reading order is derived by **vertical overlap** rather than by
 * equal `y`: the mosaic's top-row tiles have different heights at `nav`, and any
 * `y` tolerance either splits one row or merges two depending on the constant
 * picked. Overlap is the property a reader actually uses.
 *
 * The pin has three halves, because the numbering can go wrong in three places
 * and only one of them is visible at the plan's four widths:
 *
 * - **5a, in the content** — `destinations.chapters` must be numbered `01, 02,
 *   03 …` in declaration order with unique ids. `ChapterMosaic` fills its four
 *   fixed slots from that array **by index**, so reordering the array without
 *   renumbering it (or the reverse) puts a wrong number on screen. This half
 *   needs no browser and therefore fires on every run, including the ones that
 *   never reach a viewport.
 * - **5, on screen at the plan widths** — the printed number is read off the
 *   tile, not off the array, so a template that stopped printing `chapter.number`
 *   would fail here even with the content correct.
 * - **5b, at the widths the plan four cannot speak for** — `PIN_WIDTHS` below.
 *   The four plan widths sample the stacked layout twice and the twelve-column
 *   layout twice, and never look at the edge between them, which is the only
 *   place in this component where a layout change could reorder tiles visually
 *   without touching the DOM.
 *
 * ⚠ **Numbering is not size.** At 1440 the tiles run 01 (397k px²) → 02 (195k)
 * → 04 (223k) → 03 (158k): chapter 04 is larger than chapter 03, and 03 is the
 * smallest thing in the gallery. That is the asymmetry `verify-homepage-journey`
 * exists to protect — four distinct areas with The North dominant — and it is
 * the most likely reason the brief read the numbering as inconsistent. Making
 * area track number would produce exactly the four-equal-cards shape
 * `ChapterMosaic` replaced. Findings §10.1.
 *
 * **6. Hygiene.** Zero failed requests and no right-edge overflow at the four
 * plan widths. Both were clean at baseline, so a failure here is this plan's
 * doing — which is precisely why they are pinned before the work starts.
 * (⚠ 320px overflows by 25px on the footer email today. That is below this
 * plan's narrowest width and out of its scope; the widths below are the four the
 * plan measures, and this gate does not silently widen its own contract.)
 *
 * Usage:  node scripts/verify-homepage-credibility.mjs
 * ⚠ Run it alone — the same WSL2/chromium constraint as the other browser gates.
 */
import { chromium } from 'playwright';
import { withServer } from './lib/server.mjs';
import { loadContentModule } from './lib/load-content.mjs';
import { readingOrder, ascends, numberingIssues } from './lib/chapter-order.mjs';

const PORT = 3252;

/** The four plan widths, at the heights every instrument in this plan used. */
const VIEWPORTS = [
  { width: 390, height: 844, label: 'phone' },
  { width: 768, height: 1024, label: 'tablet' },
  { width: 1440, height: 900, label: 'laptop' },
  { width: 1800, height: 1000, label: 'desktop' },
];

/**
 * The ordering pin's extra widths — every one of them a width the four above
 * cannot speak for.
 *
 * The plan widths sit at 390 / 768 / 1440 / 1800, which samples the stacked
 * layout twice and the twelve-column layout twice and **never once looks at the
 * edge between them**. `--breakpoint-nav` is 1241px: the mosaic goes from
 * `grid-cols-2` with per-tile aspect ratios to `grid-cols-12` with two `fr`
 * rows, which is the one place in this component where a change could reorder
 * tiles on screen without touching the DOM. 1240 and 1241 are that edge, from
 * both sides.
 *
 * The rest: **320** is the narrowest real device and the widest-known-broken one
 * (§10.5 — the footer email overflows there, which is out of this plan's scope
 * and is why this sweep asserts *ordering only*); **541** and **769** are the
 * other two declared breakpoints, checked on their upper side since the plan
 * widths already sit below both; **1280** and **1366** are the two commonest
 * laptop widths, and the manifesto's three-line band in Phase 7 is what taught
 * this plan that a defect can live entirely between 1241 and 1440; **2560** is
 * the top of the range Phase 1 measured.
 *
 * They run without `settle()`: every tile's box comes from the grid and an
 * intrinsic aspect ratio, so tile geometry is settled before a photograph is.
 */
const PIN_WIDTHS = [320, 541, 769, 1240, 1241, 1280, 1366, 2560];

/**
 * Every region this page can plausibly name, mapped to the circuit it belongs
 * to. Lower-cased keys; lookup is case-insensitive.
 *
 * **The list is deliberately wider than the page.** Its job is not to describe
 * what ships — it is to make "not northern" a *decidable* question. A region the
 * table does not know fails check 1 before the northern test runs, so a swap
 * cannot pass by naming somewhere the table never heard of.
 *
 * The four circuits are the four `destinations.chapters`, which is the taxonomy
 * the rest of the page already argues in. `Mara River` is northern: it is the
 * Serengeti's crossing, not Kenya's Masai Mara.
 */
const REGION_CIRCUIT = {
  /* North */
  serengeti: 'north',
  ngorongoro: 'north',
  'ngorongoro crater': 'north',
  tarangire: 'north',
  'lake manyara': 'north',
  manyara: 'north',
  'lake eyasi': 'north',
  'lake natron': 'north',
  kilimanjaro: 'north',
  'mount kilimanjaro': 'north',
  'lemosho route': 'north',
  'marangu route': 'north',
  'machame route': 'north',
  'rongai route': 'north',
  arusha: 'north',
  'mount meru': 'north',
  'arusha national park': 'north',
  mkomazi: 'north',
  'mara river': 'north',
  /* South */
  ruaha: 'south',
  nyerere: 'south',
  'nyerere national park': 'south',
  selous: 'south',
  mikumi: 'south',
  udzungwa: 'south',
  kitulo: 'south',
  'ruaha national park': 'south',
  /* West */
  mahale: 'west',
  'mahale mountains': 'west',
  gombe: 'west',
  katavi: 'west',
  'lake tanganyika': 'west',
  /* Coast and islands */
  zanzibar: 'coast',
  pemba: 'coast',
  mafia: 'coast',
  'mafia island': 'coast',
  saadani: 'coast',
  pangani: 'coast',
  bagamoyo: 'coast',
};

const circuitOf = (region) => REGION_CIRCUIT[region.trim().toLowerCase()] ?? null;

/**
 * Decision C, as a pattern. `wa.me` and a Tanzanian country code.
 *
 * The Italian `+39` already in `site.ts` is a real number and stays a valid
 * `tel:`; what it is not is the WhatsApp number the brief asks for, and a check
 * that accepted any digits would have passed on it.
 */
const WA_HREF = /^https:\/\/wa\.me\/255\d{6,11}$/;

/** Decision F's true claim, in the forms it may reasonably be written. */
const DEPTH_TRUE = /second[-‑\s]deepest|deepest (?:freshwater )?lake in africa|deepest in africa/i;
/**
 * Decision F's **false** claim — the brief's own phrasing. This must never ship.
 *
 * ⚠ The lookbehind is not decoration, and writing this check without it cost a
 * run. Decision F's approved sentence is *"second-deepest on earth"*, which
 * contains the literal string `deepest … on earth`; a plain pattern flags the
 * one phrasing the plan actually mandates, so Phase 7 would have failed for
 * writing exactly what it was told to write. `(?<!second[-‑\s])` is what
 * separates the superlative from the qualified comparative — the whole
 * difference between the false claim and the true one is the word in front.
 */
const DEPTH_FALSE =
  /(?<!second[-‑\s])deepest (?:freshwater )?lake (?:in the world|on earth)|(?<!second[-‑\s])deepest (?:lake )?on earth|world['’]?s deepest lake/i;

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

/* -------------------------------------------------------------------------- */
/* Probes — these run inside the page.                                        */
/* -------------------------------------------------------------------------- */

/** The mosaic tiles, with the number read off the screen rather than the array. */
const MOSAIC_PROBE = () => {
  const gallery = document.querySelector('[data-chapter-gallery]');
  if (!gallery) return null;
  return [...gallery.querySelectorAll('li[data-chapter]')].map((li, domIndex) => {
    const r = li.getBoundingClientRect();
    const printed = (li.querySelector('[data-over-media="chapter"] p')?.textContent ?? '').trim();
    const m = printed.match(/CHAPTER\s+(\d+)/i);
    return {
      domIndex,
      id: li.getAttribute('data-chapter'),
      number: m ? m[1] : null,
      name: (li.querySelector('[data-over-media="chapter"] h3')?.textContent ?? '').trim(),
      rect: {
        x: Math.round(r.x),
        y: Math.round(r.y + window.scrollY),
        w: Math.round(r.width),
        h: Math.round(r.height),
      },
    };
  });
};

/** The journey cards as rendered, so the content claim is about what ships. */
const JOURNEYS_PROBE = () =>
  [...document.querySelectorAll('[data-journey-gallery] li[data-journey]')].map((li) =>
    li.getAttribute('data-journey'),
  );

/**
 * The `wa.me` affordances, located by the two places the full contact list is
 * actually reachable: the drawer panel and the footer.
 */
const WHATSAPP_PROBE = () => {
  const hrefs = (root) =>
    root
      ? [...root.querySelectorAll('a[href]')]
          .map((a) => a.getAttribute('href'))
          .filter((h) => /(?:^|\/\/)(?:api\.whatsapp\.com|wa\.me)\//.test(h))
      : [];
  return {
    drawer: hrefs(document.querySelector('[role="dialog"][aria-label="Site menu"]')),
    footer: hrefs(document.querySelector('footer')),
    page: hrefs(document),
  };
};

/**
 * Every off-origin `script` and `iframe` on the page.
 *
 * Decision E refused the Joinchat widget because an external script would make
 * the zero-failed-requests check depend on a third party. That refusal is only
 * a comment until something asserts it; this is the assertion.
 */
const THIRD_PARTY_PROBE = () => {
  const external = (list, attr) =>
    [...list]
      .map((el) => el.getAttribute(attr))
      .filter((src) => src && /^(?:https?:)?\/\//.test(src))
      .filter((src) => !src.includes(location.host));
  return {
    scripts: external(document.querySelectorAll('script[src]'), 'src'),
    iframes: external(document.querySelectorAll('iframe[src]'), 'src'),
  };
};

/** The region map, against the contract Phase 6 has to satisfy. */
const MAP_PROBE = () => {
  const map = document.querySelector('[data-region-map]');
  if (!map) return null;
  const regions = [...map.querySelectorAll('[data-map-region]')].map((el) => ({
    id: el.getAttribute('data-map-region'),
    text: (el.textContent ?? '').replace(/\s+/g, ' ').trim(),
  }));
  const svg = map.querySelector('svg');
  const named =
    !!map.querySelector('figcaption') ||
    (!!svg &&
      (!!svg.querySelector('title') ||
        !!svg.getAttribute('aria-label') ||
        !!svg.getAttribute('aria-labelledby')));
  return {
    regions,
    hasSvg: !!svg,
    imgCount: map.querySelectorAll('img').length,
    iframeCount: map.querySelectorAll('iframe').length,
    hasTextAlternative: named,
  };
};

/**
 * Each homepage moment's visible text, so "described, not merely named" can be
 * asked of one moment rather than of the whole document.
 */
const MOMENTS_TEXT_PROBE = () =>
  [...document.querySelectorAll('[data-home-section]')].map((el) => ({
    name: el.getAttribute('data-home-section'),
    text: (el.textContent ?? '').replace(/\s+/g, ' ').trim(),
  }));

const BODY_TEXT_PROBE = () => (document.body.textContent ?? '').replace(/\s+/g, ' ').trim();

/**
 * Right-edge overhang only.
 *
 * Phase 1's first probe counted off-canvas-*left* too and named the closed nav
 * drawer, which is a `w-[390px]` panel parked to the left by design. Left
 * overhang does not grow `scrollWidth`; counting it produces a false positive on
 * a page that scrolls correctly.
 */
const OVERFLOW_PROBE = () => {
  const vw = document.documentElement.clientWidth;
  const offenders = [];
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    const overhang = Math.round(r.right - vw);
    if (overhang > 1) {
      offenders.push({
        tag: el.tagName.toLowerCase(),
        cls: (typeof el.className === 'string' ? el.className : '').slice(0, 60),
        overhang,
      });
    }
  }
  offenders.sort((a, b) => b.overhang - a.overhang);
  return {
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: vw,
    overflows: document.documentElement.scrollWidth > vw + 1,
    worst: offenders.slice(0, 3),
  };
};

/* -------------------------------------------------------------------------- */
/* Helpers.                                                                   */
/* -------------------------------------------------------------------------- */

/** The warm-up every instrument in this plan uses: scroll, then force `eager`. */
async function settle(page) {
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.8;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.evaluate(async () => {
    const imgs = [...document.querySelectorAll('img')];
    for (const img of imgs) img.loading = 'eager';
    const deadline = Date.now() + 30_000;
    while (imgs.some((i) => !i.complete) && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 100));
    }
  });
  await page.evaluate(() => document.fonts.ready.then(() => true)).catch(() => {});
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(250);
}

/* -------------------------------------------------------------------------- */

async function main() {
  /* ---------------------------------------------------------------------- */
  /* Group 1 — the itinerary contradiction, from the content arrays.         */
  /* ---------------------------------------------------------------------- */
  const home = await loadContentModule('home');
  const site = await loadContentModule('site');
  const cards = home.journeys.cards;
  const chapters = home.destinations.chapters;

  const classified = cards.map((card) => ({
    id: card.id,
    regions: card.regions.map((region) => ({ region, circuit: circuitOf(region) })),
  }));
  const unknown = classified.flatMap((c) =>
    c.regions.filter((r) => !r.circuit).map((r) => `${c.id}: "${r.region}"`),
  );
  check(
    'every region named on a journey card is in the circuit taxonomy',
    unknown.length === 0,
    unknown.length ? unknown.join(' · ') : `${classified.reduce((n, c) => n + c.regions.length, 0)} regions across ${cards.length} cards`,
  );

  const summary = classified
    .map((c) => `${c.id} [${c.regions.map((r) => r.circuit ?? '?').join('/')}]`)
    .join(' · ');
  const offCircuit = classified.filter(
    (c) => c.regions.length > 0 && c.regions.every((r) => r.circuit && r.circuit !== 'north'),
  );
  check(
    'the page offers at least one journey that is entirely outside the northern circuit',
    unknown.length === 0 && offCircuit.length > 0,
    offCircuit.length ? `${offCircuit.map((c) => c.id).join(', ')} — ${summary}` : `all northern — ${summary}`,
  );

  /* ---------------------------------------------------------------------- */
  /* Group 2 — WhatsApp, at the content level.                               */
  /* ---------------------------------------------------------------------- */
  const waIn = (list) => list.filter((c) => c.kind === 'whatsapp');
  const headerWa = waIn(site.header.contacts);
  const footerWa = waIn(site.footer.contacts);

  check(
    'the header contact list carries a WhatsApp entry',
    headerWa.length > 0,
    headerWa.length ? headerWa[0].label : `kinds present: ${site.header.contacts.map((c) => c.kind).join(', ')}`,
  );
  check(
    'the footer contact list carries a WhatsApp entry',
    footerWa.length > 0,
    footerWa.length ? footerWa[0].label : `kinds present: ${site.footer.contacts.map((c) => c.kind).join(', ')}`,
  );
  {
    const all = [...headerWa, ...footerWa];
    const bad = all.filter((c) => !WA_HREF.test(c.href ?? ''));
    check(
      'every WhatsApp href is a wa.me link on a Tanzanian +255 number (decision C, input I2)',
      all.length > 0 && bad.length === 0,
      all.length === 0 ? 'no WhatsApp entry to check' : bad.map((c) => c.href ?? '(no href)').join(' · '),
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Group 5a — the numbering, before a browser is involved.                 */
  /* ---------------------------------------------------------------------- */
  {
    const issues = numberingIssues(chapters);
    check(
      'destinations.chapters is numbered 01, 02, 03 … in declaration order, ids unique',
      issues.length === 0,
      issues.length ? issues.join(' · ') : chapters.map((c) => `${c.number} ${c.id}`).join(' · '),
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Groups 3–6 — measured in the browser at the four plan widths.           */
  /* ---------------------------------------------------------------------- */
  await withServer(PORT, async (base) => {
    const browser = await chromium.launch();
    try {
      for (const vp of VIEWPORTS) {
        const page = await browser.newPage({
          viewport: { width: vp.width, height: vp.height },
          deviceScaleFactor: 1,
        });
        const failed = [];
        page.on('requestfailed', (r) =>
          failed.push(`${r.url().split('/').pop()} (${r.failure()?.errorText ?? 'failed'})`),
        );
        page.on('response', (r) => {
          if (r.status() >= 400) failed.push(`${r.url().split('/').pop()} (${r.status()})`);
        });

        await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
        await page.waitForLoadState('networkidle').catch(() => {});
        await settle(page);

        const w = `${vp.width}px`;

        /* -- The mosaic pin (green at baseline; must stay green). ---------- */
        const tiles = await page.evaluate(MOSAIC_PROBE);
        if (!tiles || tiles.length === 0) {
          check(`${w}: the chapter mosaic renders`, false, 'no [data-chapter-gallery] tiles found');
        } else {
          const ordered = readingOrder(tiles);
          const printed = ordered.map((t) => t.number);
          const ascending = printed.every((n, i) => i === 0 || Number(n) > Number(printed[i - 1]));
          check(
            `${w}: chapter numbers ascend in visual reading order`,
            ascending,
            printed.join('→'),
          );
          check(
            `${w}: the printed numbers match destinations.chapters, in order`,
            ordered.map((t) => t.id).join() === chapters.map((c) => c.id).join() &&
              printed.join() === chapters.map((c) => c.number).join(),
            `${ordered.map((t) => `${t.number} ${t.id}`).join(' · ')}`,
          );
        }

        /* -- The journey cards on screen are the ones just classified. ----- */
        {
          const rendered = await page.evaluate(JOURNEYS_PROBE);
          check(
            `${w}: the rendered journey cards are the content's, in order`,
            rendered.join() === cards.map((c) => c.id).join(),
            rendered.length ? rendered.join(' · ') : 'no [data-journey] cards found',
          );
        }

        /* -- WhatsApp, as an affordance rather than a content entry. ------- */
        {
          const wa = await page.evaluate(WHATSAPP_PROBE);
          check(
            `${w}: a WhatsApp link is reachable in the nav drawer`,
            wa.drawer.length > 0,
            wa.drawer.join(' · ') || (wa.page.length ? `none in drawer; ${wa.page.length} elsewhere` : 'none on the page'),
          );
          check(
            `${w}: a WhatsApp link is reachable in the footer`,
            wa.footer.length > 0,
            wa.footer.join(' · ') || 'none in <footer>',
          );
        }

        /* -- Decision E's refusal of the widget, as markup. ---------------- */
        {
          const tp = await page.evaluate(THIRD_PARTY_PROBE);
          const offenders = [...tp.scripts, ...tp.iframes];
          check(
            `${w}: no third-party script or iframe (decision E — no chat widget)`,
            offenders.length === 0,
            offenders.join(' · '),
          );
        }

        /* -- The Four Tanzanias map. --------------------------------------- */
        {
          const map = await page.evaluate(MAP_PROBE);
          check(`${w}: the region map renders`, !!map, map ? '' : 'no [data-region-map] element');
          if (map) {
            check(
              `${w}: the map's regions are destinations.chapters — same ids, same order, same count`,
              map.regions.map((r) => r.id).join() === chapters.map((c) => c.id).join(),
              `${map.regions.length} region(s): ${map.regions.map((r) => r.id).join(' · ') || '—'}`,
            );
            check(
              `${w}: every mapped region carries its chapter name as a label`,
              map.regions.length === chapters.length &&
                chapters.every((c, i) => map.regions[i]?.text.includes(c.name)),
              map.regions.map((r) => r.text || '(no label)').join(' · '),
            );
            check(
              `${w}: the map is inline SVG — no image, no embed (decision E)`,
              map.hasSvg && map.imgCount === 0 && map.iframeCount === 0,
              `svg ${map.hasSvg ? 'yes' : 'no'}, img ${map.imgCount}, iframe ${map.iframeCount}`,
            );
            check(
              `${w}: the map figure carries a text alternative`,
              map.hasTextAlternative,
              map.hasTextAlternative ? '' : 'no <figcaption>, <title> or aria-label',
            );
          }
        }

        /* -- Lake Tanganyika, described rather than named. ----------------- */
        {
          const moments = await page.evaluate(MOMENTS_TEXT_PROBE);
          const naming = moments.filter((m) => /lake tanganyika/i.test(m.text));
          check(
            `${w}: the homepage names Lake Tanganyika`,
            naming.length > 0,
            naming.map((m) => m.name).join(', ') || 'not named anywhere',
          );
          const describing = naming.filter((m) => DEPTH_TRUE.test(m.text));
          check(
            `${w}: Lake Tanganyika is described where it is named, not merely named`,
            describing.length > 0,
            describing.length
              ? describing.map((m) => m.name).join(', ')
              : `named in ${naming.map((m) => m.name).join(', ') || 'nowhere'}, described in none`,
          );
          const body = await page.evaluate(BODY_TEXT_PROBE);
          const falseClaim = body.match(DEPTH_FALSE);
          check(
            `${w}: the page never calls Lake Tanganyika the deepest on earth (decision F — Baikal is)`,
            !falseClaim,
            falseClaim ? `"${falseClaim[0]}"` : '',
          );
        }

        /* -- Hygiene. ------------------------------------------------------ */
        {
          const overflow = await page.evaluate(OVERFLOW_PROBE);
          check(
            `${w}: no horizontal overflow`,
            !overflow.overflows,
            overflow.overflows
              ? `${overflow.scrollWidth} > ${overflow.clientWidth}; worst: ${overflow.worst
                  .map((o) => `${o.tag}.${o.cls} +${o.overhang}`)
                  .join(' · ')}`
              : `${overflow.scrollWidth}px`,
          );
          check(`${w}: zero failed or 4xx/5xx requests`, failed.length === 0, failed.join(' · '));
        }

        await page.close();
      }

      /* -- Group 5b: the ordering, at the widths the plan four do not see. -- */
      for (const width of PIN_WIDTHS) {
        const page = await browser.newPage({
          viewport: { width, height: 900 },
          deviceScaleFactor: 1,
        });
        await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
        const tiles = await page.evaluate(MOSAIC_PROBE);
        const ordered = tiles ? readingOrder(tiles) : [];
        const printed = ordered.map((t) => t.number);
        check(
          `${width}px: chapter numbers ascend in visual reading order (pin)`,
          ordered.length === chapters.length &&
            ascends(printed) &&
            printed.join() === chapters.map((c) => c.number).join(),
          tiles ? printed.join('→') : 'no [data-chapter-gallery] tiles found',
        );
        await page.close();
      }
    } finally {
      await browser.close();
    }
  });

  const failures = results.filter((r) => !r.pass);
  console.log(
    `\nHOMEPAGE CREDIBILITY GATE: ${
      failures.length ? `FAIL — ${failures.length} of ${results.length}` : `PASS — ${results.length} checks`
    }`,
  );
  if (failures.length) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
