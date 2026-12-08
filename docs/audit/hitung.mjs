#!/usr/bin/env node
// Recomputes every number in docs/audit-kemampuan.md. Reads only: it opens the
// boards' files and the Claude Code transcripts, and writes nothing anywhere.
//
//   node docs/audit/hitung.mjs [--workspace <folder>] [--transcripts <folder>]
//
// --workspace: the folder holding the 13 boards (default: the owner's
// Workspace). --transcripts: Claude Code's projects folder (default
// ~/.claude/projects); "-" skips that part. Takes about 15 seconds.
// Each line printed starts with the label the report cites, e.g. [B3].
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const arg = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : dflt;
};
const WS = arg('--workspace', '/Users/mirza/Workspace');
const TR = arg('--transcripts', path.join(os.homedir(), '.claude/projects'));

const BOARDS = ['bot-squad', 'infinite-coridor', 'k2-akunting', 'kerjaan2', 'mirbot/bot-squad', 'nukitu',
  'nukitu-2612031930', 'nukitu-flutter-sumber', 'nukitu-old3', 'nukitu-old4', 'pencatat-keuangan',
  'scenario-explorer-old', 'skeleto'];
// Two boards are copies of another one: same ticket ids, one log a prefix of
// the other. A ticket is counted once, from the longer log.
const COPY_OF = { 'mirbot/bot-squad': 'bot-squad', 'nukitu-flutter-sumber': 'nukitu' };
const SELF = '261208081901'; // the audit's own ticket: counting it would move the numbers it reports
const STATUSES = ['backlog', 'todo', 'in_progress', 'review', 'done', 'cancel'];

