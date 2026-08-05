This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy

A static export — no platform adapter, no server:

```bash
npm run build      # next build, writes out/
npx serve out      # preview the export locally
```

Every route is prerendered, so `output: "export"` in `next.config.ts` turns the
build into a directory of HTML/CSS/JS. Upload `out/` anywhere that serves static
files — S3, Netlify, GitHub Pages, nginx, a Cloudflare Pages project. On a host
that builds for you: `npm ci && npm run build`, publish directory `out`.

`npm run start` does **not** apply here; `next start` needs a server build.

Two consequences of exporting, both currently fine and both worth knowing before
adding a page:

- **`next/image` is unoptimized.** A static export has no `/_next/image`
  endpoint, so `images.unoptimized` is on and the ~5 MB in `public/assets` ships
  at full size to every viewport. A `loader: "custom"` pointing at an image CDN
  is the upgrade path.
- **Nothing may need a request.** No ISR, no route handlers, no middleware, no
  `cookies()`/`headers()` — the build fails on any of them.

One thing a clean checkout needs: `docs/research/terratanganyikasafaris.com/raw/public-assets.json`
is a **build input**, imported by `src/app/foundation/page.tsx` and
`src/app/components/fixtures.ts`. It is committed (see the exception in
`.gitignore`) — without it the build fails with `Module not found`.
