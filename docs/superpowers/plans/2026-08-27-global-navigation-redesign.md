# Global Navigation Redesign Implementation Plan

> ## ⛔ SUPERSEDED — 2026-08-28
>
> The menu this document specifies was replaced before it was verified. See
> `.planning/2026-08-27-global-navigation-redesign/task_plan.md` for the full
> reason, and `.planning/2026-08-27-homepage-nav-redesign/` Phase 2 for the
> taxonomy that shipped instead. The behavioural design here — the state-driven
> disclosure, ARIA, focus handling and the drawer's second level — was kept
> verbatim; only labels, children and routes changed.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reorder Terra Tanganyika's shared navigation, add an accessible Safaris dropdown for the three circuits, retain the About Us dropdown, and verify both desktop and mobile interactions.

**Architecture:** `src/content/site.ts` remains the only menu definition. The existing generic `NavItem.children` rendering in `SiteHeader` and `NavDrawer` supplies both dropdowns; component behavior is not refactored. A focused Playwright/content gate defines the new contract, while legacy phase gates receive only the selector and expectation changes required by the approved menu.

**Tech Stack:** Next.js 16.2.10 App Router, React 19.2.4, TypeScript 5, Tailwind CSS v4, Node.js ESM verification scripts, Playwright 1.62.1.

---

## Execution Safety

This repository has substantial pre-existing modified and untracked work. In
particular, `src/content/site.ts`, `src/content/faqs.ts`,
`src/app/faqs/page.tsx`, `scripts/lib/load-content.mjs`,
`scripts/verify-phase10.mjs`, `scripts/verify-phase12.mjs`, and
`scripts/verify-phase14.mjs` are currently untracked, while
`scripts/verify-phase7.mjs` contains unrelated earlier edits.

Do not commit implementation files from this workspace: Git cannot isolate a
small navigation hunk inside an untracked file without also committing all of
that pre-existing file. Use the red/green verification checkpoints below and
leave the final implementation diff in the working tree. The already isolated
design and plan documents may be committed on their own.

Before editing, read the complete bundled Next.js guide at
`node_modules/next/dist/docs/01-app/01-getting-started/04-linking-and-navigating.md`.
Do not convert existing anchors to `next/link`; that separate migration is out
of scope.

## File Map

- Create `scripts/verify-navigation.mjs`: focused content, desktop disclosure,
  mobile drawer, responsive-fit, and screenshot contract.
- Modify `src/content/site.ts`: approved menu data and current source-of-truth
  explanation.
- Modify `src/components/SiteHeader.tsx`: remove comments that claim only About
  Us has children or that the header always has nine labels.
- Modify `src/components/NavDrawer.tsx`: document two generated submenu panels
  and seven top-level entries; no behavior change.
- Modify `src/content/faqs.ts`: remove the resolved note preserving `FAQ’s`.
- Modify `src/app/faqs/page.tsx`: remove the resolved note preserving `FAQ’s`.
- Modify `scripts/verify-phase5.mjs`: target the About Us drawer disclosure by
  accessible name instead of whichever disclosure appears first.
- Modify `scripts/verify-phase7.mjs`: verify About uses shared `site.ts` chrome
  instead of requiring the superseded WordPress nav labels.
- Modify `scripts/verify-phase10.mjs`: load approved shared nav data, target the
  About Us desktop/drawer disclosures by name, and derive contrast labels from
  current top-level data.
- Modify `scripts/verify-phase12.mjs`: pin the approved `FAQs` nav label.
- Modify `scripts/verify-phase14.mjs`: update explanatory disclosure-count text;
  keep the FAQ-heading selector unchanged.

### Task 1: Add the failing navigation contract

**Files:**
- Create: `scripts/verify-navigation.mjs`
- Reuse: `scripts/lib/load-content.mjs`
- Reuse: `scripts/lib/server.mjs`

- [x] **Step 1: Reconfirm the workspace boundary and framework guide**

Run:

```bash
git status --short
sed -n '1,445p' node_modules/next/dist/docs/01-app/01-getting-started/04-linking-and-navigating.md
```

Expected: the existing dirty files remain present, and the guide confirms that
`next/link` is Next.js's client-navigation primitive. Do not edit or stage any
unrelated path.

