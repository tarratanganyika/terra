import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every route is prerendered, so the build can emit a plain `out/` directory
  // that any static host serves directly — no Node process in production.
  output: "export",

  // A static export has no server behind `/_next/image`, but Next still emits
  // those URLs unless the optimizer is off, and every one of them 404s. This
  // serves the files in `public/assets` as they are: ~5 MB of originals, sent
  // full-size to every viewport. Swap in `loader: "custom"` with a `loaderFile`
  // the day an image CDN is worth wiring up.
  images: { unoptimized: true },
};

export default nextConfig;
