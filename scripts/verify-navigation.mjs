#!/usr/bin/env node
import { chromium } from 'playwright';
import { loadContentModule } from './lib/load-content.mjs';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3126;
const PAGE_PATH = '/terra-tanganyika/';
const CONTENT_ONLY = process.argv.includes('--content-only');

/**
 * The approved menu, restated rather than imported.
 *
 * **Re-pinned in Phase 2**, which superseded the circuit taxonomy this gate was
 * written for. Everything below the `EXPECTED` array — the disclosure
 * behaviour, ARIA, hover, keyboard, focus restore, the one-row fit and the
 * drawer's second level — is that plan's work and is unchanged. Only labels,
 * children and routes moved.
 *
 * Restated on purpose: importing `site.ts` and comparing it to itself is a
 * tautology, and this file is the only place the menu is written down twice. A
 * change to `site.ts` that nobody meant fails here, which is the whole job.
 */
const EXPECTED = [
  {
    label: 'DESTINATIONS',
    href: null,
    children: [
      { label: 'Northern Tanzania', href: '/destinations/northern-tanzania/' },
      { label: 'Southern Tanzania', href: '/destinations/southern-tanzania/' },
      { label: 'Western Tanzania', href: '/destinations/western-tanzania/' },
      { label: 'Coast & Islands', href: '/destinations/coast-and-islands/' },
    ],
  },
  {
    label: 'EXPERIENCES',
    href: null,
    children: [
      { label: 'The Great Migration', href: '/experiences/great-migration/' },
      { label: 'Climbing Kilimanjaro', href: '/experiences/kilimanjaro/' },
      { label: 'Chimpanzee Trekking', href: '/experiences/chimpanzee-trekking/' },
      { label: 'Walking Safaris', href: '/experiences/walking-safaris/' },
      { label: 'Cultural Journeys', href: '/cultural/' },
      { label: 'Reef & Coast', href: '/experiences/reef-and-coast/' },
    ],
  },
  { label: 'ITINERARIES', href: '/itineraries/' },
  {
    label: 'TRAVEL WITH PURPOSE',
    href: null,
    children: [
      { label: 'Save the Mountains', href: '/travel-with-purpose/save-the-mountains/' },
    ],
  },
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

/** The header CTA — a CTA, not a nav item, and the reason it is checked here. */
const EXPECTED_CTA = { label: 'PLAN MY JOURNEY', variant: 'primary', opensEnquiry: true };

/** Secondary links that left the main menu. `GALLERY` → footer, sentence case. */
const EXPECTED_FOOTER_LINKS = [{ label: 'Gallery', href: '/gallery/' }];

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
      focusText: document.activeElement?.matches('a, button')
        ? document.activeElement.textContent?.trim() ?? ''
        : '',
    };
  }, label);

