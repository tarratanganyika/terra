# Cultural Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a complete `/cultural/` route in Terra Tanganyika's current design system, with grounded cultural copy, local photography, a working enquiry CTA, and browser-level verification.

**Architecture:** Add one page-specific content module and one App Router server page assembled entirely from existing shared components. Reuse the concurrent `src/content/site.ts` extraction for global chrome and keep all cultural work out of the in-progress FAQ files. Add one isolated Playwright gate, then deliberately remove `/cultural/` from the About gate's known-missing route set once the route resolves.

**Tech Stack:** Next.js 16.2 App Router, React 19 server components, TypeScript, Tailwind CSS v4, Playwright, Node.js verification scripts, local images under `public/assets/`.

---

## File Map

- Create `scripts/verify-cultural.mjs`: cultural route identity, content, accessibility, interaction, responsive, contrast, network, and asset gate.
- Create `src/content/cultural.ts`: page-specific typed content and re-exports of shared site content.
- Create `src/app/cultural/page.tsx`: string-free server route assembly and metadata.
- Create `docs/research/terratanganyikasafaris.com/raw/cultural/public-assets.json`: cultural asset provenance, dimensions, bytes, and alt contract.
- Add `public/assets/maasai-at-ngorongoro.jpg`: informative banner photograph copied from the local archive.
- Modify `scripts/verify-phase9.mjs`: remove `/cultural/` from `NOT_BUILT_YET` only after the new route passes.
- Modify `docs/superpowers/specs/2026-08-21-cultural-page-design.md`: retain the corrected informative-banner alt contract.

Do not modify the concurrent FAQ components, FAQ content, shared content types, `site.ts`, extraction scripts, or FAQ verifier scripts.

### Task 1: Add The Failing Cultural Route Gate

**Files:**
- Create: `scripts/verify-cultural.mjs`

- [ ] **Step 1: Create the browser gate before production code**

Implement a standalone script using `startStaticServer`, `chromium`, `CONTRAST_PROBE`, and `measureOverMedia`. Use:

```js
const PORT = 3121;
const BASE = `http://127.0.0.1:${PORT}`;
const PATH = '/cultural/';

