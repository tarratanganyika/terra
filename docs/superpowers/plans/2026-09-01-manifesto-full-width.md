# Manifesto Full-Width Implementation Plan

> **Superseded after implementation:** The user later required the manifesto to
> keep `HOME_WIDE_CONTAINER` and approved normal body-size copy wrapping onto a
> second line. The final acceptance criteria live in
> `docs/superpowers/specs/2026-09-01-manifesto-full-width-design.md`; do not
> execute the obsolete 20px-frame steps below.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give only the homepage manifesto a `calc(100% - 40px)` desktop frame and keep its destination run on one line without overflow from 1241px upward.

**Architecture:** Add one rendered-browser contract dedicated to the manifesto, then implement the width and responsive typography locally in `ManifestoSection`. Keep `HOME_WIDE_CONTAINER` unchanged and revise the older Phase 10 gate only where its manifesto expectation is superseded.

**Tech Stack:** Next.js 16.2 App Router, React 19 Server Components, Tailwind CSS 4 utilities, Playwright, Node.js ESM verification scripts.

---

## File map

- Create `scripts/verify-manifesto-width.mjs`: rendered geometry contract at five viewports.
- Modify `src/components/ManifestoSection.tsx`: section-local frame, one-line desktop destination run, and accurate image `sizes`.
- Modify `scripts/verify-phase10-wide-container.mjs`: preserve the shared homepage frame assertions while recognizing the approved manifesto exception.

### Task 1: Add the failing rendered-layout contract

**Files:**

- Create: `scripts/verify-manifesto-width.mjs`

- [ ] **Step 1: Write the focused browser test**

Create `scripts/verify-manifesto-width.mjs` with this complete implementation:

