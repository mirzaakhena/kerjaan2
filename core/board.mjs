// The board: where it lives, its settings, its tickets, its lock, its state.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { die, run, gitTry, now, sleep, idStamp } from './util.mjs';
import * as T from './ticket.mjs';

export const STATUSES = ['backlog', 'todo', 'in_progress', 'review', 'done', 'cancel'];
export const BOARD_DIR = '.kerjaan2';
export const WT_DIR = '.worktrees';
export const BRANCH_PREFIX = 'k2/';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const PLUGIN_ROOT = path.dirname(HERE);

// How to call k2 in text shown to agents: bare when the plugin put it on PATH.
export function k2Name() {
  const bin = path.join(PLUGIN_ROOT, 'bin');
  return (process.env.PATH || '').split(path.delimiter).includes(bin) ? 'k2' : path.join(bin, 'k2');
}

export const DEFAULTS = {
  language: 'English',
  main_branch: 'main',
  test_command: '',
  worktree_setup: '',
  worktree_teardown: '',
  max_parallel: 3,
  parallel_tests: false,
  strict_paths: [],
  light_max_files: 8,
  test_timeout_minutes: 15,
  full_test_every: 5,
  stuck_after_minutes: 30,
  role_guard: true,
  done_when_limit: 8,
  model_worker_light: 'sonnet',
  model_worker: 'sonnet',
  model_worker_strict: 'opus',
  model_reviewer: 'opus',
  model_planner: 'opus',
  answered: [],
};

// Settings only the owner can choose for a project. `k2 init` fills safe
// values without asking (it runs in the foreman's shell), so `k2 next` puts
// each to the owner until its name is listed under `answered:`. A board made
// before this list existed has none listed and is asked too, once.
export const OWNER_SETTINGS = {
  parallel_tests: (s) =>
    `parallel_tests (now ${s.parallel_tests}): are this project's tests isolated, that is, can the tests of two worktrees run at the same time without sharing a port, a database or a file? For example, each run names its port and test database after K2_SLOT (PORT=$((4000 + K2_SLOT)), app_test_$K2_SLOT), or runs in a Docker container of its own. true: test runs go side by side. false (safe): they take turns, one at a time.`,
  strict_paths: (s) =>
    `strict_paths (now [${s.strict_paths.join(', ')}]): files where a mistake costs the most, so a ticket that changes one is raised to the strict lane (a reviewer, and its tests proven able to fail). For example [migrations/, src/auth/**, *.sql]; globs work as in .gitignore. Empty: no path makes a ticket strict.`,
};

const MODEL_KEYS = ['model_worker_light', 'model_worker', 'model_worker_strict', 'model_reviewer', 'model_planner'];

// A board's models are asked only while it still follows the session's model
// somewhere (`inherit`, which `k2 init` wrote before the per-role defaults);
// a board made now already holds them and is not asked.
export const OWNER_ASKS_WHEN = {
  models: (s) => MODEL_KEYS.some((k) => s[k] === 'inherit'),
};

OWNER_SETTINGS.models = (s) =>
  `models (now ${MODEL_KEYS.map((k) => `${k.slice(6)}: ${s[k]}`).join(', ')}): which model each role runs on. \`inherit\` makes a role follow the session's model, so a session opened on a cheaper model quietly lowers the planner and the reviewer too. The owner's choice of 8 December 2026: planner and reviewer opus; worker sonnet on the light and standard lanes, opus on strict (sonnet's rejection rate by the reviewer is then measured from the log). Offer these; the owner may keep inherit or pick sonnet, opus, haiku or a full model id.`;

export const unansweredSettings = (board) =>
  Object.keys(OWNER_SETTINGS).filter((k) => !board.settings.answered.includes(k) && (!OWNER_ASKS_WHEN[k] || OWNER_ASKS_WHEN[k](board.settings)));

