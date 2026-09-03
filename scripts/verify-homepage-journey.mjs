#!/usr/bin/env node
/**
 * The homepage journey gate.
 *
 * `verify-homepage-composition.mjs` already asserts the *order* of the twelve
 * `data-home-section` moments and a handful of per-section facts. This gate
 * asserts the thing the order cannot express: that each moment is the **shape**
 * the approved rhythm assigns it — cinematic, editorial or gallery — at the
 * height, photograph count and copy length that shape is budgeted for.
 *
 * ## Why a second gate rather than more checks in the first one
 *
 * The composition gate is written against the sequence as it stood when the
 * editorial homepage first shipped, and six of its checks are currently the
 * only thing pinning that sequence in place while Phases 5–7 rebuild the
 * components underneath it. Adding rhythm assertions there would mean the same
 * file both describes the page being replaced and the page replacing it, and a
 * failure would not say which. This one is additive and grows a phase at a
 * time: each phase lands its own moment's assertions here, and Phase 8 adds the
 * whole-page length and palette-share checks that only make sense once every
 * moment is built.
 *
 * **Phase 4 populates moments 2 and 3; Phase 5 adds moment 4.** Everything else
 * is deliberately absent rather than stubbed — a check that trivially passes is
 * worse than no check, because it reads as coverage.
 *
 * ## The budgets are read, not restated
 *
 * `HOMEPAGE_COPY_BUDGET` lives in `src/types/content.ts` and the literals are
 * parsed out of that source at run time. Decision R: the gate must fail as a
 * *diff* when a budget is raised to fit copy that overran it, which it cannot do
 * if the number is typed here as well. If the parse fails the gate fails — a
 * missing budget is not a passing budget.
 */
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3203;
const BASE = `http://127.0.0.1:${PORT}`;
/** The shipping page first: a failure there is a defect, not scaffolding drift. */
const ROUTES = [
  ['/', 'homepage'],
  ['/components/homepage', 'staged homepage'],
];

/**
 * The desktop measuring viewport. 900 tall because the height budgets in the
 * plan are expressed in viewport heights and 1440x900 is the width/height pair
 * every earlier measurement in this plan used — findings §15's 17.88vh baseline
 * is at this exact size, so a number produced here is comparable to it.
 */
const DESKTOP = { width: 1440, height: 900 };

/**
 * The chapters, in composition order — the ids the gallery renders as
 * `data-chapter`, and the order a keyboard must reach them in.
 *
 * **Four, and it went to three and back on 2026-08-31.** The coast was removed
 * (decision V) and restored the same day (decision X). The count is named once
 * here rather than spelled across a dozen assertions, because the last time a
 * section's item count changed under this suite the stale literals were what
 * turned a rewrite into ten stranded checks (findings §32) — and a count that
 * has now moved twice in one day is the strongest possible argument for that.
 *
 * ⚠ The assertion *messages* below still spell the number in words, and they are
 * built from `CHAPTERS.length` where they can be. Where a word survives in a
 * label it is cosmetic; the number in the condition is always this array's.
 */
const CHAPTERS = ['north', 'south', 'west', 'coast'];
/** `three` / `four` for the message strings, from the same array. */
const CHAPTER_WORD = ['zero', 'one', 'two', 'three', 'four', 'five'][CHAPTERS.length] ?? String(CHAPTERS.length);

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

/**
 * Pull one numeric field out of the `HOMEPAGE_COPY_BUDGET` object literal.
 *
 * A regex over the source rather than an import, because this file is plain
 * Node and `src/types/content.ts` is TypeScript; adding a transpile step to a
 * gate would make the gate depend on the build it is supposed to be independent
 * of. The shape it matches is narrow on purpose — `key: 123,` inside the
 * literal — so a refactor that moves the budgets somewhere else fails loudly
 * here instead of silently reading a stale copy.
 */
const readBudget = (source, key) => {
  const block = source.match(/export const HOMEPAGE_COPY_BUDGET = \{([\s\S]*?)\n\} as const;/);
  if (!block) throw new Error('HOMEPAGE_COPY_BUDGET not found in src/types/content.ts');
  const hit = block[1].match(new RegExp(`(?:^|\\n)\\s*${key}:\\s*(\\d+)\\s*,`));
  if (!hit) throw new Error(`HOMEPAGE_COPY_BUDGET.${key} not found`);
  return Number(hit[1]);
};

/**
 * Whitespace-separated runs of the visible text, excluding link/button labels.
 *
 * ⚠ **The space after every element is not cosmetic.** `textContent` concatenates
 * without regard to element boundaries, and the manifesto's examples are
 * adjacent inline `<li>`s with their separator drawn by a `::before` — which
 * `textContent` does not see either. Read naively, `…in snow` and `Lake Natron…`
 * come back as one token `snowLake`, and the count is short by five on a
 * six-item run. Inserting a text node after every element in the clone makes the
 * boundary explicit before the split.
 */
const PROSE_WORDS = `(root) => {
  const clone = root.cloneNode(true);
  for (const el of clone.querySelectorAll('a, button')) el.remove();
  for (const el of [...clone.querySelectorAll('*')]) el.after(document.createTextNode(' '));
  const text = clone.textContent.replace(/\\s+/g, ' ').trim();
  return text ? text.split(' ').length : 0;
}`;

/**
 * Tab into the first focusable element inside `selector` and report what the
 * browser armed.
 *
 * Tabbed rather than `.focus()`, and starting from the last focusable *before*
 * the scope, for the reason the chapter walk gives: `:focus-visible` is a
 * keyboard state, a scripted focus does not reliably arm it, and starting one
 * element earlier proves tab order reaches the moment at the same time.
 *
 * Returns `null` when the scope is missing or is first in the tab order — both
 * are failures, and the caller says which.
 */
const tabInto = async (page, selector) => {
  const armed = await page.evaluate((sel) => {
    const scope = document.querySelector(sel);
    if (!scope) return false;
    const focusable = [
      ...document.querySelectorAll('a[href], button, input, select, textarea, [tabindex]'),
    ].filter((el) => el.getClientRects().length > 0);
    const first = focusable.findIndex((el) => scope.contains(el));
    if (first <= 0) return false;
    focusable[first - 1].focus();
    return true;
  }, selector);
  if (!armed) return null;
  await page.keyboard.press('Tab');
  return page.evaluate((sel) => {
    const el = document.activeElement;
    if (!el || el === document.body) return null;
    const style = getComputedStyle(el);
    return {
      inScope: Boolean(document.querySelector(sel)?.contains(el)),
      label: (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 40),
      focusVisible: el.matches(':focus-visible'),
      outline: parseFloat(style.outlineWidth) || 0,
      ring: style.boxShadow !== 'none',
    };
  }, selector);
};

