/**
 * Static-export server for the verification gates.
 *
 * **This used to spawn `next start`, and commit `fe17e64` broke that.** Turning
 * on `output: "export"` makes `next start` refuse outright — *"does not work
 * with output: export"* — so every gate that needed a server (Phases 2, 3, 4 and
 * 5) stopped being runnable in the same commit, silently, because nothing re-ran
 * them afterwards. A gate that cannot start is indistinguishable from a gate
 * nobody ran.
 *
 * It now serves the exported `out/` directory itself, from this process. That is
 * also closer to the truth: `out/` is what production actually gets, and
 * `next start` was serving a Node runtime that no longer exists in the deploy.
 *
 * Two hazards the old `npx next start` version carried are gone rather than
 * fixed, because there is no child process any more:
 *
 * - `npx` is a shim that spawns the real server as a *grandchild* and does not
 *   forward SIGTERM, so killing the child left the port listening (Phase 4).
 * - A previous run's server outliving its teardown served a stale build whose
 *   chunk hashes the newer build had replaced, which cost Phase 2 a full run
 *   diagnosing 500s whose cause was not in the code at all.
 *
 * The pre-flight port check survives both of those, and a **staleness check** is
 * added: the failure Phase 2 actually suffered was measuring a build that no
 * longer matched the source, and an in-process server does not prevent that on
 * its own — you can still serve an `out/` from three commits ago.
 */
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve('out');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

const isFile = async (p) => {
  try {
    return (await stat(p)).isFile();
  } catch {
    return false;
  }
};

/**
 * URL → file, for a `next build` export with `trailingSlash` off.
 *
 * `/` is `index.html`; `/components` is `components.html`. The directory form
 * (`/components/index.html`) is tried too so this keeps working if
 * `trailingSlash` is ever turned on — a gate that breaks on a config change
 * unrelated to its subject is a gate that will be deleted.
 */
async function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);

  // Contain the resolved path inside `out/`. This server only ever faces our own
  // Playwright, but a path-traversal hole in a script that runs in CI is still a
  // path-traversal hole.
  const rel = path.normalize(clean).replace(/^(\.\.[/\\])+/, '');
  const base = path.join(ROOT, rel);
  if (!base.startsWith(ROOT)) return null;

  for (const candidate of [
    base,
    `${base}.html`,
    path.join(base, 'index.html'),
  ]) {
    if (await isFile(candidate)) return candidate;
  }
  return null;
}

/**
 * Refuses to serve an export that predates the source it is meant to represent.
 *
 * Phase 2 lost a run to a server quietly answering from a build the code had
 * moved past. Moving the server in-process removes the *stale process*, not the
 * *stale directory*, so the check is explicit.
 */
async function assertFreshExport() {
  if (!(await isFile(path.join(ROOT, 'index.html')))) {
    console.error(
      `no static export at ${ROOT}/index.html.\nRun:  npm run build`,
    );
    process.exit(1);
  }

  const builtAt = (await stat(path.join(ROOT, 'index.html'))).mtimeMs;

  let newest = { at: 0, file: null };
  const walk = async (dir) => {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(p);
      } else {
        const { mtimeMs } = await stat(p);
        if (mtimeMs > newest.at) newest = { at: mtimeMs, file: p };
      }
    }
  };
  await walk(path.resolve('src'));

  if (newest.at > builtAt) {
    const mins = Math.round((newest.at - builtAt) / 60000);
    console.error(
      `the export in out/ is older than src/.\n` +
        `  newest source: ${path.relative(process.cwd(), newest.file)} (${mins} min newer)\n` +
        `Measuring it would measure the previous build. Run:  npm run build`,
    );
    process.exit(1);
  }
}

const reachable = async (url, timeoutMs = 1500) => {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    return res.ok || res.status < 500;
  } catch {
    return false;
  }
};

/**
 * Serves `out/` on `port`. Returns the base URL and a `close()`.
 *
 * The explicit pair exists so the Phase 2–4 gates, which each grew their own
 * server lifecycle around a `try`/`finally` they already had, could adopt this
 * without reindenting several hundred lines of checks. Reindenting a passing
 * gate to change how its server starts is a large diff over an unrelated
 * subject, and large diffs over unrelated subjects are how checks get lost.
 *
 * @param {number} port
 * @returns {Promise<{ base: string, close: () => Promise<void> }>}
 */
export async function startStaticServer(port) {
  const base = `http://127.0.0.1:${port}`;

  await assertFreshExport();

  if (await reachable(base)) {
    console.error(
      `something is already listening on ${base}. It will be serving a stale build.\n` +
        `Stop it first:  fuser -k ${port}/tcp`,
    );
    process.exit(1);
  }

  const sockets = new Set();
  const server = createServer((req, res) => {
    resolveFile(req.url ?? '/')
      .then(async (file) => {
        if (!file) {
          const notFound = path.join(ROOT, '404.html');
          const body404 = (await isFile(notFound))
            ? await readFile(notFound)
            : 'Not found';
          res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
          res.end(body404);
          return;
        }
        res.writeHead(200, {
          'content-type': TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream',
          'cache-control': 'no-store',
        });
        createReadStream(file).pipe(res);
      })
      .catch((err) => {
        res.writeHead(500, { 'content-type': 'text/plain' });
        res.end(String(err));
      });
  });

  // Without this, a keep-alive connection Playwright has not closed keeps the
  // process alive after the gate has finished and the run appears to hang —
  // the exact symptom Phase 4 spent 28 minutes on, from a different cause.
  server.on('connection', (s) => {
    sockets.add(s);
    s.on('close', () => sockets.delete(s));
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });

  return {
    base,
    close: async () => {
      for (const s of sockets) s.destroy();
      await new Promise((r) => server.close(r));
    },
  };
}

/**
 * Serves `out/` on `port`, runs `body(baseUrl)`, and tears the server down
 * whatever happens.
 *
 * @param {number} port
 * @param {(base: string) => Promise<void>} body
 */
export async function withServer(port, body) {
  const { base, close } = await startStaticServer(port);
  try {
    await body(base);
  } finally {
    await close();
  }
}
