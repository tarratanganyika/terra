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
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { rawDir } from './lib/paths.mjs';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3114;
const BASE = `http://127.0.0.1:${PORT}`;
const RESEARCH = rawDir();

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
  /* ⚠ `288035ef` — the reviews section — was here. Phase 8 removed it from the
     page, so it moves to `ARCHIVED_SECTIONS` below rather than being deleted
     from the file: this gate's whole method is that a section leaving `RENDERED`
     has its absence asserted instead, so coverage never shrinks silently. */
  'a053b', //    footer
];

/**
 * The live site's body sections that the Phase 4 redesign **replaces**, each
 * with a string only it renders.
 *
 * This is the `ARCHIVED_NAV_LABELS` move applied one level up, and for the same
 * reason. The rebuild had to be able to reproduce the WordPress homepage before
 * it was allowed to change it, and until Phase 4 this gate held it to the
 * extraction character for character. The brief then asked for a different page:
 * a manifesto instead of the welcome block, four region panels instead of the
 * signature mosaic, six photographic experiences instead of three numbered
 * icon-boxes, and a trust strip that moved out from under the hero.
 *
 * Deleting these eids from `RENDERED` and saying nothing would shrink the gate's
 * coverage silently — exactly the failure `NOT_CARRIED` exists to prevent. So
 * they move here and their absence is asserted instead: **the same sections,
 * checked just as strictly, in the opposite direction.** A revert of
 * `app/page.tsx` fails this gate rather than quietly passing it.
 */
const ARCHIVED_SECTIONS = [
  ['trust strip', '551cdd64', 'Working under known regulatories', 'moved below the reviews and re-headed "Trusted & Recognised" — the same three logos, corroborating the reviews instead of interrupting the hero'],
  ['welcome', '6cc34c09', 'Welcome to Terra Tanganyika', 'replaced by the manifesto: six lines, six photographs'],
  ['experiences', '28ad716b', 'Exclusive Experiences', 'replaced by six photographic experiences; the originals are three icon-boxes with no photography at all'],
  ['signature', '79a9f82d', 'Our Signature Safari Experience', 'replaced by the four-region destination grid'],
  ['plan CTA', 'a535eb8', 'Help me plan My next safari Adventure!', 'replaced by `planJourney` — decision N gives the page one verb for one action'],
  ['newsletter', '7df635', 'Subscribe to Our Newsletter', 'removed site-wide in Phase 8'],
  /* ⚠ **The only entry here removed for a *content* reason rather than a design
     one.** Every other archived section was replaced by something that does its
     job better. This one had no job that could be done honestly: 8A allows a
     testimonial to ship only against an approved source, and an exhaustive
     search of six approved sources found the live site's lorem ipsum and nothing
     else (findings §13.1). Decision AH. */
  ['reviews', '288035ef', 'Trip Advisor Reviews here', 'removed in Phase 8 — no verified traveller quotation exists in any approved source, so 8A\'s omit branch applied and the section went with the placeholder quote'],
];

/**
 * ⚠ **Phase 6 of the editorial refinement ended the trim this pair described.**
 *
 * `journeys` used to be `itineraries.cards.slice(0, 3)`, so "the first three
 * render and the other three do not" was the whole assertion. It is not a trim
 * any more: the extracted six carry no duration, duration is the metadata the
 * moment was specified to have, and the three that ship come from a different
 * source in a different card shape (decisions Y and Z there).
 *
 * So **all six of the extracted titles are now trimmed**, and the check below
 * says exactly that instead of being deleted. What it protects is unchanged —
 * that nothing from the superseded set leaks back onto the page — and it is
 * stricter than it was, because the kept list no longer exempts three of them.
 *
 * The three that replaced them are pinned by `verify-homepage-journey` and
 * `verify-homepage-contract`, which own that moment. Pinning them here as well
 * would make this gate a second copy of a contract it does not describe.
 */