- [x] **Step 2: Write the complete focused gate**

Create `scripts/verify-navigation.mjs` with:

```js
#!/usr/bin/env node
import { chromium } from 'playwright';
import { loadContentModule } from './lib/load-content.mjs';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3126;
const PAGE_PATH = '/terra-tanganyika/';
const CONTENT_ONLY = process.argv.includes('--content-only');

const EXPECTED = [
  { label: 'HOME', href: '/' },
  {
    label: 'SAFARIS',
    href: null,
    children: [
      { label: 'Southern Circuit', href: '/southern-circuit/' },
      { label: 'Western Circuit', href: '/western-circuit/' },
      { label: 'Northern Circuit', href: '/northern-circuit/' },
    ],
  },
  { label: 'ITINERARIES', href: '/itineraries/' },
  { label: 'ENHANCING LIVES', href: '/enhancing-lives/' },
  { label: 'GALLERY', href: '/gallery/' },
  {
    label: 'ABOUT US',
    href: null,
    children: [
      { label: 'Terra Tanganyika', href: '/terra-tanganyika/' },
      { label: 'FAQs', href: '/faqs/' },
    ],
  },
  { label: 'CONTACT', href: '/contacts/' },
];

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

const shape = (items) =>
  items.map((item) => ({
    label: item.label,
    href: item.href,
    ...(item.children
      ? { children: item.children.map((child) => ({ label: child.label, href: child.href })) }
      : {}),
  }));

const finish = () => {
  const failed = results.filter((result) => !result.pass);
  console.log('');
  if (failed.length > 0) {
    console.error(`NAVIGATION GATE: FAIL — ${failed.length}/${results.length} checks failed`);
    for (const failure of failed) {
      console.error(`  · ${failure.name}${failure.detail ? ` — ${failure.detail}` : ''}`);
    }
    process.exitCode = 1;
    return false;
  }
  console.log(`NAVIGATION GATE: PASS — ${results.length} checks`);
  return true;
};

const readDesktopDisclosure = async (page, label) =>
  page.evaluate((wanted) => {
    const button = [...document.querySelectorAll('header nav button[aria-expanded]')].find(
      (candidate) => candidate.textContent.replace(/\s+/g, ' ').trim() === wanted,
    );
    if (!button) return { present: false };
    const id = button.getAttribute('aria-controls');
    const panel = id ? document.getElementById(id) : null;
    return {
      present: true,
      expanded: button.getAttribute('aria-expanded'),
      resolves: Boolean(panel),
      visible: panel ? getComputedStyle(panel).visibility === 'visible' : false,
      children: panel
        ? [...panel.querySelectorAll('a')].map((link) => link.textContent.trim())
        : [],
      focusOnToggle: document.activeElement === button,
      focusText: document.activeElement?.textContent?.trim() ?? '',
    };
  }, label);

const main = async () => {
  const { header } = await loadContentModule('site');
  const actual = shape(header.nav);
  const expectedJson = JSON.stringify(EXPECTED);
  const actualJson = JSON.stringify(actual);

  check(
    'shared navigation matches the approved order, labels, nesting, and destinations',
    actualJson === expectedJson,
    actual.map((item) => item.label).join(' → '),
  );

  const parents = actual.filter((item) => item.children?.length);
  check(
    'Safaris and About Us are the only non-navigating parents',
    parents.length === 2 &&
      parents.every((item) => item.href === null) &&
      parents.map((item) => item.label).join('|') === 'SAFARIS|ABOUT US',
    parents.map((item) => `${item.label}:${item.href}`).join(', '),
  );

  const leafHrefs = actual.flatMap((item) =>
    item.children?.length ? item.children.map((child) => child.href) : [item.href],
  );
  check(
    'every leaf has a unique trailing-slash destination',
    leafHrefs.every((href) => typeof href === 'string' && href.startsWith('/') && href.endsWith('/')) &&
      new Set(leafHrefs).size === leafHrefs.length,
    leafHrefs.join(', '),
  );

  if (CONTENT_ONLY || results.some((result) => !result.pass)) {
    finish();
    return;
  }

  const server = await startStaticServer(PORT);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(`${server.base}${PAGE_PATH}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    const primary = page.getByRole('navigation', { name: 'Primary' });
    const desktopLabels = await primary
      .locator('ul')
      .first()
      .locator(':scope > li')
      .evaluateAll((items) =>
        items.map((item) =>
          [...item.children]
            .find((child) => child.matches('a, button, span'))
            ?.textContent.replace(/\s+/g, ' ')
            .trim(),
        ),
      );
    check(
      'desktop renders the seven approved top-level labels in order',
      desktopLabels.join('|') === EXPECTED.map((item) => item.label).join('|'),
      desktopLabels.join(' → '),
    );

    for (const parent of EXPECTED.filter((item) => item.children)) {
      const toggle = primary.getByRole('button', { name: parent.label, exact: true });
      const expectedChildren = parent.children.map((child) => child.label);
      const resting = await readDesktopDisclosure(page, parent.label);
      check(
        `${parent.label} desktop disclosure starts closed with a resolving panel`,
        resting.present && resting.expanded === 'false' && resting.resolves && !resting.visible,
        JSON.stringify(resting),
      );

      await toggle.hover();
      await page.waitForTimeout(400);
      const hovered = await readDesktopDisclosure(page, parent.label);
      check(
        `${parent.label} opens on hover with the approved children`,
        hovered.expanded === 'true' &&
          hovered.visible &&
          hovered.children.join('|') === expectedChildren.join('|'),
        hovered.children.join(', '),
      );

      if (parent.label === 'SAFARIS') {
        await page.screenshot({ path: '/tmp/terra-navigation-desktop.png' });
      }

      await page.mouse.move(10, 700);
      await page.waitForTimeout(400);
      const unhovered = await readDesktopDisclosure(page, parent.label);
      check(
        `${parent.label} closes when the pointer leaves`,
        unhovered.expanded === 'false' && !unhovered.visible,
        JSON.stringify(unhovered),
      );

      await toggle.focus();
      await page.keyboard.press('Enter');
      await page.waitForTimeout(300);
      const opened = await readDesktopDisclosure(page, parent.label);
      await page.keyboard.press('Tab');
      const tabbed = await readDesktopDisclosure(page, parent.label);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
      const escaped = await readDesktopDisclosure(page, parent.label);

      check(
        `${parent.label} opens with Enter and Tab enters its first child`,
        opened.expanded === 'true' &&
          opened.visible &&
          tabbed.focusText === expectedChildren[0],
        `opened=${opened.expanded} focus=${tabbed.focusText}`,
      );
      check(
        `${parent.label} Escape closes and restores focus`,
        escaped.expanded === 'false' && !escaped.visible && escaped.focusOnToggle,
        JSON.stringify(escaped),
      );
    }

    for (const width of [1241, 1440, 1800]) {
      await page.setViewportSize({ width, height: 900 });
      const fit = await page.evaluate(() => {
        const list = document.querySelector('header nav ul');
        if (!list) return null;
        const items = [...list.querySelectorAll(':scope > li')];
        return {
          rows: new Set(items.map((item) => Math.round(item.getBoundingClientRect().top))).size,
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        };
      });
      check(
        `desktop navigation fits one row without overflow at ${width}px`,
        fit?.rows === 1 && !fit.overflow,
        JSON.stringify(fit),
      );
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Open menu' }).click();
    await page.waitForTimeout(450);
    const drawer = page.getByRole('dialog', { name: 'Site menu' });
    const levelOne = drawer.locator(':scope > div').last();
    const mobileLabels = await levelOne
      .locator(':scope > ul')
      .first()
      .locator(':scope > li')
      .evaluateAll((items) =>
        items.map((item) =>
          [...item.children]
            .find((child) => child.matches('a, button'))
            ?.textContent.replace(/\s+/g, ' ')
            .trim(),
        ),
      );
    check(
      'mobile drawer renders the seven approved top-level labels in order',
      mobileLabels.join('|') === EXPECTED.map((item) => item.label).join('|'),
      mobileLabels.join(' → '),
    );

    for (const parent of EXPECTED.filter((item) => item.children)) {
      const toggle = drawer.getByRole('button', { name: parent.label, exact: true });
      const controls = await toggle.getAttribute('aria-controls');
      const panel = controls ? page.locator(`#${controls}`) : null;
      check(
        `${parent.label} drawer disclosure starts closed and resolves`,
        (await toggle.getAttribute('aria-expanded')) === 'false' && Boolean(panel) && (await panel.count()) === 1,
        `controls=${controls ?? '(absent)'}`,
      );

      await toggle.click();
      await page.waitForTimeout(450);
      const children = panel
        ? await panel.locator('a').allTextContents()
        : [];
      const panelLeft = panel
        ? await panel.evaluate((element) => element.getBoundingClientRect().left)
        : -1;
      check(
        `${parent.label} drawer panel opens with the approved children`,
        (await toggle.getAttribute('aria-expanded')) === 'true' &&
          panelLeft >= 0 &&
          children.map((text) => text.trim()).join('|') ===
            parent.children.map((child) => child.label).join('|'),
        children.join(', '),
      );

      if (parent.label === 'SAFARIS') {
        await page.screenshot({ path: '/tmp/terra-navigation-mobile.png' });
      }
    }

    check(
      'the open drawer keeps page scroll locked',
      await page.evaluate(() => document.body.style.overflow === 'hidden'),
    );
    await page.keyboard.press('Escape');
    await page.waitForTimeout(450);
    check(
      'Escape closes the drawer and restores page scroll',
      await page.evaluate(() => document.body.style.overflow !== 'hidden'),
    );
  } finally {
    await browser.close();
    await server.close();
  }

  finish();
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
```

- [x] **Step 3: Run the content contract and prove it is red**

Run:

```bash
node scripts/verify-navigation.mjs --content-only
```

Expected: `NAVIGATION GATE: FAIL`; the current top-level order contains the
standalone circuit links and misspelled `NOTHERN CIRCUIT` / `ITINERAIES`, so the
approved exact structure check fails. Do not weaken the expected structure.

- [x] **Step 4: Record the red checkpoint**

Append the command and its failure summary to
`.planning/2026-08-27-global-navigation-redesign/progress.md`. Do not stage or
commit the new script in this dirty workspace.

### Task 2: Implement the approved shared navigation

**Files:**
- Modify: `src/content/site.ts:73-112`
- Modify: `src/components/SiteHeader.tsx:73-89,313-350`
- Modify: `src/components/NavDrawer.tsx:17-43,293-295`

- [x] **Step 1: Replace the menu documentation and data in `site.ts`**

Replace the Header docblock with:

```ts
/**
 * One shared menu drives the inline desktop header and the mobile drawer.
 * Safaris and About Us are non-navigating disclosure parents; their children
 * are rendered by the same generic `NavItem.children` path in both surfaces.
 * Several leaf routes are declared before their pages exist so the menu will
 * not need another content rewrite when those pages are implemented.
 */