```js
/**
 * Manifesto width regression gate.
 *
 * With MANIFESTO_BASE_URL set, measure an existing development server for the
 * RED/GREEN loop. Without it, serve the fresh static export from `out/`.
 */
import { chromium } from 'playwright';
import { withServer } from './lib/server.mjs';

const PORT = 3262;
const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1241, height: 900 },
  { width: 1440, height: 900 },
  { width: 1800, height: 1000 },
];

const results = [];
const check = (ok, label, detail = '') => {
  results.push({ ok: Boolean(ok), label, detail });
  console.log(`${ok ? '✓' : '✗'} ${label}${detail ? ` — ${detail}` : ''}`);
};
const near = (actual, expected, tolerance = 1.1) =>
  actual != null && Math.abs(actual - expected) <= tolerance;
const aligned = (actual, expected) =>
  actual && near(actual.left, expected.left) && near(actual.right, expected.right);

const probe = () => {
  const one = (value) => +value.toFixed(1);
  const box = (element) => {
    if (!element) return null;
    const rect = element.getBoundingClientRect();
    return {
      left: one(rect.left),
      right: one(rect.right),
      width: one(rect.width),
    };
  };
  const section = document.querySelector('[data-manifesto]');
  const children = section ? [...section.children] : [];
  const top = children[0] || null;
  const figure = section?.querySelector('figure') || null;
  const bottom = children.at(-1) || null;
  const list = top?.querySelector('ul') || null;
  const style = list ? getComputedStyle(list) : null;
  const lineTops = [];

  if (list) {
    const walker = document.createTreeWalker(list, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent?.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const rect of range.getClientRects()) {
        if (rect.width > 0 && rect.height > 0) lineTops.push(one(rect.top));
      }
    }
  }

  const experienceFrame = document.querySelector(
    '[data-home-section="experiences"] section > div',
  );

  return {
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    top: box(top),
    figure: box(figure),
    bottom: box(bottom),
    neighbor: box(experienceFrame),
    list: list
      ? {
          box: box(list),
          clientWidth: list.clientWidth,
          scrollWidth: list.scrollWidth,
          lineCount: new Set(lineTops).size,
          maxWidth: style.maxWidth,
          whiteSpace: style.whiteSpace,
        }
      : null,
  };
};

async function measure(base) {
  const browser = await chromium.launch();
  const measurements = {};
  try {
    for (const viewport of VIEWPORTS) {
      const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
      await page.goto(`${base.replace(/\/$/, '')}/`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready.then(() => true));
      measurements[viewport.width] = await page.evaluate(probe);
      await page.close();
    }
  } finally {
    await browser.close();
  }
  return measurements;
}

let measurements;
if (process.env.MANIFESTO_BASE_URL) {
  measurements = await measure(process.env.MANIFESTO_BASE_URL);
} else {
  await withServer(PORT, async (base) => {
    measurements = await measure(base);
  });
}

for (const viewport of VIEWPORTS) {
  const measured = measurements[viewport.width];
  check(measured.overflow <= 1, `${viewport.width}: page has no horizontal overflow`, `${measured.overflow}px`);

  if (viewport.width < 1241) {
    const inset = { left: viewport.width * 0.05, right: viewport.width * 0.95 };
    const full = { left: 0, right: viewport.width };
    check(aligned(measured.top, inset), `${viewport.width}: manifesto heading keeps the existing inset`);
    check(aligned(measured.bottom, inset), `${viewport.width}: closing copy keeps the existing inset`);
    check(aligned(measured.figure, full), `${viewport.width}: photograph remains edge to edge`);
    continue;
  }

  const frame = { left: 20, right: viewport.width - 20 };
  check(aligned(measured.top, frame), `${viewport.width}: manifesto heading uses the 20px frame`);
  check(aligned(measured.list?.box, frame), `${viewport.width}: destination list uses the 20px frame`);
  check(aligned(measured.figure, frame), `${viewport.width}: photograph uses the 20px frame`);
  check(aligned(measured.bottom, frame), `${viewport.width}: closing copy uses the 20px frame`);
  check(measured.list?.maxWidth === 'none', `${viewport.width}: destination list has no max-width`, String(measured.list?.maxWidth));
  check(measured.list?.whiteSpace === 'nowrap', `${viewport.width}: destination list does not wrap`, String(measured.list?.whiteSpace));
  check(measured.list?.lineCount === 1, `${viewport.width}: destination list renders on one line`, `${measured.list?.lineCount} lines`);
  check(
    measured.list && measured.list.scrollWidth <= measured.list.clientWidth + 1,
    `${viewport.width}: destination list fits its frame`,
    `${measured.list?.scrollWidth}px in ${measured.list?.clientWidth}px`,
  );

  const sharedWidth = Math.min(viewport.width * 0.9, 1440);
  const shared = {
    left: (viewport.width - sharedWidth) / 2,
    right: (viewport.width + sharedWidth) / 2,
  };
  check(aligned(measured.neighbor, shared), `${viewport.width}: neighboring homepage section keeps the shared frame`);
}

const failed = results.filter((result) => !result.ok);
console.log(`\n${failed.length ? 'FAIL' : 'PASS'}: ${results.length - failed.length}/${results.length} checks`);
if (failed.length) process.exit(1);
```

- [ ] **Step 2: Run the test and verify RED**

Run against the existing development server:

```bash
MANIFESTO_BASE_URL=http://127.0.0.1:3000 node scripts/verify-manifesto-width.mjs
```

Expected: `FAIL`. At 1241px and above, the current 90% frame, `max-width`, normal wrapping, and multi-line result fail for the requested reasons. Narrow-screen preservation and the neighboring frame pass.

- [ ] **Step 3: Commit the failing contract in isolation**

```bash
git add scripts/verify-manifesto-width.mjs
git commit -m "test: define manifesto full-width contract"
```

### Task 2: Implement the section-local desktop frame

**Files:**

- Modify: `src/components/ManifestoSection.tsx:93-168`

- [ ] **Step 1: Add the local frame constant**

Add above `ManifestoSection`:

```ts
const MANIFESTO_CONTAINER = `${HOME_WIDE_CONTAINER} nav:w-[calc(100%-40px)] nav:max-w-none`;
```

Use `MANIFESTO_CONTAINER` for the top copy wrapper, figure, and bottom copy wrapper. Do not edit `HOME_WIDE_CONTAINER` in `src/lib/section.ts`.

- [ ] **Step 2: Implement the desktop destination run**

