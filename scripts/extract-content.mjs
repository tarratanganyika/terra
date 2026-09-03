/**
 * Phase 1 content extraction → raw/content.json.
 *
 * Extracts every homepage section verbatim. Elementor tags each widget with
 * `data-widget_type`, so extraction is driven off that contract rather than
 * generic DOM walking — each widget type has a known content shape.
 *
 * Three things this has to get right:
 *   1. Sections disabled via `elementor-hidden-{desktop,tablet,mobile}` still
 *      hold real content. They are un-hidden in a throwaway page mutation so
 *      their text can be read, and flagged `renders: false` in the output.
 *   2. Swiper in loop mode clones slides (`swiper-slide-duplicate`). Clones are
 *      dropped, or carousels would report inflated slide counts.
 *   3. The "Make your booking today" content is an Elementor popup, not a
 *      section. It is pulled from the served HTML separately.
 *
 * Usage: node scripts/extract-content.mjs [url]
 */
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { rawDir, pageUrl, positionals } from './lib/paths.mjs';

const URL = positionals()[0] ?? pageUrl();
const RAW = rawDir();

/** Runs in page context. Returns the full structured content tree. */
function extractContent() {
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
  const eid = (el) => {
    const cls = typeof el.className === 'string' ? el.className : '';
    return cls.match(/elementor-element-([a-z0-9]+)/)?.[1] ?? null;
  };
  const abs = (u) => {
    if (!u) return null;
    try {
      return new URL(u, location.href).href;
    } catch {
      return u;
    }
  };

  const imgOf = (img) =>
    img && {
      src: abs(img.currentSrc || img.getAttribute('src')),
      srcset: img.getAttribute('srcset') || null,
      alt: img.getAttribute('alt') ?? '',
      naturalW: img.naturalWidth || null,
      naturalH: img.naturalHeight || null,
    };

  const linkOf = (a) =>
    a && {
      text: clean(a.innerText || a.textContent),
      href: abs(a.getAttribute('href')),
      target: a.getAttribute('target') || null,
    };

  /** Slides of a swiper, with loop clones removed. */
  const slidesOf = (root, sel = '.swiper-slide') =>
    [...root.querySelectorAll(sel)].filter(
      (s) => !s.classList.contains('swiper-slide-duplicate')
    );

  /**
   * The authored string behind a rendered one, when the stylesheet changed it.
   *
   * `innerText` applies `text-transform`, so every eyebrow, button label, nav
   * item and role caption on this site reads back SHOUTING — the design
   * uppercases them in CSS. Phase 4 hit this from the gate side ("Read more of
   * us" compared as "READ MORE OF US") and fixed the gate, but the *extraction*
   * has carried transformed copy since Phase 1: `home.ts` ships
   * "WELCOME TO YOUR SAFARI PARTNER IN AFRICA" as content, and the page then
   * uppercases an already-uppercase string.
   *
   * Returns `null` when the two agree, so a `…Source` field appearing at all
   * means "the stylesheet rewrote this". Additive on purpose: the homepage gate
   * derives its expectations from these files at run time, and changing `text`
   * under it would break a green gate over a defect it is not measuring.
   */
  const sourceOf = (el, rendered) => {
    const raw = clean(el?.textContent);
    return raw && raw !== rendered ? raw : null;
  };

  /* ---------------------------------------------------------------------
   * Rich text → decision K's block model.
   *
   * Every content type before the FAQs page was `string` or `string[]`. The 16
   * answers are `p` / `ul` / `li` / `strong` / `h4`, and the obvious shortcut —
   * store `innerHTML`, render it with `dangerouslySetInnerHTML` — is the wrong
   * one here: the verbatim gates compare rendered strings to this file
   * character for character, and an HTML blob is not comparable that way.
   *
   * Anything outside the measured tag set is pushed to `unsupported`, which
   * makes the run exit non-zero. It is never silently dropped. A parser that
   * ignores markup is Phase 7's walker-with-a-hole: it returns fewer items than
   * the source holds and reads exactly like success.
   * ------------------------------------------------------------------- */

  /** Inline tags that become a bold run. Everything else inline is a defect. */
  const BOLD_TAGS = new Set(['STRONG', 'B']);

  /**
   * An element's inline content → `Run[]`, where `Run = string | {bold}`.
   *
   * Whitespace is collapsed but **not** trimmed per run, because the space
   * between runs is load-bearing for a verbatim comparison: trimming each run
   * turns `<strong>Foo</strong> bar` into "Foo" + "bar", which joins as
   * "Foobar". Only the block's two outer edges are trimmed.
   */
  const runsOf = (el, unsupported, where) => {
    const runs = [];

    const push = (text, bold) => {
      if (!text) return;
      const prev = runs[runs.length - 1];
      const prevBold = prev !== undefined && typeof prev !== 'string';
      if (prev !== undefined && prevBold === bold) {
        if (bold) prev.bold += text;
        else runs[runs.length - 1] = prev + text;
        return;
      }
      runs.push(bold ? { bold: text } : text);
    };

    const walk = (node, bold) => {
      for (const child of node.childNodes) {
        if (child.nodeType === 3) {
          // `\s` covers the NBSP the empty `h4` is made of, so it normalises
          // to a plain space here and is trimmed away at the edges below.
          push(child.textContent.replace(/\s+/g, ' '), bold);
        } else if (child.nodeType === 1) {
          if (BOLD_TAGS.has(child.tagName)) {
            walk(child, true);
          } else {
            unsupported.push(`${where}: inline <${child.tagName.toLowerCase()}>`);
            walk(child, bold); // keep the text — report the tag, lose nothing
          }
        }
      }
    };
    walk(el, false);

    const edge = (i, fn) => {
      const r = runs[i];
      if (r === undefined) return;
      if (typeof r === 'string') runs[i] = fn(r);
      else r.bold = fn(r.bold);
    };
    edge(0, (s) => s.replace(/^ +/, ''));
    edge(runs.length - 1, (s) => s.replace(/ +$/, ''));

    return runs.filter((r) => (typeof r === 'string' ? r !== '' : r.bold !== ''));
  };

  /** A rich-text container → `AnswerBlock[]`. */
  const blocksOf = (root, unsupported, where) => {
    const blocks = [];
    if (!root) return blocks;

    for (const child of root.children) {
      const tag = child.tagName;
      if (tag === 'P') {
        blocks.push({ kind: 'p', runs: runsOf(child, unsupported, `${where} p`) });
      } else if (tag === 'UL') {
        const items = [];
        for (const li of child.children) {
          if (li.tagName !== 'LI') {
            unsupported.push(`${where}: ul > <${li.tagName.toLowerCase()}>`);
            continue;
          }
          items.push(runsOf(li, unsupported, `${where} li`));
        }
        blocks.push({ kind: 'ul', items });
      } else if (tag === 'H4') {
        blocks.push({ kind: 'h4', text: clean(child.textContent) });
      } else {
        unsupported.push(`${where}: block <${tag.toLowerCase()}>`);
      }
    }

    // `children` skips text nodes, so a bare string directly inside the body
    // would vanish without either branch above ever seeing it.
    for (const n of root.childNodes) {
      if (n.nodeType === 3 && n.textContent.trim()) {
        unsupported.push(`${where}: bare text "${clean(n.textContent).slice(0, 40)}"`);
      }
    }
    return blocks;
  };

  /** One Elementor widget → structured content, keyed on its declared type. */
  const readWidget = (w) => {
    const type = w.getAttribute('data-widget_type');
    const base = { type, eid: eid(w) };

    switch (type) {
      case 'heading.default': {
        const h = w.querySelector('h1,h2,h3,h4,h5,h6,.elementor-heading-title');
        const text = clean(h?.innerText || h?.textContent);
        return {
          ...base,
          tag: h?.tagName.toLowerCase() ?? null,
          text,
          textSource: sourceOf(h, text),
          link: h?.querySelector('a') ? linkOf(h.querySelector('a')) : null,
        };
      }
      case 'text-editor.default': {
        const c = w.querySelector('.elementor-widget-container');
        return {
          ...base,
          text: clean(c?.innerText),
          html: (c?.innerHTML || '').trim(),
          paragraphs: [...(c?.querySelectorAll('p') ?? [])]
            .map((p) => clean(p.innerText))
            .filter(Boolean),
          listItems: [...(c?.querySelectorAll('li') ?? [])]
            .map((li) => clean(li.innerText))
            .filter(Boolean),
        };
      }
      case 'button.default': {
        const a = w.querySelector('a.elementor-button, a, button');
        const label = w.querySelector('.elementor-button-text') ?? a;
        const text = clean(w.querySelector('.elementor-button-text')?.innerText || a?.innerText);
        return {
          ...base,
          text,
          textSource: sourceOf(label, text),
          href: abs(a?.getAttribute('href')),
          target: a?.getAttribute('target') || null,
        };
      }
      case 'image.default': {
        return { ...base, image: imgOf(w.querySelector('img')), link: w.querySelector('a') ? linkOf(w.querySelector('a')) : null };
      }
      case 'icon-box.default': {
        const titleEl = w.querySelector('.elementor-icon-box-title');
        const descEl = w.querySelector('.elementor-icon-box-description');
        const title = clean(titleEl?.innerText);
        const description = clean(descEl?.innerText);
        return {
          ...base,
          title,
          titleSource: sourceOf(titleEl, title),
          description,
          descriptionSource: sourceOf(descEl, description),
          icon: w.querySelector('.elementor-icon i')?.className || null,
          iconSvg: w.querySelector('.elementor-icon svg')?.outerHTML?.slice(0, 600) ?? null,
          link: w.querySelector('a') ? linkOf(w.querySelector('a')) : null,
        };
      }
      case 'image-box.default': {
        return {
          ...base,
          title: clean(w.querySelector('.elementor-image-box-title')?.innerText),
          description: clean(w.querySelector('.elementor-image-box-description')?.innerText),
          image: imgOf(w.querySelector('img')),
          link: w.querySelector('a') ? linkOf(w.querySelector('a')) : null,
        };
      }
      case 'call-to-action.default': {
        return {
          ...base,
          title: clean(w.querySelector('.elementor-cta__title')?.innerText),
          description: clean(w.querySelector('.elementor-cta__description')?.innerText),
          image: imgOf(w.querySelector('img')),
          bgImage: (() => {
            const bg = w.querySelector('.elementor-cta__bg, .elementor-cta__bg-wrapper *');
            const bi = bg ? getComputedStyle(bg).backgroundImage : 'none';
            const m = bi && bi !== 'none' ? bi.match(/url\(["']?(.*?)["']?\)/) : null;
            return m ? abs(m[1]) : null;
          })(),
          buttons: [...w.querySelectorAll('.elementor-cta__button, a.elementor-button')].map(linkOf),
        };
      }
      case 'counter.default': {
        const n = w.querySelector('.elementor-counter-number');
        return {
          ...base,
          number: clean(n?.innerText),
          from: n?.getAttribute('data-from-value') ?? null,
          to: n?.getAttribute('data-to-value') ?? null,
          prefix: clean(w.querySelector('.elementor-counter-number-prefix')?.innerText),
          suffix: clean(w.querySelector('.elementor-counter-number-suffix')?.innerText),
          title: clean(w.querySelector('.elementor-counter-title')?.innerText),
        };
      }
      case 'image-carousel.default': {
        return {
          ...base,
          slides: slidesOf(w).map((s) => ({
            image: imgOf(s.querySelector('img')),
            link: s.querySelector('a') ? linkOf(s.querySelector('a')) : null,
          })),
          swiperSettings: w.querySelector('.elementor-image-carousel-wrapper')?.dataset ?? null,
        };
      }
      case 'testimonial-carousel.default': {
        return {
          ...base,
          slides: slidesOf(w).map((s) => ({
            content: clean(s.querySelector('.elementor-testimonial__text')?.innerText),
            name: clean(s.querySelector('.elementor-testimonial__name')?.innerText),
            title: clean(s.querySelector('.elementor-testimonial__title')?.innerText),
            image: imgOf(s.querySelector('img')),
          })),
        };
      }
      case 'icon-list.default': {
        return {
          ...base,
          items: [...w.querySelectorAll('.elementor-icon-list-item')].map((li) => ({
            text: clean(li.querySelector('.elementor-icon-list-text')?.innerText || li.innerText),
            href: abs(li.querySelector('a')?.getAttribute('href')),
            icon: li.querySelector('i')?.className || null,
          })),
        };
      }
      case 'nav-menu.default': {
        return {
          ...base,
          items: [...w.querySelectorAll('a.elementor-item, .menu-item > a')].map((a) => ({
            text: clean(a.innerText),
            href: abs(a.getAttribute('href')),
            depth: (() => {
              let d = 0, el = a.parentElement;
              while (el && !el.classList?.contains('elementor-nav-menu')) {
                if (el.classList?.contains('sub-menu')) d++;
                el = el.parentElement;
              }
              return d;
            })(),
          })),
        };
      }
      case 'social-icons.default': {
        return {
          ...base,
          items: [...w.querySelectorAll('a')].map((a) => ({
            href: abs(a.getAttribute('href')),
            label: clean(a.querySelector('.elementor-screen-only')?.innerText),
            icon: a.querySelector('i')?.className || null,
          })),
        };
      }
      case 'form.default': {
        return {
          ...base,
          fields: [...w.querySelectorAll('input,textarea,select')]
            .filter((f) => !['hidden'].includes(f.type))
            .map((f) => ({
              name: f.getAttribute('name'),
              type: f.type || f.tagName.toLowerCase(),
              placeholder: f.getAttribute('placeholder') || null,
              required: f.required || null,
              label: clean(
                w.querySelector(`label[for="${f.id}"]`)?.innerText
              ) || null,
            })),
          submitText: clean(w.querySelector('button[type="submit"] .elementor-button-text, button[type="submit"]')?.innerText),
          action: w.querySelector('form')?.getAttribute('action') || null,
        };
      }
      case 'divider.default': {
        return { ...base, text: clean(w.querySelector('.elementor-divider__text')?.innerText) || null };
      }
      /**
       * ElementsKit's accordion — **not** Elementor stock. Every selector that
       * works on Elementor's own accordion (`.elementor-tab-title`, `details`,
       * `[role="tab"]`) reports **0 items** on a page with 16, and a count of
       * zero prints as cleanly as any other number.
       *
       * The class contract is `.elementskit-card` → `.elementskit-card-header`
       * → `a.ekit-accordion--toggler` → `span.ekit-accordion-title`, with the
       * panel in `.elementskit-card-body`.
       */
      case 'elementskit-accordion.default': {
        const unsupported = [];
        const cards = [...w.querySelectorAll('.elementskit-card')];
        const items = cards.map((card, i) => {
          const toggler = card.querySelector('a.ekit-accordion--toggler, .ekit-accordion--toggler');
          const titleEl = card.querySelector('.ekit-accordion-title');
          const bodyEl = card.querySelector('.elementskit-card-body');
          const question = clean(titleEl?.innerText || titleEl?.textContent);
          return {
            index: i,
            question,
            questionSource: sourceOf(titleEl, question),
            // The numbering is authored *into* the copy ("1. What is…"), not a
            // CSS counter — `::before`/`::after` on the header are `none`. So
            // it hard-codes both the order and the two-column split, which is
            // what decision L strips. Recorded as extracted so the strip can be
            // asserted in both directions.
            answer: blocksOf(bodyEl, unsupported, `card ${i + 1}`),
            // Kept beside the parsed form so a gate can check the parser's tag
            // coverage against the source markup rather than against the
            // parser's own opinion of what it saw.
            answerHtml: (bodyEl?.innerHTML || '').trim(),
            // `textContent`, deliberately, **not** `innerText`. 14 of the 16
            // panels are collapsed, and `innerText` on a non-rendered element
            // falls back to `textContent` — so an `innerText` field here would
            // carry block separators for the two panels that happen to be open
            // on load and none for the other fourteen. One field, two
            // behaviours, keyed on presentation state: not something a verbatim
            // comparison can be built on.
            answerText: clean(bodyEl?.textContent),
            // Measured mechanics, to improve on rather than reproduce: a link
            // is not a button (Enter navigates a hash and pushes history), and
            // the togglers carry no heading semantics, so a screen reader gets
            // 16 links and no outline.
            toggler: toggler && {
              tag: toggler.tagName.toLowerCase(),
              role: toggler.getAttribute('role'),
              href: toggler.getAttribute('href'),
              expanded: toggler.getAttribute('aria-expanded') === 'true',
              controls: toggler.getAttribute('aria-controls'),
            },
          };
        });
        return {
          ...base,
          accordionId: w.querySelector('.elementskit-accordion')?.id ?? null,
          // `data-parent` on each panel is what makes a group single-open.
          singleOpen: cards.some((c) => c.querySelector('[data-parent]')),
          items,
          unsupported,
        };
      }
      default: {
        // Unknown widget: keep the raw text so nothing is silently lost.
        return { ...base, unhandled: true, text: clean(w.innerText).slice(0, 800) };
      }
    }
  };

  /** A top-level `.e-con.e-parent` (or any container) → section record. */
  const readSection = (el, index) => {
    const cls = typeof el.className === 'string' ? el.className : '';
    const hiddenClasses = cls.match(/elementor-hidden-[a-z_]+/g) || [];
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);

    // Background slideshow (the hero) lives on the container, not in a widget.
    // The image is on the `__slide__image` child; the slide itself has none.
    const slideshow = [...el.querySelectorAll('.elementor-background-slideshow__slide')]
      .filter((n) => !n.classList.contains('swiper-slide-duplicate'))
      .map((n) => {
        const imgEl = n.querySelector('.elementor-background-slideshow__slide__image') ?? n;
        const bi = getComputedStyle(imgEl).backgroundImage;
        const m = bi && bi !== 'none' ? bi.match(/url\(["']?(.*?)["']?\)/) : null;
        return m ? abs(m[1]) : null;
      })
      .filter(Boolean);

    // Elementor's own container config — the authoritative slideshow slide list
    // and timings, rather than values inferred from computed styles.
    let settings = null;
    try {
      settings = el.dataset.settings ? JSON.parse(el.dataset.settings) : null;
    } catch {
      settings = null;
    }

    const bgImage = s.backgroundImage !== 'none' ? s.backgroundImage : null;

    return {
      index,
      eid: eid(el),
      // `renders` must reflect the page as served. Sections are un-hidden later
      // so their copy can be read, which would make every value true if we
      // measured after the mutation — so consult the pre-mutation snapshot.
      renders: window.__preUnhideRenders?.[eid(el)] ?? (r.height > 0 && s.display !== 'none'),
      hiddenClasses,
      settings,
      geometry: { y: Math.round(r.top + window.scrollY), h: Math.round(r.height), w: Math.round(r.width) },
      background: {
        color: s.backgroundColor,
        image: bgImage ? (bgImage.match(/url\(["']?(.*?)["']?\)/)?.[1] ?? null) : null,
        slideshow,
      },
      widgets: [...el.querySelectorAll('[data-widget_type]')].map(readWidget),
    };
  };

  // --- snapshot true render state BEFORE any mutation ---------------------
  window.__preUnhideRenders = {};
  for (const el of document.querySelectorAll('.e-con.e-parent, .ekit-template-content-header, .ekit-template-content-footer')) {
    const id = eid(el);
    if (!id) continue;
    const r = el.getBoundingClientRect();
    window.__preUnhideRenders[id] = r.height > 0 && getComputedStyle(el).display !== 'none';
  }

  // --- un-hide disabled sections so their content can be read -------------
  // Throwaway mutation on a page we are about to close; nothing is written back.
  const unhidden = [];
  for (const el of document.querySelectorAll(
    '.elementor-hidden-desktop, .elementor-hidden-tablet, .elementor-hidden-mobile'
  )) {
    if (getComputedStyle(el).display === 'none') {
      el.style.setProperty('display', 'flex', 'important');
      unhidden.push(eid(el));
    }
  }

  const sections = [...document.querySelectorAll('.e-con.e-parent')].map(readSection);

  const header = document.querySelector('.ekit-template-content-header');
  const footer = document.querySelector('.ekit-template-content-footer');

  return {
    url: location.href,
    title: document.title,
    extractedAt: new Date().toISOString(),
    unhiddenForExtraction: unhidden,
    header: header ? readSection(header, -1) : null,
    footer: footer ? readSection(footer, 999) : null,
    sections,
  };
}

const main = async () => {
  await mkdir(RAW, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  console.log('navigating…');
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 90_000 });
  await page.waitForLoadState('load', { timeout: 60_000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready).catch(() => {});
  await page.waitForTimeout(3000);

  // Scroll so lazy images resolve to real srcs before we read them.
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.8;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 220));
    }
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 600));
  });
  await page.waitForTimeout(1500);

  const content = await page.evaluate(extractContent);

  // The booking CTA is an Elementor popup, absent from the rendered DOM.
  // Read it out of the served HTML instead.
  const popupHtml = await page.evaluate(async () => {
    const res = await fetch(location.href, { credentials: 'same-origin' });
    return res.text();
  });
  const popups = [];
  const doc = popupHtml;
  const re = /<div[^>]*data-elementor-type="popup"[^>]*data-elementor-id="(\d+)"[\s\S]*?(?=<div[^>]*data-elementor-type="popup"|<\/body>)/g;
  for (const m of doc.matchAll(re)) {
    const frag = m[0];
    popups.push({
      elementorId: m[1],
      headings: [...frag.matchAll(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/g)].map((h) => ({
        tag: `h${h[1]}`,
        text: h[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(),
      })),
      buttonTexts: [...frag.matchAll(/class="elementor-button-text"[^>]*>([\s\S]*?)</g)].map((b) =>
        b[1].replace(/\s+/g, ' ').trim()
      ),
      fieldPlaceholders: [...frag.matchAll(/placeholder="([^"]*)"/g)].map((p) => p[1]),
      widgetTypes: [...new Set([...frag.matchAll(/data-widget_type="([^"]+)"/g)].map((w) => w[1]))],
      html: frag,
    });
  }
  content.popups = popups;

  await writeFile(`${RAW}/content.json`, JSON.stringify(content, null, 2));
  await ctx.close();
  await browser.close();

  console.log(`sections: ${content.sections.length}  popups: ${popups.length}`);
  console.log(`un-hidden for extraction: ${content.unhiddenForExtraction.join(', ') || 'none'}`);

  // --- fail loudly on anything the extraction could not model ---------------
  // The artefact is written first, so a failing run still leaves the evidence
  // on disk to diagnose from. But it must not exit 0: a rich-text parser that
  // quietly drops a tag returns fewer blocks than the source holds, and fewer
  // blocks read exactly like success.
  const widgets = [content.header, ...content.sections, content.footer]
    .filter(Boolean)
    .flatMap((s) => s.widgets ?? []);

  const unhandled = widgets.filter((w) => w.unhandled);
  const unsupported = widgets.flatMap((w) => (w.unsupported ?? []).map((u) => `${w.type} ${u}`));

  if (unhandled.length) {
    console.error(`\n${unhandled.length} unhandled widget type(s):`);
    for (const w of unhandled) console.error(`  - ${w.type} (${w.eid})`);
  }
  if (unsupported.length) {
    console.error(`\n${unsupported.length} unsupported rich-text node(s):`);
    for (const u of unsupported) console.error(`  - ${u}`);
  }
  if (unhandled.length || unsupported.length) process.exit(1);
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