```

Replace only the existing `nav: [...]` property with:

```ts
  nav: [
    { label: 'HOME', href: '/' },
    {
      label: 'SAFARIS',
      href: null,
      children: [
        { label: 'Southern Circuit', href: '/southern-circuit/' },
        { label: 'Western Circuit', href: '/western-circuit/' },
        { label: 'Northern Circuit', href: '/northern-circuit/' },
      ],
    },
    { label: 'ITINERARIES', href: '/itineraries/' },
    { label: 'ENHANCING LIVES', href: '/enhancing-lives/' },
    { label: 'GALLERY', href: '/gallery/' },
    {
      label: 'ABOUT US',
      href: null,
      children: [
        { label: 'Terra Tanganyika', href: '/terra-tanganyika/' },
        { label: 'FAQs', href: '/faqs/' },
      ],
    },
    { label: 'CONTACT', href: '/contacts/' },
  ],
```

Leave `logo`, `homeHref`, `tagline`, `contacts`, and `cta` byte-for-byte
unchanged.

- [x] **Step 2: Make the content contract green**

Run:

```bash
node scripts/verify-navigation.mjs --content-only
```

Expected: `NAVIGATION GATE: PASS — 3 checks`.

- [x] **Step 3: Correct renderer documentation without changing behavior**

In `SiteHeader.tsx`, replace the single-parent claim with:

```ts
/**
 * A top-level nav entry. Items with children render as non-navigating buttons
 * that open their associated dropdown; ordinary leaf items render as links.
 */
