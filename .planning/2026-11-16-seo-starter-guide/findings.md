# Findings: SEO Starter Guide audit (2026-11-16)

## Guide checklist (source: developers.google.com/search/docs/fundamentals/seo-starter-guide)
- Discovery: sitemap (optional but useful), links, CSS/JS not blocked, check `site:` + Search Console URL Inspection.
- URLs: readable words; one URL per piece of content; canonical or redirect duplicates.
- Content: clear, original, up to date, people-first; anticipate search terms; descriptive anchor text.
- Title links: unique, clear, concise, accurate; include brand/location.
- Snippets: short, unique meta descriptions.
- Images: high quality, near relevant text, descriptive alt.
- Structured data: eligible rich results; breadcrumbs.
- Don't bother: meta keywords, keyword stuffing, content length, heading order, duplicate-content "penalty".

## Site audit (dist/, 97 pages)
| Item | State |
|------|-------|
| Canonical | ✅ every page, pathname-only (query params stripped), trailingSlash always |
| Titles | ✅ unique; 27 itinerary titles > 60 chars (brand suffix is 27 chars) |
| Descriptions | ✅ unique; 7 over 160 chars (home, itineraries index, 3 destinations, save-the-mountains) |
| H1 | ✅ exactly one per page |
| Alt text | ✅ all images, descriptive and specific |
| Anchor text | ✅ no generic "read more/click here" |
| Image delivery | ✅ astro:assets webp, srcset, lazy below fold |
| URLs | ✅ readable slugs, grouped under /itineraries/ and /destinations/ |
| sitemap.xml | ❌ missing |
| robots.txt | ❌ missing |
| JSON-LD | ❌ none anywhere |
| lang | ✅ en |
| coast-and-islands | static meta-refresh to /#regions with noindex + canonical (acceptable) |
| Itinerary crumbs | visible nav: Itineraries / {region} → basis for BreadcrumbList |

## Off-repo (owner must do)
- Search Console: verify domain property, submit sitemap, URL-inspect key pages.
- Cloudflare: confirm http→https and www→apex 301s.
- Google Business Profile for the Arusha office (local queries).
- Earn links: partner listings (TATO, TANAPA, Tanzania Tourist Board) already badged on site.
