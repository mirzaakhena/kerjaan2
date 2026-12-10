// The test runs of a ticket, read from the files `k2` keeps beside the board
// while it runs them (core/cmd-work.mjs): `<id>.log` and `<id>.pid` for the
// project's test_command (`k2 test`, submit, the merge), `<id>.own.log` and
// `<id>.own.pid` for a command of the agent's own or a copy elsewhere. A run
// is live while the k2 named in its pid file is. How it ended is on the
// ticket's log (`test` events) and in `<id>.own.json`. Nothing here writes.
import fs from 'node:fs';
import path from 'node:path';
import * as B from '../core/board.mjs';
import { StringDecoder } from 'node:string_decoder';
import { tapParser } from './tap.mjs';

export const KINDS = [['test', ''], ['own', '.own']];
const ms = (t) => (t ? new Date(String(t).replace(' ', 'T')).getTime() : null);

const pidAlive = (pid) => {
  if (!pid) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};
const readNum = (file) => {
  try {
    return Number(fs.readFileSync(file, 'utf8')) || 0;
  } catch {
    return 0;
  }
};
const readJson = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
};

export function tailOf(file, lines = 12, bytes = 16 * 1024) {
  try {
    const size = fs.statSync(file).size;
    const fd = fs.openSync(file, 'r');
    const buf = Buffer.alloc(Math.min(size, bytes));
    fs.readSync(fd, buf, 0, buf.length, size - buf.length);
    fs.closeSync(fd);
    return buf.toString('utf8').split('\n').filter((l) => l.trim()).slice(-lines).map((l) => l.slice(0, 240));
  } catch {
    return [];
  }
}

// Who asked for a run: the k2 that runs it marked itself (B.markRun) with
// what it is (`test`, `submit`) and its caller's role. A merge marks nothing.
function askedBy(dir, id, pid) {
  const mark = readJson(path.join(dir, `${id}.run.${pid}.json`));
  if (!mark) return { what: 'merge', role: null };
  return { what: mark.what, role: mark.role };
}

// One live run of a kind, or null.
export function liveRun(board, id, kind) {
  const dir = path.join(board.state, 'progress');
  const base = kind === 'own' ? `${id}.own` : id;
  const pid = readNum(path.join(dir, `${base}.pid`));
  if (!pidAlive(pid)) return null;
  const out = path.join(dir, `${base}.log`);
  try {
    const since = fs.statSync(path.join(dir, `${base}.pid`)).mtimeMs;
    return { kind, since, lastOutput: fs.statSync(out).mtimeMs, tail: tailOf(out), pid, ...askedBy(dir, id, pid) };
  } catch {
    return null;
  }
}

// How the last run of a kind ended, as k2 recorded it.
function lastResult(board, id, kind) {
  if (kind === 'test') {
    const e = B.readLog(board, id).reverse().find((x) => x.event === 'test');
    return e ? { at: ms(e.t), exit: e.exit, timedOut: !!e.timedOut, seconds: e.seconds, command: e.command, by: e.by } : null;
  }
  const o = readJson(path.join(board.state, 'progress', `${id}.own.json`));
  return o ? { at: ms(o.t), exit: o.exit, timedOut: !!o.timedOut, seconds: Math.round(o.seconds), command: o.command, cwd: o.cwd } : null;
}

// An output file read a piece at a time: each look reads only what was
// written since the last. A file that shrank, or a new run, starts over: a
// run is told apart by `since`, the start of a live run, or for one that
// ended, when it ended and when its output last changed, so that a run that
// started and ended between two looks is never read on top of the last.
const parsed = new Map(); // file -> { since, offset, size, parser }
const PARSED_MAX = 64;
const CHUNK = 4 * 1024 * 1024;
function readOutput(file, since) {
  let st;
  try {
    st = fs.statSync(file);
  } catch {
    parsed.delete(file);
    return null;
  }
  let p = parsed.get(file);
  if (!p || p.since !== since || st.size < p.offset || st.ino !== p.ino) {
    p = { since, ino: st.ino, offset: 0, parser: tapParser(), text: new StringDecoder('utf8') };
    parsed.delete(file);
    parsed.set(file, p);
    if (parsed.size > PARSED_MAX) parsed.delete(parsed.keys().next().value);
  }
  if (st.size > p.offset) {
    const fd = fs.openSync(file, 'r');
    try {
      const buf = Buffer.alloc(Math.min(CHUNK, st.size - p.offset));
      while (p.offset < st.size) {
        const n = fs.readSync(fd, buf, 0, Math.min(buf.length, st.size - p.offset), p.offset);
        if (!n) break;
        // A character cut at the end of a piece waits in the decoder for the next.
        p.parser.feed(p.text.write(buf.subarray(0, n)));
        p.offset += n;
      }
    } finally {
      fs.closeSync(fd);
    }
  }
  return p.parser.view();
}

// Everything the tests pane of a ticket shows: for each kind, the live run or
// the last one. A test_command run that passed leaves no output (k2 removes
// it); one that failed, and every own run, leave theirs, read the same way.
export function testWatch(board, id) {
  const dir = path.join(board.state, 'progress');
  const runs = [];
  for (const [kind, suffix] of KINDS) {
    const live = liveRun(board, id, kind);
    const result = lastResult(board, id, kind);
    const file = path.join(dir, `${id}${suffix}.log`);
    if (live) {
      runs.push({ ...live, running: true, result: null, output: readOutput(file, live.since) });
      continue;
    }
    if (!result) continue;
    const kept = fs.existsSync(file) && (kind === 'own' || result.exit !== 0);
    let lastOutput = null;
    try {
      lastOutput = kept ? fs.statSync(file).mtimeMs : null;
    } catch {}
    runs.push({ kind, running: false, result, since: null, lastOutput, tail: kept ? tailOf(file, 40) : [], output: kept ? readOutput(file, `ended ${result.at} ${lastOutput}`) : null });
  }
  return { now: Date.now(), id, runs };
}