```

Retain the rest of the existing accessibility explanation. Change references to
“nine white labels” and “nine nav items” to “seven white labels” and “seven nav
items”; do not change classes, state, handlers, or markup.

In `NavDrawer.tsx`, replace the one-parent paragraph with:

```ts
 * **Kept: the second level is not an accordion.** Each parent item's children
 * render in their own fixed full-height panel, parked behind the opaque
 * level-one list until that parent is activated. Safaris and About Us therefore
 * share one measured mechanism instead of carrying special-case markup.
```

Change the stale “11 items” comment at the level-one list to “seven items”. Do
not change drawer state, animation, focus, or markup.

- [x] **Step 4: Run static checks for the content/component edit**

Run:

```bash
npm run lint
```

Expected: exit 0 with no ESLint errors.

- [x] **Step 5: Record the green content checkpoint**

Append the passing content gate and lint result to the active `progress.md`.
Do not stage `site.ts` or the component files.

### Task 3: Update source-layer contracts for the intentional departure

**Files:**
- Modify: `scripts/verify-phase7.mjs:502-522`
- Modify: `scripts/verify-phase12.mjs:601-609`
- Modify: `src/content/faqs.ts:52-55`
- Modify: `src/app/faqs/page.tsx:47-50`

- [x] **Step 1: Make Phase 7 test shared chrome rather than obsolete labels**

Immediately after Phase 7 loads the About content module, also load the shared
site module:

```js
const site = await loadContentModule('site');
```

Replace the `liveNav`, `navFlat`, and 11-label check with:

```js
  check(
    'chrome — About imports the shared site header instead of restating it',
    JSON.stringify(header) === JSON.stringify(site.header),
    header.nav.map((item) => item.label).join(' → '),
  );

  const liveNav = content.header.widgets
    .find((item) => item.type === 'nav-menu.default')
    .items.slice(0, 11)
    .map((item) => item.text);
  check(
    'chrome — the approved navigation intentionally supersedes the archived WordPress menu',
    header.nav.some((item) => item.label === 'SAFARIS') &&
      !liveNav.includes('SAFARIS') &&
      liveNav.includes('WILDLIFE'),
    `${header.nav.map((item) => item.label).join(', ')} vs archived ${liveNav.join(', ')}`,
  );