const main = async () => {
  const contentSource = await readFile('src/types/content.ts', 'utf8');
  const BUDGET = {
    manifesto: readBudget(contentSource, 'manifesto'),
    editorialIntro: readBudget(contentSource, 'editorialIntro'),
    chapterOverlay: readBudget(contentSource, 'chapterOverlay'),
    experienceBody: readBudget(contentSource, 'experienceBody'),
    journeyBody: readBudget(contentSource, 'journeyBody'),
    purpose: readBudget(contentSource, 'purpose'),
    close: readBudget(contentSource, 'close'),
  };
  console.log(
    `budgets read from src/types/content.ts — manifesto ${BUDGET.manifesto}w, ` +
      `editorialIntro ${BUDGET.editorialIntro}w, chapterOverlay ${BUDGET.chapterOverlay}w, ` +
      `experienceBody ${BUDGET.experienceBody}w, journeyBody ${BUDGET.journeyBody}w, ` +
      `purpose ${BUDGET.purpose}w, close ${BUDGET.close}w\n`,
  );

  const server = await startStaticServer(PORT);
  const browser = await chromium.launch();
  try {
    for (const [route, label] of ROUTES) {
      const shipping = route === '/';
      const page = await browser.newPage({ viewport: DESKTOP });
      const response = await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      check(`${label} route resolves`, response?.status() === 200, `HTTP ${response?.status() ?? '?'}`);

      const desktop = await page.evaluate(
        ({ prose }) => {
          const words = new Function(`return ${prose}`)();
          /* The element-boundary rule from `PROSE_WORDS`, on its own: the chapter
             overlays need the boundaries but not the link stripping. */
          const boundedText = (root) => {
            const clone = root.cloneNode(true);
            for (const el of [...clone.querySelectorAll('*')])
              el.after(document.createTextNode(' '));
            return clone.textContent.replace(/\s+/g, ' ').trim();
          };
          const moment = (name) => document.querySelector(`[data-home-section="${name}"]`);
          const manifesto = moment('manifesto');
          const beyond = moment('beyond-iconic');
          const chapters = moment('destinations');
          const experiences = moment('experiences');
          const journeys = moment('itineraries');
          const reasons = moment('reasons');
          const purpose = moment('travel-purpose');
          /* ⚠ **`reviews` is still looked up and is expected to be `null`.**
             Phase 8 deleted the traveller-proof section (decision AH: 8A's gate
             is that nothing presented as a traveller quotation may ship without
             an approved source, and an exhaustive search of six approved sources
             found none). The lookup stays so the gate can assert the absence
             rather than merely stop mentioning it — a check that was deleted and
             a check that passes look identical in a summary line. */
          const reviews = moment('reviews');
          const trust = moment('trust');
          const plan = moment('plan');
          /* Moments 8 and 9: the recognition strip, then Plan My Journey closes
             the page. Measured together because the failure this phase exists to
             remove is a tail of short bands each defensible alone. */
          const closeMoments = [trust, plan];

          /* A CTA is "filled" if it paints a ground. The one-gold-CTA rule is
             about fills, not about labels: `text-arrow` carries `currentColor`
             and no background at all, so a transparent computed
             `backgroundColor` is exactly the property under test. Reading the
             class list instead would pass any hand-rolled gold pill that never
             went through `Button`. */
          const filledCtas = (root) =>
            [...(root?.querySelectorAll('a[href], button') ?? [])].filter((el) => {
              /* ⚠ **A photograph you can click is not a call to action.** Added
                 when the page-wide sweep below reported `destinations:4`: every
                 chapter tile is an anchor over `bg-ink`, which the ground test
                 reads as a filled button. The rule this measures is about
                 *pills* — one gold fill per moment, secondary actions as text
                 links — and a tile is the moment itself.

                 Structural, not a class name: a CTA never contains a
                 photograph and a gallery tile always does, which is the same
                 kind of test as the ground check beside it and survives a
                 restyle the way a class list would not. */
              if (el.querySelector('img')) return false;
              const bg = getComputedStyle(el).backgroundColor;
              const alpha = bg.startsWith('rgba') ? Number(bg.split(',')[3]) : 1;
              return bg !== 'transparent' && alpha > 0.01;
            }).length;

          const height = (el) => (el ? Math.round(el.getBoundingClientRect().height) : null);
          const sectionEls = [...document.querySelectorAll('main > [data-home-section]')];
          const sections = sectionEls.map((el) => el.getAttribute('data-home-section'));

          /**
           * The flat ground a moment paints, as a relative luminance.
           *
           * ⚠ **It walks up from the `section`, not from the marker.** Every
           * `data-home-section` is a positioning wrapper with no background of
           * its own, so reading the marker directly resolves *every* moment to
           * the body's paper and the check below would report zero dark bands on
           * a page made entirely of them.
           *
           * The same walk is what keeps the hero out of the dark set, correctly:
           * its section paints nothing and the photograph is an `img`, not a
           * background, so it resolves to paper. The palette table counts the
           * hero as full-bleed photography and Travel With Purpose as the dark
           * cinematic band, and those are two different rows with two different
           * budgets — this is the property that separates them.
           */
          const SRGB = (v) => {
            const c = v / 255;
            return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
          };
          const relLum = ([r, g, b]) => 0.2126 * SRGB(r) + 0.7152 * SRGB(g) + 0.0722 * SRGB(b);
          const groundOf = (root) => {
            const start = root?.querySelector('section') ?? root;
            for (let node = start; node; node = node.parentElement) {
              const parts = (getComputedStyle(node).backgroundColor.match(/[\d.]+/g) ?? []).map(Number);
              if (parts.length < 3) continue;
              if ((parts.length > 3 ? parts[3] : 1) <= 0.01) continue;
              return {
                colour: getComputedStyle(node).backgroundColor,
                lum: Math.round(relLum(parts) * 1000) / 1000,
              };
            }
            return null;
          };

          /* Rendered width of the largest image in a moment. The optional
             reference frame lets Phase 10 assert Beyond's 60/40 composition
             inside the shared body container; other moments retain their
             viewport-relative checks. `getBoundingClientRect` and not the
             `width` attribute: the attribute is the intrinsic file size. */
          const widestImageShare = (root, reference = null) => {
            const imgs = [...(root?.querySelectorAll('img') ?? [])];
            if (!imgs.length) return null;
            const widest = Math.max(...imgs.map((el) => el.getBoundingClientRect().width));
            const referenceWidth = reference?.getBoundingClientRect().width ?? window.innerWidth;
            return Math.round((widest / referenceWidth) * 1000) / 1000;
          };

          return {
            sections,
            manifestoPresent: Boolean(manifesto),
            beyondPresent: Boolean(beyond),
            /* Independence is containment, not adjacency: the failure this
               guards against is Beyond the Iconic being absorbed into the
               manifesto screen, which would show up as one nested inside the
               other while both attributes still existed. */
            nested: Boolean(
              manifesto && beyond && (manifesto.contains(beyond) || beyond.contains(manifesto)),
            ),
            manifestoHeight: manifesto ? Math.round(manifesto.getBoundingClientRect().height) : null,
            manifestoImages: manifesto ? manifesto.querySelectorAll('img').length : null,
            manifestoBeats: document.querySelectorAll('[data-manifesto-beat]').length,
            manifestoWords: manifesto ? words(manifesto) : null,
            manifestoGround: manifesto
              ? getComputedStyle(manifesto.firstElementChild ?? manifesto).backgroundColor
              : null,
            beyondImages: beyond ? beyond.querySelectorAll('img').length : null,
            beyondImageShare: widestImageShare(
              beyond,
              beyond?.querySelector('section')?.firstElementChild,
            ),
            beyondWords: beyond ? words(beyond) : null,

            /* ---- moment 4: the chapter gallery --------------------------- */
            chapterGalleries: chapters
              ? chapters.querySelectorAll('[data-chapter-gallery]').length
              : null,
            chapterHeight: chapters ? Math.round(chapters.getBoundingClientRect().height) : null,
            chapterImages: chapters ? chapters.querySelectorAll('img').length : null,
            chapterTiles: [...(chapters?.querySelectorAll('[data-chapter]') ?? [])].map((el) => {
              const box = el.getBoundingClientRect();
              return {
                id: el.getAttribute('data-chapter'),
                width: Math.round(box.width),
                height: Math.round(box.height),
                area: Math.round(box.width * box.height),
                links: el.querySelectorAll('a[href]').length,
                images: el.querySelectorAll('img').length,
                /* **Not `words()`.** That helper strips `a` and `button` before
                   counting, because everywhere else on this page a link is a CTA
                   whose label is governed by the one-gold-CTA rule rather than by
                   prose length. Here the link *is* the tile: `CHAPTER 01` and
                   `The North` are the whole of the content, so stripping links
                   would measure every tile at zero words and the overlay budget
                   would be unfalsifiable.

                   ⚠ It does keep the *other* half of that helper — the text node
                   inserted after every element — and this gate is why the warning
                   there is worth repeating. `textContent` runs the label and the
                   name together across the element boundary, so a first pass read
                   `CHAPTER 01The North`: three words against a five-word budget
                   instead of four, and a `CHAPTER\s+01\b` match that could never
                   fire because `1` and `T` are both word characters. An overlay
                   budget under-counting by one per tile is a budget of six. */
                words: (() => {
                  const text = boundedText(el);
                  return text ? text.split(' ').length : 0;
                })(),
                text: boundedText(el),
              };
            }),

            /* ---- moment 5: three experience stories --------------------- */
            experienceSequences: experiences
              ? experiences.querySelectorAll('[data-experience-sequence]').length
              : null,
            experienceHeight: height(experiences),
            experienceImages: experiences ? experiences.querySelectorAll('img').length : null,
            experienceTails: experiences
              ? experiences.querySelectorAll('[data-experience-tail]').length
              : null,
            experienceStories: [...(experiences?.querySelectorAll('[data-experience]') ?? [])].map(
              (el) => {
                const box = el.getBoundingClientRect();
                const img = el.querySelector('img');
                const imgBox = img?.getBoundingClientRect() ?? null;
                const body = el.querySelector('[data-experience-body]');
                return {
                  id: el.getAttribute('data-experience'),
                  images: el.querySelectorAll('img').length,
                  imageShare: imgBox
                    ? Math.round((imgBox.width / window.innerWidth) * 1000) / 1000
                    : null,
                  /* Which half of its own row the photograph sits in. Compared
                     between consecutive stories, this is what "alternating"
                     means; compared against nothing it would be a fact about
                     one story. */
                  imageSide: imgBox
                    ? imgBox.left + imgBox.width / 2 < box.left + box.width / 2
                      ? 'left'
                      : 'right'
                    : null,
                  locations: el.querySelectorAll('[data-experience-location]').length,
                  bodies: el.querySelectorAll('[data-experience-body]').length,
                  words: body ? words(body) : null,
                  filled: filledCtas(el),
                };
              },
            ),

            /* ---- moment 6: three journeys ------------------------------- */
            journeyGalleries: journeys
              ? journeys.querySelectorAll('[data-journey-gallery]').length
              : null,
            journeyHeight: height(journeys),
            journeyImages: journeys ? journeys.querySelectorAll('img').length : null,
            journeyFilled: filledCtas(journeys),
            /* Decision Z, as a string search over everything the moment renders.
               A price can arrive as `$1,760`, `From $950` or `USD 950`, so the
               test is for the currency rather than for one phrasing. */
            journeyText: journeys ? boundedText(journeys) : null,
            journeyCards: [...(journeys?.querySelectorAll('[data-journey]') ?? [])].map((el) => {
              const img = el.querySelector('img');
              const imgBox = img?.getBoundingClientRect() ?? null;
              const cardBox = el.getBoundingClientRect();
              const row = journeys?.querySelector('[data-journey-gallery]');
              const rowWidth = row?.getBoundingClientRect().width ?? 0;
              const body = el.querySelector('[data-journey-body]');
              return {
                id: el.getAttribute('data-journey'),
                images: el.querySelectorAll('img').length,
                cardWidth: Math.round(cardBox.width),
                imageWidth: imgBox ? Math.round(imgBox.width) : null,
                /* 1px of tolerance for sub-pixel layout, not for an inset. */
                imageSpansCard: Boolean(imgBox) && Math.abs(imgBox.width - cardBox.width) <= 1,
                rowShare: rowWidth
                  ? Math.round((cardBox.width / rowWidth) * 1000) / 1000
                  : null,
                imageShare: imgBox
                  ? Math.round((imgBox.width / window.innerWidth) * 1000) / 1000
                  : null,
                durations: el.querySelectorAll('[data-journey-duration]').length,
                regions: el.querySelectorAll('[data-journey-regions]').length,
                bodies: el.querySelectorAll('[data-journey-body]').length,
                words: body ? words(body) : null,
                links: el.querySelectorAll('a[href]').length,
              };
            }),
            reasonsHeight: height(reasons),

            /* ---- moment 7: Travel With Purpose --------------------------- */
            purposeHeight: height(purpose),
            purposeImages: purpose ? purpose.querySelectorAll('img').length : null,
            purposeImageShare: widestImageShare(purpose),
            /* The pixel-probe marker `verify-contrast` measures this copy by.
               Its presence is the claim "this copy sits over a photograph"; the
               contrast gate is what holds that claim to the 9.22 floor. */
            purposeOverMedia: purpose ? purpose.querySelectorAll('[data-over-media]').length : null,
            purposeHeadings: purpose ? purpose.querySelectorAll('h2').length : null,
            purposeActions: purpose ? purpose.querySelectorAll('a[href], button').length : null,
            purposeFilled: filledCtas(purpose),
            purposeWords: purpose ? words(purpose) : null,
            purposeText: purpose ? boundedText(purpose) : null,

            /* ---- the ground every moment paints -------------------------- */
            grounds: sectionEls.map((el) => ({
              name: el.getAttribute('data-home-section'),
              ...(groundOf(el) ?? { colour: 'none', lum: null }),
            })),
            /* The one-gold-CTA rule as a page-wide sweep rather than as one more
               per-moment check. Stated once, it fails wherever it is broken. */
            filledByMoment: sectionEls.map((el) => ({
              name: el.getAttribute('data-home-section'),
              filled: filledCtas(el),
            })),

            /* ---- moments 8 and 9: the compact close ---------------------- */
            /* ⚠ **Photographs, not `img` elements**, and the difference is the
               three accreditation logos. The recognition strip *is* three
               images; the budget it answers to counts photographs, and lists
               reviews / recognition / plan at zero of them.

               A JPEG is the test because in this repository it is the honest
               one: every photograph in the 14-image budget is a `.jpg` and every
               mark and logo is a `.png`, which `verify-homepage-assets` already
               relies on when it asserts each intake file "is a JPEG". A
               photograph re-saved as a PNG would escape this and fail there. */
            closePhotographs: closeMoments.reduce(
              (total, el) =>
                total +
                (el
                  ? [...el.querySelectorAll('img')].filter((img) =>
                      /\.jpe?g(\?|$)/i.test(img.currentSrc || img.src),
                    ).length
                  : 0),
              0,
            ),
            closeWords: closeMoments.every(Boolean)
              ? closeMoments.reduce((total, el) => total + words(el), 0)
              : null,
            reviewsPresent: reviews !== null,
            /* ⚠ **The whole document, not the close.** 8A's rule is about what
               the page presents as a traveller quotation, and a `blockquote`
               that moved to another section would satisfy a check scoped to the
               close while breaking the rule. Zero anywhere on the homepage. */
            blockquotesOnPage: document.querySelectorAll('main blockquote').length,
            trustHeight: height(trust),
            planHeight: height(plan),
            /* One h2 per moment. The recognition strip carries a `p` label
               rather than a heading (8B asks for one quiet label), so moment 8's
               only h2 would be a regression — and with the reviews section gone
               there is no longer a heading level for it to skip. */
            moment8Headings: trust ? trust.querySelectorAll('h2').length : 0,
            moment9Headings: plan ? plan.querySelectorAll('h2').length : 0,
            moment9Filled: filledCtas(plan),

            viewport: window.innerHeight,
          };
        },
        { prose: PROSE_WORDS },
      );

      /* ---- moments 2 and 3 exist and are independent ------------------- */

      check(
        `${label} — manifesto and Beyond the Iconic are both present`,
        desktop.manifestoPresent && desktop.beyondPresent,
        `manifesto ${desktop.manifestoPresent}, beyond-iconic ${desktop.beyondPresent}`,
      );
      check(
        `${label} — they are two independent moments, neither nested in the other`,
        desktop.manifestoPresent && desktop.beyondPresent && !desktop.nested,
        desktop.nested ? 'one contains the other' : 'independent',
      );
      check(
        `${label} — Beyond the Iconic directly follows the manifesto`,
        desktop.sections.indexOf('beyond-iconic') === desktop.sections.indexOf('manifesto') + 1,
        desktop.sections.slice(0, 4).join(' → '),
      );

      /* ---- moment 2: the compact cinematic manifesto ------------------- */

      const budgetPx = Math.round(1.5 * desktop.viewport);
      check(
        `${label} — manifesto is at most 1.5vh on desktop`,
        desktop.manifestoHeight !== null && desktop.manifestoHeight <= budgetPx,
        `${desktop.manifestoHeight}px of ${budgetPx}px (${
          desktop.manifestoHeight === null
            ? '?'
            : (desktop.manifestoHeight / desktop.viewport).toFixed(2)
        }vh)`,
      );
      check(
        `${label} — manifesto uses exactly one photograph`,
        desktop.manifestoImages === 1,
        `${desktop.manifestoImages} images`,
      );
      check(
        `${label} — the six repeated text/photo beats are gone`,
        desktop.manifestoBeats === 0,
        `${desktop.manifestoBeats} beats`,
      );
      /* Budgets are asserted on the shipping page only.
         `src/app/components/fixtures.ts` exists to hand each section copy longer
         than it ships with, so the staged route is where clipping and wrapping
         are caught — measuring a deliberately over-long fixture against the
         shipping budget would only ever report that the fixture is doing its
         job. Everything structural and geometric above and below runs on both. */
      if (shipping) {
        check(
          `${label} — manifesto copy is within its ${BUDGET.manifesto}-word budget`,
          desktop.manifestoWords !== null && desktop.manifestoWords <= BUDGET.manifesto,
          `${desktop.manifestoWords} words`,
        );
      } else {
        console.log(`  --   ${label} — copy budgets not asserted (long-copy fixtures)`);
      }

      /* ---- moment 3: the 60/40 shared-container editorial --------------- */

      check(
        `${label} — Beyond the Iconic uses exactly one photograph`,
        desktop.beyondImages === 1,
        `${desktop.beyondImages} images`,
      );
      check(
        `${label} — its image occupies 60% of the shared body frame`,
        desktop.beyondImageShare !== null &&
          desktop.beyondImageShare >= 0.599 &&
          desktop.beyondImageShare <= 0.601,
        `${desktop.beyondImageShare === null ? '?' : (desktop.beyondImageShare * 100).toFixed(1)}%`,
      );
      if (shipping) {
        check(
          `${label} — Beyond the Iconic copy is within its ${BUDGET.editorialIntro}-word budget`,
          desktop.beyondWords !== null && desktop.beyondWords <= BUDGET.editorialIntro,
          `${desktop.beyondWords} words`,
        );
      }

      /* ---- moment 4: the chapter gallery -------------------------------- */

      const tiles = desktop.chapterTiles;
      const byId = Object.fromEntries(tiles.map((tile) => [tile.id, tile]));

      check(
        `${label} — the chapters share exactly one gallery`,
        desktop.chapterGalleries === 1,
        `${desktop.chapterGalleries} galleries`,
      );
      check(
        `${label} — the gallery holds exactly ${CHAPTER_WORD} chapters`,
        tiles.length === CHAPTERS.length,
        tiles.length ? tiles.map((tile) => tile.id).join(', ') : `${tiles.length} tiles`,
      );
      /* The length clause is load-bearing, not belt-and-braces. Without it
         `every()` over an empty array is `true`, and the four photographs the
         *outgoing* grid renders satisfied the first clause — so this check passed
         green against zero tiles on the first RED run. Findings §32, third time. */
      check(
        `${label} — the chapter moment uses exactly ${CHAPTER_WORD} photographs`,
        tiles.length === CHAPTERS.length &&
          desktop.chapterImages === CHAPTERS.length &&
          tiles.every((tile) => tile.images === 1),
        `${desktop.chapterImages} images across ${tiles.length} tiles`,
      );
      /* ⚠ **1.5vh, and it was 1.2 until the Final Premium Polish pass.** The
         budget is raised deliberately and once, as decision D-7, because 1.2
         and that plan's own Phase 4 target could not both hold.

         1.2vh left the gallery **66px** of height headroom at 1440x900 — the
         section measured 1014px against a 1080px ceiling. Phase 4 asks for a
         mosaic 35–50% larger, and 66px of vertical room caps the achievable
         growth at about +20% unless the extra comes entirely from width, which
         on a fixed-height grid letterboxes the tiles (The Coast reached 3.50:1).
         A budget that makes the phase's stated goal arithmetically unreachable
         is the thing that moves.

         **1.5 is not a number invented to fit.** It is the budget the manifesto
         already carries on this page, and the manifesto is precisely the moment
         the mosaic had to overtake to satisfy Phase 4's gate — *"one of the three
         strongest visual moments"*. The mosaic now measures 1.28vh at 1440 and
         1.36vh at 1800, so the new ceiling carries real margin rather than being
         tuned to the current render.

         Full pricing of the three options in
         `.planning/2026-08-31-Final-Premium-Polish/findings.md` §9.6. */
      check(
        `${label} — the chapter gallery is at most 1.5vh on desktop`,
        desktop.chapterHeight !== null && desktop.chapterHeight <= Math.round(1.5 * desktop.viewport),
        `${desktop.chapterHeight}px of ${Math.round(1.5 * desktop.viewport)}px (${
          desktop.chapterHeight === null ? '?' : (desktop.chapterHeight / desktop.viewport).toFixed(2)
        }vh)`,
      );

      /* The brief's objection, stated as geometry. Equal columns is the shape
         being removed, so "asymmetric" has to mean something a gate can reject.
         **Area, not width**, and the round trip decision V → X is the argument
         for it: the four-tile composition makes every span different, so
         distinct widths would do; the three-tile one stacked The South and The
         West in a shared column, where it would not. Distinct *areas* is the one
         property that survives both arrangements and still rejects a row of
         equal cards, which would report 1. It is asserted here under the
         arrangement it was not written for, and it holds. */
      const areas = tiles.map((tile) => tile.area);
      check(
        `${label} — the ${CHAPTER_WORD} tiles render at ${CHAPTER_WORD} different sizes`,
        tiles.length === CHAPTERS.length && new Set(areas).size === CHAPTERS.length,
        tiles.map((tile) => `${tile.id} ${tile.width}x${tile.height}`).join(' / ') || 'no tiles',
      );

      /* North is the dominant tile — by area, not by span, because a wide short
         tile can out-span a large one. 1.5x over the runner-up so "dominant" is
         a composition rather than a rounding difference. */
      const north = byId['north'] ?? null;
      const rivals = tiles.filter((tile) => tile.id !== 'north').map((tile) => tile.area);
      const runnerUp = rivals.length ? Math.max(...rivals) : 0;
      check(
        `${label} — The North is the dominant tile`,
        north !== null && runnerUp > 0 && north.area >= runnerUp * 1.5,
        north === null
          ? 'no tile with data-chapter="north"'
          : `north ${north.area}px² vs next ${runnerUp}px² (${(north.area / (runnerUp || 1)).toFixed(2)}x)`,
      );

      check(
        `${label} — every chapter tile is exactly one link`,
        tiles.length === CHAPTERS.length && tiles.every((tile) => tile.links === 1),
        tiles.map((tile) => `${tile.id}:${tile.links}`).join(' '),
      );
      check(
        `${label} — the overlays carry CHAPTER 01–0${CHAPTERS.length} and nothing numbered twice`,
        CHAPTERS.every(
          (_, index) =>
            tiles.filter((tile) =>
              new RegExp(`CHAPTER\\s+${String(index + 1).padStart(2, '0')}\\b`).test(tile.text),
            ).length === 1,
        ),
        tiles.map((tile) => tile.text).join(' | ') || 'no tiles',
      );
      /* Decision E: chapter descriptions live on the destination pages. A tile
         over its label budget is a tagline or a sentence creeping back onto the
         photograph, which is the hover-copy problem in its non-hover form. */
      const overBudget = tiles.filter((tile) => tile.words > BUDGET.chapterOverlay);
      check(
        `${label} — no chapter overlay exceeds its ${BUDGET.chapterOverlay}-word budget`,
        tiles.length === CHAPTERS.length && overBudget.length === 0,
        overBudget.length
          ? overBudget.map((tile) => `${tile.id} ${tile.words}w`).join(', ')
          : tiles.map((tile) => `${tile.id} ${tile.words}w`).join(', ') || 'no tiles',
      );

      /* ---- moment 4: reachable and visibly focused --------------------- */

      /* Tabbed rather than `.focus()`, because the property under test is
         `:focus-visible` and a scripted focus does not reliably arm it. Starting
         from the last focusable *before* the gallery makes the walk deterministic
         and proves tab order at the same time: four presses must land on the four
         tiles, in chapter order. */
      const startedTabbing = await page.evaluate(() => {
        const gallery = document.querySelector('[data-chapter-gallery]');
        if (!gallery) return false;
        const focusable = [
          ...document.querySelectorAll('a[href], button, input, select, textarea, [tabindex]'),
        ].filter((el) => el.getClientRects().length > 0);
        const first = focusable.findIndex((el) => gallery.contains(el));
        if (first <= 0) return false;
        focusable[first - 1].focus();
        return true;
      });
      check(
        `${label} — the gallery has a focusable predecessor to tab from`,
        startedTabbing,
        startedTabbing ? '' : 'gallery missing or first in tab order',
      );
      if (startedTabbing) {
        for (const [index, id] of CHAPTERS.entries()) {
          await page.keyboard.press('Tab');
          const focus = await page.evaluate(() => {
            const el = document.activeElement;
            if (!el || el === document.body) return null;
            const style = getComputedStyle(el);
            return {
              chapter: el.closest('[data-chapter]')?.getAttribute('data-chapter') ?? null,
              focusVisible: el.matches(':focus-visible'),
              outline: parseFloat(style.outlineWidth) || 0,
              ring: style.boxShadow !== 'none',
            };
          });
          check(
            `${label} — tab ${index + 1} reaches "${id}" with a visible focus indicator`,
            focus !== null &&
              focus.chapter === id &&
              focus.focusVisible &&
              (focus.outline >= 2 || focus.ring),
            focus === null ? 'nothing focused' : JSON.stringify(focus),
          );
        }
      }

      /* ---- moment 5: three experience stories -------------------------- */

      const stories = desktop.experienceStories;
      check(
        `${label} — the experiences share exactly one editorial sequence`,
        desktop.experienceSequences === 1,
        `${desktop.experienceSequences} sequences`,
      );
      check(
        `${label} — the sequence holds exactly three stories`,
        stories.length === 3,
        stories.length ? stories.map((s) => s.id).join(', ') : `${stories.length} stories`,
      );
      /* The length clause carries the same weight it does on the chapters: the
         outgoing six-item grid rendered six photographs, so an `every()` over an
         empty set would have gone green against it. Findings §32. */
      check(
        `${label} — the experience moment uses exactly three photographs`,
        stories.length === 3 &&
          desktop.experienceImages === 3 &&
          stories.every((s) => s.images === 1),
        `${desktop.experienceImages} images across ${stories.length} stories`,
      );

      /* "Varied 60/40 and 40/60", stated as two independent properties, because
         either one alone is satisfiable by a shape the plan rejects:

         - **Alternating sides** with equal widths is a two-column card grid that
           happens to mirror itself.
         - **Varied widths** with the photograph always on the same side is three
           left-aligned images of different sizes — a ragged column, not a
           sequence.

         Both together are the editorial rhythm the moment was specified as. */
      const sides = stories.map((s) => s.imageSide);
      check(
        `${label} — consecutive stories put the photograph on opposite sides`,
        stories.length === 3 && sides.every((side, i) => i === 0 || side !== sides[i - 1]),
        sides.join(' → ') || 'no stories',
      );
      const shares = stories.map((s) => s.imageShare);
      check(
        `${label} — the image/copy split varies rather than repeating one ratio`,
        stories.length === 3 && new Set(shares).size >= 2,
        shares.map((share) => (share === null ? '?' : `${(share * 100).toFixed(1)}%`)).join(' / '),
      );
      check(
        `${label} — every story carries one location and one sentence`,
        stories.length === 3 && stories.every((s) => s.locations === 1 && s.bodies === 1),
        stories.map((s) => `${s.id} ${s.locations}loc/${s.bodies}body`).join(' ') || 'no stories',
      );
      /* Decision I: the photograph carries the section, so the story does not
         also need a pill. One gold fill per *parent moment* is the page rule and
         three stories would be three of them — which is the six-card grid's
         repetition surviving a rewrite that was meant to remove it. */
      check(
        `${label} — no story carries a filled CTA`,
        stories.length === 3 && stories.every((s) => s.filled === 0),
        stories.map((s) => `${s.id}:${s.filled}`).join(' ') || 'no stories',
      );
      check(
        `${label} — one route to the full set follows the third story`,
        desktop.experienceTails === 1,
        `${desktop.experienceTails} tail links`,
      );
      /* ⚠ **The three height budgets below run on the shipping route only**, and
         the reason is a real difference rather than a convenience.

         The manifesto's 1.5vh and the mosaic's 1.5vh are asserted on both routes
         because those heights are *fixed*: **both** are now aspect ratios — the
         mosaic's `nav:h-[680px]` became `nav:aspect-[1136/680]` under decision
         D-7 — so no amount of fixture copy moves them. The reasoning is
         unchanged by that swap and in fact tightened by it: a ratio is a
         function of the container's width alone, where a literal height was a
         function of nothing at all. A story and a card row grow with their tallest child, so
         these three heights are a function of the copy in them — and
         `src/app/components/fixtures.ts` exists to hand every section copy
         longer than it ships with. Measured there, a height budget reports the
         fixture doing its job, which is the same reason the word budgets above
         are already shipping-only.

         Everything structural and geometric about these moments — counts, sides,
         ratios, spans, the absence of a price — still runs on both. */
      /* ⚠ **2.15vh, re-derived in Phase 5 from 2.1 — decision D-8.**

         The old number was derived against a **1136px** container, and Phase 5
         replaced it: `max-w-[1280px] px-[5%]` narrowed its own content as the
         viewport widened (W11, third occurrence), so this moment's photography
         was *shrinking* from 1440 to 1800 — 613,404px² to 565,533 — while every
         other moment on the page grew 37-56%. The repair is the one decision
         D-7 shipped on the mosaic: `w-[90%] max-w-[1280px] nav:w-[95%]
         nav:max-w-[1600px]`, content 1136 → **1368px** at 1440.

         The photographs are locked to `aspect-[3/2]`, so a wider container makes
         them taller — that is the mechanism the plan's *"increase image scale"*
         item asked for, and the 15px overshoot is it arriving. Photography
         **+46.7%** at 1440 and +117.4% at 1800; the moment goes 5th to 4th by
         photographic mass. Findings §10.4.

         2.15 rather than the measured 2.12: 1935px against a shipped 1905
         leaves **30px**, which is one line of an `h3` at this breakpoint. A
         budget with no room for a copy edit is a budget that fails on the next
         one. */
      if (shipping) {
      check(
        `${label} — the experience sequence is at most 2.15vh on desktop`,
        desktop.experienceHeight !== null &&
          desktop.experienceHeight <= Math.round(2.15 * desktop.viewport),
        `${desktop.experienceHeight}px of ${Math.round(2.15 * desktop.viewport)}px (${
          desktop.experienceHeight === null
            ? '?'
            : (desktop.experienceHeight / desktop.viewport).toFixed(2)
        }vh)`,
      );
      }
      if (shipping) {
        const over = stories.filter((s) => (s.words ?? 0) > BUDGET.experienceBody);
        check(
          `${label} — no story exceeds its ${BUDGET.experienceBody}-word budget`,
          stories.length === 3 && over.length === 0,
          over.length
            ? over.map((s) => `${s.id} ${s.words}w`).join(', ')
            : stories.map((s) => `${s.id} ${s.words}w`).join(', ') || 'no stories',
        );
      }

      /* ---- moment 6: three journeys ------------------------------------ */

      const cards = desktop.journeyCards;
      check(
        `${label} — the journeys share exactly one gallery`,
        desktop.journeyGalleries === 1,
        `${desktop.journeyGalleries} galleries`,
      );
      check(
        `${label} — the gallery holds exactly three journeys`,
        cards.length === 3,
        cards.length ? cards.map((c) => c.id).join(', ') : `${cards.length} cards`,
      );
      check(
        `${label} — the journey moment uses exactly three photographs`,
        cards.length === 3 && desktop.journeyImages === 3 && cards.every((c) => c.images === 1),
        `${desktop.journeyImages} images across ${cards.length} cards`,
      );
      /* "Substantial", as the Gallery mode defines it — and **not** as a
         fraction of the viewport, which is the first thing this check tried.
         `>= 0.25` of 1440px measured 24.8% and failed, and the honest reading of
         that number is that it was tuned rather than derived: three cards inside
         the shared `max-w-[1280px] px-[5%]` container are 357px each by
         construction, so the threshold was testing the container width every
         other section on this page also uses.

         The two properties below are what the mode actually asks for:

         - **The photograph spans its card.** This is the difference between a
           gallery tile and a card with a thumbnail beside the caption, and it is
           what "the photograph carries the section" means geometrically.
         - **A card is at least 30% of the gallery row.** Three-up with normal
           gaps is 31.4%; four-up would be 23% and a six-card wall 15%. The floor
           rejects the wall without pinning the container's width. */
      check(
        `${label} — the photograph spans each journey card`,
        cards.length === 3 && cards.every((c) => c.imageSpansCard),
        cards.map((c) => `${c.id} ${c.imageWidth}/${c.cardWidth}px`).join(' / ') || 'no cards',
      );
      check(
        `${label} — each journey is at least 30% of the gallery row`,
        cards.length === 3 && cards.every((c) => (c.rowShare ?? 0) >= 0.3),
        cards
          .map((c) => `${c.id} ${c.rowShare === null ? '?' : (c.rowShare * 100).toFixed(1)}%`)
          .join(' / ') || 'no cards',
      );
      check(
        `${label} — every journey carries a duration, a region line and one sentence`,
        cards.length === 3 &&
          cards.every((c) => c.durations === 1 && c.regions === 1 && c.bodies === 1),
        cards.map((c) => `${c.id} ${c.durations}d/${c.regions}r/${c.bodies}b`).join(' ') ||
          'no cards',
      );
      /* **Decision Z.** The reference site prints `PRICE FROM $2,690 Pp` on every
         card; those are another operator's numbers and on this page they would be
         a claim with no source. The assertion is on the currency rather than on a
         phrasing, so a reworded price fails too. */
      check(
        `${label} — no journey card carries a price`,
        typeof desktop.journeyText === 'string' &&
          !/[$€£]|\bUSD\b|\bprice\b/i.test(desktop.journeyText),
        (desktop.journeyText ?? '').match(/[$€£]|\bUSD\b|\bprice\b/i)?.[0] ?? 'no currency found',
      );
      check(
        `${label} — the journey moment carries at most one filled CTA`,
        desktop.journeyFilled !== null && desktop.journeyFilled <= 1,
        `${desktop.journeyFilled} filled`,
      );
      check(
        `${label} — every journey card is reachable`,
        cards.length === 3 && cards.every((c) => c.links >= 1),
        cards.map((c) => `${c.id}:${c.links}`).join(' ') || 'no cards',
      );
      /* The rhythm table budgets journeys *and* the reasons strip attached under
         them together, so they are measured together — a strip that blew its own
         budget while the gallery came in under would otherwise pass two checks
         and fail the page.

         ⚠ **1.2vh, re-derived in Phase 5 from 1.1 — decision D-8.**

         Same cause as the experience budget above: the container was `px-[5%]`
         and this moment had the defect worst — 215,460px² of photograph at 1440
         and **196,296px² at 1800**, 0.17 and 0.11 screen-fulls, the least
         photographic moment on the page that contains a photograph at all,
         against a plan item reading *"increase journey photography"*. Repaired,
         it is **+48.0%** at 1440 and +121.6% at 1800, and the card's photograph
         goes from 50.1% to **58.9%** of the card. Findings §10.4.

         The moment only grows **13px** for that (671 → 684), because the wider
         card stops the titles wrapping: the metadata block drops from 6 lines to
         5, 187px of ink to 157. So the 3px overshoot is not what this number is
         being raised for.

         **It is raised for Phase 6.** Moment 6 was 980px of 990 *before* Phase 5
         touched it, and the reasons strip was 309px of its own 315px budget —
         while Phase 6A says "increase principle-heading size" and "increase
         horizontal/vertical spacing" in the same breath. At 1.1vh the next phase
         fails this gate on its first pixel. 1080px against a shipped 993 leaves
         **87px**, which is the strip growing to ~396px — enough for the phase
         that is about to ask for it, and not enough for the moment to stop being
         a footnote to the journeys.

         ⚠ This gate measures at **1440 only**, and the budget has only ever
         described that slice: at 1800 the same pair is 1181px = **1.18vh** after
         the repair, and it was **1.12vh before it**. Owner: Phase 8, with
         `verify-contrast`'s single-width run. Findings §10.7. */
      const journeyBudget = Math.round(1.2 * desktop.viewport);
      const attached = (desktop.journeyHeight ?? 0) + (desktop.reasonsHeight ?? 0);
      if (shipping) {
      check(
        `${label} — journeys and the reasons strip are at most 1.2vh together`,
        desktop.journeyHeight !== null && desktop.reasonsHeight !== null && attached <= journeyBudget,
        `${attached}px of ${journeyBudget}px (${(attached / desktop.viewport).toFixed(2)}vh)`,
      );
      check(
        `${label} — the reasons strip alone is at most 0.35vh`,
        desktop.reasonsHeight !== null &&
          desktop.reasonsHeight <= Math.round(0.35 * desktop.viewport),
        `${desktop.reasonsHeight}px of ${Math.round(0.35 * desktop.viewport)}px (${
          desktop.reasonsHeight === null
            ? '?'
            : (desktop.reasonsHeight / desktop.viewport).toFixed(2)
        }vh)`,
      );
      }
      /* Phase 6's own gate: the two moments together. Stated as one number
         because the phase's risk is that the experiences absorb the journeys'
         air — each passing its own budget while the pair reads as one long
         middle. */
      const combined = (desktop.experienceHeight ?? 0) + (desktop.journeyHeight ?? 0);
      if (shipping) {
      check(
        `${label} — experiences and journeys together are at most 3.2vh`,
        desktop.experienceHeight !== null &&
          desktop.journeyHeight !== null &&
          combined <= Math.round(3.2 * desktop.viewport),
        `${combined}px of ${Math.round(3.2 * desktop.viewport)}px (${(
          combined / desktop.viewport
        ).toFixed(2)}vh)`,
      );
      }
      if (shipping) {
        const over = cards.filter((c) => (c.words ?? 0) > BUDGET.journeyBody);
        check(
          `${label} — no journey exceeds its ${BUDGET.journeyBody}-word budget`,
          cards.length === 3 && over.length === 0,
          over.length
            ? over.map((c) => `${c.id} ${c.words}w`).join(', ')
            : cards.map((c) => `${c.id} ${c.words}w`).join(', ') || 'no cards',
        );
      }

      /* ---- moment 7: Travel With Purpose ------------------------------- */

      /* 0.9 as well as 1.0. A ceiling alone is satisfied by a 300px band, and a
         band is what this moment is being promoted *out of* — "cinematic" in the
         approved rhythm means the photograph takes the screen. The floor is what
         makes the mode falsifiable; the ceiling is the 1.0vh budget. */
      const purposeBudget = Math.round(1.0 * desktop.viewport);
      check(
        `${label} — Travel With Purpose fills one desktop viewport`,
        desktop.purposeHeight !== null &&
          desktop.purposeHeight <= purposeBudget &&
          desktop.purposeHeight >= Math.round(0.9 * desktop.viewport),
        `${desktop.purposeHeight}px of ${purposeBudget}px (${
          desktop.purposeHeight === null ? '?' : (desktop.purposeHeight / desktop.viewport).toFixed(2)
        }vh)`,
      );
      check(
        `${label} — it uses exactly one photograph, full-bleed`,
        desktop.purposeImages === 1 && (desktop.purposeImageShare ?? 0) >= 0.99,
        `${desktop.purposeImages} images, widest ${
          desktop.purposeImageShare === null ? '?' : (desktop.purposeImageShare * 100).toFixed(1)
        }% of the viewport`,
      );
      check(
        `${label} — its copy is marked as sitting over the photograph`,
        desktop.purposeOverMedia === 1 && desktop.purposeHeadings === 1,
        `${desktop.purposeOverMedia} over-media subtrees, ${desktop.purposeHeadings} h2`,
      );
      check(
        `${label} — it carries the TRAVEL WITH PURPOSE eyebrow`,
        typeof desktop.purposeText === 'string' && /TRAVEL WITH PURPOSE/.test(desktop.purposeText),
        (desktop.purposeText ?? '').slice(0, 60) || 'no text',
      );
      /* **One action, and it is not a pill.** Gold is reserved for one call to
         action per moment and this moment's is a route to a page that mostly does
         not exist yet — decision O's argument for the close, applied one moment
         earlier. A filled pill over a photograph also reintroduces the accent on
         the one ground the palette work took it off. */
      check(
        `${label} — its one action is a text link, not a filled pill`,
        desktop.purposeActions === 1 && desktop.purposeFilled === 0,
        `${desktop.purposeActions} actions, ${desktop.purposeFilled} filled`,
      );
      if (shipping) {
        check(
          `${label} — Travel With Purpose copy is within its ${BUDGET.purpose}-word budget`,
          desktop.purposeWords !== null && desktop.purposeWords <= BUDGET.purpose,
          `${desktop.purposeWords} words`,
        );
      }

      /* ---- the palette rule, as one measurement over the whole page ----- */

      /* Decision J: no standalone charcoal body band, and Travel With Purpose is
         the only darkened moment. `DARK_GROUND` is `verify-contrast`'s own
         threshold, so "dark" means here what it means there rather than being a
         second opinion. */
      const DARK_GROUND = 0.18;
      const darkMoments = desktop.grounds
        .filter((ground) => ground.lum !== null && ground.lum < DARK_GROUND)
        .map((ground) => ground.name);
      check(
        `${label} — Travel With Purpose is the only dark body moment`,
        darkMoments.length === 1 && darkMoments[0] === 'travel-purpose',
        darkMoments.join(', ') || 'no dark moment at all',
      );
      const notPaper = desktop.grounds.filter(
        (ground) => ground.name !== 'travel-purpose' && ground.colour !== 'rgb(252, 246, 236)',
      );
      check(
        `${label} — every other moment sits on the one warm ground`,
        notPaper.length === 0,
        notPaper.map((ground) => `${ground.name} ${ground.colour}`).join(' | ') || 'all paper',
      );
      const overFilled = desktop.filledByMoment.filter((moment) => moment.filled > 1);
      check(
        `${label} — no moment carries more than one filled CTA`,
        overFilled.length === 0,
        overFilled.map((moment) => `${moment.name}:${moment.filled}`).join(' ') ||
          desktop.filledByMoment
            .filter((moment) => moment.filled)
            .map((moment) => moment.name)
            .join(' '),
      );

      /* ---- moments 8 and 9: the compact close --------------------------- */

      /* The plan's photograph budget ends at Travel With Purpose: recognition
         and the final CTA add none. Counted across the close rather than per
         section, because the budget is one zero. */
      check(
        `${label} — the close adds no photographs`,
        desktop.closePhotographs === 0,
        `${desktop.closePhotographs} photographs across recognition and plan`,
      );
      /* ⚠ **This replaces "reviews render one pull quote".** The inversion is
         deliberate and is the whole of 8A: the old check asserted a quotation
         existed and was large, which the lorem placeholder satisfied for seven
         phases. What the gate is actually for is that **no unsourced quotation
         ships**, and the only way to state that as a passing check is as an
         absence. If a verified review is supplied later, this check is what
         should be revisited — deliberately, with a source — rather than quietly
         failing. Decision AH. */
      check(
        `${label} — no traveller quotation ships without an approved source`,
        desktop.reviewsPresent === false && desktop.blockquotesOnPage === 0,
        `reviews section ${desktop.reviewsPresent ? 'present' : 'absent'}, ` +
          `${desktop.blockquotesOnPage} blockquotes in main`,
      );
      check(
        `${label} — the recognition strip carries no h2, and moment 9 carries one`,
        desktop.moment8Headings === 0 && desktop.moment9Headings === 1,
        `recognition ${desktop.moment8Headings}, plan ${desktop.moment9Headings}`,
      );
      check(
        `${label} — moment 9 carries exactly one filled CTA`,
        desktop.moment9Filled === 1,
        `${desktop.moment9Filled} filled`,
      );
      if (shipping) {
        /* ⚠ **0.6vh → 0.25vh, because the moment lost a section.** The old
           budget covered reviews *and* recognition together; recognition alone
           at 0.6vh would be a budget nothing could exceed. The strip measures
           ~0.16vh at 1440 with its Phase 8 padding, so 0.25 leaves the same
           kind of headroom the old pair had and still fails a strip that grows
           into "a standalone marketing moment", which is what 8B forbids. */
        const moment8 = desktop.trustHeight ?? 0;
        const moment8Budget = Math.round(0.25 * desktop.viewport);
        check(
          `${label} — the recognition strip is at most 0.25vh`,
          desktop.trustHeight !== null && moment8 <= moment8Budget,
          `${moment8}px of ${moment8Budget}px (${(moment8 / desktop.viewport).toFixed(2)}vh)`,
        );
        const moment9 = desktop.planHeight ?? 0;
        const moment9Budget = Math.round(0.5 * desktop.viewport);
        check(
          `${label} — Plan My Journey is at most 0.5vh`,
          desktop.planHeight !== null && moment9 <= moment9Budget,
          `${moment9}px of ${moment9Budget}px (${(moment9 / desktop.viewport).toFixed(2)}vh)`,
        );
        check(
          `${label} — the whole close is within its ${BUDGET.close}-word budget`,
          desktop.closeWords !== null && desktop.closeWords <= BUDGET.close,
          `${desktop.closeWords} words`,
        );
      }

      /* ---- moment 7 and the close: reachable and visibly focused -------- */

      /* Two actions, tabbed rather than focused — the reason is the one the
         chapter walk gives: `:focus-visible` is a keyboard state and a scripted
         `.focus()` does not reliably arm it. These two are the phase's own
         additions to the tab order: the purpose moment's text link and the
         closing gold CTA. */
      for (const [name, selector] of [
        ['Travel With Purpose', '[data-home-section="travel-purpose"]'],
        ['Plan My Journey', '[data-home-section="plan"]'],
      ]) {
        const focus = await tabInto(page, selector);
        check(
          `${label} — the ${name} action takes keyboard focus visibly`,
          focus !== null &&
            focus.inScope &&
            focus.focusVisible &&
            (focus.outline >= 2 || focus.ring),
          focus === null ? 'nothing focusable before the moment' : JSON.stringify(focus),
        );
      }

      /* ---- small screens: the image stays a photograph, not a thumbnail -- */

      /* The brief's instruction for this moment is that it must not "shrink
         into a card" on a phone. 0.80 rather than a full bleed because the
         section keeps its 5% gutters, which is 90% of the width; anything at or
         below four-fifths of a 390px viewport is a card. */
      for (const width of [390, 768]) {
        await page.setViewportSize({ width, height: 844 });
        await page.waitForTimeout(150);
        const small = await page.evaluate(() => {
          const beyond = document.querySelector('[data-home-section="beyond-iconic"]');
          const img = beyond?.querySelector('img');
          const copy = beyond?.querySelector('h2');
          if (!img || !copy) return null;
          const share = img.getBoundingClientRect().width / window.innerWidth;
          return {
            share: Math.round(share * 1000) / 1000,
            /* Stacked image-before-copy is a vertical fact, and at 768 the two
               may legitimately still be side by side — so the assertion is that
               the image is not *below* the heading, which holds in both. */
            imageFirst: img.getBoundingClientRect().top <= copy.getBoundingClientRect().top,
          };
        });
        check(
          `${label} — Beyond the Iconic image stays large at ${width}px`,
          small !== null && small.share >= 0.8,
          small === null ? 'image or heading missing' : `${(small.share * 100).toFixed(1)}% wide`,
        );
        check(
          `${label} — its image is not pushed below the copy at ${width}px`,
          small !== null && small.imageFirst,
          small === null ? 'image or heading missing' : `imageFirst ${small.imageFirst}`,
        );

        /* The small-screen failure mode for a mosaic is that it degrades to four
           stacked full-width bands — which is the equal-card grid again, one
           column wide, at four times the height. So the assertion is that the
           gallery keeps a row shared by two tiles *and* more than one width. */
        const mosaic = await page.evaluate(() => {
          const gallery = document.querySelector('[data-chapter-gallery]');
          if (!gallery) return null;
          const boxes = [...gallery.querySelectorAll('[data-chapter]')].map((el) => {
            const box = el.getBoundingClientRect();
            return { width: Math.round(box.width), top: Math.round(box.top) };
          });
          const rows = new Set(boxes.map((box) => box.top));
          return {
            widths: [...new Set(boxes.map((box) => box.width))],
            tiles: boxes.length,
            rows: rows.size,
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          };
        });
        check(
          `${label} — the chapter gallery stays asymmetric at ${width}px`,
          mosaic !== null &&
            mosaic.tiles === CHAPTERS.length &&
            mosaic.widths.length >= 2 &&
            mosaic.rows < CHAPTERS.length,
          mosaic === null ? 'no gallery' : JSON.stringify(mosaic),
        );
        check(
          `${label} — the chapter gallery does not overflow at ${width}px`,
          mosaic !== null && mosaic.overflow <= 1,
          mosaic === null ? 'no gallery' : `${mosaic.overflow}px`,
        );
      }

      await page.setViewportSize(DESKTOP);
      await page.close();
    }
  } finally {
    await browser.close();
    await server.close();
  }

  const failures = results.filter((result) => !result.pass);
  console.log(
    `\nHOMEPAGE JOURNEY GATE: ${
      failures.length ? `FAIL — ${failures.length} of ${results.length}` : `PASS — ${results.length} checks`
    }`,
  );
  if (failures.length) process.exitCode = 1;
};

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
