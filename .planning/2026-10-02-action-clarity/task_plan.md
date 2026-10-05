# Action and contact clarity

## Goal
Resolve the four reported issues: itinerary action promises a download but prints; hero planning action adds an unnecessary scroll; enquiry headline pushes booking too early; Italian number appears without geographic context beside Arusha.

## Design and implementation plan
Use the existing Astro components and native enquiry dialog. Name the itinerary action `Print / save as PDF` with a short explanation of the browser dialog. Keep the hero action opening the enquiry immediately, retaining `/contacts/` as its no-JavaScript fallback. Use `Let’s plan your journey` as the pop-up headline. Add a shared `Italy line` label to the existing number in the desktop header, mobile drawer, footer and contact page. No verified Tanzania or WhatsApp number exists in source; use the user’s explicitly suggested Italy label.

## Phases
- [x] Inspect existing source, component behavior, project instructions and workspace changes.
- [x] Reproduce current hero/dialog behavior in the browser and record a baseline.
- [x] Implement the action copy, calmer headline and visible phone labels; preserve existing work.
- [x] Verify immediate enquiry opening, keyboard closing and focus restoration, no-script contact fallback, print invocation and readable mobile layouts.
- [x] Run Astro check/build, review the focused changes and deliver.

## Verification
- `node .planning/2026-10-02-action-clarity/verify.mjs`: 59/59 checks passed at 1920, 1800, 1440, 1280, 390 and 320px, plus JavaScript-disabled fallback.
- `npm run check`: 40 files, 0 errors, 0 warnings, 0 hints.
- `npm run build`: exit 0; 97 static pages built.
- `git diff --check`: exit 0.
- Visually inspected the 390px enquiry and 1920px itinerary/header captures. Print instructions are hidden in print view; a real A4 Mahale PDF was generated as verification evidence.

## Constraints
AGENTS.md is empty. Preserve pre-existing workspace modifications. Do not add a contact number or WhatsApp claim without a supplied verified contact. No deployment, commit or delegation requested. Execute this reversible local correction inline.

## Errors
- Local preview request failed with `failed to open socket: Operation not permitted` in the sandbox; retry with required escalation.
- A UI skill was initially looked up under the user skill root; its catalog location is `.agents/skills/make-interfaces-feel-better/SKILL.md` and was then read there.
- Chromium launch failed inside the sandbox with `sandbox_host_linux.cc:41 ... Operation not permitted`; the required escalation allowed the browser checks to run.