```

This keeps the historical extraction truthful while proving the departure is
intentional and centralized.

- [x] **Step 2: Pin the corrected FAQ child label in Phase 12**

Replace the cross-page check with:

```js
  const faqNav = header.nav
    .flatMap((item) => item.children ?? [])
    .find((child) => child.href === '/faqs/');
  check(
    'chrome — the approved navigation corrects the child label to "FAQs"',
    faqNav?.label === 'FAQs',
    faqNav?.label,
  );
```

Update the earlier banner check name from `carried against the nav’s "FAQ’s"`
to `matching the corrected nav label "FAQs"`; its boolean remains the existing
`joinHeading(banner.heading) === 'FAQs' && bannerH1?.text === 'FAQs'`.

- [x] **Step 3: Remove resolved FAQ copy warnings**

In `src/content/faqs.ts`, replace the old warning with:

```ts
 * **The shared nav now uses "FAQs"**, matching this page's `h1`. The correction
 * belongs to the global navigation redesign rather than to the extracted FAQ
 * body copy, which remains carried as measured.
```

In `src/app/faqs/page.tsx`, replace the corresponding paragraph with:

```ts
 * The shared navigation's FAQ label is corrected to "FAQs" by the global
 * navigation redesign, matching this route's `h1`.
```

- [x] **Step 4: Run the source-layer gates**

Run:

```bash
node scripts/verify-phase7.mjs
node scripts/verify-phase12.mjs
```

Expected: both gates report `PASS`. If Phase 7 fails outside the replaced nav
checks, preserve and diagnose the pre-existing Phase 12 loader changes rather
than reverting them.

- [x] **Step 5: Record the source-layer checkpoint**

Append both gate results to the active `progress.md`. Do not stage the affected
files because they contain pre-existing uncommitted work.

### Task 4: Repair interaction gates that assumed one dropdown

**Files:**
- Modify: `scripts/verify-phase5.mjs:523-560`
- Modify: `scripts/verify-phase10.mjs:44-48,139-156,600-695,758-796,1077-1097`
- Modify: `scripts/verify-phase14.mjs:152-165`

- [x] **Step 1: Make the Phase 5 drawer probe parent-specific**

Replace Phase 5's first-disclosure probe with:

```js
    const drawerDisclosures = await page.evaluate((selector) => {
      const root = document.querySelector(selector);
      return [...(root?.querySelectorAll('button[aria-expanded]') ?? [])].map((button) => {
        const controls = button.getAttribute('aria-controls');
        return {
          label: button.textContent.replace(/\s+/g, ' ').trim(),
          expanded: button.getAttribute('aria-expanded'),
          resolves: controls ? Boolean(document.getElementById(controls)) : false,
        };
      });
    }, DRAWER);
    check(
      'both drawer submenu toggles start closed with resolving aria-controls',
      drawerDisclosures.map((item) => item.label).join('|') === 'SAFARIS|ABOUT US' &&
        drawerDisclosures.every((item) => item.expanded === 'false' && item.resolves),
      JSON.stringify(drawerDisclosures),
    );

    await page.getByRole('button', { name: 'ABOUT US', exact: true }).click();
    await page.waitForTimeout(450);
    const expanded = await page.evaluate((selector) => {
      const root = document.querySelector(selector);
      const button = [...(root?.querySelectorAll('button[aria-expanded]') ?? [])].find(
        (candidate) => candidate.textContent.replace(/\s+/g, ' ').trim() === 'ABOUT US',
      );
      const id = button?.getAttribute('aria-controls');
      const panel = id ? document.getElementById(id) : null;
      return {
        expanded: button?.getAttribute('aria-expanded'),
        panelOnScreen: panel ? panel.getBoundingClientRect().left >= 0 : false,
      };
    }, DRAWER);
