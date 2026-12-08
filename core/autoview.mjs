// The viewer starts itself: a session opened on a repo with a board makes
// sure one `k2 view` runs on this machine, and is told where. One server
// already shows every board beside its repo, so one is enough. The port is
// the lock: two sessions starting at once both try, one gets the port, the
// other's viewer ends at once. Once started it runs until it is stopped by
// hand or the machine goes down (the owner's decision, ticket 261208180001
// Q1); there is no switch to turn this off (Q2).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const DEFAULT_PORT = 4322;
const RUN = fileURLToPath(new URL('./run.mjs', import.meta.url));
const STARTUP_MS = 5000; // a hook has ten seconds; the first look takes at most two

// What answers on the port: { viewer: { root, boards, pid } }, { free: true }
// when nothing listens, or { other: true } for anything that is not a viewer.
function probe(port, timeout = 2000) {
  return new Promise((resolve) => {
    const req = http.get({ host: '127.0.0.1', port, path: '/api/viewer', headers: { host: `127.0.0.1:${port}` }, timeout }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (c) => { if (body.length < 1e6) body += c; });
      res.on('end', () => {
        try {
          const v = JSON.parse(body);
          if (res.statusCode === 200 && v.viewer === 'kerjaan2' && typeof v.root === 'string' && Array.isArray(v.boards)) return resolve({ viewer: v });
        } catch {}
        resolve({ other: true });
      });
      res.on('error', () => resolve({ other: true }));
    });
    req.on('timeout', () => req.destroy(Object.assign(new Error('timeout'), { code: 'ETIMEDOUT' })));
    req.on('error', (e) => resolve(e.code === 'ECONNREFUSED' ? { free: true } : { other: true }));
  });
}

const real = (p) => {
  try {
    return fs.realpathSync(p);
  } catch {
    return path.resolve(p);
  }
};
const serves = (v, root) => v.boards.some((rel) => real(path.join(v.root, rel)) === real(root));

// Makes sure a viewer runs, and says in one line what a session should know.
export async function ensureViewer(boardRoot, k = 'k2') {
  // Tests point this at a port of their own; nobody else sets it.
  const port = Number(process.env.K2_VIEWER_PORT) || DEFAULT_PORT;
  const url = `http://127.0.0.1:${port}/`;
  const byHand = `To start one by hand, run \`${k} view --port <another port>\` in a terminal or in the background (it stays up until stopped).`;
  const running = (v, how) => (serves(v, boardRoot)
    ? `kerjaan2 viewer ${how} at ${url} (read-only; this board and every board beside it). Give the owner this address when the board comes up.`
    : `kerjaan2 viewer ${how} at ${url}, but it shows the boards under ${v.root}, not this one. ${byHand}`);
  let seen = await probe(port);
  if (seen.viewer) return running(seen.viewer, 'already running');
  if (seen.other) return `kerjaan2 viewer: port ${port} is used by another program, so no viewer was started. ${byHand}`;

  // Nothing listens: start one, cut loose from this session, and wait until it answers.
  const env = { ...process.env };
  for (const name of ['K2_ROLE', 'K2_AGENT', 'K2_HOME', 'K2_BOARD']) delete env[name];
  let ended = false;
  let pid = null;
  try {
    const child = spawn(process.execPath, [RUN, 'view', '--port', String(port)], { cwd: boardRoot, env, detached: true, stdio: 'ignore' });
    child.on('error', () => { ended = true; });
    child.on('exit', () => { ended = true; });
    pid = child.pid;
    child.unref();
  } catch {
    ended = true;
  }
  const until = Date.now() + STARTUP_MS;
  while (Date.now() < until) {
    await new Promise((r) => setTimeout(r, 100));
    seen = await probe(port, Math.max(300, until - Date.now()));
    if (seen.viewer) return running(seen.viewer, seen.viewer.pid === pid ? 'started in the background' : 'already running');
    if (seen.other) return `kerjaan2 viewer: port ${port} is used by another program, so no viewer was started. ${byHand}`;
    if (ended) break;
  }
  return `kerjaan2 viewer: could not be started on port ${port}. ${byHand}`;
}