const EXPECTED_COPY = [
  'Cultural Experiences',
  'Every landscape carries a living story',
  'See the highlands through local knowledge',
  'Make time to listen and learn',
  'Travel with curiosity and respect',
  'Add culture to your safari',
  'Start planning',
];
```

The gate must first fail fast when `src/app/cultural/page.tsx` does not exist, then assert all of these browser behaviors once the route source exists and exit non-zero when any fails:

```text
GET /cultural/ returns 200
exactly one h1, with text "Cultural Experiences"
all EXPECTED_COPY strings appear in authored visible text
main section order contains cultural-introduction, ngorongoro, lake-eyasi, travel-principles
no skipped heading levels
maasai-at-ngorongoro.jpg, maasai-2-at-ngorongoro.jpg, and hadzabe.jpg decode
the four cultural assets exist in raw/cultural/public-assets.json
the three informative image alts equal their manifest declarations
"Start planning" is a button, not a link
clicking "Start planning" opens the enquiry dialog; Escape closes it and restores focus
no /contacts/ link exists inside main
split sections are two-column at 1440 and vertically stacked at 768 and 390
no horizontal overflow at 390, 768, and 1440
all flat-ground and over-media contrast probes have samples and no failures
no third-party requests, request failures, or 4xx/5xx asset responses
```

- [ ] **Step 2: Run the gate against the clean baseline and verify RED**

Run:

```bash
node scripts/verify-cultural.mjs
```

Expected: exit 1. The primary failure must report that `src/app/cultural/page.tsx` is absent; it must not fail because of a syntax error, stale export, unavailable browser, or an unrelated concurrently edited source file. Once the route source is created, this fail-fast guard falls through to the full `/cultural/` browser contract.

- [ ] **Step 3: Commit the verified failing gate**

```bash
git add scripts/verify-cultural.mjs
git commit -m "test: define cultural page contract"
```

### Task 2: Add Grounded Content And The Banner Asset

**Files:**
- Create: `src/content/cultural.ts`
- Create: `docs/research/terratanganyikasafaris.com/raw/cultural/public-assets.json`
- Add: `public/assets/maasai-at-ngorongoro.jpg`

- [ ] **Step 1: Copy and verify the local banner photograph**

Copy `old/wp-content/uploads/2024/09/maasai-at-ngorongoro.jpg` to `public/assets/maasai-at-ngorongoro.jpg`. Verify the copied file decodes at 1399x930 and is byte-identical to the source.

Expected alt:

```text
A Maasai guide carrying a spear looks over the Ngorongoro Crater from the highland rim
```

- [ ] **Step 2: Record the four cultural image contracts**

Create `docs/research/terratanganyikasafaris.com/raw/cultural/public-assets.json` with the same per-entry fields used by the existing page manifests. Record these exact source facts:

```json
{
  "assets": {
    "hadzabe.jpg": {
      "src": "/assets/hadzabe.jpg",
      "alt": "A Hadzabe man drawing on a carved stone pipe, exhaling smoke, in bright sun outside a thatched dwelling",
      "decorative": false,
      "width": 1447,
      "height": 962,
      "bytes": 175213,
      "source": "2024/09/Hadzabe.jpg",
      "resolvedVia": "exact",
      "referencedBy": ["lake-eyasi media section"]
    },
    "image-69.jpg": {
      "src": "/assets/image-69.jpg",
      "alt": "Maasai men in traditional shukas performing the adumu jumping dance at a village",
      "decorative": true,
      "width": 1521,
      "height": 1013,
      "bytes": 239554,
      "source": "2024/09/Image-69.jpg",
      "resolvedVia": "exact",
      "referencedBy": ["plan CTA decorative background"]
    },
    "maasai-2-at-ngorongoro.jpg": {
      "src": "/assets/maasai-2-at-ngorongoro.jpg",
      "alt": "A Maasai guide and two visitors looking out over the Ngorongoro highlands from a grassy ridge",
      "decorative": false,
      "width": 1191,
      "height": 784,
      "bytes": 86278,
      "source": "2024/09/maasai-2-at-ngorongoro.jpg",
      "resolvedVia": "exact",
      "referencedBy": ["ngorongoro media section"]
    },
    "maasai-at-ngorongoro.jpg": {
      "src": "/assets/maasai-at-ngorongoro.jpg",
      "alt": "A Maasai guide carrying a spear looks over the Ngorongoro Crater from the highland rim",
      "decorative": false,
      "width": 1399,
      "height": 930,
      "bytes": 71812,
      "source": "2024/09/maasai-at-ngorongoro.jpg",
      "resolvedVia": "explicit",
      "referencedBy": ["cultural page banner"]
    }
  }
}
```

The gate must compare the files on disk and the `cultural.ts` declarations against this manifest. The CTA entry is decorative in its rendered role even though the source photo itself is descriptive.

- [ ] **Step 3: Add the typed content module**

Create `src/content/cultural.ts` with only existing section interfaces:

```ts
import type {
  ImageAsset,
  MediaTextContent,
  PageBannerContent,
  StatementContent,
} from '@/types/content';

export { enquiry, footer, header, newsletter, newsletterImage } from './site';

const images = {
  banner: {
    src: '/assets/maasai-at-ngorongoro.jpg',
    alt: 'A Maasai guide carrying a spear looks over the Ngorongoro Crater from the highland rim',
    width: 1399,
    height: 930,
  },
  ngorongoro: {
    src: '/assets/maasai-2-at-ngorongoro.jpg',
    alt: 'A Maasai guide and two visitors looking out over the Ngorongoro highlands from a grassy ridge',
    width: 1191,
    height: 784,
  },
  eyasi: {
    src: '/assets/hadzabe.jpg',
    alt: 'A Hadzabe man drawing on a carved stone pipe, exhaling smoke, in bright sun outside a thatched dwelling',
    width: 1447,
    height: 962,
  },
  dance: {
    src: '/assets/image-69.jpg',
    alt: 'Maasai men in traditional shukas performing the adumu jumping dance at a village',
    width: 1521,
    height: 1013,
  },
} satisfies Record<string, ImageAsset>;

export const banner: PageBannerContent = {
  heading: { serif: 'Cultural', script: 'Experiences' },
  image: images.banner,
};

