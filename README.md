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

## Deploy on Cloudflare Workers

The site runs on Cloudflare Workers through the
[OpenNext adapter](https://opennext.js.org/cloudflare). `wrangler.jsonc` holds
the Worker config and `open-next.config.ts` the adapter config.

```bash
npm run cf:preview   # build, then serve the real Worker locally on :8787
npm run cf:deploy    # build, then push to the "terra" Worker
npm run cf:typegen   # regenerate cloudflare-env.d.ts after changing bindings
```

Cloudflare Workers Builds runs the same two steps on push:

| Setting                            | Value                              |
| ---------------------------------- | ---------------------------------- |
| Build command                      | `npx opennextjs-cloudflare build`  |
| Deploy command                     | `npx opennextjs-cloudflare deploy` |
| Non-production branch deploy       | `npx opennextjs-cloudflare upload` |

All three must be the adapter's own commands. `npm run build` stops at `next
build` and never writes `.open-next/`, so a following `npx wrangler deploy`
fails on the `main` that `wrangler.jsonc` points at — the worker file does not
exist. `upload` publishes a version **without** promoting it, which is what a
non-production branch wants; `deploy` there would put a feature branch straight
into production.

**The Worker name in `wrangler.jsonc` must stay `terra`.** The `WORKER_SELF_REFERENCE`
service binding points the Worker at itself by name, so a mismatch fails the deploy
with `Service binding 'WORKER_SELF_REFERENCE' references Worker '…' which was not found`.
Renaming the Worker means changing `name` and that `service` value together.
