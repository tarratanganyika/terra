# Task Plan: Switch site domain to terratanganyikasafari.com

## Goal
The built site (canonical URLs, sitemap, robots.txt, structured data, OG images, contact email) and the Cloudflare Worker deployment all use `terratanganyikasafari.com` instead of `terratanganyikasafaris.com`.

## Next Step
User confirms the zone + mailbox exist on terratanganyikasafari.com, then runs `npm run deploy`.

## Current Phase
Phase 5

## Phases

### Phase 1: Discovery
- [x] Find every reference to the old domain
- [x] Separate site references from research-tool references
- **Status:** complete

### Phase 2: Edit site references
- [x] `astro.config.mjs` `site` (drives canonical, sitemap, OG, JSON-LD via `Astro.site`)
- [x] `public/robots.txt` Sitemap line
- [x] `src/content/site.ts` email
- [x] `src/pages/contacts.astro` mailto
- [x] `scripts/verify-rebuild.mjs` mailto assertion
- **Status:** complete

### Phase 3: Point the Worker at the domain
- [x] Add `custom_domain` route to `wrangler.toml`
- **Status:** complete

### Phase 4: Verify
- [x] `npm run build` passes
- [x] No old domain left in `dist/`
- [x] `npm run deploy:check` passes
- **Status:** complete

### Phase 5: Delivery
- [x] Report to user, flag email mailbox + DNS prerequisites
- **Status:** complete

## Decisions Made
| Decision | Rationale |
|----------|-----------|
| Leave `scripts/lib/paths.mjs`, `.gitignore`, `docs/research/terratanganyikasafaris.com/` unchanged | They point at the old live site the research captures were taken from; renaming breaks the capture tooling and on-disk archive |
| Change contact email to `info@terratanganyikasafari.com` | User asked to change everything; mailbox must exist on the new domain or enquiries bounce |
| Apex only as Worker custom domain, no `www` | Canonical is apex; add `www` + redirect when needed |
| Leave old `.planning/*` logs untouched | Historical records |

## Errors Encountered
| Error | Resolution |
|-------|------------|