export const introduction: StatementContent = {
  eyebrow: 'MEET TANZANIA',
  heading: { serif: 'Every landscape carries', script: 'a living story' },
  body: [
    'A safari becomes more meaningful when there is time to meet the people who know these landscapes as home. Terra Tanganyika weaves cultural experiences into personal journeys, creating space for conversation, context, and a deeper understanding of Tanzania.',
  ],
};

export const ngorongoro: MediaTextContent = {
  eyebrow: 'NGORONGORO HIGHLANDS',
  heading: { serif: 'See the highlands through', script: 'local knowledge' },
  body: [
    'Around Ngorongoro, the landscape is also a place of home, work, and tradition. Time with a Maasai guide adds human context to the country you have come to explore.',
    'The experience can be woven into a wider safari at a pace that leaves room for conversation, questions, and the view itself.',
  ],
  image: images.ngorongoro,
  imageSide: 'left',
};

export const lakeEyasi: MediaTextContent = {
  eyebrow: 'LAKE EYASI',
  heading: { serif: 'Make time to', script: 'listen and learn' },
  body: [
    'At Lake Eyasi, time with Hadzabe hosts offers a different perspective on the land and the knowledge carried through daily life.',
    'Our guides shape the visit around your interests, keeping the experience personal and giving the encounter the attention it deserves.',
  ],
  image: images.eyasi,
  imageSide: 'right',
};

export const principles: MediaTextContent = {
  eyebrow: 'HOW WE TRAVEL',
  heading: { serif: 'Travel with curiosity', script: 'and respect' },
  body: [
    'The same standards that guide every Terra Tanganyika safari shape our cultural experiences.',
  ],
  cards: [
    {
      icon: 'check-decagram',
      title: 'Local Expertise',
      body: 'Our guides bring knowledge of Tanzania’s landscapes, wildlife, and communities into every journey.',
    },
    {
      icon: 'check-decagram',
      title: 'Tailored Experiences',
      body: 'We shape each visit around your interests and the rhythm of the wider safari.',
    },
    {
      icon: 'check-decagram',
      title: 'Responsible Tourism',
      body: 'We travel with respect for the people, wildlife, and places that make each experience possible.',
    },
  ],
};

export const planCta: MediaTextContent = {
  eyebrow: 'PLAN WITH US',
  heading: { serif: 'Add culture to', script: 'your safari' },
  body: [
    'Tell us how you want to travel and our team will help shape a personal itinerary that connects wildlife, landscape, and culture.',
  ],
  image: images.dance,
  cta: {
    label: 'Start planning',
    href: '#',
    variant: 'primary',
    opensEnquiry: true,
  },
};
```

- [ ] **Step 4: Run static checks while the browser gate remains RED**

Run `npm run lint` and `npm run build`; both must pass. Run `node scripts/verify-cultural.mjs`; it must still fail for the missing route, proving content data alone does not satisfy the page contract.

- [ ] **Step 5: Commit content, manifest, and asset**

```bash
git add src/content/cultural.ts public/assets/maasai-at-ngorongoro.jpg docs/research/terratanganyikasafaris.com/raw/cultural/public-assets.json
git commit -m "feat: add cultural page content"
```

### Task 3: Assemble The Current-Standard Route

**Files:**
- Create: `src/app/cultural/page.tsx`

- [ ] **Step 1: Add the string-free server route**

Use typed static metadata and the current section order:

```tsx
import type { Metadata } from 'next';
import { CopyrightBar } from '@/components/CopyrightBar';
import { CtaBand } from '@/components/CtaBand';
import { MediaTextSection } from '@/components/MediaTextSection';
import { NewsletterBand } from '@/components/NewsletterBand';
import { PageBanner } from '@/components/PageBanner';
import { SiteChrome } from '@/components/SiteChrome';
import { SiteFooter } from '@/components/SiteFooter';
import { StatementSection } from '@/components/StatementSection';
import * as content from '@/content/cultural';

export const metadata: Metadata = {
  title: 'Cultural Experiences — Terra Tanganyika Safaris',
  description:
    'Add meaningful cultural experiences in the Ngorongoro highlands and Lake Eyasi to a tailor-made Tanzania safari with Terra Tanganyika.',
};