const ITINERARY_TRIMMED = [
  'Great Migration Safari: Serengeti & Mara River Crossings',
  'Luxury Tanzania Safari & Zanzibar Beach Escape',
  'Family-Friendly Tanzania Safari',
  'Cultural & Wildlife Safari: Tribes of Tanzania',
  'Zanzibar Holiday',
  '6 Days Marangu Route',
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
  [
    'Enquire',
    /* The header CTA's archived label. Phase 2 relabels it `PLAN MY JOURNEY`,
       matching `home.ts` → `planJourney` so the page uses one verb for one
       action in both places. The button and the modal behind it are unchanged;
       only the words moved. Named here rather than dropped, so a revert to
       `Enquire` fails this gate instead of passing it. */
    'Phase 2 — the header CTA is relabelled `PLAN MY JOURNEY`; one verb for one action, and the modal it opens is unchanged (popup 842)',
  ],
  [
    'WELCOME TO YOUR SAFARI PARTNER IN AFRICA',
    /* The hero eyebrow. Decision H keeps the hero and replaces its line: the
       page now reads `WELCOME TO` / "Terra Tanganyika Safaris" / "Beyond
       Serengeti and Zanzibar". This string was already absent at the end of
       Phase 1 and went unreported only because the failure list truncates at
       six — the six nav labels filled it. Pinned now that they are gone. */
    'decision H — the hero eyebrow is now "WELCOME TO"',
  ],
  [
    'Terra Tanganyika Safaris',
    /* The archived hero's `h1`, carried through decision H and dropped by the
       editorial refinement's **decision A**, which restores "Tanzania. The Whole
       Book." as the line the cinematic hero opens on. The company name did not
       leave the page — it is the eyebrow above the headline, the wordmark in the
       header, and the footer — but it is no longer this string, so it belongs
       here rather than in the carried set. */
    'decision A — the hero headline is now "Tanzania. The Whole Book."',
  ],
  [
    'Read more of us',
    /* The archived hero's second button. The refinement's Phase 3 gate caps the
       hero at two CTAs and names both: `Explore Tanzania` as the sole gold
       primary and `Plan my journey` as the text-arrow secondary. A third link
       reading "read more" is exactly the undifferentiated action the cap exists
       to prevent, so its absence is the rule working. */
    'Phase 3 — the hero carries two CTAs: EXPLORE TANZANIA and PLAN MY JOURNEY',
  ],
  [
    'Remarkable Safari Territory',
    /* This string used to pass here **by coincidence**, and the About gate said
       so before this one noticed. On the live site it lives in a header
       container hidden at every breakpoint (`verify-phase9.mjs` derives that
       from `dom.html`); it rendered on the homepage only because `HeroSlider`
       happened to carry the identical phrase as the hero tagline. Decision H
       replaced that tagline with the brief's line, so the coincidence ended and
       this check failed — correctly, and for the wrong reason. It is a
       deliberate absence on both pages, so it is named as one here. The phrase
       is still on screen: the logo raster carries it as part of the mark. */
    'decision H — the hero tagline is now "Beyond Serengeti and Zanzibar"; the live site never showed this string as text',
  ],
]);

/**
 * The archived WordPress menu: 11 items, emitted twice, caps then title case.
 *
 * **These are no longer expected on the page, and that is the point.** Phase 2's
 * navigation redesign deliberately supersedes this menu — six top-level items
 * built on regions and experiences, none of which the extraction has ever seen.
 * `verify-phase7.mjs` asserts the supersession from the content side; this gate
 * has to stop demanding the archived labels or it fails for a reason that is a
 * decision rather than a defect.
 *
 * Dropping them silently would shrink the gate's coverage, which is the failure
 * mode `NOT_CARRIED` exists to prevent. So they move out of the required set and
 * `APPROVED_NAV` moves in: the same number of labels, asserted just as strictly,
 * against the menu that actually ships. A label deleted from `site.ts` by
 * accident still fails this gate.
 */
const ARCHIVED_NAV_LABELS = [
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

/**
 * The menu that ships, top level and children, exactly as `src/content/site.ts`
 * declares it. Both surfaces render it, and `allText` below covers both.
 *
 * `GALLERY` is absent on purpose: Phase 2 moved it to the footer, where it is
 * asserted separately as `Gallery` — sentence case, because a footer link is not
 * a nav label.
 */
const APPROVED_NAV = [
  'DESTINATIONS',
  'Northern Tanzania',
  'Southern Tanzania',
  'Western Tanzania',
  'Coast & Islands',
  'EXPERIENCES',
  'The Great Migration',
  'Climbing Kilimanjaro',
  'Chimpanzee Trekking',
  'Walking Safaris',
  'Cultural Journeys',
  'Reef & Coast',
  'ITINERARIES',
  'TRAVEL WITH PURPOSE',
  'Save the Mountains',
  'ABOUT US',
  'Terra Tanganyika',
  'FAQs',
  'CONTACT',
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
        /* Superseded — see `ARCHIVED_NAV_LABELS`. The approved menu is asserted
           by its own check below instead. */
        break;
      default:
        break; // divider, image, image-carousel, social-icons carry no copy
    }
  }
  return out;
};

