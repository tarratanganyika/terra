# Task Plan: SEO pass against Google's SEO Starter Guide

## Goal
The built site covers every in-repo item of Google's SEO Starter Guide: discoverable (sitemap, robots), unambiguous (canonicals, redirects), described (titles, descriptions, alt), and marked up (Organization, WebSite, BreadcrumbList). Off-site items are listed for the owner.

## Next Step
Owner: deploy, then submit sitemap-index.xml in Search Console and run Rich Results Test on / and one itinerary.

## Current Phase
Done

## Phases

### Phase 1: Discovery & audit
- [x] Read the starter guide, record checklist in findings.md
- [x] Build site, audit all 97 pages (titles, descriptions, h1, alt, JSON-LD, anchors)
- **Status:** complete

### Phase 2: Discovery files
- [x] Sitemap via @astrojs/sitemap (excludes 404 + redirect page)
- [x] public/robots.txt pointing at sitemap
- **Status:** complete

### Phase 3: Structured data
- [x] WebSite + TravelAgency JSON-LD on the home page
- [x] BreadcrumbList on itinerary pages, mirroring the visible crumbs
- **Status:** complete

### Phase 4: Titles & snippets
- [x] Trim the 6 meta descriptions over 160 chars (7th was the 404)
- [x] Rewrite vague landing-page titles (home, itineraries, regions, trekking, cultural, FAQs)
- **Status:** complete

### Phase 5: Verify & deliver
- [x] astro check + build pass
- [x] Re-run audit; sitemap contents checked; JSON-LD parses
- [x] Summary + off-site checklist to user
- **Status:** complete

## Decisions Made
| Decision | Rationale |
|----------|-----------|
| @astrojs/sitemap over hand-rolled endpoint | Official, picks up every route incl. future ones and skips redirects; hand-rolled would duplicate route knowledge |
| No FAQPage markup | Google limited FAQ rich results to gov/health sites (2023) |
| Keep long itinerary titles | Guide asks for unique/accurate/include brand; Google truncates display only. Flag, don't churn copy |
| No per-page og:image | Social previews, not a Search signal |
| Leave coast-and-islands meta-refresh | noindex + canonical + instant refresh is treated as a permanent redirect |

## Errors Encountered
| Error | Resolution |
|-------|------------|
