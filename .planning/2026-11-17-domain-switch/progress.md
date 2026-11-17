# Progress Log

## Session: 2026-11-17

### Current Status
- **Phase:** 5 - Delivery (complete)
- **Started:** 2026-11-17

### Actions Taken
- Grepped repo for old domain `terratanganyikasafaris.com`; 7 files hit, 5 are site, 2 are research tooling (`scripts/lib/paths.mjs`, `.gitignore`) + `docs/research/` archive
- `sed` swap to `terratanganyikasafari.com` in: `astro.config.mjs`, `public/robots.txt`, `src/content/site.ts`, `src/pages/contacts.astro`, `scripts/verify-rebuild.mjs`
- Added `[[routes]] pattern = "terratanganyikasafari.com" custom_domain = true` to `wrangler.toml`
- Not deployed; not committed

### Test Results
| Test | Expected | Actual | Status |
|------|----------|--------|--------|
| `npm run build` | builds | 97 pages, sitemap-index.xml created | pass |
| `grep -rl terratanganyikasafaris dist` | no hits | no hits | pass |
| `dist/robots.txt` Sitemap | new domain | `https://terratanganyikasafari.com/sitemap-index.xml` | pass |
| sitemap `<loc>` | new domain | `https://terratanganyikasafari.com/...` | pass |
| canonical + JSON-LD on `/` | new domain | `https://terratanganyikasafari.com/` | pass |
| contacts mailto | new domain | `mailto:info@terratanganyikasafari.com` | pass |
| `npm run deploy:check` | dry-run ok | wrangler 4.129.0, 1004 assets, exits clean | pass |

### Errors
| Error | Resolution |
|-------|------------|
