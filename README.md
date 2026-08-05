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

A stock Next.js build — no platform adapter:

```bash
npm run build   # next build, output in .next/
npm run start   # next start, serves the production build on :3000
```

Any host that runs Node.js works: give it `npm ci && npm run build` as the build
command and `npm run start` as the start command. Node 20 or newer.

Every route on the site is statically prerendered, so `next build` writes plain
HTML for all of them and `next start` is only serving files plus `next/image`
resizing. Nothing here needs ISR, route handlers or a runtime environment.

One thing a clean checkout needs: `docs/research/terratanganyikasafaris.com/raw/public-assets.json`
is a **build input**, imported by `src/app/foundation/page.tsx` and
`src/app/components/fixtures.ts`. It is committed (see the exception in
`.gitignore`) — without it the build fails with `Module not found`.