Replace the list and separator classes with:

```tsx
<ul className="max-w-[68ch] list-none pt-8 text-body text-ink nav:max-w-none nav:whitespace-nowrap nav:text-[clamp(0.75rem,1vw,1.125rem)]">
  {examples.map((example, index) => (
    <li
      key={example.id}
      className={
        index === 0
          ? 'inline'
          : "inline before:px-3 before:text-stone-dark before:content-['/'] nav:before:px-[clamp(0.25rem,0.4vw,0.5rem)]"
      }
    >
      <span className="font-semibold">{example.place}</span> {example.detail}
    </li>
  ))}
</ul>
```

Keep the existing copy and semantic list markup unchanged.

- [ ] **Step 3: Make the image width description accurate**

Replace the image `sizes` value with:

```tsx
sizes="(max-width: 768px) 100vw, (max-width: 1240px) 90vw, calc(100vw - 40px)"
```

Update the surrounding comments so they describe the manifesto-specific desktop frame rather than the old shared frame.

- [ ] **Step 4: Run the focused test and verify GREEN**

```bash
MANIFESTO_BASE_URL=http://127.0.0.1:3000 node scripts/verify-manifesto-width.mjs
```

Expected: `PASS`, with every desktop line count equal to one, every manifesto frame at `20..viewport-20`, and no horizontal overflow.

- [ ] **Step 5: Commit the implementation in isolation**

```bash
git add src/components/ManifestoSection.tsx
git commit -m "fix: widen homepage manifesto section"
```

### Task 3: Reconcile the existing wide-container gate

**Files:**

- Modify: `scripts/verify-phase10-wide-container.mjs:226-248`

- [ ] **Step 1: Separate the approved manifesto exception**

Remove the three manifesto entries from the shared-frame loop. Before that loop, add:

```js
const manifestoExpected = { left: 20, right: viewport.width - 20 };
for (const [name, frame] of [
  ['manifesto lead', measured.frames.manifestoTop.border],
  ['Natron image', measured.frames.natron],
  ['manifesto statement', measured.frames.manifestoBottom.border],
]) {
  check(
    aligned(frame, manifestoExpected),
    `${viewport.width}: ${name} uses the manifesto frame`,
    frame
      ? `${frame.left}..${frame.right}; expected ${manifestoExpected.left}..${manifestoExpected.right}`
      : 'missing',
  );
}
```

Keep Beyond the Iconic, destinations, experiences, journeys, reasons, purpose copy, recognition, and the final CTA in the existing shared-frame loop.

- [ ] **Step 2: Build and run both layout gates**

```bash
npm run build
node scripts/verify-manifesto-width.mjs
node scripts/verify-phase10-wide-container.mjs
```

Expected: build succeeds; both gates report `PASS`.

- [ ] **Step 3: Commit the reconciled legacy gate**

```bash
git add scripts/verify-phase10-wide-container.mjs
git commit -m "test: recognize manifesto width exception"
```

### Task 4: Final verification and visual inspection

**Files:**

- No production files beyond those listed above.

- [ ] **Step 1: Run static checks**

```bash
npm run lint
npm run build
```

Expected: both commands exit 0 without new errors.

- [ ] **Step 2: Run the relevant browser gates**

```bash
node scripts/verify-manifesto-width.mjs
node scripts/verify-phase10-wide-container.mjs
node scripts/verify-homepage-composition.mjs
node scripts/verify-homepage-final.mjs
```

Expected: all four gates report `PASS`; the two broader gates confirm no overflow and no collateral homepage geometry regression.

- [ ] **Step 3: Capture and inspect the desktop result**

Capture the manifesto at 1440px and 1800px from the fresh static export. Confirm visually that the complete destination run is one line, all four manifesto elements align at 20px, the photograph keeps its bottom crop, and the next section retains its narrower frame.

- [ ] **Step 4: Review the final diff**

```bash
git diff HEAD~3 --check
git diff HEAD~3 --stat
git status --short
```

Expected: the three task commits contain only the focused test, component, and legacy-gate changes. Pre-existing unrelated working-tree changes remain untouched.
