// One test run with a time limit, started by k2 as its own process (k2 itself
// is synchronous and cannot keep a clock while it waits). The command runs in
// a process group of its own, its output goes to a file (never a pipe a
// leftover server could hold open), and when it ends, reaches the limit, or
// the k2 that started it goes away, the whole group is stopped: whatever the
// tests started (a server, a browser, a watcher) ends with them.
//
// In: K2_CMD, K2_LIMIT_MS, K2_OUT (the output file), K2_CHILD (a file in the
// test lock to name the group in, or empty). Out: one line of JSON on stdout,
// { exit, timedOut, seconds }.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const cmd = process.env.K2_CMD || '';
const limit = Number(process.env.K2_LIMIT_MS) || 15 * 60000;
const fd = fs.openSync(process.env.K2_OUT, 'w');
const env = { ...process.env };
for (const k of ['K2_CMD', 'K2_LIMIT_MS', 'K2_OUT', 'K2_CHILD']) delete env[k];

const t0 = Date.now();
const parent = process.ppid;
let timedOut = false;
let done = false;

const child = spawn('sh', ['-c', cmd], { detached: true, stdio: ['ignore', fd, fd], env });
const group = child.pid;

const alive = () => {
  try {
    process.kill(-group, 0);
    return true;
  } catch {
    return false;
  }
};
const killGroup = (sig) => {
  try {
    process.kill(-group, sig);
  } catch {}
};

if (process.env.K2_CHILD && group) {
  // The test lock stays held while this group lives, and a waiter may end a
  // group whose k2 is gone once it is past its deadline.
  try {
    fs.writeFileSync(process.env.K2_CHILD, String(group));
    fs.writeFileSync(path.join(path.dirname(process.env.K2_CHILD), 'deadline'), String(t0 + limit + 30000));
  } catch {}
}

function finish(exit) {
  if (done) return;
  done = true;
  process.stdout.write(JSON.stringify({ exit, timedOut, seconds: (Date.now() - t0) / 1000 }) + '\n');
  process.exit(0);
}

// Ask nicely, then make sure: what is left of the group a second later is killed.
function sweep(then) {
  if (!alive()) return then();
  killGroup('SIGTERM');
  const until = Date.now() + 1000;
  const tick = setInterval(() => {
    if (alive() && Date.now() < until) return;
    clearInterval(tick);
    killGroup('SIGKILL');
    then();
  }, 50);
}

const timer = setTimeout(() => {
  timedOut = true;
  sweep(() => {});
}, limit);

child.on('error', () => {
  clearTimeout(timer);
  finish(127);
});
child.on('exit', (code, signal) => {
  clearTimeout(timer);
  const exit = timedOut ? 124 : code ?? 128 + (signal ? ({ SIGHUP: 1, SIGINT: 2, SIGKILL: 9, SIGTERM: 15 }[signal] || 0) : 0);
  // The run is over when its command is: what it left running goes too.
  sweep(() => finish(exit));
});

// The k2 that waits for this is gone, or is being stopped: so is the run.
const abandon = () => {
  killGroup('SIGKILL');
  process.exit(1);
};
for (const sig of ['SIGTERM', 'SIGINT', 'SIGHUP']) process.on(sig, abandon);
setInterval(() => {
  if (process.ppid !== parent) abandon();
}, 1000).unref();
