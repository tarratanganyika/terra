# Findings: domain switch

Old: `terratanganyikasafaris.com` (plural, current live site). New: `terratanganyikasafari.com`.

## Site references (changed)
- `astro.config.mjs:5` — `site:`; `Astro.site` feeds canonical (`SiteLayout.astro:8`), OG image (`SiteLayout.astro:28`), JSON-LD (`index.astro:14-20`), and `@astrojs/sitemap`
- `public/robots.txt:4` — hardcoded Sitemap URL
- `src/content/site.ts:3` — contact email
- `src/pages/contacts.astro:29` — hardcoded mailto in enquiry draft script
- `scripts/verify-rebuild.mjs:91` — test asserts the mailto

## Research references (kept)
- `scripts/lib/paths.mjs:17-28,58` — URLs + dirs for captures of the old live site
- `.gitignore:57-66` — rules for `docs/research/terratanganyikasafaris.com/`
- `docs/research/terratanganyikasafaris.com/` — scraped archive

## Deployment
- `wrangler.toml` has no routes; Worker `terra` is only on workers.dev.
- A `custom_domain` route needs the `terratanganyikasafari.com` zone active in the same Cloudflare account; wrangler creates the DNS record + cert on deploy.