```

Retain the current expanded-panel, Escape, scroll-unlock, and focus-restoration
checks after this block.

- [x] **Step 2: Load the current shared nav in Phase 10**

Add:

```js
import { loadContentModule } from './lib/load-content.mjs';
```

Replace `navChildLabels()` with module-level data:

```js
const { header: sharedHeader } = await loadContentModule('site');
const aboutNav = sharedHeader.nav.find((item) => item.label === 'ABOUT US');
const ABOUT_CHILDREN = (aboutNav?.children ?? []).map((item) => item.label);
const TOP_LEVEL_NAV_LABELS = new Set(sharedHeader.nav.map((item) => item.label));
```

- [x] **Step 3: Target the About desktop disclosure by accessible name**

Replace the selector-based `headerDisclosure` declaration with:

```js
    const HEADER_LABEL = 'ABOUT US';
    const headerToggle = page
      .getByRole('navigation', { name: 'Primary' })
      .getByRole('button', { name: HEADER_LABEL, exact: true });
    const headerDisclosure = async () =>
      page.evaluate((label) => {
        const button = [...document.querySelectorAll('header nav button[aria-expanded]')].find(
          (candidate) => candidate.textContent.replace(/\s+/g, ' ').trim() === label,
        );
        if (!button) return { present: false };
        const id = button.getAttribute('aria-controls');
        const panel = id ? document.getElementById(id) : null;
        return {
          present: true,
          expanded: button.getAttribute('aria-expanded'),
          resolves: Boolean(panel),
          visible: panel ? getComputedStyle(panel).visibility === 'visible' : false,
          children: panel ? [...panel.querySelectorAll('a')].map((link) => link.textContent.trim()) : [],
          focusOnToggle: document.activeElement === button,
          focusText: document.activeElement?.textContent?.trim() ?? '',
        };
      }, HEADER_LABEL);
