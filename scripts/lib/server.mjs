/**
 * `next start` lifecycle for the verification gates.
 *
 * Both halves of this are fixes for failures that already happened, from
 * opposite directions:
 *
 * - **Phase 2** spent a run diagnosing 500s on every asset and a screenshot
 *   timeout, and nothing was broken: the *previous* run's server had outlived
 *   its SIGTERM and was still serving a build whose chunk hashes the newer build
 *   had replaced. Hence the pre-flight refusal.
 * - **Phase 4** then produced that stale server itself. `npx` is a shim: it
 *   spawns the real `next start` as a *grandchild* and does not forward SIGTERM,
 *   so killing the child leaves the port listening. Hence `detached` plus a
 *   process-group kill, and a teardown that does not return until the port is
 *   actually free.
 *
 * `verify-phase3.mjs` and `verify-phase4.mjs` predate this module and keep their
 * own copies. Phase 4's is identical to this; Phase 3's carries the latent leak,
 * knowingly — its gate is green, and editing a passing gate for a defect it has
 * not exhibited is how green gates stop meaning anything.
 */
import { spawn } from 'node:child_process';

const reachable = async (url, timeoutMs = 1500) => {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    return res.ok || res.status < 500;
  } catch {
    return false;
  }
};

/**
 * Boots `next start` on `port`, runs `body(baseUrl)`, and tears the server down
 * whatever happens. Exits non-zero rather than measuring against a server it did
 * not start.
 *
 * @param {number} port
 * @param {(base: string) => Promise<void>} body
 */
export async function withServer(port, body) {
  const base = `http://127.0.0.1:${port}`;

  if (await reachable(base)) {
    console.error(
      `something is already listening on ${base}. It will be serving a stale build.\n` +
        `Stop it first:  fuser -k ${port}/tcp`,
    );
    process.exit(1);
  }

  const server = spawn('npx', ['next', 'start', '-p', String(port)], {
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: true,
  });
  let log = '';
  server.stdout.on('data', (d) => (log += d));
  server.stderr.on('data', (d) => (log += d));

  try {
    const deadline = Date.now() + 60000;
    let up = false;
    while (Date.now() < deadline && !up) {
      up = await reachable(base, 2000);
      if (!up) await new Promise((r) => setTimeout(r, 400));
    }
    if (!up) {
      console.error('server never came up:\n' + log);
      process.exit(1);
    }

    await body(base);
  } finally {
    // Negative pid = the whole process group, so the real `next start` behind the
    // `npx` shim goes too.
    const stop = (signal) => {
      try {
        process.kill(-server.pid, signal);
      } catch {
        /* already gone */
      }
    };
    stop('SIGTERM');
    await Promise.race([
      new Promise((r) => server.once('exit', r)),
      new Promise((r) => setTimeout(() => (stop('SIGKILL'), r()), 5000)),
    ]);
    /* Do not return until the port is actually free, or the next run trips its
       own pre-flight check. */
    for (let i = 0; i < 20; i += 1) {
      if (!(await reachable(base, 500))) break;
      await new Promise((r) => setTimeout(r, 250));
    }
  }
}