export default function CulturalExperiences() {
  return (
    <>
      <SiteChrome content={content.header} enquiry={content.enquiry} />
      <main>
        <PageBanner content={content.banner} />
        <StatementSection content={content.introduction} id="cultural-introduction" />
        <MediaTextSection content={content.ngorongoro} id="ngorongoro" />
        <MediaTextSection content={content.lakeEyasi} id="lake-eyasi" />
        <MediaTextSection content={content.principles} id="travel-principles" />
        <CtaBand content={content.planCta} />
        <NewsletterBand content={content.newsletter} image={content.newsletterImage} />
      </main>
      <SiteFooter content={content.footer} />
      <CopyrightBar copyright={content.footer.copyright} />
    </>
  );
}
```

- [ ] **Step 2: Build and verify GREEN**

Run:

```bash
npm run build
node scripts/verify-cultural.mjs
```

Expected: `/cultural/` appears in the static route table and every cultural gate check passes.

- [ ] **Step 3: Refactor only if the gate exposed duplication**

No new component is expected. If route assembly reveals a repeated page-only unit, extract only after the gate is green and rerun it immediately. Do not refactor concurrent FAQ work.

- [ ] **Step 4: Commit route assembly**

```bash
git add src/app/cultural/page.tsx
git commit -m "feat: assemble cultural experiences page"
```

### Task 4: Update Cross-Page Route Expectations

**Files:**
- Modify: `scripts/verify-phase9.mjs`

- [ ] **Step 1: Prove the old pin now fails for the intended reason**

Run `node scripts/verify-phase9.mjs` after the cultural route builds. Expected: the link check fails because `/cultural/` returns 200 while `NOT_BUILT_YET` still expects 404.

- [ ] **Step 2: Remove only `/cultural/` from `NOT_BUILT_YET`**

Keep `/faqs/`, `/wildlife/`, `/mt-trekking/`, `/zanzibar/`, `/articles/`, `/gallery/`, and `/contacts/` unchanged unless their concurrent routes have independently landed and their own work updates the gate.

- [ ] **Step 3: Rerun affected gates one at a time**

Run:

```bash
node scripts/verify-phase9.mjs
node scripts/verify-phase10.mjs
node scripts/verify-cultural.mjs
```

Expected: all pass. Run one at a time to avoid Chromium/sharp memory contention.

- [ ] **Step 4: Commit the route expectation change**

```bash
git add scripts/verify-phase9.mjs
git commit -m "test: mark cultural route as built"
```

### Task 5: Final Verification And Visual Review

**Files:**
- Update: `.planning/cultural/task_plan.md`
- Update: `.planning/cultural/findings.md`
- Update: `.planning/cultural/progress.md`

- [ ] **Step 1: Run complete static verification**

Run `npm run lint`, `npm run build`, `node scripts/verify-cultural.mjs`, and the affected prior gates one at a time. Record exact pass counts and any warnings.

- [ ] **Step 2: Start the current Next.js development server**

Run `npm run dev` on the first free local port. Keep the server running through user review and provide `http://localhost:<port>/cultural/`.

- [ ] **Step 3: Capture and inspect final screenshots**

Use Playwright at 1440x900 and 390x844. Save full-page and viewport captures under `/tmp`, inspect them with `view_image`, and verify:

```text
the logo and "Cultural Experiences" are first-viewport signals
the page matches current homepage/About typography and spacing
banner crop keeps the guide visible without colliding with title/nav
alternating sections read correctly at desktop and stack at mobile
no text/image/button overlap or clipped long words
feature cards are not nested and do not become decorative page cards
the Hadzabe photograph is paired with specific context, not used as a background
CTA, newsletter, footer, and enquiry modal match the current pages
```

- [ ] **Step 4: Run interaction checks on the live dev page**

Keyboard-test the header menu, cultural CTA, enquiry modal focus trap, Escape close, focus restoration, and newsletter validation. Confirm no console errors or failed requests.

- [ ] **Step 5: Update persistent planning files and report the review URL**

Mark all completed phases, record final commands/results, and leave unrelated FAQ work intact. The final response links the key files, reports verification, and gives the cultural review URL.