// The main worktree's root, from anywhere inside the repo or one of its worktrees.
export function findRoot(cwd) {
  const r = run('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: cwd || process.cwd() });
  if (r.code === 0) return path.dirname(r.out);
  // Inside a kerjaan2 subagent the hook says where the board is, so k2 works
  // from a reviewer's copy in /tmp as well as from the repo.
  const home = process.env.K2_HOME;
  if (home && !cwd && fs.existsSync(path.join(home, BOARD_DIR))) return home;
  die('not inside a git repository (k2 needs one: every ticket is worked on a branch). Run it from the repo or one of its worktrees.');
}

// `root` is given by a caller that already knows it (the viewer asks every
// second and must not start git each time).
export function openBoard({ mustExist = true, cwd, root = findRoot(cwd) } = {}) {
  const dir = path.join(root, BOARD_DIR);
  if (mustExist && !fs.existsSync(path.join(dir, 'settings.yml'))) {
    die(`no board here: ${dir} is missing. Start one with \`${k2Name()} init\`.`);
  }
  const board = { root, dir, state: path.join(dir, '.state'), wtRoot: path.join(root, WT_DIR) };
  board.settings = mustExist ? readSettings(board) : { ...DEFAULTS };
  return board;
}

export function readSettings(board) {
  const s = { ...DEFAULTS };
  const file = path.join(board.dir, 'settings.yml');
  if (!fs.existsSync(file)) return s;
  const bad = [];
  let listKey = null;
  for (const line of fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n').split('\n')) {
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && listKey) {
      s[listKey].push(item[1].trim().replace(/^["']|["']$/g, ''));
      continue;
    }
    const m = line.match(/^([a-z_]+):(.*)$/);
    if (!m) {
      if (line.trim() && !line.trim().startsWith('#')) bad.push(`cannot read the line "${line.trim()}"`);
      listKey = null;
      continue;
    }
    const key = m[1];
    const raw = m[2].trim();
    listKey = null;
    if (!(key in DEFAULTS)) {
      bad.push(`unknown setting "${key}"`);
      continue;
    }
    const def = DEFAULTS[key];
    if (Array.isArray(def)) {
      // both YAML forms: [a, b] on the line, or "- a" lines under it
      const inner = raw.replace(/^\[/, '').replace(/\]$/, '').trim();
      s[key] = inner ? inner.split(',').map((x) => x.trim().replace(/^["']|["']$/g, '')).filter(Boolean) : [];
      if (!raw) listKey = key;
    } else if (typeof def === 'number') {
      if (raw === '') s[key] = def;
      else if (!/^\d+$/.test(raw)) bad.push(`${key} must be a whole number, not "${raw}"`);
      else s[key] = Number(raw);
    } else if (typeof def === 'boolean') {
      if (!['true', 'false', ''].includes(raw)) bad.push(`${key} must be true or false, not "${raw}"`);
      s[key] = raw === 'true';
    } else s[key] = raw.replace(/^"(.*)"$/, '$1');
  }
  if (s.max_parallel < 1) bad.push('max_parallel must be at least 1');
  if (s.test_timeout_minutes < 1) bad.push('test_timeout_minutes must be at least 1: every test run has a time limit');
  if (bad.length) die(`${file} has ${bad.length} problem${bad.length === 1 ? '' : 's'}, and k2 will not guess at limits:\n- ${bad.join('\n- ')}`);
  return s;
}

// ----- lock -----

const pidAlive = (pid) => {
  if (!pid) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

const readPid = (file) => {
  try {
    return Number(fs.readFileSync(file, 'utf8')) || 0;
  } catch {
    return 0;
  }
};

// A lock is a folder. It is held while its holder lives, or while a command
// its holder started (a test run) still lives: a k2 that was killed must not
// free the tests' turn while its test run goes on.
// The board lock may be held through a project's own commit hooks or a
// checkout, so others wait long rather than fail: thirty minutes.
export function withLock(board, name, fn, { waitMs = 30 * 60 * 1000, tooLong } = {}) {
  fs.mkdirSync(board.state, { recursive: true });
  const dir = path.join(board.state, `${name}.lock`);
  const start = Date.now();
  let told = false;
  for (;;) {
    try {
      fs.mkdirSync(dir);
      fs.writeFileSync(path.join(dir, 'pid'), String(process.pid));
      break;
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      const holder = readPid(path.join(dir, 'pid'));
      const child = readPid(path.join(dir, 'child'));
      let age = 0;
      try {
        age = Date.now() - fs.statSync(dir).mtimeMs;
      } catch {}
      // A test run whose k2 is gone is ended by whoever waits, once past the
      // deadline its runner wrote: an orphan never holds the turn for ever.
      const deadline = readPid(path.join(dir, 'deadline'));
      if (child && deadline && Date.now() > deadline && !pidAlive(holder) && pidAlive(child)) {
        for (const p of [-child, child]) {
          try {
            process.kill(p, 'SIGKILL');
          } catch {}
        }
        sleep(100);
      }
      const alive = pidAlive(holder) || pidAlive(child);
      if (!alive && (holder || age > 2000)) {
        // Take the dead lock away under a name of our own; if what we took
        // turns out to be somebody's fresh lock, put it back.
        const grave = `${dir}.dead.${process.pid}.${Date.now()}`;
        try {
          fs.renameSync(dir, grave);
          const took = readPid(path.join(grave, 'pid'));
          if (took !== holder && pidAlive(took) && !fs.existsSync(dir)) fs.renameSync(grave, dir);
          else fs.rmSync(grave, { recursive: true, force: true });
        } catch {}
        continue;
      }
      if (Date.now() - start > waitMs) die(tooLong ? tooLong(holder || child) : `the ${name} lock is held by process ${holder || child} and did not free up in ${Math.round(waitMs / 1000)}s`);
      if (!told && (name === 'test' || name === 'land' || (name === 'board' && Date.now() - start > 2500))) {
        process.stderr.write(name === 'board'
          ? `waiting for the board (process ${holder || child} holds it: another k2 command, perhaps a merge whose commit hooks are running). This command goes on by itself when it is free.\n`
          : `waiting for the ${name} lock (held by process ${holder || child})...\n`);
        told = true;
      }
      sleep(name === 'state' ? 20 : 200);
    }
  }
  try {
    return fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

// ----- tickets -----

export function listTickets(board, statuses = STATUSES) {
  const out = [];
  for (const status of statuses) {
    const d = path.join(board.dir, status);
    if (!fs.existsSync(d)) continue;
    for (const name of fs.readdirSync(d).sort()) {
      const m = name.match(/^(\d{12}) (.+)\.md$/);
      if (m) out.push({ id: m[1], title: m[2], status, file: path.join(d, name) });
    }
  }
  return out;
}

export function findTicket(board, ref) {
  if (!ref) die('which ticket? give its ID');
  const want = path.basename(String(ref)).match(/\d{4,12}/)?.[0];
  if (!want) die(`"${ref}" is not a ticket ID`);
  const all = listTickets(board);
  let hits = all.filter((t) => t.id === want);
  if (!hits.length && want.length < 12) hits = all.filter((t) => t.id.endsWith(want));
  if (!hits.length) die(`no ticket ${want} on this board`);
  if (hits.length > 1) die(`${want} matches ${hits.length} tickets: ${hits.map((t) => `${t.status}/${t.id}`).join(', ')}`);
  return hits[0];
}

export function load(t) {
  try {
    return { ...t, ...T.parse(fs.readFileSync(t.file, 'utf8')) };
  } catch (e) {
    die(`cannot read the ticket ${t.file}: ${e.message}. Repair the file by hand (it needs its frontmatter between two --- lines).`);
  }
}

// Every ticket that can be read, and the files that cannot: one damaged file
// must not take the whole board down.
export function loadAll(board, statuses = STATUSES) {
  const tickets = [];
  const broken = [];
  for (const raw of listTickets(board, statuses)) {
    try {
      tickets.push({ ...raw, ...T.parse(fs.readFileSync(raw.file, 'utf8')) });
    } catch (e) {
      broken.push({ ...raw, error: e.message });
    }
  }
  return { tickets, broken };
}

export function save(t) {
  fs.writeFileSync(t.file, T.serialize(t));
}

export function newId(board) {
  const stamp = idStamp();
  const used = new Set(listTickets(board).map((t) => t.id));
  for (let n = 1; n < 100; n++) {
    const id = stamp + String(n).padStart(2, '0');
    if (!used.has(id)) return id;
  }
  die('a hundred tickets in one minute; try again in a moment');
}

export function cleanTitle(title) {
  const t = String(title || '').replace(/[\/\\:*?"<>|\n\r]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/\.+$/, '');
  if (!t) die('a ticket needs a title');
  if (t.length > 120) die(`the title is ${t.length} characters; keep it under 120`);
  return t;
}

export function moveFile(board, t, status, title = t.title) {
  const dest = path.join(board.dir, status, `${t.id} ${title}.md`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (dest !== t.file) fs.renameSync(t.file, dest);
  t.file = dest;
  t.status = status;
  t.title = title;
  return t;
}

// ----- log and state -----

export function log(board, id, event, data = {}) {
  const dir = path.join(board.dir, 'log');
  fs.mkdirSync(dir, { recursive: true });
  const rec = { t: now(), event, ...data };
  const session = process.env.CLAUDE_SESSION_ID || process.env.CLAUDE_CODE_SESSION_ID;
  if (session) rec.session = session;
  // Who made the step, as the role guard handed it over. Its own field: an
  // `agent` event already has a `role`, the one being recorded.
  if (process.env.K2_ROLE) rec.by = `${process.env.K2_ROLE}:${process.env.K2_AGENT || '?'}`;
  fs.appendFileSync(path.join(dir, `${id}.jsonl`), JSON.stringify(rec) + '\n');
}

export function readLog(board, id) {
  const f = path.join(board.dir, 'log', `${id}.jsonl`);
  if (!fs.existsSync(f)) return [];
  return fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => {
    try {
      return JSON.parse(l);
    } catch {
      return null;
    }
  }).filter(Boolean);
}

const stateFile = (board, id) => path.join(board.state, 'tickets', `${id}.json`);

export function getState(board, id) {
  try {
    return JSON.parse(fs.readFileSync(stateFile(board, id), 'utf8'));
  } catch {
    return {};
  }
}

// Read, change and write under a lock of its own, and replace the file in one
// step: two commands changing one ticket's state never lose each other's part,
// and no reader ever sees half a file.
export function setState(board, id, patch) {
  return withLock(board, 'state', () => {
    const s = { ...getState(board, id), ...patch };
    const file = stateFile(board, id);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(s, null, 1));
    fs.renameSync(tmp, file);
    return s;
  }, { waitMs: 20000 });
}

export function dropState(board, id) {
  fs.rmSync(stateFile(board, id), { force: true });
}

// The planner belongs to no ticket: the board keeps one record of it, beside
// the tickets' own. { agent, at, transcript?, ended?, stopped? }; a planner
// sent later replaces the one before it.
const plannerFile = (board) => path.join(board.state, 'planner.json');

export function getPlanner(board) {
  try {
    const p = JSON.parse(fs.readFileSync(plannerFile(board), 'utf8'));
    return p && typeof p === 'object' && typeof p.agent === 'string' ? p : null;
  } catch {
    return null;
  }
}

// `change` gets the record as it is (or null) and answers the new one, or
// nothing to leave it alone.
export function setPlanner(board, change, { waitMs = 20000 } = {}) {
  return withLock(board, 'state', () => {
    const next = change(getPlanner(board));
    if (!next) return null;
    const file = plannerFile(board);
    const tmp = `${file}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(next, null, 1));
    fs.renameSync(tmp, file);
    return next;
  }, { waitMs });
}

// The tickets born from a defect (`k2 followup <id> defect`) during one run of
// the queue, for the foreman's summary at IDLE. { idle, born: [{ id, from, told }] }:
// `next` marks them told when it prints them at IDLE, and drops the told ones
// when the queue gets busy again; one born after that IDLE waits for the next.
const queueRunFile = (board) => path.join(board.state, 'queue-run.json');

export function getQueueRun(board) {
  try {
    const r = JSON.parse(fs.readFileSync(queueRunFile(board), 'utf8'));
    return { idle: !!r.idle, born: Array.isArray(r.born) ? r.born : [] };
  } catch {
    return { idle: false, born: [] };
  }
}

export function setQueueRun(board, change) {
  return withLock(board, 'state', () => {
    const next = change(getQueueRun(board));
    if (!next) return null;
    fs.mkdirSync(board.state, { recursive: true });
    const file = queueRunFile(board);
    const tmp = `${file}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(next, null, 1));
    fs.renameSync(tmp, file);
    return next;
  }, { waitMs: 20000 });
}

// ----- the full test, run now and then (ticket 261210154101) -----
//
// A ticket lands on its own tests; the full suite runs on main only when the
// owner accepts the foreman's offer (the owner, 10 December 2026). The board
// keeps each run and each "not now" in one file of its own:
// { t, event: 'full-test', commit, exit, seconds, command, timedOut? } or
// { t, event: 'declined', commit }, `commit` being main's tip at that moment.
const fullTestFile = (board) => path.join(board.state, 'full-tests.jsonl');

export function fullTests(board) {
  try {
    return fs.readFileSync(fullTestFile(board), 'utf8').split('\n').filter(Boolean).map((l) => {
      try {
        return JSON.parse(l);
      } catch {
        return null;
      }
    }).filter((e) => e && typeof e.commit === 'string');
  } catch {
    return [];
  }
}

export function noteFullTest(board, rec) {
  fs.mkdirSync(board.state, { recursive: true });
  fs.appendFileSync(fullTestFile(board), JSON.stringify({ t: now(), ...rec }) + '\n');
}

// The tickets that entered main, newest first, after `stop(commit, id)`
// says where to stop: read from main's own line of commits (first parents),
// where each landing is the merge commit `k2 land` made, titled with its id.
function landingsBack(board, stop) {
  const r = gitTry(board.root, 'log', '--first-parent', '--format=%H %P%x09%s', board.settings.main_branch, '--');
  if (r.code !== 0) return [];
  const out = [];
  for (const line of r.out.split('\n')) {
    const m = line.match(/^([0-9a-f]+) ([0-9a-f ]*)\t(\d{12}) /);
    const commit = line.split(' ')[0];
    const id = m && m[2].trim().split(' ').length >= 2 ? m[3] : null;
    const landed = id && readLog(board, id).some((e) => e.event === 'landed');
    if (stop(commit, landed ? id : null)) break;
    if (landed) out.push({ id, commit });
  }
  return out;
}

// A ticket that landed on the full suite (it named no tests of its own) is
// itself a passing full test of main at its landing.
const landedOnFullSuite = (board, id) => {
  const own = readLog(board, id).reverse().find((e) => e.event === 'tests')?.command;
  return !own || own === board.settings.test_command;
};

// The tickets in main since the last full test that passed, oldest first.
export function sinceFullTest(board) {
  const passed = new Set(fullTests(board).filter((e) => e.event === 'full-test' && e.exit === 0).map((e) => e.commit));
  return landingsBack(board, (commit, id) => passed.has(commit) || (!!id && landedOnFullSuite(board, id))).reverse();
}

// The full test to offer at IDLE, or null: the project has a full suite, the
// board's limit is reached, and no run or "not now" came after the last
// ticket that entered main.
export function fullTestOffer(board) {
  const every = board.settings.full_test_every;
  if (!board.settings.test_command || !every) return null;
  const since = sinceFullTest(board);
  if (since.length < every) return null;
  const last = fullTests(board).filter((e) => e.event === 'declined' || e.event === 'full-test').at(-1);
  if (last && !landingsBack(board, (commit) => commit === last.commit).length) return null;
  return since;
}

// ----- runs an agent waits for -----
//
// A `k2 submit` or `k2 test` lasts minutes, longer when it waits for the test
// turn, and an agent may stop meanwhile to wait for it in the background.
// Each such command leaves a file naming its process, its caller's role and
// agent, for as long as it lives: that is how `next` tells an agent that
// waits for its own run from one that ended. A run that dies unseen leaves a
// file whose process is gone, and counts for nothing.
const runFiles = (board, id) => {
  const dir = path.join(board.state, 'progress');
  try {
    return fs.readdirSync(dir).filter((f) => f.startsWith(`${id}.run.`) && f.endsWith('.json')).map((f) => path.join(dir, f));
  } catch {
    return [];
  }
};

export function markRun(board, id, what) {
  const dir = path.join(board.state, 'progress');
  fs.mkdirSync(dir, { recursive: true });
  for (const f of runFiles(board, id)) if (!pidAlive(Number(f.split('.').at(-2)))) fs.rmSync(f, { force: true });
  const file = path.join(dir, `${id}.run.${process.pid}.json`);
  fs.writeFileSync(file, JSON.stringify({ pid: process.pid, what, role: process.env.K2_ROLE || null, agent: process.env.K2_AGENT || null, at: Date.now() }));
  process.on('exit', () => fs.rmSync(file, { force: true }));
}

// The live run of this ticket that this agent waits for, or null. A run with
// no role on record (the role guard is off) may be anybody's, so it counts.
export function ownRun(board, id, role, agent) {
  for (const f of runFiles(board, id)) {
    let r;
    try {
      r = JSON.parse(fs.readFileSync(f, 'utf8'));
    } catch {
      continue;
    }
    if (!pidAlive(r.pid)) continue;
    if (r.role && r.role !== role) continue;
    if (r.agent && agent && r.agent !== agent) continue;
    return r;
  }
  return null;
}

// ----- queue -----

// queue.yml: the goal, the order of todo, and `together:` — pairs or groups
// of tickets that may be worked side by side, each with the planner's reason
// in one sentence. Without one, a ticket waits until the work in flight is in
// main (serial by default; owner, 2026-12-08, A4-1). An old file without the
// section reads as no pairs.
export function readQueue(board) {
  const f = path.join(board.dir, 'queue.yml');
  const q = { goal: '', order: [], pause: [], together: [] };
  if (!fs.existsSync(f)) return q;
  let section = '';
  for (const line of fs.readFileSync(f, 'utf8').split('\n')) {
    const top = line.match(/^(\w+):\s*(.*)$/);
    if (top) {
      section = top[1];
      if (section === 'goal') q.goal = top[2].trim();
      continue;
    }
    if (section === 'together') {
      const e = parseTogether(line.replace(/^\s*-\s*/, ''));
      if (e && /^\s*-/.test(line)) q.together.push(e);
      continue;
    }
    const m = line.match(/^\s*- (\d{12})(\s+pause)?/);
    if (m) {
      q.order.push(m[1]);
      if (m[2]) q.pause.push(m[1]);
    }
  }
  return q;
}

// "<id> <id>...: <why>" (ids apart by spaces or commas) → { ids, why }, or
// null when it is not that shape.
export function parseTogether(text) {
  const m = String(text).match(/^\s*((?:\d+[\s,]+)*\d+)\s*:\s*(\S.*?)\s*$/);
  if (!m) return null;
  return { ids: m[1].split(/[\s,]+/).filter(Boolean), why: m[2] };
}

export function writeQueue(board, q) {
  const f = path.join(board.dir, 'queue.yml');
  const titles = new Map(listTickets(board).map((t) => [t.id, t.title]));
  const lines = [`goal: ${q.goal || ''}`.trimEnd(), 'order:'];
  for (const id of q.order) lines.push(`  - ${id}${q.pause.includes(id) ? ' pause' : ''}   # ${titles.get(id) || '?'}`);
  if (q.together?.length) {
    lines.push('together:');
    for (const e of q.together) lines.push(`  - ${e.ids.join(' ')}: ${e.why}`);
  }
  fs.writeFileSync(f, lines.join('\n') + '\n');
}

// Out of the order. `together` too: the ticket landed or left the plan, so
// its pairs say nothing any more (a group keeps its other members).
export function dropFromQueue(board, id, { together = false } = {}) {
  const q = readQueue(board);
  const inPairs = together && q.together.some((e) => e.ids.includes(id));
  if (!q.order.includes(id) && !inPairs) return;
  q.order = q.order.filter((x) => x !== id);
  q.pause = q.pause.filter((x) => x !== id);
  if (together) q.together = q.together.map((e) => ({ ...e, ids: e.ids.filter((x) => x !== id) })).filter((e) => e.ids.length > 1);
  writeQueue(board, q);
}

// The entries of `together` naming both tickets.
export const pairsOf = (q, a, b) => q.together.filter((e) => e.ids.includes(a) && e.ids.includes(b));

// ----- git facts about a ticket -----

export function branchOf(board, id) {
  const r = gitTry(board.root, 'for-each-ref', '--format=%(refname:short)', `refs/heads/${BRANCH_PREFIX}${id}-*`);
  return r.out.split('\n').filter(Boolean)[0] || null;
}

export function worktreeOf(board, id) {
  if (!fs.existsSync(board.wtRoot)) return null;
  const name = fs.readdirSync(board.wtRoot).find((n) => n.startsWith(`${id}-`));
  return name ? path.join(board.wtRoot, name) : null;
}

// done means landed: a ticket reaches done only with its merge into main.
export const isLanded = (board, t) => t.status === 'done';

// A manual check nobody answered within a week of its ticket landing is
// closed as not checked (owner, 2026-12-08, ticket 261208140601, Q1 and Q2):
// it leaves the inbox, its item stays unticked, and the owner may still
// settle it later with `manual <id> ok|failed`.
export const MANUAL_DAYS = 7;

// When the ticket reached done: its landing, or a move by hand; a ticket
// without a trail counts from its file.
export function landedAt(board, t) {
  const e = readLog(board, t.id).reverse().find((x) => x.event === 'landed' || (x.event === 'moved' && x.to === 'done'));
  const at = e ? new Date(String(e.t).replace(' ', 'T')).getTime() : NaN;
  if (Number.isFinite(at)) return at;
  try {
    return fs.statSync(t.file).mtimeMs;
  } catch {
    return Date.now();
  }
}

// A check waits for the owner only while it is young: past the week it is
// not checked, written or not yet written so.
export function manualWaits(board, t, m) {
  if (m.status !== 'waiting') return false;
  if (t.status !== 'done') return true;
  return Date.now() - landedAt(board, t) < MANUAL_DAYS * 86400000;
}

// Writes "unchecked", with the date, into every ticket whose checks ran out.
export function closeUnchecked(board) {
  const stale = (t) => t.record.manual.some((m) => m.status === 'waiting' && !manualWaits(board, t, m));
  if (!loadAll(board, ['done']).tickets.some(stale)) return 0;
  let n = 0;
  withLock(board, 'board', () => {
    for (const t of loadAll(board, ['done']).tickets.filter(stale)) {
      for (const m of t.record.manual.filter((x) => x.status === 'waiting' && !manualWaits(board, t, x))) {
        m.status = 'unchecked';
        m.sub.push(`Not checked: no answer ${MANUAL_DAYS} days after the ticket landed; closed ${now().slice(0, 10)}. Not counted as passed.`);
        log(board, t.id, 'manual-unchecked', { key: m.key });
        n++;
      }
      save(t);
    }
  });
  return n;
}

// Passed (by its reviewer, or by the gates on the light lane) and waiting to land.
export const isPassed = (board, t) => t.status === 'review' && !!getState(board, t.id).passed;

// The merge queue: tickets that passed, in the order they passed. Only the
// front one may land, and it keeps the front until it is in main, so main
// never moves under a ticket that is being brought up to date. A held merge
// stands outside the queue until the owner clears it.
export function mergeQueue(board) {
  return listTickets(board, ['review'])
    .map((t) => ({ ...t, st: getState(board, t.id) }))
    .filter((t) => t.st.passed && !t.st.held && !t.st.stopped)
    .sort((a, b) => (a.st.passedAt || 0) - (b.st.passedAt || 0) || a.id.localeCompare(b.id));
}

// ----- the contract does not move under the work -----

export const contractPrint = (contract) => createHash('sha1').update(T.contractText(contract)).digest('hex').slice(0, 12);

// True when what the ticket asks for differs from what it asked when work
// started, or when the owner (or `k2 void`) last sealed a change.
export function contractMoved(board, t) {
  const sealed = readLog(board, t.id).reverse().find((e) => e.contract)?.contract;
  return !!sealed && sealed !== contractPrint(t.contract);
}
