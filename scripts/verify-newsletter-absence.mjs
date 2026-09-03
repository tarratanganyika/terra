#!/usr/bin/env node
/**
 * Site-wide newsletter-removal gate.
 *
 * The newsletter used to enter the rendered site through three different
 * compositions: the shared homepage sequence, individual content pages, and
 * the component gallery. Checking only one component import would therefore
 * miss a route-level copy or form left behind by either of the other two.
 *
 * Usage: node scripts/verify-newsletter-absence.mjs (run `npm run build` first)
 */
import { chromium } from 'playwright';
import { startStaticServer } from './lib/server.mjs';

const PORT = 3228;
const EXPECTED_ROUTE_PATHS = [
  '/',
  '/components/homepage',
  '/faqs',
  '/cultural',
  '/terra-tanganyika',
  '/components',
];
const ROUTES = [
  ['/', 'homepage'],
  ['/components/homepage', 'staged homepage'],
  ['/faqs', 'FAQs'],
  ['/cultural', 'cultural experiences'],
  ['/terra-tanganyika', 'About Us'],
  ['/components', 'component gallery'],
];

const results = [];
const check = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ok  ' : ' FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
};

const main = async () => {
  const server = await startStaticServer(PORT);
  let browser = null;

  try {
    browser = await chromium.launch();
    const routePaths = ROUTES.map(([route]) => route);
    check(
      'the gate covers the exact six unique newsletter-bearing routes',
      new Set(routePaths).size === EXPECTED_ROUTE_PATHS.length &&
        JSON.stringify(routePaths) === JSON.stringify(EXPECTED_ROUTE_PATHS),
      routePaths.join(', '),
    );

    for (const [route, label] of ROUTES) {
      const page = await browser.newPage();
      const response = await page.goto(`${server.base}${route}`, { waitUntil: 'networkidle' });
      const status = response?.status() ?? 0;
      check(`${label} route resolves`, status === 200, `HTTP ${status || '?'}`);

      const newsletter = await page.evaluate(() => {
        const main = document.querySelector('main');
        const newsletterPattern = /newsletter|subscribe|enter your email address/i;
        const detectNewsletter = (root) => {
          const forms = [...root.querySelectorAll('form')].filter((form) => {
            const controls = [...form.querySelectorAll('input, button')]
              .map((control) =>
                [
                  control.textContent,
                  control.getAttribute('aria-label'),
                  control.getAttribute('placeholder'),
                  control.getAttribute('name'),
                ]
                  .filter(Boolean)
                  .join(' '),
              )
              .join(' ');
            return newsletterPattern.test(`${form.textContent} ${controls}`);
          });
          const renderedTree = root.cloneNode(true);
          renderedTree
            .querySelectorAll('script, style, noscript, template')
            .forEach((element) => element.remove());
          const copy = (
            renderedTree.textContent.match(/[^\n]*(?:newsletter|subscribe)[^\n]*/gi) ?? []
          ).map((line) => line.trim());

          return {
            sections: root.querySelectorAll(
              '[data-home-section="newsletter"], [data-component="NewsletterBand"]',
            ).length,
            forms: forms.length,
            copy,
          };
        };

        const probe = document.createElement('aside');
        probe.dataset.component = 'NewsletterBand';
        probe.dataset.newsletterDetectorProbe = '';
        probe.innerHTML = '<form><button type="submit">Subscribe to our newsletter</button></form>';
        document.body.append(probe);
        const probeResult = detectNewsletter(document.body);
        const probeOutsideMain = main ? !main.contains(probe) : true;
        probe.remove();

        const result = detectNewsletter(document.body);
        return {
          ...result,
          mainPresent: Boolean(main),
          outsideMainCaught:
            probeOutsideMain &&
            probeResult.sections > 0 &&
            probeResult.forms > 0 &&
            probeResult.copy.length > 0,
          probeRemoved: !document.querySelector('[data-newsletter-detector-probe]'),
        };
      });

      check(`${label} renders a main landmark`, newsletter.mainPresent);
      if (route === '/') {
        check(
          'the detector catches newsletter UI injected outside main and removes its probe',
          newsletter.outsideMainCaught === true && newsletter.probeRemoved === true,
          JSON.stringify({
            outsideMainCaught: newsletter.outsideMainCaught,
            probeRemoved: newsletter.probeRemoved,
          }),
        );
      }
      check(
        `${label} renders no newsletter section, form, or copy`,
        newsletter.sections === 0 && newsletter.forms === 0 && newsletter.copy.length === 0,
        `${newsletter.sections} sections, ${newsletter.forms} forms, copy: ${
          newsletter.copy.join(' | ') || '(none)'
        }`,
      );
      await page.close();
    }
  } finally {
    await browser?.close();
    await server.close();
  }

  const failures = results.filter((result) => !result.pass);
  console.log(
    `\nNEWSLETTER ABSENCE GATE: ${
      failures.length ? `FAIL — ${failures.length} of ${results.length}` : `PASS — ${results.length} checks`
    }`,
  );
  if (failures.length) process.exitCode = 1;
};

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