const main = async () => {
  /* The stale-server pre-flight, the `npx`/SIGTERM process-group dance and the
     wait-for-up loop all lived here. `output: "export"` retired the premise:
     there is no `next start` to outlive its signal, because the gate now serves
     the exported `out/` from this process. `lib/server.mjs` keeps the pre-flight
     and adds a staleness check on the export itself. */
  const server = await startStaticServer(PORT);

  const browser = await chromium.launch();
  try {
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

    /* Phase 2 relabelled the header CTA `Enquire` → `PLAN MY JOURNEY`. Reached
       by text because there is no test id in this build; a stale needle here
       would have found nothing, left `modalText` empty, and failed the popup-842
       check with a message about missing copy rather than a missing button. */
    await page.evaluate(() => {
      const btn = [...document.querySelectorAll('a,button')].find(
        (b) => b.textContent.trim() === 'PLAN MY JOURNEY',
      );
      btn?.click();
    });
    await page.waitForTimeout(400);
    const modalText = norm(await page.evaluate(textContentOf));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    const allText = `${pageSource} ${drawerText} ${modalText}`;

    /* The menu, and only the menu — see the retired-label check below.
       `drawerText` above is the whole document read while the drawer is open,
       which is right for the verbatim sweep and useless for this: it carries
       every word on the page. These two read the surfaces themselves. */
    const navText = norm(
      await page.evaluate(() => {
        const header = document.querySelector('header')?.textContent ?? '';
        const drawer = document.querySelector('[role="dialog"][aria-label="Site menu"]');
        return `${header} ${drawer?.textContent ?? ''}`;
      }),
    );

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

    /* ---------------------------------- 1b. the approved navigation renders */
    const navMissing = APPROVED_NAV.filter((label) => !allText.includes(norm(label)));
    check(
      `approved navigation — all ${APPROVED_NAV.length} labels render across the two surfaces`,
      navMissing.length === 0,
      navMissing.join(' | '),
    );
    /* The archived menu's four section labels are the ones that would come back
       if `site.ts` were reverted. Asserting their absence is what makes the
       supersession a fact rather than an assumption — a green run above proves
       the new labels arrived, not that the old ones left. `HOME`, `ABOUT US`,
       `Terra Tanganyika` and `GALLERY` are excluded: the first three survive the
       redesign and the fourth is now a footer link. */
    const RETIRED = ARCHIVED_NAV_LABELS.filter(
      (label) => !['HOME', 'ABOUT US', 'Terra Tanganyika', 'GALLERY'].includes(label),
    );
    /* Scoped to the two nav surfaces, not to the whole page.
       This ran against `allText` and went red on `ZANZIBAR` the moment the
       Phase 4 homepage landed — not because the archived menu came back, but
       because the manifesto's eyebrow reads "BEYOND SERENGETI AND ZANZIBAR" and
       a substring test cannot tell a nav label from a word inside a sentence.
       The subject was always the *menu*, so the search is the menu: the header's
       own text plus the drawer's. A retired label reappearing in either still
       fails, and editorial copy that happens to contain one of these words no
       longer does. */
    const resurrected = RETIRED.filter((label) => navText.includes(norm(label)));
    check(
      `approved navigation — none of the ${RETIRED.length} retired labels render in either nav surface`,
      resurrected.length === 0,
      resurrected.join(' | '),
    );
    check(
      'approved navigation — GALLERY left the menu for the footer',
      !allText.includes('GALLERY') && pageSource.includes('Gallery'),
      allText.includes('GALLERY') ? 'still in the menu' : 'not in the footer',
    );

    /* ------------------------------------------------ 2. section order */
    /**
     * The brief's order, by the string each section alone renders.
     *
     * Two of the moves in it are the brief's whole argument and are worth
     * naming: the trust strip is now **below** the reviews, where it
     * corroborates them instead of interrupting the hero, and Travel With
     * Purpose lands **after** the itineraries — desire first, purpose second, so
     * the responsibility material is not read as a third sales point.
     *
     * ⚠ **`why Terra` moved above `travel with purpose` in Phase 6.** The
     * approved rhythm makes the reasons a strip attached under the journeys, on
     * one budget with them, rather than a section of its own after the dark
     * band. Desire first, purpose second still holds — there is now a footnote
     * between them rather than after them.
     *
     * `verify-homepage-composition` checks the same sequence structurally, off
     * the `data-home-section` markers. This checks it by *copy*, which is the
     * thing a reader actually meets, and the two would not fail together: a
     * marker can be right while the section under it renders the wrong band.
     */
    const ORDER = [
      /* ⚠ **`Remarkable Safaris`, not `Tanzania. The Whole Book.`** Phase 7's
         guardrail froze the hero and said outright that a gate still expecting
         decision A's line should move to the approved copy rather than the hero
         changing. `verify-homepage-contract` moved in Phase 7; this pin was
         missed and has been failing since, which is the same "stale assertion
         stranded in a second gate" this file's own header warns about. Moved
         here, in Phase 8, under Phase 7's guardrail rather than under 8A. */
      ['hero', 'Remarkable Safaris'], // decision H, then decision A, then Phase 7's freeze
      /* The manifesto's dominant line, not a section heading — the editorial
         refinement's Phase 4 removed `ManifestoContent.heading` along with the
         six beats it introduced. `Tanzania is beyond.` is what the moment now
         renders largest, which is what this check is about: the order a reader
         meets, by copy. */
      ['manifesto', 'Tanzania is beyond.'],
      ['beyond the iconic', 'Two places, and then the rest of it'],
      /* Four again — decision X restored the coast on 2026-08-31, hours after
         decision V removed it. The number word and the tile count are one fact
         typed twice and no gate pairs them; this entry is the closest thing to a
         pairing, because it fails if the heading moves without the content. */
      ['destinations', 'Four Tanzanias, and they are not alike'],
      ['experiences', 'Three that ask more of you'],
      ['itineraries', 'Three ways to start'],
      ['why Terra', 'Three reasons, and none of them is the price'],
      ['travel with purpose', 'Save the Mountains.'],
      /* ⚠ `['reviews', 'Trip Advisor Reviews here']` was here. Removed in Phase 8
         and asserted absent in `ARCHIVED_SECTIONS` instead — decision AH. */
      ['trusted & recognised', 'Trusted & Recognised'],
      ['plan my journey', 'Tell us where you want to wake up'],
      ['footer', 'Get In Touch'],
    ];
    const positions = ORDER.map(([name, needle]) => [name, pageText.indexOf(needle)]);
    const absent = positions.filter(([, i]) => i < 0).map(([n]) => n);
    const ascending = positions.every(([, i], k) => k === 0 || i > positions[k - 1][1]);
    check(
      `section order — ${ORDER.length} sections in the brief's order`,
      absent.length === 0 && ascending,
      absent.length ? `absent: ${absent.join(', ')}` : ascending ? '' : 'out of order',
    );

    /* The superseded sections, asserted gone. See `ARCHIVED_SECTIONS`. */
    const resurrectedSections = ARCHIVED_SECTIONS.filter(([, , needle]) =>
      pageText.includes(needle),
    ).map(([name]) => name);
    check(
      `section order — none of the ${ARCHIVED_SECTIONS.length} superseded live-site sections render`,
      resurrectedSections.length === 0,
      resurrectedSections.join(', '),
    );

    /* The itinerary trim — now in one direction, because there is no kept half.
       See `ITINERARY_TRIMMED`. */
    const trimmedPresent = ITINERARY_TRIMMED.filter((t) => pageText.includes(t));
    check(
      `itineraries — none of the ${ITINERARY_TRIMMED.length} superseded itinerary titles render`,
      trimmedPresent.length === 0,
      trimmedPresent.map((t) => `still here: ${t}`).join(' | '),
    );
    /* `pageSource`, not `pageText`. `pageText` is `innerText`, which applies
       `text-transform`, and buttons in this build are uppercased in CSS — so the
       reader sees "ALL ITINERARIES" and a check on the content's own casing
       fails against a page that is perfectly correct. Every other button pin in
       this file reads `textContent` for the same reason.

       The label lost its verb in Phase 6 — `View all itineraries` became
       `All itineraries`, a `text-arrow` beside the heading rather than a filled
       pill under the gallery. The property under test is that the moment still
       hands the reader on to the complete set, so the pin follows the label. */
    check(
      'itineraries — the moment carries a route to the complete set',
      pageSource.includes('All itineraries'),
    );

    /* ------------------------------------------------ 3. decision A */
    /* Decision A switched the live site's hidden plan CTA back on; **decision N
       then replaced it**. `planJourney` carries the closing band now, and its
       button is `PLAN MY JOURNEY` — the same three words as the header's CTA, so
       the page has one verb for one action. The old band's copy is asserted gone
       in `ARCHIVED_SECTIONS`; this asserts the new one arrived, which a check on
       absence alone would not. */
    check(
      'decisions A + N — the closing band is `planJourney`, with the header\'s verb',
      pageSource.includes('Tell us where you want to wake up') &&
        /* ⚠ **The supporting copy changed in Phase 8, to the plan's own approved
           line.** The shipped sentence was "No catalogue, no packages, no fixed
           departures…" — three negations about how Terra differs from other
           operators, which is a positioning claim and is what 8C's gate ("it
           must not feel like another advertisement") rules out of this moment.
           The pin follows the copy; the property under test is unchanged. */
        pageSource.includes('On the Serengeti plains? Beneath Kilimanjaro?') &&
        (pageSource.match(/PLAN MY JOURNEY/g) ?? []).length >= 2,
      `${(pageSource.match(/PLAN MY JOURNEY/g) ?? []).length} occurrences of the label`,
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
    /* Decision F's homepage fix was that "Expert Local Guides" rendered twice in
       the welcome block and should render once. The welcome block is gone
       (`ARCHIVED_SECTIONS`), so the string is now correctly absent from this
       page — but the *defect* it guarded against still exists in the extraction
       and the same copy still ships on `/terra-tanganyika/`, where
       `verify-phase9` holds it. Asserting zero here keeps the pin honest: it
       fails if the welcome block comes back, rather than being deleted and
       leaving nothing behind. */
    const guideCount = (pageSource.match(/Expert Local Guides/g) ?? []).length;
    check(
      'decision F — "Expert Local Guides" left the homepage with the welcome block',
      guideCount === 0,
      `${guideCount} occurrences`,
    );

    const newsletterResidue = await page.evaluate(() => ({
      sections: document.querySelectorAll('[data-home-section="newsletter"]').length,
      forms: document.querySelectorAll('main form').length,
      copy: /newsletter|subscribe/i.test(document.querySelector('main')?.innerText ?? ''),
    }));
    check(
      'Phase 8 — the homepage renders no newsletter section, form, or copy',
      newsletterResidue.sections === 0 &&
        newsletterResidue.forms === 0 &&
        newsletterResidue.copy === false,
      JSON.stringify(newsletterResidue),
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

    /* ⚠ **Three on the page, and the fourth moved rather than being rewritten.**
       `Our Most selling Safaris Itineraries` was decision F's fourth carried
       defect. Phase 6 of the editorial refinement rebuilt that moment around a
       different content source, so the heading is no longer rendered — but
       decision F is about *silent rewriting*, and the string is still there, on
       the untouched `itineraries` export that the extraction produced.

       So the check splits rather than shrinking: three still render, and the
       fourth is asserted to survive **in the content layer**, which is a
       stronger statement than the page check was. Editing that string in
       `home.ts` still fails this gate. */
    /* ⚠ **All three of those rendered defects lived in the reviews section, and
       Phase 8 deleted it — so this check inverts.**

       The inversion is the delicate part, because "the copy is gone" is exactly
       what decision F exists to catch. The distinction that keeps the gate
       meaningful is between a **removal** and a **rewrite**: decision F forbids
       quietly replacing the user's wording with better wording, and 8A's omit
       branch removes the whole moment under a named source gate instead. So the
       check asserts both halves — the strings do not render, *and* they are not
       in the content layer either, which is what tells a deletion apart from a
       section that survived with its typos tidied up.

       A restored section reading "What They Say About Us" over a polished quote
       fails the second clause of the check above it (`ARCHIVED_SECTIONS` still
       pins `Trip Advisor Reviews here` absent) and fails 8A's source gate in
       `verify-homepage-journey`. That is three checks standing where one stood,
       which is the trade this deletion is worth. Decision AH. */
    const removedWithTheSection = [
      'WHAT THE SAY ABVOUT US',
      'Trip Advisor Reviews here',
      'Turpis id pellentesque',
    ];
    const homeSourceForF = readFileSync('src/content/home.ts', 'utf8');
    const survivors = removedWithTheSection.filter(
      (s) => pageSource.includes(s) || homeSourceForF.includes(`'${s}`),
    );
    check(
      `decision F — the ${removedWithTheSection.length} reviews defects were removed with their section, not rewritten in place`,
      survivors.length === 0,
      survivors.length ? `still present: ${survivors.join(' | ')}` : 'section and copy both gone',
    );
    /* The fourth, in the content layer. `home.ts` is read as text rather than
       imported because this gate is plain Node — the same reason
       `verify-homepage-journey` parses `HOMEPAGE_COPY_BUDGET` with a regex. */
    const homeSource = readFileSync('src/content/home.ts', 'utf8');
    check(
      'decision F — the itineraries heading survives in the content layer',
      homeSource.includes('Our Most selling Safaris Itineraries'),
      homeSource.includes('Our Most selling Safaris Itineraries') ? '' : 'rewritten or deleted',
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
     * Many images are `loading="lazy"` and sit below the fold. At `networkidle`
     * on a fresh load they may not have started, so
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
     * left `scrollY` at 2686, thousands of pixels short of the page end. The
     * last lazy image was never brought within range. Sweeps jump; they do not
     * glide.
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
     * The content layer restates dimensions and alt text rather than importing
     * the research tree, so this is what stops that copy drifting.
     *
     * Parsed into fields and compared for **equality**, not with `includes`.
     * The first version of this check asked whether the manifest's alt appeared
     * anywhere in the file, which passes when the module holds the manifest
     * string plus a trailing clause someone invented — and one of them did:
     * `from-serengeti.jpg` had gained "…breaking through cloud *behind*".
     * A substring test cannot see an addition, only a deletion.
     *
     * ⚠ **Read both modules, and pin the union.** Until Phase 12 this parsed
     * `home.ts` alone and passed on `declared.size > 0`. That guard says
     * "something was found", which is not the same claim as "everything is
     * still covered": moving the logo out to `site.ts` would have left this
     * green while it measured one fewer image. So the sources are pinned to an explicit list. A future move
     * changes which file an entry is found in and this check keeps passing; a
     * *deletion* changes the union and it fails. Negative-tested by removing an
     * entry, not by re-running it green.
     */
    const drift0 = [];
    const ENTRY =
      /src:\s*(['"])(?<src>(?:\\.|(?!\1).)*)\1,\s*alt:\s*(['"])(?<alt>(?:\\.|(?!\3).)*)\3,\s*width:\s*(?<width>\d+),\s*height:\s*(?<height>\d+),/g;
    const unquote = (s) => s.replace(/\\(['"\\])/g, '$1');
    const declared = new Map();
    const declaredIn = new Map();
    for (const file of ['src/content/home.ts', 'src/content/site.ts']) {
      for (const m of readFileSync(file, 'utf8').matchAll(ENTRY)) {
        const { src, alt, width, height } = m.groups;
        const key = unquote(src);
        if (declared.has(key)) {
          drift0.push(`${key}: declared twice — ${declaredIn.get(key)} and ${file}`);
          continue;
        }
        declaredIn.set(key, file);
        declared.set(key, {
          alt: unquote(alt),
          width: Number(width),
          height: Number(height),
        });
      }
    }

    /**
     * Every image the homepage's content layer declares, across both modules.
     * Hand-written, so shrinking the set is an edit to this list rather than a
     * quieter gate. `terra-logo.png` is deliberately absent: it is the Phase 2
     * master artwork addition, in the manifest and in `public/assets/` but not
     * referenced by any content module (open decision D).
     */
    const EXPECTED_SRCS = [
      '/assets/terra-logo-web.png',
      '/assets/from-serengeti.jpg',
      '/assets/kilimanjaro.jpg',
      '/assets/mkomazi-rhino-2.jpg',
      '/assets/wildbeest-serengeti.jpg',
      '/assets/logo-tanapa.png',
      '/assets/logo-tato.png',
      '/assets/logo-ttb.png',
      '/assets/image-65.jpg',
      '/assets/chair.jpg',
      '/assets/elephants-at-tarangire.jpg',
      '/assets/image-69.jpg',
      '/assets/mafia-5.jpg',
      '/assets/umbwe-1.jpg',
      '/assets/rongai-1.jpg',
      '/assets/zanzibar-3.jpg',
      '/assets/zebra-at-mikumi.jpg',
      '/assets/maasai-2-at-ngorongoro.jpg',
      '/assets/hipo-at-mahale.jpg',

      /* The editorial refinement's hero. Katavi replaced the four-slide
         cross-fade with one photograph, so this is the only source the hero
         declares — and the four it used to cycle are all still listed above,
         earning their place in other sections rather than in the hero. */
      '/assets/katavi.jpg',

      /* The fourth archive-route file, placed in Phase 6 on the Lemosho journey
         card. It has been on disk and in the manifest since Phase 4 and was the
         last of the intake with no section behind it. */
      '/assets/kilimanjaro-forest.jpg',

      /* Phase 7's Travel With Purpose photograph — the last archive-route file
         with no section behind it, and the swap that frees `kilimanjaro.jpg`.
         That file stays declared and stays pinned above: it is on disk, in the
         manifest and available, which is the state `katavi.jpg` was in for two
         phases before the hero placed it. */
      '/assets/kilimanjaro-ascent.jpg',

      /* Phase 4's intake, and the point at which this check got its teeth back.
         Six of these were declared in `src/content/pending-assets.ts` — a module
         written so `home.ts` could name a photograph before the file existed
         without failing the manifest cross-check below. This gate does not scan
         that module, so while it existed the four archive photographs were
         landing on disk and being referenced by the homepage while escaping the
         check entirely. Both intake routes have run, the module is deleted, and
         all six are ordinary `home.ts` literals again. */
      '/assets/lion-at-ruaha.jpg',
      '/assets/mafia-8.jpg',
      '/assets/flamingos-at-lake-natron.jpg',
      '/assets/chimpanzee-at-mahale.jpg',
      '/assets/udzungwa.jpg',
      '/assets/lake-tanganyika.jpg',
    ];

    /* `magazine.jpg` and `girrafe-at-tarangire.jpg` left this list with the
       sections that used them — the welcome block and the signature mosaic. Both
       files stay in `public/assets/` and in the manifest: `magazine.jpg` is
       declared by `save-the-mountains.ts`, and both are rendered and decoded by
       `/foundation`'s gallery, which `verify-phase2` drives off the manifest
       rather than off this module. `katavi.jpg` is in the same position — it
       landed with the intake and no homepage section places it yet. */
    const unpinnedMissing = EXPECTED_SRCS.filter((s) => !declared.has(s));
    const unpinnedExtra = [...declared.keys()].filter((s) => !EXPECTED_SRCS.includes(s));
    check(
      `images — the content layer declares all ${EXPECTED_SRCS.length} pinned sources`,
      unpinnedMissing.length === 0 && unpinnedExtra.length === 0 && drift0.length === 0,
      [
        unpinnedMissing.length ? `missing: ${unpinnedMissing.join(', ')}` : '',
        unpinnedExtra.length ? `unpinned: ${unpinnedExtra.join(', ')}` : '',
        ...drift0,
      ].filter(Boolean).join(' | '),
    );

    /* The chrome image Phase 12 relocated. Named rather than counted, so "the
       move happened and nothing was lost" is a claim this gate makes about the
       files it now reads. */
    check(
      'images — the chrome logo is declared in site.ts, not home.ts',
      declaredIn.get('/assets/terra-logo-web.png') === 'src/content/site.ts',
      `logo: ${declaredIn.get('/assets/terra-logo-web.png')}`,
    );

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
      `images — ${declared.size} declared entries match the Phase 2 manifest exactly`,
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
    await server.close();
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