const main = async () => {
  const { header, footer } = await loadContentModule('site');
  const home = await loadContentModule('home');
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
    'Destinations, Experiences, Travel With Purpose and About Us are the only non-navigating parents',
    parents.length === 4 &&
      parents.every((item) => item.href === null) &&
      parents.map((item) => item.label).join('|') ===
        'DESTINATIONS|EXPERIENCES|TRAVEL WITH PURPOSE|ABOUT US',
    parents.map((item) => `${item.label}:${item.href}`).join(', '),
  );

  /* Travel With Purpose is a parent holding one child, which reads like an
     oversight and is not one: the user's framing separates the philosophy from
     the programmes that express it, and more programmes are expected. Asserted
     so that "collapse it to a leaf, it only has one child" is a decision
     somebody has to make on purpose rather than a tidy-up. */
  const purpose = actual.find((item) => item.label === 'TRAVEL WITH PURPOSE');
  check(
    'Travel With Purpose stays a disclosure parent even at one child',
    purpose?.href === null && purpose?.children?.length === 1,
    JSON.stringify(purpose),
  );

  check(
    'the header CTA is a CTA, not a seventh nav item',
    header.cta.label === EXPECTED_CTA.label &&
      header.cta.variant === EXPECTED_CTA.variant &&
      header.cta.opensEnquiry === EXPECTED_CTA.opensEnquiry &&
      !actual.some((item) => item.label === EXPECTED_CTA.label),
    JSON.stringify(header.cta),
  );

  check(
    'Gallery left the main menu for the footer',
    !actual.some((item) => item.label.toUpperCase() === 'GALLERY') &&
      JSON.stringify(
        (footer.links ?? []).map(({ label, href }) => ({ label, href })),
      ) === JSON.stringify(EXPECTED_FOOTER_LINKS),
    JSON.stringify(footer.links ?? null),
  );

  /* The menu and the homepage must agree on where a destination or an
     experience lives. They are typed in two files by two hands, and a
     disagreement is invisible on either page alone — the card works, the menu
     item works, and they land on different URLs. */
  const navChildHrefs = (label) =>
    actual.find((item) => item.label === label)?.children?.map((child) => child.href) ?? [];
  /* `chapters[].href` and `items[].href`, not `…cta.href`: Phase 5's tile *is*
     the link and Phase 7's experience story is too, so there is no `CtaLink` on
     either any more. The property under test is unchanged — the menu and the
     gallery must agree on where a chapter or a story lives.

     ⚠ The experience half of this was missed when the destination half was
     fixed, and the cost was not one wrong check: `item.cta` was `undefined`, so
     the gate *threw* here and the 20 checks below it never ran. A gate that
     crashes reports nothing, which is worse than one that fails — the
     navigation failures downstream of this line had been invisible for three
     phases. Read the href off the item itself. */
  const homeDestinationHrefs = home.destinations.chapters.map((chapter) => chapter.href);
  const homeExperienceHrefs = home.experienceGrid.items.map((item) => item.href);
  check(
    'DESTINATIONS children match the homepage chapter gallery, in order',
    JSON.stringify(navChildHrefs('DESTINATIONS')) === JSON.stringify(homeDestinationHrefs),
    `${navChildHrefs('DESTINATIONS').join(', ')} vs ${homeDestinationHrefs.join(', ')}`,
  );
  check(
    'EXPERIENCES children match the homepage experience grid, in order',
    JSON.stringify(navChildHrefs('EXPERIENCES')) === JSON.stringify(homeExperienceHrefs),
    `${navChildHrefs('EXPERIENCES').join(', ')} vs ${homeExperienceHrefs.join(', ')}`,
  );

  const leafHrefs = actual.flatMap((item) =>
    item.children?.length ? item.children.map((child) => child.href) : [item.href],
  );
  check(
    'every leaf has a unique trailing-slash destination',
    leafHrefs.every(
      (href) => typeof href === 'string' && href.startsWith('/') && href.endsWith('/'),
    ) && new Set(leafHrefs).size === leafHrefs.length,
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
      'desktop renders the six approved top-level labels in order',
      desktopLabels.join('|') === EXPECTED.map((item) => item.label).join('|'),
      desktopLabels.join(' → '),
    );

    for (const parent of EXPECTED.filter((item) => item.children)) {
      const toggle = primary.getByRole('button', { name: parent.label, exact: true });
      const expectedChildren = parent.children.map((child) => child.label);
      const resting = await readDesktopDisclosure(page, parent.label);
      check(
        `${parent.label} desktop disclosure starts closed with a resolving panel`,
        resting.present &&
          resting.expanded === 'false' &&
          resting.resolves &&
          !resting.visible,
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

      if (parent.label === 'DESTINATIONS') {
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
      'mobile drawer renders the six approved top-level labels in order',
      mobileLabels.join('|') === EXPECTED.map((item) => item.label).join('|'),
      mobileLabels.join(' → '),
    );

    const mobileParents = EXPECTED.filter((item) => item.children);
    for (const [parentIndex, parent] of mobileParents.entries()) {
      const toggle = drawer.getByRole('button', { name: parent.label, exact: true });
      const controls = await toggle.getAttribute('aria-controls');
      const panel = controls ? page.locator(`#${controls}`) : null;
      check(
        `${parent.label} drawer disclosure starts closed and resolves`,
        (await toggle.getAttribute('aria-expanded')) === 'false' &&
          Boolean(panel) &&
          (await panel.count()) === 1,
        `controls=${controls ?? '(absent)'}`,
      );

      await toggle.click();
      await page.waitForTimeout(450);
      const children = panel ? await panel.locator('a').allTextContents() : [];
      const back = panel?.getByRole('button', { name: 'Back to main menu' });
      const panelGeometry = panel
        ? await panel.evaluate((element) => {
            const bounds = element.getBoundingClientRect();
            return {
              left: bounds.left,
              right: bounds.right,
              viewportWidth: window.innerWidth,
              intersectsViewport: bounds.left < window.innerWidth && bounds.right > 0,
            };
          })
        : null;
      check(
        `${parent.label} drawer panel opens with the approved children`,
        (await toggle.getAttribute('aria-expanded')) === 'true' &&
          panelGeometry?.intersectsViewport === true &&
          Boolean(back) &&
          (await back.isVisible()) &&
          (await panel.evaluate((element) => element.contains(document.activeElement))) &&
          children.map((text) => text.trim()).join('|') ===
            parent.children.map((child) => child.label).join('|'),
        `${children.join(', ')} · geometry=${JSON.stringify(panelGeometry)}`,
      );

      if (parent.label === 'DESTINATIONS') {
        await page.screenshot({ path: '/tmp/terra-navigation-mobile.png' });
      }

      /* A second-level panel takes over the drawer interaction on a phone. Its
         explicit Back control must restore level one without forcing a touch
         user to close and reopen the whole menu. */
      if (parentIndex < mobileParents.length - 1) {
        await back.click();
        await page.waitForTimeout(450);
        check(
          `${parent.label} drawer Back control restores level one and parent focus`,
          (await toggle.getAttribute('aria-expanded')) === 'false' &&
            (await toggle.evaluate((element) => document.activeElement === element)),
          `expanded=${await toggle.getAttribute('aria-expanded')}`,
        );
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
