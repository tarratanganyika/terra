# Findings

- Root AGENTS.md is empty; the workspace has existing uncommitted page, asset and CSS changes.
- Prior font pass explicitly capped body text at 17px mobile / 18px desktop. Current shared headings cap at 64px h1 / 52px h2 / 36px h3; h-lg caps at 48px.
- Saved Nomad component documentation reports 20px/1.7 body text and 60px section headings. Live Western Tanzania reference is reachable.
- JourneyCard uses 24–28px titles and 12px tags; some pages have separate smaller heading overrides.
- Preview is running on http://127.0.0.1:3000.

- Baseline browser measurements: 17px body / 44px h1 at 390px, 18px body / 64px h1 at 1440px. No baseline layout failures across 26 cases.
- Final tokens: body 20px; lead 22–24px; small copy 18px; labels 15px; controls 16px; h1 48–80px; h2 40–60px; h3 32–40px; compact section titles 40–50px; cards 30–32px.
- Existing large editorial hero overrides remain appropriate; maps retain their SVG coordinate-based labels.
- Visual inspection: desktop/mobile home introductions, mobile hero and enquiry, western destination editorial section, and itinerary catalogue show clean wrapping and usable spacing. Mobile itinerary teasers and region navigation remain intentionally horizontally scrollable.
- Live Nomad returned no measurable heading nodes through Chromium; reference sizes were confirmed directly from the saved theme CSS, including its breakpoints.