```

Use `ABOUT_CHILDREN` instead of `navChildLabels()`. Replace
`page.hover(HEADER_TOGGLE)` with `headerToggle.hover()` and
`page.focus(HEADER_TOGGLE)` with `headerToggle.focus()`. Keep the complete
hover/leave/Enter/Tab/Escape sequence and update check names to say “About Us”.

- [x] **Step 4: Make the Phase 10 drawer probe parent-specific**

Apply the same two-parent resting probe and About-specific lookup from Task 4,
Step 1 to Phase 10's drawer section. Keep its current-page marking check with
the About submenu open.

- [x] **Step 5: Derive contrast coverage from current labels**

Replace the hard-coded old-label regex with:

```js
        const navRuns = overMedia.runs.filter((run) =>
          TOP_LEVEL_NAV_LABELS.has(run.text.toUpperCase()),
        );
        const navFailures = navRuns.filter((run) => run.ratio < run.min);
```

Change the minimum coverage condition from `navRuns.length >= 8` to
`navRuns.length === sharedHeader.nav.length`, and replace the stale “nine labels”
comment with “seven labels”.

- [x] **Step 6: Keep the FAQ identity gate scoped and update its explanation**

In `verify-phase14.mjs`, retain:

```js
const accordionCount = await page.locator('h3 > button[aria-controls]').count();
```

Update only the comment to say that the header and drawer each have Safaris and
About Us disclosures; remove the stale literal total of 18. The pass condition
remains `accordionCount === 16`.

- [x] **Step 7: Run the affected interaction gates after rebuilding**

Run:

```bash
npm run build
node scripts/verify-navigation.mjs
node scripts/verify-phase5.mjs
node scripts/verify-phase10.mjs
node scripts/verify-phase14.mjs
```

Expected: the new navigation gate and all four affected historical gates report
`PASS`. The build must complete before browser gates because the static server
rejects an export older than `src/`.

- [x] **Step 8: Record the interaction checkpoint**

Append exact check totals and any repaired failure to `progress.md`. Do not
weaken a failing accessibility sequence or substitute a broad first-element
selector.

### Task 5: Final verification and visual review

**Files:**
- Verify: `src/content/site.ts`
- Verify: `src/components/SiteHeader.tsx`
- Verify: `src/components/NavDrawer.tsx`
- Verify: `scripts/verify-navigation.mjs`
- Verify: all affected phase gates
- Update: `.planning/2026-08-27-global-navigation-redesign/task_plan.md`
- Update: `.planning/2026-08-27-global-navigation-redesign/progress.md`

- [ ] **Step 1: Run the complete scoped verification suite**

Run sequentially:

```bash
npm run lint
npm run build
node scripts/verify-navigation.mjs --content-only
node scripts/verify-navigation.mjs
node scripts/verify-phase3.mjs
node scripts/verify-phase5.mjs
node scripts/verify-phase7.mjs
node scripts/verify-phase10.mjs
node scripts/verify-phase12.mjs
node scripts/verify-phase14.mjs
git diff --check
```

Expected: lint and build exit 0; every gate reports `PASS`; `git diff --check`
prints nothing. Run browser gates sequentially because the repository documents
WSL memory pressure when Chromium and image work overlap.

- [ ] **Step 2: Inspect the generated screenshots**

Open:

```text
/tmp/terra-navigation-desktop.png
/tmp/terra-navigation-mobile.png
```

Verify the desktop Safaris panel is fully visible, no top-level label wraps or
collides, the mobile Safaris panel is legible and on-screen, and the visual
language matches About Us. If either screenshot is missing, the new focused gate
did not reach the relevant interaction and must not be reported as passing.

- [ ] **Step 3: Audit the final diff boundary**

Run:

```bash
git status --short
git diff -- src/components/SiteHeader.tsx src/components/NavDrawer.tsx scripts/verify-phase5.mjs scripts/verify-phase7.mjs
```

For untracked target files, inspect them directly and compare their navigation
sections to the approved spec. Confirm no page, anchor-to-Link migration, or
unrelated design change was added.

- [ ] **Step 4: Update persistent planning records**

Mark Tasks/Phases 3–5 complete in
`.planning/2026-08-27-global-navigation-redesign/task_plan.md`, set `Next Step`
to delivery, and record all final command outputs and screenshot findings in
`progress.md`.

- [ ] **Step 5: Deliver without committing user-owned files**

Report the exact changed files, passing gates/check totals, screenshot review,
and the accepted fact that future-facing destinations return the normal 404
until their pages are built. Do not create an implementation commit from the
current mixed working tree.
