import { defineCloudflareConfig } from '@opennextjs/cloudflare';

/**
 * No cache overrides are configured on purpose.
 *
 * The adapter's template wires `incrementalCache` to an R2 bucket, which then
 * has to exist before the first deploy or wrangler fails. Every route here is
 * statically prerendered — no ISR, no `use cache`, no route handlers — so the
 * defaults (`dummy` for the incremental cache, tag cache and revalidation
 * queue) are what the app actually needs, and there is no bucket to provision.
 *
 * Add `incrementalCache: r2IncrementalCache` from
 * `@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache`
 * (plus an `NEXT_INC_CACHE_R2_BUCKET` binding in wrangler.jsonc) the day a page
 * starts revalidating.
 */
export default defineCloudflareConfig();
