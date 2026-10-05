# Findings

- `src/pages/itineraries/[slug].astro` displays `Download itinerary` but the handler expands `.day` details and calls `window.print()`. A print stylesheet already exists. Honest printing/PDF wording fixes the misleading promise without adding a PDF service.
- `src/pages/index.astro` currently renders the hero action as an anchor to `/contacts/` with `data-enquire`; the bottom action also has `data-enquire`. `src/components/Enquiry.astro` delegates clicks to `dialog.showModal()`. No planning-action scroll exists in `home.ts`. The user’s scroll finding may already be addressed by pre-existing edits, which must be verified before changing it.
- Enquiry headline is currently `Make your booking today with us`; other planning copy is invitational. Use `Let’s plan your journey` and associate the dialog’s accessible name with its visible headline.
- Only phone source is `+39 371 176 4350` / `tel:+393711764350`. It is displayed in Header twice (desktop and drawer), Footer, and contacts. Source contains no +255 or WhatsApp contact. User explicitly permits labeling this as the Italy line.
- SiteLayout includes the same Enquiry component on every page. Forms create email drafts; no submission endpoint is involved.
- The workspace contains extensive prior changes, including all target components. Preserve them and compare this task’s edits against captured starting copies.
- Browser baseline: 22 of 40 checks passed. All 18 failures concern the reported booking headline, unlabeled Italy contacts and misleading download label. Hero opens the modal without scrolling at 1440/1280/390/320px, Escape restores focus, and the no-script hero link reaches the contact form.
- Header phone only becomes visible at 1800px; include 1800px and 1920px in final verification to exercise its real layout with the additional label.
- Final browser checks all pass (59/59). The phone labels do not overlap header actions at wide widths or cause horizontal overflow at mobile widths. Modal handoff from the drawer retains scroll locking; Escape restores the hero trigger focus. No browser JavaScript errors occurred.
- Visual inspection: the calmer enquiry title fits the 390px dialog; the 1920px header labels the number clearly, and itinerary helper text remains adjacent to the print action.
- During this task, additional unrelated style changes appeared in index, Header and Enquiry (chapter scrim/label, header surface and sizes, modal heading size). They were preserved. Task edits were reviewed against captured starting files to distinguish those changes.