const out = (label, text) => console.log(`[${label}] ${text}`);
const count = (xs) => xs.reduce((m, x) => ((m[x] = (m[x] || 0) + 1), m), {});
const fmt = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}=${v}`).join(' ');
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
};
const pct = (a, b) => (b ? `${((100 * a) / b).toFixed(1)}%` : '-');
const role = (e) => String(e.by || '-').split(':')[0];
const time = (s) => new Date(s.replace(' ', 'T')).getTime();

// ---- read every board ------------------------------------------------------
const raw = { tickets: 0, events: 0 };
const tickets = new Map(); // key group/id -> { board, id, status, text, events }
for (const b of BOARDS) {
  const dir = path.join(WS, b, '.kerjaan2');
  const group = COPY_OF[b] || b;
  const files = {};
  for (const s of STATUSES) {
    const d = path.join(dir, s);
    if (!fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d)) if (f.endsWith('.md') && !(b === 'kerjaan2' && f.startsWith(SELF))) files[f.slice(0, 12)] = { status: s, text: fs.readFileSync(path.join(d, f), 'utf8') };
  }
  const logs = {};
  for (const f of fs.readdirSync(path.join(dir, 'log'))) {
    if (b === 'kerjaan2' && f.startsWith(SELF)) continue;
    const evs = [];
    for (const line of fs.readFileSync(path.join(dir, 'log', f), 'utf8').split('\n')) {
      if (!line.trim()) continue;
      try { evs.push(JSON.parse(line)); } catch {}
    }
    logs[f.slice(0, 12)] = evs;
    raw.events += evs.length;
  }
  for (const id of new Set([...Object.keys(files), ...Object.keys(logs)])) {
    if (files[id]) raw.tickets++;
    const t = { board: b, id, status: files[id]?.status, text: files[id]?.text || '', events: logs[id] || [] };
    const key = `${group}/${id}`;
    const had = tickets.get(key);
    if (!had || t.events.length > had.events.length) tickets.set(key, t);
  }
}
const T = [...tickets.values()];
const E = T.flatMap((t) => t.events.map((e) => ({ ...e, ticket: t })));
const ev = (name) => E.filter((e) => e.event === name);
const landed = T.filter((t) => t.events.some((e) => e.event === 'landed'));
const all = E.map((e) => e.t).sort();

out('A1', `boards=${BOARDS.length}; ticket files raw=${raw.tickets}, unique=${T.filter((t) => t.text).length}; log events raw=${raw.events}, unique=${E.length}; first=${all[0]} last=${all.at(-1)}`);
out('A2', `unique tickets per status: ${fmt(count(T.filter((t) => t.text).map((t) => t.status)))}; landed (a 'landed' event)=${landed.length}`);
out('A3', `per board (after dedup), landed: ${fmt(count(landed.map((t) => t.board)))}`);
out('A4', `event kinds: ${fmt(count(E.map((e) => e.event)))}`);

// ---- ticket file sections --------------------------------------------------
const section = (text, name) => (text.match(new RegExp(`^## ${name}\\n([\\s\\S]*?)(?=^## |$(?![\\s\\S]))`, 'm')) || [])[1] || '';
const fm = (text, key) => (text.match(new RegExp(`^${key}: *(.*)$`, 'm')) || [])[1]?.trim();
const entries = count(T.flatMap((t) => [...t.text.matchAll(/^- ([QAMF])\d+ \[([a-z-]+)\]/gm)].map((m) => `${m[1]}:${m[2]}`)));
out('B1', `record entries by kind:status: ${fmt(entries)}`);
out('B2', `lane of landed tickets: ${fmt(count(landed.map((t) => fm(t.text, 'lane') || '?')))}`);
out('B3', `"lane raised to" lines in Decisions: ${T.reduce((n, t) => n + (t.text.match(/lane raised to \w+/g) || []).length, 0)}`);
out('B4', `tickets with a "Red-proof" decision: ${T.filter((t) => /Red-proof/.test(t.text)).length}; strict landed: ${landed.filter((t) => fm(t.text, 'lane') === 'strict').length}`);
const dw = T.filter((t) => t.text).map((t) => section(t.text, 'Done when'));
const dwLines = dw.map((s) => (s.match(/^- \[/gm) || []).length);
out('B5', `Done when lines: total=${dwLines.reduce((a, b) => a + b, 0)} median per ticket=${median(dwLines)}; (owner) lines=${dw.reduce((n, s) => n + (s.match(/^- \[.\] \(owner\)/gm) || []).length, 0)}`);
const ho = T.map((t) => section(t.text, 'Handoff')).filter(Boolean).map((s) => s.split(/\s+/).filter(Boolean).length);
out('B6', `handoffs=${ho.length} median words=${median(ho)}; Decisions lines=${T.reduce((n, t) => n + (section(t.text, 'Decisions').match(/^- /gm) || []).length, 0)}; "Lane <x>:" decisions=${T.reduce((n, t) => n + (section(t.text, 'Decisions').match(/^- Lane \w+:/gm) || []).length, 0)}`);
const withText = T.filter((t) => t.text);
out('B7', `front matter: solo=true ${withText.filter((t) => fm(t.text, 'solo') === 'true').length}; touches non-empty ${withText.filter((t) => /^\[.+\]$/.test(fm(t.text, 'touches') || '')).length}; blocked_by non-empty ${withText.filter((t) => /^\[.+\]$/.test(fm(t.text, 'blocked_by') || '')).length}; related non-empty ${withText.filter((t) => /^\[.+\]$/.test(fm(t.text, 'related') || '')).length}; labels non-empty ${withText.filter((t) => /^\[.+\]$/.test(fm(t.text, 'labels') || '')).length}; of ${withText.length}`);
out('B8', `type: ${fmt(count(withText.map((t) => fm(t.text, 'type'))))}; priority: ${fmt(count(withText.map((t) => fm(t.text, 'priority'))))}`);
out('B9', `tickets with Out of scope: ${withText.filter((t) => /^## Out of scope/m.test(t.text)).length}; with How to reproduce: ${withText.filter((t) => /^## How to reproduce/m.test(t.text)).length}`);

// ---- review ----------------------------------------------------------------
const laneAt = (t) => t.events.filter((e) => e.event === 'submitted').at(-1)?.lane;
const verdicts = ev('verdict').filter((e) => !e.integration);
out('C1', `verdicts (not integration): ${fmt(count(verdicts.map((e) => e.result)))}; by lane:result ${fmt(count(verdicts.map((e) => `${laneAt(e.ticket)}:${e.result}`)))}`);
out('C2', `by round:result ${fmt(count(verdicts.map((e) => `r${e.round}:${e.result}`)))}`);
const rejected = T.filter((t) => t.events.some((e) => e.event === 'verdict' && !e.integration && e.result !== 'pass'));
const reviewed = landed.filter((t) => t.events.some((e) => e.event === 'verdict' && !e.integration));
out('C3', `landed tickets that saw a reviewer=${reviewed.length}; of them rejected at least once=${reviewed.filter((t) => rejected.includes(t)).length} (${pct(reviewed.filter((t) => rejected.includes(t)).length, reviewed.length)}); rejections per rejected ticket: ${fmt(count(rejected.map((t) => t.events.filter((e) => e.event === 'verdict' && !e.integration && e.result !== 'pass').length)))}`);
for (const lane of ['standard', 'strict']) {
  const r = reviewed.filter((t) => laneAt(t) === lane);
  out(`C4-${lane}`, `${lane}: landed with review=${r.length}, rejected at least once=${r.filter((t) => rejected.includes(t)).length} (${pct(r.filter((t) => rejected.includes(t)).length, r.length)})`);
}
out('C5', `integration verdicts: ${fmt(count(ev('verdict').filter((e) => e.integration).map((e) => e.result)))}; integrate events by cause: ${fmt(count(ev('integrate').map((e) => (e.conflict ? 'conflict' : 'tests-red'))))}; tickets integrated=${T.filter((t) => t.events.some((e) => e.event === 'integrate')).length}`);
// The text of each rejection, from the ticket's Review section.
const sentBack = withText.flatMap((t) => [...section(t.text, 'Review').matchAll(/^- \S+ (\w+), round \d+[^:\n]*: sent back\.?\n((?:  .*\n?)*)/gm)].map((m) => ({ lane: m[1], text: m[2] })));
const green = /(tetap|masih) (hijau|lulus)|still green|stays green|stayed green/i;
out('C7', `rejections written in Review: ${fmt(count(sentBack.map((r) => r.lane)))}; naming a test that stayed green after the code was broken: ${fmt(count(sentBack.filter((r) => green.test(r.text)).map((r) => r.lane)))}`);
out('C6', `agent dispatches by step: ${fmt(count(ev('agent').map((e) => String(e.step).split(':')[0])))}; by role: ${fmt(count(ev('agent').map((e) => e.role)))}`);

// ---- tests ------------------------------------------------------------------
const tests = ev('test');
out('D1', `test runs=${tests.length} by ${fmt(count(tests.map(role)))}; red ${fmt(count(tests.filter((e) => e.exit !== 0).map(role)))}`);
const secs = tests.map((e) => e.seconds || 0);
out('D2', `test seconds: median=${median(secs)} total hours=${(secs.reduce((a, b) => a + b, 0) / 3600).toFixed(1)} max=${Math.max(...secs)}; runs over 30 min=${secs.filter((s) => s > 1800).length}`);
out('D3', `tickets with at least one red run=${T.filter((t) => t.events.some((e) => e.event === 'test' && e.exit !== 0)).length}; red runs at land (k2 land caught a red merged state)=${tests.filter((e) => role(e) === 'land' && e.exit !== 0).length} of ${tests.filter((e) => role(e) === 'land').length}`);
out('D4', `held merges (event 'held')=${ev('held').length}; accepted by owner (event 'accepted')=${ev('accepted').length}`);

// ---- questions, assumptions, manual, follow-ups --------------------------------
const qs = ev('question');
out('E1', `questions=${qs.length} by role:blocking ${fmt(count(qs.map((e) => `${role(e)}:${e.blocking ? 'blocking' : 'open'}`)))}`);
const ans = ev('answer');
out('E2', `answers=${ans.length}; to held work: agrees=${ans.filter((e) => e.agrees === true).length} differs=${ans.filter((e) => e.agrees === false).length}; changed answers=${ans.filter((e) => e.changed).length}`);
const pq = count(qs.filter((e) => role(e) === 'planner').map((e) => e.ticket.board));
out('E3', `planner questions per landed ticket, per board: ${BOARDS.filter((b) => !COPY_OF[b]).map((b) => `${b}=${pq[b] || 0}/${landed.filter((t) => t.board === b).length}`).join(' ')}`);
const as = ev('assumption');
out('F1', `assumptions=${as.length} by ${fmt(count(as.map(role)))}; confirmed=${ev('assumption-confirmed').length} overturned=${ev('assumption-overturned').length} (${pct(ev('assumption-overturned').length, as.length)})`);
const perMinute = count(ev('assumption-confirmed').map((e) => `${e.ticket.board}|${e.t.slice(0, 16)}`));
const bulk = Object.values(perMinute).filter((n) => n >= 5).reduce((a, b) => a + b, 0);
out('F2', `confirmations made in a minute with 5 or more confirmations on the same board=${bulk} of ${ev('assumption-confirmed').length} (${pct(bulk, ev('assumption-confirmed').length)})`);
const lat = [];
for (const t of T) {
  const made = Object.fromEntries(t.events.filter((e) => e.event === 'assumption').map((e) => [e.key, time(e.t)]));
  for (const e of t.events) if (e.event === 'assumption-confirmed' && made[e.key]) lat.push((time(e.t) - made[e.key]) / 3600000);
}
out('F3', `hours from assumption to confirmation: median=${median(lat).toFixed(1)}`);
out('G1', `manual checks asked=${ev('manual').length}; ok=${ev('manual-ok').length} failed=${ev('manual-failed').length}; failed on: ${ev('manual-failed').map((e) => `${e.ticket.board}/${e.ticket.id}`).join(' ')}`);
out('G2', `answers that differ from what was built: ${ans.filter((e) => e.agrees === false).map((e) => `${e.ticket.board}/${e.ticket.id}`).join(' ')}`);

// ---- owner and foreman commands ---------------------------------------------
out('H1', `amended=${ev('amended').length} retry=${ev('retry').length} released=${ev('released').length} (stopped ${ev('released').filter((e) => e.stopped).length}) forced moves=${ev('moved').filter((e) => e.forced).length} void=${ev('void').length} uncheck=${ev('uncheck').length}`);
out('H2', `tickets created in: ${fmt(count(ev('created').map((e) => e.status)))} (todo at creation = k2 quick)`);
const dur = landed.map((t) => {
  const s = t.events.find((e) => e.event === 'started');
  const l = t.events.filter((e) => e.event === 'landed').at(-1);
  return s && l ? (time(l.t) - time(s.t)) / 3600000 : null;
}).filter((x) => x !== null);
out('H3', `hours from start to land: median=${median(dur).toFixed(2)} (${Math.round(median(dur) * 60)} minutes); submits per landed ticket ${fmt(count(landed.map((t) => t.events.filter((e) => e.event === 'submitted').length)))}`);
const per = (n) => (n / landed.length).toFixed(2);
const pqN = qs.filter((e) => role(e) === 'planner').length, wqN = qs.filter((e) => role(e) === 'worker').length, fN = (entries['F:ticketed'] || 0) + (entries['F:declined'] || 0) + (entries['F:open'] || 0);
out('O1', `items for the owner per landed ticket: planner questions ${per(pqN)} + worker questions ${per(wqN)} + assumptions ${per(as.length)} + manual checks ${per(ev('manual').length)} + follow-ups ${per(fN)} = ${per(pqN + wqN + as.length + ev('manual').length + fN)}`);
out('H4', `event writers: ${fmt(count(E.map(role)))}`);

// ---- settings and lessons -------------------------------------------------------
for (const b of BOARDS) {
  const s = fs.readFileSync(path.join(WS, b, '.kerjaan2/settings.yml'), 'utf8');
  const get = (k) => (s.match(new RegExp(`^${k}:(.*)$`, 'm')) || [])[1]?.trim() ?? '(absent)';
  const lessonLines = fs.readFileSync(path.join(WS, b, '.kerjaan2/lessons.md'), 'utf8').split('\n').filter((l) => l.startsWith('- '));
  const lessons = `${lessonLines.length} (${lessonLines.join(' ').split(/\s+/).filter(Boolean).length} words, as printed in a brief)`;
  const qf = path.join(WS, b, '.kerjaan2/queue.yml');
  const pauses = fs.existsSync(qf) ? (fs.readFileSync(qf, 'utf8').match(/\bpause\b/g) || []).length : 0;
  out(`I-${b}`, `max_parallel=${get('max_parallel')} stuck_after_minutes=${get('stuck_after_minutes')} light_max_files=${get('light_max_files')} parallel_tests=${get('parallel_tests')} strict_paths=${get('strict_paths')} role_guard=${get('role_guard')} worktree_setup=${get('worktree_setup') ? 'set' : 'empty'} worktree_teardown=${get('worktree_teardown') ? 'set' : 'empty'} model_worker=${get('model_worker')} pause marks in queue.yml=${pauses} lessons=${lessons}`);
}

{
  const l = fs.readFileSync(path.join(WS, 'kerjaan2/.kerjaan2/lessons.md'), 'utf8').split('\n').filter((x) => x.startsWith('- '));
  const yard = /galangan|derek|perahu|ruang pamer/i;
  out('I-kerjaan2-yard', `lessons of the kerjaan2 board=${l.length}; about the 3D shipyard (${yard.source})=${l.filter((x) => yard.test(x)).length}`);
}

// ---- cost: words agents read, lines of code ---------------------------------------
const words = (s) => s.split(/\s+/).filter(Boolean).length;
for (const f of ['skills/kerjaan2/SKILL.md', 'skills/kerjaan2/explaining.md', 'agents/worker.md', 'agents/reviewer.md', 'agents/planner.md']) out(`J-${f}`, `words=${words(fs.readFileSync(path.join(REPO, f), 'utf8'))}`);
const blocksOf = {};
for (const r of ['worker', 'reviewer', 'planner']) {
  const blocks = fs.readFileSync(path.join(REPO, 'roles', `${r}.md`), 'utf8').split(/^@@ /m).slice(1);
  blocksOf[r] = blocks.map((b) => { const [h, ...rest] = b.split('\n'); return { tags: h.trim().split(','), words: words(rest.join('\n')) }; });
  out(`J-roles/${r}.md`, blocksOf[r].map((b) => `${b.tags.join(',')}=${b.words}`).join(' '));
}
// The budget as tests/k2.test.mjs counts it: every file of skills/kerjaan2, roles, agents, whole.
const budgetFiles = ['skills/kerjaan2', 'roles', 'agents'].flatMap((d) => fs.readdirSync(path.join(REPO, d)).map((f) => `${d}/${f}`));
const budget = budgetFiles.reduce((n, f) => n + words(fs.readFileSync(path.join(REPO, f), 'utf8')), 0);
out('J-total', `words counted by the budget test=${budget} of 6250; left=${6250 - budget}`);
// What one agent reads from roles/ in one step: the blocks k2 brief picks for it.
const step = (r, tags) => blocksOf[r].filter((b) => b.tags.some((t) => t === 'always' || tags.includes(t))).reduce((n, b) => n + b.words, 0);
out('J-step', `worker standard first=${step('worker', ['mode:first'])} reviewer standard first=${step('reviewer', ['lane:standard', 'mode:first'])} planner=${step('planner', [])} foreman (SKILL.md + explaining.md)=${['skills/kerjaan2/SKILL.md', 'skills/kerjaan2/explaining.md'].reduce((n, f) => n + words(fs.readFileSync(path.join(REPO, f), 'utf8')), 0)}`);
const lines = (f) => fs.readFileSync(path.join(REPO, f), 'utf8').split('\n').length - 1;
const ls = (d, re) => fs.readdirSync(path.join(REPO, d)).filter((f) => re.test(f)).map((f) => `${d}/${f}`);
for (const f of [...ls('core', /\.mjs$/), ...ls('viewer', /\.mjs$/), ...ls('viewer/web', /\.(js|css|html)$/), ...ls('viewer/web/space', /\.(js|css|html)$/), ...ls('tests', /\.mjs$/), 'bin/k2-guard', 'hooks/hooks.json']) out(`K-${f}`, `lines=${lines(f)}`);
const sizeOf = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((n, x) => n + (x.isDirectory() ? sizeOf(path.join(d, x.name)) : fs.statSync(path.join(d, x.name)).size), 0);
const spaceOwn = ls('viewer/web/space', /\.(js|css|html)$/);
out('K-space', `own code lines=${spaceOwn.reduce((n, f) => n + lines(f), 0)}; vendored bytes (three/ and kits/)=${['three', 'kits'].reduce((n, d) => n + sizeOf(path.join(REPO, 'viewer/web/space', d)), 0)}; whole folder bytes=${sizeOf(path.join(REPO, 'viewer/web/space'))}`);
// Viewer tests about the shipyard: a test whose name names a part of it.
const vt = [...fs.readFileSync(path.join(REPO, 'tests/viewer.test.mjs'), 'utf8').matchAll(/^\s*test\((['"`])(.*?)\1/gm)].map((m) => m[2]);
const yardRe = /yard|space|shipyard|boat|crane|hull|dock|director|scene|draughtsman|architect|foreman|ship/i;
out('K-viewer-tests', `tests=${vt.length}; named after the shipyard (${yardRe.source})=${vt.filter((n) => yardRe.test(n)).length}`);
// Each top-level function of core/, so a capability's code can be named.
for (const f of ls('core', /^cmd-.*\.mjs$/)) {
  const src = fs.readFileSync(path.join(REPO, f), 'utf8').split('\n');
  const starts = src.map((l, i) => [l.match(/^(?:export )?(?:async )?function ([\w$]+)/)?.[1], i]).filter(([n]) => n);
  out(`L-${f}`, starts.map(([n, i], k) => `${n}=${(starts[k + 1]?.[1] ?? src.length) - i}`).join(' '));
}

// ---- transcripts ------------------------------------------------------------------
if (TR !== '-' && fs.existsSync(TR)) {
  const dirs = ['bot-squad', 'infinite-coridor', 'k2-akunting', 'kerjaan2', 'mirbot-bot-squad', 'nukitu', 'nukitu-2612031930', 'nukitu-old3', 'pencatat-keuangan', 'scenario-explorer', 'skeleto']
    .map((n) => path.join(TR, `-Users-mirza-Workspace-${n}`)).filter((d) => fs.existsSync(d));
  const pats = {
    refused: /`k2 ([a-z-]+)` is not the ([a-z]+)'s to run/g,
    force: /--force is the owner's word/g,
    notYours: /that ticket belongs to/g,
    stopBlocked: /is still yours and not handed over/g,
    testLockWait: /waiting for the test lock/g,
    stuck: /STUCK  \d{12}/g,
    endedWithoutHandover: /RESUME (\d{12}) (\w+) (\S+) — it ended without handing over: finish the step/g, // the RESUME line of `k2 next`, not the hint in its WAIT line
  };
  const seen = {};
  const cmds = {};
  const ran = {};
  const resumed = new Set();
  let skipped = 0;
  const calls = new Set();
  const KNOWN = new Set(fs.readFileSync(path.join(REPO, 'core/cli.mjs'), 'utf8').match(/const COMMANDS = \{([\s\S]*?)\n\};/)[1].match(/^\s+'?([a-z-]+)'?[:,]/gm).map((x) => x.trim().replace(/['\:,]/g, '')));
  let subFiles = 0;
  const texts = function* (o) {
    if (typeof o === 'string') yield o;
    else if (Array.isArray(o)) for (const x of o) yield* texts(x);
    else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (['content', 'text', 'reason', 'output', 'stdout', 'stderr'].includes(k)) yield* texts(v);
  };
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((x) => (x.isDirectory() ? walk(path.join(d, x.name)) : x.name.endsWith('.jsonl') ? [path.join(d, x.name)] : []));
  for (const file of dirs.flatMap(walk)) {
    const sub = path.basename(file).startsWith('agent-');
    const body = fs.readFileSync(file, 'utf8');
    // The audit's own sessions quote the messages it counts: they are left out.
    if (body.includes('docs/audit/hitung.mjs')) {
      skipped++;
      continue;
    }
    if (sub) subFiles++;
    // Which k2 commands the agents and the foreman ran: the Bash calls they wrote.
    for (const line of body.split('\n')) {
      if (!line.includes('"tool_use"') || !line.includes('k2')) continue;
      let o;
      try { o = JSON.parse(line); } catch { continue; }
      for (const c of o.message?.content || []) {
        if (c.type !== 'tool_use' || c.name !== 'Bash' || calls.has(c.id)) continue;
        calls.add(c.id);
        const seenHere = new Set();
        for (const m of String(c.input?.command || '').matchAll(/(?:^|[\s;&|(\/"'])k2 ([a-z][a-z-]*)/g)) {
          if (seenHere.has(m[1]) || !KNOWN.has(m[1])) continue;
          seenHere.add(m[1]);
          const k = `${sub ? 'agent' : 'main'}:${m[1]}`;
          ran[k] = (ran[k] || 0) + 1;
        }
      }
    }
    if (!/to run|owner's word|belongs to|not handed over|test lock|without handing|STUCK/.test(body)) continue;
    for (const line of body.split('\n')) {
      if (!/to run|owner's word|belongs to|not handed over|test lock|without handing|STUCK/.test(line)) continue;
      let o;
      try { o = JSON.parse(line); } catch { continue; }
      if (o.type === 'assistant') continue; // what the agent wrote is not what it was told
      for (const t of texts(o.message ?? o)) {
        for (const [k, re] of Object.entries(pats)) {
          for (const m of t.matchAll(re)) {
            const key = `${file}|${o.uuid}|${m[0]}`;
            if ((seen[k] ||= new Set()).has(key)) continue;
            seen[k].add(key);
            if (k === 'endedWithoutHandover') resumed.add(`${m[1]} ${m[2]} ${m[3]}`);
            if (k === 'refused') cmds[`${m[2]}:${m[1]}`] = (cmds[`${m[2]}:${m[1]}`] || 0) + 1;
          }
        }
      }
    }
  }
  out('M1', `subagent transcripts counted=${subFiles}; transcripts of this audit itself, left out=${skipped}`);
  for (const [k, s] of Object.entries(seen)) {
    const files = new Set([...s].map((x) => x.split('|')[0]));
    out(`M-${k}`, `messages=${s.size} in files=${files.size} (subagent transcripts ${[...files].filter((f) => path.basename(f).startsWith('agent-')).length})`);
  }
  out('M-refused-commands', fmt(cmds));
  out('M-resumed-agents', `distinct ticket+role+agent named in those RESUME lines=${resumed.size}; distinct agents released (event 'released')=${new Set(ev('released').map((e) => e.agent)).size}`);
  out('N-main', `Bash calls of the main sessions naming each k2 command: ${fmt(Object.fromEntries(Object.entries(ran).filter(([k]) => k.startsWith('main:')).map(([k, v]) => [k.slice(5), v])))}`);
  out('N-agent', `Bash calls of subagents naming each k2 command: ${fmt(Object.fromEntries(Object.entries(ran).filter(([k]) => k.startsWith('agent:')).map(([k, v]) => [k.slice(6), v])))}`);
}
