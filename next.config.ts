import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every route is prerendered, so the build can emit a plain `out/` directory
  // that any static host serves directly — no Node process in production.
  output: "export",

  // The live site is WordPress, and every permalink it has ever served — every
  // inbound link, every indexed result — ends in a slash. The extraction carried
  // those hrefs verbatim, so `home.ts` links to `/terra-tanganyika/` and the nav
  // and the hero CTA both point there.
  //
  // With this off, `output: "export"` writes `out/terra-tanganyika.html`, which
  // is served at `/terra-tanganyika` and **404s at `/terra-tanganyika/`** — the
  // only form anything actually links to. Measured, not assumed: before this
  // line, the static server answered 200 for `/terra-tanganyika` and 404 for
  // `/terra-tanganyika/`. Nothing caught it until Phase 9 put a second page
  // behind a link, because the homepage is `/` either way.
  //
  // On: every route exports as `<slug>/index.html`, so the URLs we serve are the
  // URLs the old site served. Preserving the slug for SEO continuity is pointless
  // if the trailing slash it was indexed with 404s.
  trailingSlash: true,

  // A static export has no server behind `/_next/image`, but Next still emits
  // those URLs unless the optimizer is off, and every one of them 404s. This
  // serves the files in `public/assets` as they are: ~5 MB of originals, sent
  // full-size to every viewport. Swap in `loader: "custom"` with a `loaderFile`
  // the day an image CDN is worth wiring up.
  images: { unoptimized: true },
};

export default nextConfig;
