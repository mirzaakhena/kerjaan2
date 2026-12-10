// Every test builds a throwaway repository with a board and drives the real
// CLI against it. Nothing in this checkout is changed.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import * as T from '../core/ticket.mjs';
import { boardMark } from '../core/roles.mjs';
import * as W from '../core/cmd-work.mjs';

const K2 = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'bin', 'k2');

// The session-start hook starts a viewer when its port is free. A test never
// starts one on the real port: every hook here meets a port that another
// program holds, unless a test gives it a free one of its own.
const holder = spawn(process.execPath, ['-e', "const s=require('http').createServer((q,r)=>r.end('not a viewer')).listen(0,'127.0.0.1',()=>console.log(s.address().port));process.stdin.on('end',()=>process.exit());process.stdin.resume()"], { stdio: ['pipe', 'pipe', 'inherit'] });
const OTHER_PORT = await new Promise((r) => holder.stdout.once('data', (d) => r(Number(String(d).trim()))));
after(() => holder.kill());

const cleanEnv = () => {
  const e = { ...process.env, K2_VIEWER_PORT: String(OTHER_PORT) };
  for (const k of ['K2_ROLE', 'K2_AGENT', 'K2_HOME']) delete e[k];
  return e;
};

function sh(cwd, cmd, args, input, env = {}) {
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', input, env: { ...cleanEnv(), ...env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' } });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') };
}

// A repo whose "tests" fail when any file contains the word BROKEN.
const made = [];
after(() => { for (const d of made) fs.rmSync(d, { recursive: true, force: true }); });

function repo({ test: testCmd = 'node check.js', settings = {}, parent = os.tmpdir() } = {}) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(parent, 'k2-')));
  made.push(dir);
  const git = (...a) => sh(dir, 'git', a);
  git('init', '-q', '-b', 'main');
  fs.writeFileSync(path.join(dir, 'app.txt'), 'line one\nline two\nline three\n');
  fs.writeFileSync(path.join(dir, 'check.js'), "const fs=require('fs');const bad=fs.readdirSync('.').filter(f=>f.endsWith('.txt')&&fs.readFileSync(f,'utf8').includes('BROKEN'));process.exit(bad.length?1:0)\n");
  git('add', '-A');
  git('commit', '-qm', 'init');
  // Tests give verdicts as the reviewer the foreman sent.
  const k = (...a) => {
    if (a[0] === 'verdict') sh(dir, K2, ['agent', a[1], 'reviewer', 'rv']);
    return sh(dir, K2, a);
  };
  assert.equal(k('init', '--language', 'Bahasa Indonesia', '--test', testCmd).code, 0);
  const file = path.join(dir, '.kerjaan2', 'settings.yml');
  let s = fs.readFileSync(file, 'utf8');
  for (const [key, v] of Object.entries(settings)) {
    const re = new RegExp(`^${key}:.*$`, 'm');
    s = re.test(s) ? s.replace(re, `${key}: ${v}`) : `${s}\n${key}: ${v}\n`;
  }
  fs.writeFileSync(file, s);
  return { dir, git, k, kIn: (cwd, ...a) => sh(cwd, K2, a) };
}

// A ticket in todo with a filled contract. Returns its ID.
function ticket(r, title, { lane = 'standard', items = ['Baris baru tampil'], extra = [] } = {}) {
  const out = r.k('new', title, '--type', 'feature', '--lane', lane, '--status', 'todo', ...extra).out;
  const file = out.split('\n')[0];
  const id = path.basename(file).slice(0, 12);
  const text = fs.readFileSync(file, 'utf8')
    .replace('## Request\n', '## Request\nBaris baru ada di berkas.\n')
    .replace('## Done when\n', `## Done when\n${items.map((i) => `- [ ] ${i}`).join('\n')}\n`);
  fs.writeFileSync(file, text);
  return id;
}

const wtOf = (r, id) => path.join(r.dir, '.worktrees', fs.readdirSync(path.join(r.dir, '.worktrees')).find((n) => n.startsWith(id)));
const statusOf = (r, id) => path.basename(path.dirname(r.k('show', id, '--path').out.trim()));

// Serial by default (A4-1): tickets a test works side by side are paired in
// queue.yml first, keeping the order already set.
function together(r, ...ids) {
  const order = [...r.k('queue').out.matchAll(/^\s*\d+\. (\d{12})/gm)].map((m) => m[1]);
  const res = r.k('queue', 'set', ...order, '--together', `${ids.join(' ')}: kode terpisah di tes ini`);
  assert.equal(res.code, 0, res.out);
}

// Pairs `id` with every ticket in flight, when there is one.
function alongside(r, id) {
  const flight = ['in_progress', 'review'].flatMap((d) => {
    const dir = path.join(r.dir, '.kerjaan2', d);
    return fs.existsSync(dir) ? fs.readdirSync(dir).map((f) => f.slice(0, 12)) : [];
  });
  if (flight.length) together(r, ...flight, id);
}

function work(r, id, file, content, { checks = [1] } = {}) {
  const wt = wtOf(r, id);
  fs.writeFileSync(path.join(wt, file), content);
  sh(wt, 'git', ['add', '-A']);
  sh(wt, 'git', ['commit', '-qm', `work ${id}`]);
  for (const n of checks) assert.equal(r.k('check', id, String(n), 'dijalankan dan terlihat').code, 0);
  assert.equal(r.k('handoff', id, 'Menambah satu baris. Baris lain jangan berubah.').code, 0);
  return wt;
}

test('a ticket file survives a round trip, record and all', () => {
  const t = { fm: { type: 'bug', priority: 'high', lane: 'strict', labels: ['a', 'b'], blocked_by: [], related: [], touches: ['src/'], created: '2026-11-11 10:00' }, contract: '## Request\nX\n\n## Done when\n- [ ] satu\n- [x] (owner) dua\n', record: T.emptyRecord() };
  T.addKeyed(t.record, 'questions', 'blocking', 'Hapus data lama?\nSaran: tidak');
  T.addKeyed(t.record, 'assumptions', 'business', 'Satu mata uang', ['Why: belum ada permintaan lain']);
  t.record.handoff = 'Yang berubah.\nDua baris.';
  t.record.review.push({ text: '2026-11-11 strict, round 1, at abc: passed.', sub: ['1: uji merah saat dirusak'] });
  const again = T.parse(T.serialize(t));
  assert.deepEqual(again.fm, t.fm);
  assert.deepEqual(again.record, t.record);
  assert.equal(T.serialize(again), T.serialize(t));
  const crit = T.criteria(again.contract);
  assert.deepEqual(crit.map((c) => [c.n, c.done, c.owner]), [[1, false, false], [2, true, true]]);
  assert.match(T.setCriterion(again.contract, 1, true), /- \[x\] satu/);
});

test('an empty record writes no section and no marker', () => {
  const text = T.serialize({ fm: { type: 'task', priority: 'low', lane: 'light', created: 'x' }, contract: '## Request\nY\n', record: T.emptyRecord() });
  assert.ok(!text.includes('k2:record'));
});

test('a light ticket goes from todo to main without a reviewer, and leaves nothing behind', () => {
  const r = repo();
  const id = ticket(r, 'Tambah baris keempat', { lane: 'light' });
  assert.match(r.k('next').out, new RegExp(`START  ${id}`));
  assert.equal(r.k('start', id).code, 0);
  const wt = wtOf(r, id);
  assert.ok(!fs.existsSync(path.join(wt, '.kerjaan2')), 'the worktree holds no second board');
  assert.match(r.k('next').out, /DISPATCH worker .*\n.*model=sonnet/);
  r.k('agent', id, 'worker', 'w1');
  assert.match(r.k('next').out, /^WAIT/);

  fs.writeFileSync(path.join(wt, 'app.txt'), 'line one\nline two\nline three\nline four\n');
  const dirty = r.kIn(wt, 'submit', id);
  assert.match(dirty.out, /uncommitted changes/);
  sh(wt, 'git', ['commit', '-qam', 'four']);
  const gaps = r.kIn(wt, 'submit', id);
  assert.equal(gaps.code, 1);
  assert.match(gaps.out, /item 1 is not ticked/);
  assert.match(gaps.out, /no handoff/);
  r.kIn(wt, 'check', id, '1', 'cat app.txt menampilkan baris keempat');
  r.kIn(wt, 'handoff', id, 'Baris keempat ditambahkan di akhir.');
  const ok = r.kIn(wt, 'submit', id);
  assert.match(ok.out, /SUBMITTED .*carried from the run/s);
  assert.equal(statusOf(r, id), 'review', 'done means landed: until then it waits in review, marked as passed');

  assert.match(r.k('next').out, new RegExp(`LAND   ${id}`));
  assert.match(r.k('ls', 'review').out, /passed, not merged/);
  assert.match(r.k('brief', id, '--role', 'reviewer').out, /nothing for a reviewer to do/);
  assert.match(r.k('verdict', id, 'pass', '--note', 'x').out, /already passed/);
  assert.match(r.k('land', id).out, /LANDED/);
  assert.equal(statusOf(r, id), 'done');
  assert.match(fs.readFileSync(path.join(r.dir, 'app.txt'), 'utf8'), /line four/);
  assert.ok(!fs.existsSync(wt), 'the worktree is removed');
  assert.equal(r.git('branch', '--list', 'k2/*').out.trim(), '');
  assert.equal(r.git('status', '--porcelain', '--', '.kerjaan2/done', '.kerjaan2/log').out.trim(), '', 'the merge commit carries the ticket');
  assert.match(r.git('log', '-1', '--format=%s').out, new RegExp(`^${id} Tambah baris keempat`));
  assert.match(r.k('doctor').out, /healthy/);
  assert.match(r.k('next').out, /IDLE/);
});

test('a standard ticket is reviewed; a rejection goes back to the same worker and counts a round', () => {
  const r = repo();
  const id = ticket(r, 'Ubah baris kedua', { items: ['Baris kedua berubah', '(owner) Enak dibaca'] });
  r.k('start', id);
  r.k('agent', id, 'worker', 'w1');
  const wt = work(r, id, 'app.txt', 'line one\nline 2\nline three\n');
  assert.match(r.kIn(wt, 'check', id, '2', 'x').out, /owner's to check/);
  assert.match(r.kIn(wt, 'submit', id).out, /item 2 is the owner's to check/);
  r.kIn(wt, 'manual', id, '2', '1. Buka app.txt\n2. Baca baris kedua\nHarus terlihat: line 2');
  assert.match(r.kIn(wt, 'submit', id).out, /It is in review/);
  assert.match(r.k('next').out, /DISPATCH reviewer/);
  assert.match(r.k('brief', id, '--role', 'reviewer').out, /passed at .* on exactly the content under review/);
  assert.match(r.k('brief', id, '--role', 'reviewer').out, /Depth: standard/);
  assert.match(r.k('brief', id, '--role', 'worker').out, /nothing for a worker to do/);
  assert.match(r.kIn(r.dir, 'verdict', id, 'pass', '--note', '1: ok', '--note', '2: ok').out, /no reviewer was sent for this step/, 'a worker cannot judge its own ticket');
  r.k('agent', id, 'reviewer', 'r1');

  assert.equal(r.k('verdict', id, 'reject').code, 1, 'a rejection must say what failed');
  assert.match(r.k('verdict', id, 'reject', '--fail', '1', '--note', 'Baris kedua masih berbahasa Inggris').out, /SENT BACK/);
  assert.equal(statusOf(r, id), 'in_progress');
  assert.match(fs.readFileSync(r.k('show', id, '--path').out.trim(), 'utf8'), /- \[ \] Baris kedua berubah/);
  assert.match(r.k('next').out, /RESUME .* worker w1/);
  assert.match(r.k('brief', id, '--role', 'worker').out, /The reviewer sent this ticket back/);
  r.k('agent', id, 'worker', 'w1');

  fs.writeFileSync(path.join(wt, 'app.txt'), 'line one\nbaris dua\nline three\n');
  sh(wt, 'git', ['commit', '-qam', 'fix']);
  r.kIn(wt, 'check', id, '1', 'baris dua terlihat');
  r.kIn(wt, 'submit', id);
  assert.match(r.k('next').out, /RESUME .* reviewer (r1|rv)/);
  assert.match(r.k('brief', id, '--role', 'reviewer').out, /This is a later round/);
  assert.match(r.k('verdict', id, 'pass', '--note', '1: cat app.txt menampilkan baris dua').out, /Missing: 2/);
  assert.match(r.k('verdict', id, 'pass', '--note', '1: cat app.txt menampilkan baris dua', '--note', '2: langkah di Manual checks bisa diikuti').out, /PASSED .* round 2/);
  assert.equal(statusOf(r, id), 'review');
  r.k('land', id);
  assert.equal(statusOf(r, id), 'done');
  const text = fs.readFileSync(r.k('show', id, '--path').out.trim(), 'utf8');
  assert.match(text, /round 1, at \w+: sent back\./);
  assert.match(text, /round 2, at \w+: passed\./);
  assert.match(r.k('inbox').out, /manual check \(1\)/);
  assert.equal(r.k('manual', id, 'ok', 'M1').code, 0);
  assert.match(fs.readFileSync(r.k('show', id, '--path').out.trim(), 'utf8'), /- \[x\] \(owner\) Enak dibaca/);
  assert.match(r.k('inbox').out, /Nothing waits/);
});

test('two tickets side by side: the first lands at once, the second is brought up to date and its conflict reviewed', () => {
  const r = repo();
  const a = ticket(r, 'Ubah baris pertama versi A');
  const b = ticket(r, 'Ubah baris pertama versi B');
  together(r, a, b);
  r.k('start', a);
  r.k('start', b);
  const next = r.k('next').out;
  assert.ok(next.includes(`DISPATCH worker for ${a}`) && next.includes(`DISPATCH worker for ${b}`), 'both are dispatched together');
  const wa = work(r, a, 'app.txt', 'line A\nline two\nline three\n');
  const wb = work(r, b, 'app.txt', 'line B\nline two\nline three\n');
  r.k('agent', b, 'worker', 'wb');
  r.kIn(wa, 'submit', a);
  r.kIn(wb, 'submit', b);
  r.k('verdict', a, 'pass', '--note', '1: ok');
  r.k('verdict', b, 'pass', '--note', '1: ok');
  assert.match(r.k('land', a).out, /LANDED/);

  const held = r.k('land', b);
  assert.equal(held.code, 3);
  assert.match(held.out, /INTEGRATE .* conflicts in app\.txt/);
  assert.equal(statusOf(r, b), 'review', 'an integration is not a rejection: the ticket stays in review, passed');
  assert.equal(sh(wb, 'git', ['status', '--porcelain']).out.trim(), '', 'the failed merge was backed out');
  assert.match(r.k('next').out, /RESUME .* worker wb — main moved/);
  const brief = r.k('brief', b, '--role', 'worker').out;
  assert.match(brief, /mode: integrate/);
  assert.match(brief, new RegExp(`${a} Ubah baris pertama versi A`), 'the brief names what landed meanwhile');
  assert.match(brief, /Handoff: Menambah satu baris/);
  assert.match(r.k('land', b).out, /being brought up to date/);

  sh(wb, 'git', ['merge', 'main']);
  const open = r.kIn(wb, 'submit', b);
  assert.match(open.out, /merge is not finished/);
  fs.writeFileSync(path.join(wb, 'app.txt'), 'line A and B\nline two\nline three\n');
  // beyond the conflict: a file git merged by itself is touched too
  fs.writeFileSync(path.join(wb, 'check.js'), `${fs.readFileSync(path.join(wb, 'check.js'), 'utf8')}// ikut diubah\n`);
  sh(wb, 'git', ['add', 'app.txt', 'check.js']);
  sh(wb, 'git', ['commit', '-q', '--no-edit']);
  assert.match(r.kIn(wb, 'submit', b).out, /INTEGRATED .*A reviewer looks at what you changed.*it changes check\.js beyond what git merged by itself/s);
  assert.match(r.k('show', b).out, /integration 1 at [0-9a-f]+: a reviewer looks at it, by k2: it changes check\.js/);
  assert.match(r.k('history', b).out, /integrated\s+brought up to date at [0-9a-f]+; a reviewer looks at it: it changes check\.js/);
  assert.match(r.k('next').out, /reviewer .*look only at what its worker changed/);
  const rb = r.k('brief', b, '--role', 'reviewer').out;
  assert.match(rb, /Only what changed after this ticket passed/);
  assert.match(rb, /log --first-parent --cc -p [0-9a-f]{12}\.\.HEAD/, 'it reads from the commit it judged');
  assert.ok(!rb.includes('per `Done when` line'), 'no per-criterion template here');
  assert.ok(!rb.includes('Depth: standard'), 'one depth, not two');
  assert.equal(r.k('verdict', b, 'pass').code, 1, 'say what was checked');
  r.k('verdict', b, 'pass', '--note', 'kedua maksud terjaga');
  assert.match(r.k('land', b).out, /LANDED/);
  assert.match(fs.readFileSync(path.join(r.dir, 'app.txt'), 'utf8'), /line A and B/);
  assert.match(r.k('doctor').out, /healthy/);
});

test('the merge queue: tickets land in the order they passed, and the front keeps its turn while it is brought up to date', () => {
  const r = repo();
  const ids = ['A', 'B', 'C'].map((x) => ticket(r, `Baris pertama ${x}`, { lane: 'light' }));
  together(r, ...ids);
  for (const id of ids) r.k('start', id);
  const wts = ids.map((id, i) => work(r, id, i === 2 ? 'c.txt' : 'app.txt', `line ${i}\n`));
  ids.forEach((id, i) => r.kIn(wts[i], 'submit', id));
  const [a, b, c] = ids;
  const early = r.k('land', c);
  assert.equal(early.code, 5, 'only the front of the merge queue lands');
  assert.match(early.out, new RegExp(`WAITING ${c}: number 3 in the merge queue. ${a} is at the front`));
  assert.match(r.k('status').out, new RegExp(`Merge queue: 1. ${a}  2. ${b}  3. ${c}`));
  r.k('land', a);
  assert.equal(r.k('land', b).code, 3, 'B conflicts with A');
  const waits = r.k('land', c);
  assert.equal(waits.code, 5);
  assert.match(waits.out, new RegExp(`WAITING ${c}: number 2 in the merge queue. ${b} is at the front and is being brought up to date`));
  assert.match(r.k('next').out, new RegExp(`WAIT   ${c} passed; number 2 in the merge queue, behind ${b}`));
  assert.match(r.k('status').out, new RegExp(`Merge queue: 1. ${b} \\(being brought up to date\\)  2. ${c}`));
  sh(wts[1], 'git', ['merge', 'main']);
  fs.writeFileSync(path.join(wts[1], 'app.txt'), 'line 0 and 1\n');
  sh(wts[1], 'git', ['add', '-A']);
  sh(wts[1], 'git', ['commit', '-q', '--no-edit']);
  const skipped = r.kIn(wts[1], 'submit', b).out;
  assert.match(skipped, /INTEGRATED .*No reviewer: only the conflicts in app\.txt were resolved, and the tests passed on the merged state/s, 'only a conflict resolved: no reviewer (A4-2)');
  const next = r.k('next').out;
  assert.ok(!/DISPATCH reviewer/.test(next), next);
  assert.match(next, new RegExp(`LAND   ${b} is at the front of the merge queue`));
  assert.match(r.k('land', b).out, /LANDED/);
  assert.match(r.k('land', c).out, /LANDED/);
  const h = r.k('history', b).out;
  assert.match(h, /→ in_progress\s+started/);
  assert.match(h, /→ review\s+submitted/);
  assert.match(h, /→ done\s+landed/);
  assert.match(h, /integrate\s+main moved before it could land \(conflict\)/);
  assert.match(h, /integrated\s+brought up to date at [0-9a-f]+; no reviewer: only the conflicts in app\.txt were resolved/);
  assert.match(h, /landed in main/);
  assert.match(r.k('show', b).out, /integration 1 at [0-9a-f]+: no reviewer, by k2: only the conflicts in app\.txt were resolved/);
});

test('after a conflict: a file git merged line by line on its own must stay as git merged it, or a reviewer looks', () => {
  for (const extra of [false, true]) {
    const r = repo();
    const a = ticket(r, 'Baris pertama dan berkas c dari A', { lane: 'light' });
    const b = ticket(r, 'Baris ketiga dan berkas c dari B', { lane: 'light' });
    together(r, a, b);
    r.k('start', a);
    r.k('start', b);
    fs.writeFileSync(path.join(wtOf(r, a), 'c.txt'), 'c dari A\n');
    r.kIn(work(r, a, 'app.txt', 'line A\nline two\nline three\n'), 'submit', a);
    fs.writeFileSync(path.join(wtOf(r, b), 'c.txt'), 'c dari B\n');
    const wb = work(r, b, 'app.txt', 'line one\nline two\nline B\n');
    r.kIn(wb, 'submit', b);
    assert.match(r.k('land', a).out, /LANDED/);
    assert.match(r.k('land', b).out, /INTEGRATE .* conflicts in c\.txt/);
    sh(wb, 'git', ['merge', 'main']);
    assert.equal(fs.readFileSync(path.join(wb, 'app.txt'), 'utf8'), 'line A\nline two\nline B\n', 'git merged app.txt by itself');
    fs.writeFileSync(path.join(wb, 'c.txt'), 'c dari A dan B\n');
    if (extra) fs.writeFileSync(path.join(wb, 'app.txt'), 'line A\nline two, diubah\nline B\n');
    sh(wb, 'git', ['add', '-A']);
    sh(wb, 'git', ['commit', '-q', '--no-edit']);
    const out = r.kIn(wb, 'submit', b).out;
    if (extra) {
      assert.match(out, /A reviewer looks .*it changes app\.txt beyond what git merged by itself/s);
      assert.match(r.k('next').out, new RegExp(`DISPATCH reviewer for ${b}`));
    } else {
      assert.match(out, /No reviewer: only the conflicts in c\.txt were resolved/);
      assert.ok(!/DISPATCH reviewer/.test(r.k('next').out));
      assert.match(r.k('land', b).out, /LANDED/);
    }
  }
});

test('a held merge steps out of the merge queue, and rejoins at the back once cleared', () => {
  const r = repo();
  const a = ticket(r, 'Berkas A tertahan', { lane: 'light' });
  const b = ticket(r, 'Berkas B lancar', { lane: 'light' });
  together(r, a, b);
  r.k('start', a);
  r.k('start', b);
  r.kIn(work(r, a, 'a.txt', 'A\n'), 'submit', a);
  r.kIn(work(r, b, 'b.txt', 'B\n'), 'submit', b);
  r.git('checkout', '-q', '-b', 'lain');
  const held = r.k('land', a);
  assert.equal(held.code, 4);
  assert.match(held.out, /HELD .* the main tree is on branch "lain"/);
  r.git('checkout', '-q', 'main');
  assert.match(r.k('inbox').out, /not merged \(1\)/);
  const next = r.k('next').out;
  assert.match(next, new RegExp(`OWNER  ${a} cannot land: the main tree is on branch`));
  assert.match(next, new RegExp(`LAND   ${b} is at the front`), 'the queue moves on without the held one');
  assert.match(r.k('land', b).out, /LANDED/);
  assert.match(r.k('land', a).out, /LANDED .*tests passed on the merged state/);
  assert.match(r.k('doctor').out, /healthy/);
});

// A ticket proves itself with its own tests (the owner, 10 December 2026):
// the board's full suite and the ticket's own command each leave a mark.
function ownTestsRepo() {
  const marks = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'k2-marks-')));
  made.push(marks);
  const r = repo({ test: `node check.js && echo x >> ${marks}/full` });
  const ran = (what) => (fs.existsSync(path.join(marks, what)) ? fs.readFileSync(path.join(marks, what), 'utf8').split('\n').filter(Boolean).length : 0);
  return { r, marks, ran };
}

test('a ticket submitted with its own tests runs only them, and its history names the command and the result', () => {
  const { r, marks, ran } = ownTestsRepo();
  const id = ticket(r, 'Tes sendiri saja');
  r.k('start', id);
  const wt = work(r, id, 'x.txt', 'x\n');
  const own = `node check.js && echo y >> ${marks}/own`;
  const res = r.kIn(wt, 'submit', id, '--tests', own);
  assert.equal(res.code, 0, res.out);
  assert.match(res.out, new RegExp(`SUBMITTED .*passed in .*the ticket's own \`${own.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}\``));
  assert.equal(ran('own'), 1, 'the ticket\'s own command ran once');
  assert.equal(ran('full'), 0, 'the full suite did not run');
  const hist = r.k('history', id).out;
  assert.ok(hist.includes(`the ticket's own test command, run instead of the full suite: \`${own}\``), hist);
  assert.ok(hist.includes(`tests passed in`) && hist.includes(`(submit): \`${own}\``), hist);
  const rb = r.k('brief', id, '--role', 'reviewer').out;
  assert.ok(rb.includes(`Tests: \`${own}\` passed at`) && /on exactly the content under review/.test(rb), rb);
  assert.match(rb, /the ticket's own test command, named by its worker; it alone is run before the merge, not the full suite/);
  assert.match(rb, /Judge whether it proves every `Done when` line and runs the tests of the parts the change touches/);
  assert.match(r.k('verdict', id, 'pass', '--note', '1: terlihat').out, /PASS/i);
  const landed = r.k('land', id);
  assert.match(landed.out, /LANDED/, landed.out);
  assert.equal(ran('full'), 0, 'landing on unchanged content runs nothing again');
});

test('a ticket\'s own tests failing at submit hand nothing over', () => {
  const { r, ran } = ownTestsRepo();
  const id = ticket(r, 'Tes sendiri gagal', { lane: 'light' });
  r.k('start', id);
  const wt = work(r, id, 'x.txt', 'x\n');
  const res = r.kIn(wt, 'submit', id, '--tests', 'test -f tidak-ada.txt');
  assert.equal(res.code, 1, res.out);
  assert.match(res.out, /TESTS FAILED \(exit 1\)/);
  assert.equal(statusOf(r, id), 'in_progress');
  assert.equal(ran('full'), 0);
  assert.match(r.k('history', id).out, /tests failed \(exit 1\) .*\(submit\): `test -f tidak-ada\.txt`/);
  assert.match(r.k('brief', id, '--role', 'worker').out, /Tests: this ticket's own `test -f tidak-ada\.txt`, named at submit/);
  assert.equal(r.kIn(wt, 'submit', id, '--tests', '').code, 1, 'an empty command is refused');
});

test('a ticket that names no tests is proved by the full suite, as before', () => {
  const { r, ran } = ownTestsRepo();
  const id = ticket(r, 'Tanpa tes sendiri', { lane: 'light' });
  r.k('start', id);
  assert.match(r.k('brief', id, '--role', 'worker').out, /the full suite, until you name the ticket's own at submit/);
  const res = r.kIn(work(r, id, 'x.txt', 'x\n'), 'submit', id);
  assert.match(res.out, /SUBMITTED .*\(the full suite\)/, res.out);
  assert.equal(ran('full'), 1);
  assert.match(r.k('land', id).out, /LANDED/);
});

// ----- the full test, offered now and then (ticket 261210154101) -----
// A ticket lands on its own tests; once full_test_every of them entered main
// since the full suite last passed, `k2 next` offers a full test at IDLE, and
// it runs only through `k2 full-test`, the foreman's, on the owner's yes.

// Lands one light ticket on its own tests (`own`), writing `content` to `file`.
const landOwn = (r, title, file, content, own = 'true') => {
  const id = ticket(r, title, { lane: 'light' });
  r.k('start', id);
  const res = r.kIn(work(r, id, file, content), 'submit', id, '--tests', own);
  assert.match(res.out, /SUBMITTED/, res.out);
  assert.match(r.k('land', id).out, /LANDED/);
  return id;
};
const offerOf = (r) => r.k('next').out.split('\n').find((l) => l.includes('Full test:')) || null;

test('the full test is offered at IDLE once full_test_every tickets entered main on their own tests, never below, and never run by next', () => {
  const { r, ran } = ownTestsRepo();
  assert.match(fs.readFileSync(path.join(r.dir, '.kerjaan2', 'settings.yml'), 'utf8'), /^full_test_every: 5$/m, 'a new board holds the default');
  const ids = [];
  for (let i = 1; i <= 4; i++) {
    ids.push(landOwn(r, `Tiket ${i}`, `f${i}.txt`, `${i}\n`));
    assert.equal(offerOf(r), null, `no offer at ${i} of 5`);
  }
  ids.push(landOwn(r, 'Tiket 5', 'f5.txt', '5\n'));
  const next = r.k('next').out;
  assert.match(next, /IDLE/);
  const offer = offerOf(r);
  assert.ok(offer, next);
  assert.match(offer, /Full test: 5 tickets entered main since the full suite last passed \(full_test_every: 5\)/);
  for (const id of ids) assert.ok(offer.includes(id), id);
  assert.match(offer, /it runs only on their yes: `\S*k2 full-test`\. On their no: `\S*k2 full-test --declined`/);
  assert.equal(ran('full'), 0, 'next offers; it never runs the full suite');
  // The limit is the board's: raised, the same five no longer reach it.
  const file = path.join(r.dir, '.kerjaan2', 'settings.yml');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/^full_test_every: 5$/m, 'full_test_every: 6'));
  assert.equal(offerOf(r), null);
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/^full_test_every: 6$/m, 'full_test_every: 0'));
  assert.equal(offerOf(r), null, '0 never offers');
});

test('a ticket that landed on the full suite counts as a full test that passed', () => {
  const { r } = ownTestsRepo();
  const file = path.join(r.dir, '.kerjaan2', 'settings.yml');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/^full_test_every: 5$/m, 'full_test_every: 2'));
  const a = landOwn(r, 'Satu', 'a.txt', 'a\n');
  const full = ticket(r, 'Tes penuh', { lane: 'light' });
  r.k('start', full);
  assert.match(r.kIn(work(r, full, 'b.txt', 'b\n'), 'submit', full).out, /the full suite/);
  assert.match(r.k('land', full).out, /LANDED/);
  const c = landOwn(r, 'Tiga', 'c.txt', 'c\n');
  assert.equal(offerOf(r), null, 'one ticket since the full suite passed at a landing');
  const d = landOwn(r, 'Empat', 'd.txt', 'd\n');
  const offer = offerOf(r);
  assert.match(offer, /Full test: 2 tickets/);
  assert.ok(offer.includes(c) && offer.includes(d) && !offer.includes(a) && !offer.includes(full), offer);
});

test('k2 full-test runs the full suite on main in the main tree, records it, and the count goes back to 0', () => {
  const { r, ran } = ownTestsRepo();
  const file = path.join(r.dir, '.kerjaan2', 'settings.yml');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/^full_test_every: 5$/m, 'full_test_every: 1'));
  const a = landOwn(r, 'Satu', 'a.txt', 'a\n');
  assert.ok(offerOf(r));
  // Never on another branch, nor on uncommitted changes, nor by an agent.
  r.git('checkout', '-qb', 'lain');
  assert.match(r.k('full-test').out, /on branch "lain", not main: .*Nothing was run/);
  r.git('checkout', '-q', 'main');
  fs.appendFileSync(path.join(r.dir, 'app.txt'), 'diubah\n');
  assert.match(r.k('full-test').out, /uncommitted changes to tracked files[\s\S]*Nothing was run/);
  r.git('checkout', '--', 'app.txt');
  for (const role of ['worker', 'reviewer', 'planner']) {
    const res = sh(r.dir, K2, ['full-test'], undefined, { K2_ROLE: role, K2_AGENT: 'x' });
    assert.equal(res.code, 6, res.out);
    assert.match(res.out, new RegExp(`\`k2 full-test\` is not the ${role}'s to run`));
  }
  assert.equal(ran('full'), 0);
  const res = r.k('full-test');
  assert.equal(res.code, 0, res.out);
  assert.match(res.out, new RegExp(`FULL TEST PASSED on main at [0-9a-f]{7} in .*covers the 1 ticket that entered main since the last full test \\(${a}\\); the count is back to 0`));
  assert.equal(ran('full'), 1, 'the full suite ran once');
  const rec = fs.readFileSync(path.join(r.dir, '.kerjaan2', '.state', 'full-tests.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  assert.equal(rec.length, 1);
  assert.equal(rec[0].exit, 0);
  assert.equal(rec[0].commit, r.git('rev-parse', 'main').out.trim());
  assert.deepEqual(rec[0].tickets, [a]);
  assert.equal(offerOf(r), null, 'the count is back to 0');
  const b = landOwn(r, 'Dua', 'b.txt', 'b\n');
  const offer = offerOf(r);
  assert.ok(offer.includes(b) && !offer.includes(a), offer);
  assert.match(offer, /the last one took /);
});

test('a full test that fails names the tickets since the last one that passed, its last lines, and how to make one linked fix ticket', () => {
  const { r } = ownTestsRepo();
  const file = path.join(r.dir, '.kerjaan2', 'settings.yml');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/^full_test_every: 5$/m, 'full_test_every: 2'));
  const a = landOwn(r, 'Satu', 'a.txt', 'a\n');
  assert.match(r.k('full-test').out, /FULL TEST PASSED/);
  const b = landOwn(r, 'Dua', 'b.txt', 'BROKEN\n');
  const c = landOwn(r, 'Tiga', 'c.txt', 'c\n');
  const res = r.k('full-test');
  assert.equal(res.code, 1, res.out);
  assert.match(res.out, /FULL TEST FAILED \(exit 1\) on main at [0-9a-f]{7}/);
  assert.ok(res.out.includes(`ticket that entered main since the full suite last passed`) || res.out.includes('2 tickets that entered main since the full suite last passed'), res.out);
  assert.ok(res.out.includes(`  ${b} Dua`) && res.out.includes(`  ${c} Tiga`) && !res.out.includes(a), res.out);
  assert.match(res.out, /Last lines:|It printed nothing\./);
  assert.ok(res.out.includes(`new "<what fails>" --type bug --related ${b},${c}\``), res.out);
  // The command it prints works: one ticket, related to both.
  const made2 = r.k('new', 'Tes penuh gagal', '--type', 'bug', '--related', `${b},${c}`);
  assert.equal(made2.code, 0, made2.out);
  assert.match(fs.readFileSync(made2.out.split('\n')[0], 'utf8'), new RegExp(`related: \\[${b}, ${c}\\]`));
  // A failed run is not offered again until another ticket lands; the
  // tickets stay counted until a run passes.
  assert.equal(offerOf(r), null);
  const d = landOwn(r, 'Empat', 'd.txt', 'd\n');
  const offer = offerOf(r);
  assert.match(offer, /Full test: 3 tickets/);
  assert.ok(offer.includes(b) && offer.includes(c) && offer.includes(d), offer);
});

test('a full test that reaches the time limit is stopped and reported like a failure', () => {
  const { r } = ownTestsRepo();
  const file = path.join(r.dir, '.kerjaan2', 'settings.yml');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/^test_command: .*$/m, 'test_command: sleep 30'));
  const a = landOwn(r, 'Satu', 'a.txt', 'a\n');
  const t0 = Date.now();
  const res = sh(r.dir, 'env', ['K2_TEST_TIMEOUT_SECONDS=1', K2, 'full-test']);
  assert.ok(Date.now() - t0 < 15000);
  assert.equal(res.code, 1, res.out);
  assert.match(res.out, /FULL TEST STOPPED at the 0\.02-minute time limit on main/);
  assert.ok(res.out.includes(`  ${a} Satu`), res.out);
  const rec = fs.readFileSync(path.join(r.dir, '.kerjaan2', '.state', 'full-tests.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  assert.equal(rec.at(-1).timedOut, true);
});

test('an owner who declines the full test is not asked again until the next ticket enters main', () => {
  const { r, ran } = ownTestsRepo();
  const file = path.join(r.dir, '.kerjaan2', 'settings.yml');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/^full_test_every: 5$/m, 'full_test_every: 1'));
  const a = landOwn(r, 'Satu', 'a.txt', 'a\n');
  assert.ok(offerOf(r));
  const res = r.k('full-test', '--declined');
  assert.equal(res.code, 0, res.out);
  assert.match(res.out, /declined the full test\. It is offered again after the next ticket enters main/);
  assert.equal(ran('full'), 0);
  assert.equal(offerOf(r), null);
  r.k('commit-board', '-m', 'papan');
  assert.equal(offerOf(r), null, 'a board commit on main is no ticket');
  const b = landOwn(r, 'Dua', 'b.txt', 'b\n');
  const offer = offerOf(r);
  assert.match(offer, /Full test: 2 tickets/);
  assert.ok(offer.includes(a) && offer.includes(b), offer);
});

test('when main moved, land runs the ticket\'s own tests again on the merged state; red merges nothing and goes back to its worker', () => {
  const { r, marks, ran } = ownTestsRepo();
  const a = ticket(r, 'Tambah a', { lane: 'light' });
  const b = ticket(r, 'Tambah b, tanpa a', { lane: 'light' });
  const c = ticket(r, 'Tambah c', { lane: 'light' });
  together(r, a, b, c);
  for (const id of [a, b, c]) r.k('start', id);
  r.kIn(work(r, a, 'a.txt', 'A\n'), 'submit', a);
  const ownC = `echo c >> ${marks}/ownc`;
  assert.match(r.kIn(work(r, c, 'c.txt', 'C\n'), 'submit', c, '--tests', ownC).out, /SUBMITTED/);
  const own = `test ! -f a.txt && echo b >> ${marks}/own`;
  const wb = work(r, b, 'b.txt', 'B\n');
  assert.match(r.kIn(wb, 'submit', b, '--tests', own).out, /SUBMITTED/);
  assert.equal(ran('own'), 1);
  assert.equal(ran('full'), 1, 'only ticket a ran the full suite');
  assert.match(r.k('land', a).out, /LANDED/);
  const landed = r.k('land', c);
  assert.match(landed.out, /LANDED .*tests passed on the merged state .*the ticket's own `echo c/, landed.out);
  assert.equal(ran('ownc'), 2, 'run at submit, and again on the merged state');
  const head = r.git('rev-parse', 'main').out;
  const back = r.k('land', b);
  assert.equal(back.code, 3, back.out);
  assert.match(back.out, /INTEGRATE .*the tests fail on what would enter main.*Nothing was merged/s);
  assert.equal(r.git('rev-parse', 'main').out, head, 'main did not move');
  assert.equal(ran('own'), 1, 'the own command failed before writing its mark');
  assert.equal(ran('full'), 1, 'the full suite never ran for b or c');
  assert.match(r.k('next').out, new RegExp(`${b}.*worker`));
  // Its worker names tests that hold on the merged state: they alone prove it.
  const fixed = r.kIn(wb, 'submit', b, '--tests', `test -f b.txt && echo b >> ${marks}/own`);
  assert.match(fixed.out, /INTEGRATED .*No reviewer: nothing differs from git's own merge, and the tests passed on the merged state/s, fixed.out);
  assert.equal(ran('own'), 2);
  assert.match(r.k('land', b).out, /LANDED/);
  assert.equal(ran('full'), 1);
});

test('main moved without touching the same lines: land merges, tests the merged state and lands with no agent', () => {
  const r = repo();
  const a = ticket(r, 'Tambah berkas A', { lane: 'light' });
  const b = ticket(r, 'Tambah berkas B', { lane: 'light' });
  together(r, a, b);
  r.k('start', a);
  r.k('start', b);
  const wa = work(r, a, 'a.txt', 'A\n');
  const wb = work(r, b, 'b.txt', 'B\n');
  r.kIn(wa, 'submit', a);
  r.kIn(wb, 'submit', b);
  r.k('land', a);
  const out = r.k('land', b).out;
  assert.match(out, /LANDED .*tests passed on the merged state/);
  assert.ok(fs.existsSync(path.join(r.dir, 'a.txt')) && fs.existsSync(path.join(r.dir, 'b.txt')));
});

test('submit merges main in first, and reports a conflict with the other ticket\'s handoff', () => {
  const r = repo();
  const a = ticket(r, 'Tulis ulang baris tiga A', { lane: 'light' });
  const b = ticket(r, 'Tulis ulang baris tiga B', { lane: 'light' });
  together(r, a, b);
  r.k('start', a);
  r.k('start', b);
  const wa = work(r, a, 'app.txt', 'line one\nline two\nline 3A\n');
  r.kIn(wa, 'submit', a);
  r.k('land', a);
  const wb = work(r, b, 'app.txt', 'line one\nline two\nline 3B\n');
  const c = r.kIn(wb, 'submit', b);
  assert.equal(c.code, 2);
  assert.match(c.out, /CONFLICT .*\nFiles: app\.txt/);
  assert.match(c.out, new RegExp(`Landed meanwhile: ${a}`));
  assert.match(c.out, /Its handoff: Menambah satu baris/);
  assert.equal(statusOf(r, b), 'in_progress');
});

test('a failing test run stops the handover', () => {
  const r = repo();
  const id = ticket(r, 'Rusak', { lane: 'light' });
  r.k('start', id);
  const wt = work(r, id, 'app.txt', 'BROKEN\n');
  const out = r.kIn(wt, 'submit', id);
  assert.equal(out.code, 1);
  assert.match(out.out, /TESTS FAILED/);
  assert.equal(statusOf(r, id), 'in_progress');
});

test('the lane rises with what was really changed, and strict asks for the red-proof', () => {
  const r = repo({ settings: { strict_paths: '[pay/**]', light_max_files: '1' } });
  const wide = ticket(r, 'Dua berkas', { lane: 'light' });
  r.k('start', wide);
  const w1 = work(r, wide, 'one.txt', '1\n');
  fs.writeFileSync(path.join(w1, 'two.txt'), '2\n');
  sh(w1, 'git', ['add', '-A']);
  sh(w1, 'git', ['commit', '-qm', 'two']);
  assert.match(r.kIn(w1, 'submit', wide).out, /LANE RAISED to standard.*\n.*\n?.*review/s);
  assert.equal(statusOf(r, wide), 'review');

  const hot = ticket(r, 'Sentuh pembayaran', { lane: 'light' });
  together(r, wide, hot);
  r.k('start', hot);
  const w2 = wtOf(r, hot);
  fs.mkdirSync(path.join(w2, 'pay'));
  work(r, hot, 'pay/rate.txt', '10\n');
  const refused = r.kIn(w2, 'submit', hot);
  assert.match(refused.out, /LANE RAISED to strict/);
  assert.match(refused.out, /Red-proof/);
  assert.equal(statusOf(r, hot), 'in_progress');
  assert.match(r.k('brief', hot, '--role', 'worker').out, /This ticket is strict/);
  r.k('decide', hot, 'Red-proof: batas tarif dirusak, uji merah');
  assert.match(r.kIn(w2, 'submit', hot).out, /It is in review/);
});

test('a question for the owner never stops the work: it is built on the recommendation, reviewed, and held before the merge', () => {
  const r = repo();
  const a = ticket(r, 'Perlu keputusan');
  const b = ticket(r, 'Jalan terus', { lane: 'light' });
  together(r, a, b);
  r.k('start', a);
  r.k('start', b);
  r.k('agent', a, 'worker', 'wa');
  assert.match(r.k('ask', a, '--blocking', 'Hapus data lama? Saran: tidak').out, /Do not stop: build the option you recommended/);
  let next = r.k('next').out;
  assert.match(next, new RegExp(`OWNER  ${a} Q1`));
  assert.match(next, new RegExp(`WAIT   ${a} worker wa`), 'its worker keeps working');
  const wa = work(r, a, 'app.txt', 'line one\nline two\nline 3\n');
  assert.match(r.kIn(wa, 'submit', a).out, /It is in review/);
  assert.match(r.k('verdict', a, 'pass', '--note', '1: ok').out, /held before the merge: it waits for the owner's answer to Q1/);
  const held = r.k('land', a);
  assert.equal(held.code, 4);
  assert.match(held.out, /HELD .*waits for the owner's answer to Q1/);
  r.kIn(work(r, b, 'b.txt', 'b\n'), 'submit', b);
  assert.match(r.k('land', b).out, /LANDED/, 'the held ticket does not block the merge queue');
  next = r.k('next').out;
  assert.match(next, new RegExp(`OWNER  ${a} Q1.*\\n.*held before the merge`));
  assert.match(next, /IDLE   no agent has anything to do/);
  assert.match(r.k('inbox').out, /blocking question \(1\)/);
  assert.match(r.k('answer', a, 'Q1', 'Jangan dihapus').out, /--agrees .* or --differs/);
  assert.match(r.k('answer', a, 'Q1', 'Jangan dihapus', '--agrees').out, /joins the merge queue/);
  assert.match(r.k('land', a).out, /LANDED/);
  assert.match(fs.readFileSync(r.k('show', a, '--path').out.trim(), 'utf8'), /Q1 \[answered\].*\n  → Jangan dihapus \(owner, /);
});

test('the reviewer brief lists each blocking question still open, judged under the built option; a passed ticket waits for the answer', () => {
  const r = repo();
  const plain = ticket(r, 'Tanpa pertanyaan');
  r.k('start', plain);
  r.kIn(work(r, plain, 'p.txt', 'p\n'), 'submit', plain);
  assert.doesNotMatch(r.k('brief', plain, '--role', 'reviewer').out, /Blocking questions still open/, 'no open question, no line');

  const a = ticket(r, 'Pembanding sementara');
  together(r, plain, a);
  r.k('start', a);
  r.k('ask', a, '--blocking', 'Sisa dunia contoh: pindah ke tiket lanjutan (A) atau tahan tiket (B)? Saran: A');
  r.k('ask', a, 'Nama berkas boleh diganti?');
  r.k('ask', a, '--blocking', 'Warna tombol: biru (A) atau hijau (B)? Saran: A');
  r.kIn(work(r, a, 'pembanding.txt', 'A\n'), 'submit', a);
  const first = r.k('brief', a, '--role', 'reviewer').out;
  const section = first.split('## Blocking questions still open')[1];
  assert.ok(section, first);
  assert.match(section, /judge under the option the worker built/);
  assert.match(section, /does not block: name the question and the option/);
  assert.match(section, /wrong whatever the answer still blocks/);
  assert.match(section, /\n- Q1: Sisa dunia contoh.*Saran: A\n- Q3: Warna tombol/);
  assert.doesNotMatch(section, /Q2/, 'a question that does not block is not listed');
  assert.match(first, /no\s+reason to reject: judge a line it touches under the option the worker built/, 'the role says it too');

  r.k('verdict', a, 'reject', '--fail', '1', '--note', 'bukan karena Q1');
  r.kIn(work(r, a, 'pembanding.txt', 'A diperbaiki\n'), 'submit', a);
  assert.equal(statusOf(r, a), 'review');
  r.k('answer', a, 'Q3', 'Biru', '--agrees');
  const round2 = r.k('brief', a, '--role', 'reviewer').out;
  assert.match(round2, /mode: round2/);
  assert.match(round2, /## Blocking questions still open[^#]*\n- Q1: Sisa dunia contoh/);
  assert.doesNotMatch(round2.split('## Blocking questions still open')[1], /Q3/, 'an answered question leaves the list');

  assert.match(r.k('verdict', a, 'pass', '--note', '1: terpenuhi menurut Q1, pilihan A').out, /waits for the owner's answer to Q1/);
  assert.equal(r.k('land', a).code, 4, 'held before the merge');
  assert.ok(!fs.existsSync(path.join(r.dir, 'pembanding.txt')), 'nothing of it is in main');
  r.k('answer', a, 'Q1', 'A tidak masalah', '--agrees');
  assert.match(r.k('land', a).out, /LANDED/);
  assert.ok(fs.existsSync(path.join(r.dir, 'pembanding.txt')));
});

test('an answer that differs from what was built sends the ticket back to its worker', () => {
  const r = repo();
  const a = ticket(r, 'Dibangun dengan saran');
  r.k('start', a);
  r.k('agent', a, 'worker', 'wa');
  r.k('ask', a, '--blocking', 'Format A atau B? Saran: A');
  r.kIn(work(r, a, 'app.txt', 'A\n'), 'submit', a);
  r.k('verdict', a, 'pass', '--note', '1: ok');
  assert.match(r.k('answer', a, 'Q1', 'B', '--differs').out, /in in_progress again/);
  assert.equal(statusOf(r, a), 'in_progress');
  assert.match(r.k('next').out, /RESUME .* worker wa — the owner answered/);
  assert.match(r.k('brief', a, '--role', 'worker').out, /chose differently from what you\s+built/);
  const wt = wtOf(r, a);
  fs.writeFileSync(path.join(wt, 'app.txt'), 'B\n');
  sh(wt, 'git', ['commit', '-qam', 'B']);
  assert.match(r.kIn(wt, 'submit', a).out, /It is in review/);
  r.k('verdict', a, 'pass', '--note', '1: ok');
  assert.match(r.k('land', a).out, /LANDED/);
});

test('an answer the owner changes is recorded as changed, and the old one is struck so the worker is not misled', () => {
  const r = repo();
  const a = ticket(r, 'Jawaban berubah');
  r.k('start', a);
  r.k('agent', a, 'worker', 'wa');
  r.k('ask', a, '--blocking', 'Format A atau B? Saran: A');
  r.kIn(work(r, a, 'app.txt', 'A\n'), 'submit', a);
  r.k('verdict', a, 'pass', '--note', '1: ok');
  assert.match(r.k('answer', a, 'Q1', 'A saja', '--agrees').out, /joins the merge queue/);
  const change = r.k('answer', a, 'Q1', 'Ternyata B');
  assert.match(change.out, /already answered.*--agrees .* or --differs/s, 'a changed answer on built work says which way it goes');
  assert.match(r.k('answer', a, 'Q1', 'Ternyata B', '--differs').out, /changed its answer.*in in_progress again/s);
  assert.equal(statusOf(r, a), 'in_progress');
  const file = fs.readFileSync(r.k('show', a, '--path').out.trim(), 'utf8');
  assert.match(file, /Q1 \[answered\].*\n  ~~→ A saja \(owner, [^)]*\)~~ changed below\n  → changed: Ternyata B \(owner, /);
  assert.match(r.k('brief', a, '--role', 'worker').out, /~~→ A saja.*\n.*→ changed: Ternyata B/);
  assert.ok(r.k('history', a).out.includes('answer'), 'the change is in the log');
});

test('changing an answer outside built work needs no flag and still strikes the old one', () => {
  const r = repo();
  const file = r.k('new', 'Belum pasti').out.split('\n')[0];
  const id = path.basename(file).slice(0, 12);
  r.k('ask', id, 'Batasnya berapa?');
  r.k('answer', id, 'Q1', 'Seratus');
  assert.match(r.k('answer', id, 'Q1', 'Dua ratus').out, /Q1 answer changed/);
  assert.match(fs.readFileSync(file, 'utf8'), /~~→ Seratus \(owner, [^)]*\)~~ changed below\n  → changed: Dua ratus \(owner, /);
});

test('in backlog, a question for the owner keeps the ticket out of todo until it is answered', () => {
  const r = repo();
  const file = r.k('new', 'Belum jelas').out.split('\n')[0];
  const id = path.basename(file).slice(0, 12);
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('## Request\n', '## Request\nX\n').replace('## Done when\n', '## Done when\n- [ ] satu\n'));
  assert.match(r.k('ask', id, '--blocking', 'Batasnya berapa?').out, /cannot enter todo/);
  assert.match(r.k('move', id, 'todo').out, /question Q1 is still open/);
  r.k('answer', id, 'Q1', 'Seratus');
  assert.equal(r.k('move', id, 'todo').code, 0);
});

// Owner, 2026-12-08 (ticket 261208135601): an assumption no longer waits for
// confirmation. Its writer marks it business or technical; land lists the
// business ones for the foreman to tell the owner; nothing waits in the inbox.
test('an assumption is marked business or technical, never waits for the owner, and land lists the business ones', () => {
  const r = repo();
  const id = ticket(r, 'Dengan asumsi', { lane: 'light' });
  r.k('start', id);
  const wt = work(r, id, 'x.txt', 'x\n');
  assert.equal(r.k('assume', id, 'Satu mata uang', '--business').code, 1, 'an assumption needs its reason');
  const unmarked = r.k('assume', id, 'Satu mata uang', '--why', 'tidak disebut');
  assert.equal(unmarked.code, 1, 'an assumption needs its mark');
  assert.match(unmarked.out, /mark the assumption --business .* or --technical/);
  assert.equal(r.k('assume', id, 'Satu mata uang', '--business', '--technical', '--why', 'tidak disebut').code, 1, 'one mark, not both');
  assert.match(r.k('assume', id, 'Harga tampil tanpa sen', '--business', '--why', 'tiket tidak menyebut sen', '--undo', 'tampilkan dua angka desimal').out, /A1 recorded/);
  assert.equal(r.k('assume', id, 'Kolom baru bertipe teks', '--technical', '--why', 'mengikuti kolom lain', '--undo', 'ubah tipenya').code, 0);
  const file = fs.readFileSync(r.k('show', id, '--path').out.trim(), 'utf8');
  assert.match(file, /^- A1 \[business\] Harga tampil tanpa sen\n  Why: tiket tidak menyebut sen\n  If wrong: tampilkan dua angka desimal$/m);
  assert.match(file, /^- A2 \[technical\] Kolom baru bertipe teks$/m);
  r.kIn(wt, 'submit', id);
  // Passed, before it lands: neither kind waits for the owner anywhere.
  assert.match(r.k('inbox').out, /Nothing waits/);
  assert.doesNotMatch(r.k('status').out, /Waiting for the owner/);
  assert.doesNotMatch(r.k('ls').out, /assumption/);
  assert.doesNotMatch(r.k('next').out, /wait for the owner/);
  const landed = r.k('land', id).out;
  assert.match(landed, /^LANDED /m);
  assert.match(landed, /BUSINESS ASSUMPTIONS/);
  assert.match(landed, /  A1 Harga tampil tanpa sen\n +Why: tiket tidak menyebut sen\n +If wrong: tampilkan dua angka desimal/);
  assert.doesNotMatch(landed, /Kolom baru bertipe teks/, 'a technical assumption is for the reviewer only');
  assert.match(r.k('inbox').out, /Nothing waits/);
  assert.doesNotMatch(r.k('ls', 'done').out, /assumption/);
  // Still on the ticket, and still overturned at will.
  assert.match(r.k('show', id).out, /A2 \[technical\] Kolom baru bertipe teks/);
  assert.match(r.k('overturn', id, 'A2').out, /A2 overturned\. F1 holds it/);
  assert.match(r.k('inbox').out, /Overturned A2: Kolom baru bertipe teks/);
});

test('a ticket without business assumptions lands with no word about them', () => {
  const r = repo();
  const id = ticket(r, 'Teknis saja', { lane: 'light' });
  r.k('start', id);
  const wt = work(r, id, 'x.txt', 'x\n');
  r.k('assume', id, 'Kolom baru bertipe teks', '--technical', '--why', 'mengikuti kolom lain');
  r.kIn(wt, 'submit', id);
  const landed = r.k('land', id).out;
  assert.match(landed, /^LANDED /m);
  assert.doesNotMatch(landed, /ASSUMPTION/);
});

test('confirm is gone; old unseen and confirmed assumptions wait nowhere, stay readable, and can still be overturned', () => {
  const r = repo();
  const id = ticket(r, 'Papan lama', { lane: 'light' });
  r.k('start', id);
  const wt = work(r, id, 'x.txt', 'x\n');
  r.kIn(wt, 'submit', id);
  r.k('land', id);
  const p = r.k('show', id, '--path').out.trim();
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/\n*$/, '\n\n') + (fs.readFileSync(p, 'utf8').includes('k2:record') ? '' : `${T.MARK}\n\n`) + '## Assumptions\n- A1 [unseen] Satu mata uang\n  Why: tidak disebut\n- A2 [confirmed] Tanggal dalam WIB\n  Why: semua pengguna di Indonesia\n  Confirmed by owner, 2026-11-11\n');
  const r1 = r.k('confirm', id, 'A1');
  assert.equal(r1.code, 1);
  assert.match(r1.out + r1.err, /unknown command/);
  assert.doesNotMatch(r.k('help').out, /confirm/);
  for (const cmd of [['inbox'], ['ls', 'done'], ['status'], ['next']]) {
    const out = r.k(...cmd);
    assert.equal(out.code, 0, cmd.join(' '));
    assert.doesNotMatch(out.out, /assumption|Waiting for the owner|wait for the owner/, cmd.join(' '));
  }
  assert.match(r.k('show', id).out, /A1 \[unseen\] Satu mata uang/);
  assert.match(r.k('overturn', id, 'A1', '--note', 'harus multi mata uang').out, /A1 overturned/);
  assert.match(r.k('inbox').out, /Overturned A1: Satu mata uang — the owner: harus multi mata uang/);
  assert.equal(r.k('overturn', id, 'A1').code, 1, 'an assumption is overturned once');
});

test('readiness: no Done when, a blocker in backlog, and a blocker that has not landed', () => {
  const r = repo();
  const empty = r.k('new', 'Kosong').out.split('\n')[0];
  const emptyId = path.basename(empty).slice(0, 12);
  assert.match(r.k('move', emptyId, 'todo').out, /Request is empty/);
  const first = ticket(r, 'Dasar', { lane: 'light' });
  const second = ticket(r, 'Di atasnya', { lane: 'light', extra: ['--blocked-by', first] });
  assert.match(r.k('ready').out, new RegExp(`READY ${second} .*starts after ${first} lands`));
  assert.match(r.k('start', second).out, /waits for/);
  const next = r.k('next').out;
  assert.ok(next.includes(`START  ${first}`) && !next.includes(`START  ${second}`));
  r.k('start', first);
  r.kIn(work(r, first, 'base.txt', 'b\n'), 'submit', first);
  assert.match(r.k('start', second).out, /waits for/, 'done is not enough: it must be in main');
  r.k('land', first);
  assert.match(r.k('start', second).out, /STARTED/);
});

test('max_parallel caps the tickets in flight, and the queue sets the order', () => {
  const r = repo({ settings: { max_parallel: '1' } });
  const a = ticket(r, 'Satu', { lane: 'light' });
  const b = ticket(r, 'Dua', { lane: 'light' });
  r.k('queue', 'set', b, a, '--goal', 'Urutan terbalik');
  assert.match(r.k('queue').out, new RegExp(`1\\. ${b}[\\s\\S]*2\\. ${a}`));
  const next = r.k('next').out;
  assert.ok(next.includes(`START  ${b}`) && !next.includes(`START  ${a}`));
  r.k('start', b);
  assert.match(r.k('start', a).out, /max_parallel is 1/);
});

test('a solo ticket runs with nothing beside it, and nothing starts in front of it', () => {
  const r = repo();
  const a = ticket(r, 'Fitur biasa', { lane: 'light' });
  const g = ticket(r, 'Ubah struktur data', { lane: 'light' });
  const c = ticket(r, 'Fitur sesudahnya', { lane: 'light' });
  r.k('set', g, 'solo=true');
  assert.match(fs.readFileSync(r.k('show', g, '--path').out.trim(), 'utf8'), /^solo: true$/m);
  assert.ok(!/^solo:/m.test(fs.readFileSync(r.k('show', a, '--path').out.trim(), 'utf8')), 'solo is written only when set');
  r.k('queue', 'set', a, g, c);
  let next = r.k('next').out;
  assert.ok(next.includes(`START  ${a}`) && !next.includes(`START  ${g}`) && !next.includes(`START  ${c}`), next);
  assert.match(next, new RegExp(`WAIT   ${g} is solo`));
  r.k('start', a);
  assert.match(r.k('start', g).out, /is solo: it starts once/);
  r.kIn(work(r, a, 'a.txt', 'a\n'), 'submit', a);
  assert.match(r.k('start', g).out, /is solo: it starts once/, 'passed is not landed');
  r.k('land', a);
  next = r.k('next').out;
  assert.ok(next.includes(`START  ${g}`) && next.includes(', solo)') && !next.includes(`START  ${c}`), next);
  r.k('start', g);
  assert.match(r.k('start', c).out, /is solo and still in flight/);
  assert.match(r.k('next').out, new RegExp(`WAIT   ${g} is solo: nothing else starts`));
  r.kIn(work(r, g, 'g.txt', 'g\n'), 'submit', g);
  r.k('land', g);
  assert.match(r.k('next').out, new RegExp(`START  ${c}`));
});

// Serial by default, side by side by a reason in queue.yml (owner,
// 2026-12-08, A4-1; ticket 261127131301).
test('together in queue.yml: written by queue set, shown by queue and status, kept unless replaced; an old queue reads as no pairs', () => {
  const r = repo();
  const a = ticket(r, 'Papan coba', { lane: 'light' });
  const b = ticket(r, 'Viewer menyala', { lane: 'light' });
  const c = ticket(r, 'Dokumen', { lane: 'light' });
  const qf = path.join(r.dir, '.kerjaan2', 'queue.yml');
  fs.writeFileSync(qf, `goal: lama\norder:\n  - ${b}   # Viewer menyala\n  - ${a}\n`);
  assert.match(r.k('queue').out, new RegExp(`1\\. ${b}[\\s\\S]*2\\. ${a}[\\s\\S]*Together: none`));
  assert.equal(r.k('status').code, 0);
  const set = r.k('queue', 'set', a, b, c, '--together', `${a.slice(-4)} ${b}: kodenya terpisah`, '--together', `${a},${b},${c}: tiga folder berbeda`);
  assert.equal(set.code, 0, set.out);
  const text = fs.readFileSync(qf, 'utf8');
  assert.match(text, new RegExp(`^together:\\n  - ${a} ${b}: kodenya terpisah\\n  - ${a} ${b} ${c}: tiga folder berbeda$`, 'm'), text);
  assert.match(text, /^goal: lama$/m, 'the goal is kept');
  assert.match(r.k('queue').out, new RegExp(`Together \\(may run side by side\\):\\n  ${a} \\+ ${b}: kodenya terpisah`));
  assert.match(r.k('status').out, new RegExp(`${a} \\+ ${b} \\+ ${c}: tiga folder berbeda`));
  r.k('queue', 'set', c, b, a);
  assert.match(fs.readFileSync(qf, 'utf8'), /kodenya terpisah/, 'a queue set without --together keeps the pairs');
  assert.match(r.k('queue', 'set', a, '--together', `${a}: sendiri`).out, /names one ticket/);
  assert.match(r.k('queue', 'set', a, '--together', `${a} ${b}`).out, /<id> <id>\.\.\.: <why/);
  assert.match(fs.readFileSync(qf, 'utf8'), /tiga folder/, 'a refused set changes nothing');
  r.k('queue', 'set', a, '--together', 'none');
  assert.doesNotMatch(fs.readFileSync(qf, 'utf8'), /together/);
  assert.match(r.k('queue').out, /Together: none/);
});

test('serial by default: nothing starts beside the work in flight without a pair, and next names the ticket it waits for', () => {
  const r = repo({ settings: { max_parallel: '4' } });
  const a = ticket(r, 'Pertama', { lane: 'light' });
  const b = ticket(r, 'Kedua', { lane: 'light' });
  const c = ticket(r, 'Ketiga', { lane: 'light' });
  r.k('queue', 'set', a, b, c);
  let next = r.k('next').out;
  assert.match(next, new RegExp(`START  ${a}`));
  assert.ok(!next.includes(`START  ${b}`) && !next.includes(`START  ${c}`), 'room for four, yet one starts');
  assert.match(next, new RegExp(`^WAIT   ${b} waits for ${a} to be in main: no \`together\` line`, 'm'));
  assert.equal(next.split('\n').filter((l) => /^WAIT .*together/.test(l)).length, 1, 'one line, not one per ticket in todo');
  r.k('start', a);
  assert.match(r.k('start', b).out, new RegExp(`${b} waits for ${a} to be in main`));
  assert.match(r.k('next').out, new RegExp(`^WAIT   ${b} waits for ${a}`, 'm'));

  // A pair lets one in; the next must be paired with each ticket in flight.
  r.k('queue', 'set', b, c, '--together', `${a} ${b}: berkas berbeda`, '--together', `${a} ${c}: berkas berbeda juga`);
  next = r.k('next').out;
  assert.match(next, new RegExp(`START  ${b}`));
  assert.match(next, new RegExp(`^WAIT   ${c} waits for ${b} to be in main`, 'm'), 'paired with a, not with b');
  assert.match(r.k('start', b).out, /STARTED/);
  assert.match(r.k('start', c).out, new RegExp(`${c} waits for ${b} to be in main`));
  // A ticket that only waits for the owner holds no one back.
  r.k('agent', b, 'worker', 'wb');
  assert.match(r.k('release', b, 'worker', '--stopped', 'tidak bisa').out, /waits for the owner/);
  assert.match(r.k('next').out, new RegExp(`START  ${c}`));
  // Passed is not in main: it still holds the next one back.
  r.kIn(work(r, a, 'a.txt', 'a\n'), 'submit', a);
  r.k('queue', 'set', c, '--together', 'none');
  next = r.k('next').out;
  assert.match(next, new RegExp(`^WAIT   ${c} waits for ${a} to be in main`, 'm'), next);
  r.k('land', a);
  assert.match(r.k('next').out, new RegExp(`START  ${c}`));
});

test('a pair outlives the queue: its reason goes into the ticket at start, it holds until landing, and landing takes the ticket out of it', () => {
  const r = repo();
  const a = ticket(r, 'Papan coba', { lane: 'light' });
  const b = ticket(r, 'Viewer menyala', { lane: 'light' });
  const c = ticket(r, 'Ketiga', { lane: 'light' });
  r.k('queue', 'set', a, b, c, '--together', `${a} ${b}: kodenya terpisah`, '--together', `${a} ${b} ${c}: tiga folder`);
  assert.match(r.k('start', a).out, /STARTED/);
  const qf = path.join(r.dir, '.kerjaan2', 'queue.yml');
  assert.match(fs.readFileSync(qf, 'utf8'), new RegExp(`${a} ${b}: kodenya terpisah`), 'starting keeps the pair');
  const decisions = (id) => fs.readFileSync(r.k('show', id, '--path').out.trim(), 'utf8').split('## Decisions')[1] || '';
  assert.match(decisions(a), new RegExp(`may run beside ${b} \\(together in queue\\.yml\\): kodenya terpisah`));
  assert.match(decisions(a), new RegExp(`may run beside ${b}, ${c} \\(together in queue\\.yml\\): tiga folder`));
  assert.match(r.k('start', b).out, /STARTED/);
  assert.match(decisions(b), new RegExp(`may run beside ${a} \\(together`));
  r.kIn(work(r, a, 'a.txt', 'a\n'), 'submit', a);
  assert.match(r.k('land', a).out, /LANDED/);
  const text = fs.readFileSync(qf, 'utf8');
  assert.ok(!text.includes(a), text);
  assert.match(text, new RegExp(`^  - ${b} ${c}: tiga folder$`, 'm'), 'the group keeps its other members');
  assert.match(r.k('start', c).out, /STARTED/, 'still paired with b');
  r.kIn(work(r, b, 'b.txt', 'b\n'), 'submit', b);
  r.k('land', b);
  assert.doesNotMatch(fs.readFileSync(qf, 'utf8'), /together/, 'a group of one is no pair');
  assert.match(r.k('doctor').out, /healthy/);
});

test('a quick ticket waits its turn like any unpaired one, and the owner pairs it the same way', () => {
  const r = repo();
  const a = ticket(r, 'Sedang dikerjakan', { lane: 'light' });
  r.k('start', a);
  const file = r.k('quick', 'Ganti satu kata').out.split('\n')[0];
  const q = path.basename(file).slice(0, 12);
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('## Request\n', '## Request\nX\n').replace('## Done when\n', '## Done when\n- [ ] satu\n'));
  assert.match(r.k('next').out, new RegExp(`^WAIT   ${q} waits for ${a}`, 'm'));
  assert.match(r.k('start', q).out, /waits for/);
  r.k('queue', 'set', '--together', `${a} ${q}: kata di berkas lain`);
  assert.match(r.k('next').out, new RegExp(`START  ${q}`));
  assert.match(r.k('start', q).out, /STARTED/);
  // A ticket that left the plan leaves its pairs; doctor reports a stale one.
  const qf = path.join(r.dir, '.kerjaan2', 'queue.yml');
  fs.appendFileSync(qf, `  - ${a} 999999999999: hilang\n`);
  assert.match(r.k('doctor').out, /pairs 999999999999 under together/);
  r.k('doctor', '--fix');
  assert.doesNotMatch(fs.readFileSync(qf, 'utf8'), /999999999999/);
  assert.match(fs.readFileSync(qf, 'utf8'), /kata di berkas lain/);
});

test('the planner brief shows what main cannot: the work in flight and what landed last', () => {
  const r = repo();
  const a = ticket(r, 'Sudah mendarat', { lane: 'light' });
  const b = ticket(r, 'Sedang terbang');
  r.k('start', a);
  r.kIn(work(r, a, 'a.txt', 'a\n'), 'submit', a);
  r.k('land', a);
  r.k('start', b);
  const wb = wtOf(r, b);
  fs.writeFileSync(path.join(wb, 'baru.txt'), 'x\n');
  sh(wb, 'git', ['add', '-A']);
  sh(wb, 'git', ['commit', '-qm', 'wip']);
  const out = r.k('brief', '--role', 'planner').out;
  assert.match(out, /## In flight now \(1\)/);
  assert.match(out, new RegExp(`- ${b} Sedang terbang \\[in_progress\\]\\n  Request: Baris baru ada di berkas\\.\\n  Changed so far: baru\\.txt`));
  assert.match(out, new RegExp(`## Landed most recently[\\s\\S]*- ${a} Sudah mendarat .* — a\\.txt\\n  Menambah satu baris`));
});

test('a criterion is voided only by an answered question, and a reviewer then checks the void', () => {
  const r = repo();
  const id = ticket(r, 'Satu butir batal', { lane: 'light', items: ['Baris baru tampil', 'Ekspor ke CSV'] });
  r.k('start', id);
  const wt = work(r, id, 'x.txt', 'x\n');
  assert.match(r.kIn(wt, 'submit', id).out, /item 2 is not ticked/);
  assert.equal(r.k('void', id, '2').code, 1, 'a void names the decision behind it');
  assert.match(r.k('void', id, '2', 'tidak perlu lagi').out, /No question is named/);
  assert.match(r.k('void', id, '2', 'Q1: ekspor ditunda').out, /Q1 is not an answered question/);
  r.k('ask', id, '--blocking', 'Ekspor CSV masih perlu? Saran: tunda');
  r.k('answer', id, 'Q1', 'Tunda', '--agrees');
  assert.match(r.k('void', id, '2', 'Q1: ekspor ditunda').out, /struck as void\. The lane is now standard/);
  assert.match(fs.readFileSync(r.k('show', id, '--path').out.trim(), 'utf8'), /- \[ \] ~~Ekspor ke CSV~~ — void: Q1: ekspor ditunda/);
  assert.match(r.k('check', id, '2', 'x').out, /is void/);
  assert.match(r.kIn(wt, 'submit', id).out, /It is in review/, 'no longer light: somebody looks at the void');
});

test('any test command takes its turn through k2 test, in the worktree or in a copy, and records nothing', () => {
  const r = repo();
  const id = ticket(r, 'Uji sebagian');
  r.k('start', id);
  const wt = wtOf(r, id);
  const ok = r.k('test', id, '--', 'echo halo-$K2_TICKET');
  assert.equal(ok.code, 0);
  assert.match(ok.out, new RegExp(`halo-${id}[\\s\\S]*exit 0 .*nothing recorded`));
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'k2-copy-'));
  made.push(copy);
  fs.writeFileSync(path.join(copy, 'app.txt'), 'BROKEN\n');
  fs.copyFileSync(path.join(wt, 'check.js'), path.join(copy, 'check.js'));
  const bad = r.k('test', id, '--dir', copy);
  assert.equal(bad.code, 1);
  assert.match(bad.out, /exit 1/);
  assert.ok(!fs.readFileSync(path.join(r.dir, '.kerjaan2', 'log', `${id}.jsonl`), 'utf8').includes('"test"'));
  assert.match(r.k('brief', id, '--role', 'worker').out, /Test runs take turns across worktrees/);
});

test('k2 test runs the words after -- as they were written: several are quoted one by one, one is a shell line', () => {
  const r = repo();
  const id = ticket(r, 'Perintah dengan kutip');
  r.k('start', id);
  const wt = wtOf(r, id);
  fs.mkdirSync(path.join(wt, 'sub'));
  // The reproduction: cd inside sh -c must hold for the pwd after it.
  const sub = r.k('test', id, '--', 'sh', '-c', 'cd sub && pwd');
  assert.equal(sub.code, 0);
  const lines = sub.out.trim().split('\n');
  assert.equal(fs.realpathSync(lines[lines.length - 2].trim()), fs.realpathSync(path.join(wt, 'sub')));
  // The closing line shows the command with its quotes, and it runs again as it is.
  const shown = sub.out.match(/-- `(.*)` in /)[1];
  assert.equal(shown, "sh -c 'cd sub && pwd'");
  assert.equal(fs.realpathSync(spawnSync('sh', ['-c', shown], { cwd: wt, encoding: 'utf8' }).stdout.trim()), fs.realpathSync(path.join(wt, 'sub')));
  // Every special character arrives unchanged, and nothing runs twice.
  for (const word of ['a && echo DUA', 'a | tr a b', '$HOME', 'a; echo DUA', "it's", 'dua  spasi']) {
    const o = r.k('test', id, '--', 'printf', '[%s]\\n', word);
    assert.equal(o.code, 0, word);
    assert.ok(o.out.includes(`[${word}]`), `${word} arrives unchanged: ${o.out}`);
    assert.ok(!/^DUA$/m.test(o.out), `${word} runs nothing more`);
  }
  // One word is still a shell line, as before.
  const line = r.k('test', id, '--', 'echo satu && echo $K2_TICKET');
  assert.equal(line.code, 0);
  assert.match(line.out, new RegExp(`satu\\n${id}`));
  assert.match(line.out, /-- `echo satu && echo \$K2_TICKET` in /);
  // Plain words without quotes run as before.
  const plain = r.k('test', id, '--', 'echo', 'tanpa', 'kutip');
  assert.match(plain.out, /tanpa kutip[\s\S]*-- `echo tanpa kutip` in .*exit 0/);
  const failed = r.k('test', id, '--', 'sh', '-c', 'exit 3');
  assert.equal(failed.code, 1);
  assert.match(failed.out, /-- `sh -c 'exit 3'` in .*exit 3/);
});

test('a rejection may be written in full; a pass stays short', () => {
  const r = repo();
  const id = ticket(r, 'Catatan panjang');
  r.k('start', id);
  r.kIn(work(r, id, 'x.txt', 'x\n'), 'submit', id);
  const long = 'Batas tidak dijaga di tiga tempat. '.repeat(20);
  assert.match(r.k('verdict', id, 'pass', '--note', long).out, /limit for a pass is 320/);
  assert.match(r.k('verdict', id, 'reject', '--fail', '1', '--note', long).out, /SENT BACK/);
});

test('a verdict is refused when the review changed the worktree or the branch moved under it', () => {
  const r = repo();
  const id = ticket(r, 'Ditinjau dengan rapi');
  r.k('start', id);
  const wt = work(r, id, 'x.txt', 'x\n');
  r.kIn(wt, 'submit', id);
  fs.writeFileSync(path.join(wt, 'sisa-peninjau.txt'), 'coba\n');
  assert.match(r.k('verdict', id, 'pass', '--note', '1: ok').out, /worktree changed during the review[\s\S]*sisa-peninjau\.txt/);
  sh(wt, 'git', ['add', '-A']);
  sh(wt, 'git', ['commit', '-qm', 'menyelinap']);
  assert.match(r.k('verdict', id, 'pass', '--note', '1: ok').out, /NO VERDICT .* branch moved since it was handed over/);
  assert.equal(statusOf(r, id), 'in_progress', 'it goes back to be handed over again');
});

test('an accepted ticket is tested at the merge, and a red one stays out of main', () => {
  const r = repo();
  const id = ticket(r, 'Diterima pemilik');
  r.k('start', id);
  const wt = work(r, id, 'x.txt', 'BROKEN\n');
  const before = r.git('rev-parse', 'main').out.trim();
  assert.match(r.k('accept', id, '--why', 'cukup untuk sekarang').out, /ACCEPTED .*create the follow-up/s);
  const out = r.k('land', id);
  assert.equal(out.code, 3);
  assert.match(out.out, /the tests fail on what would enter main/);
  assert.equal(r.git('rev-parse', 'main').out.trim(), before, 'main did not move');
  fs.writeFileSync(path.join(wt, 'x.txt'), 'baik\n');
  sh(wt, 'git', ['commit', '-qam', 'pulih']);
  assert.match(r.kIn(wt, 'submit', id).out, /INTEGRATED/);
  r.k('verdict', id, 'pass', '--note', 'perbaikan dilihat');
  assert.match(r.k('land', id).out, /LANDED/);
  assert.equal(sh(r.dir, 'node', ['check.js']).code, 0, 'main is green');
});

test('a merge is held when the main tree has something else staged', () => {
  const r = repo();
  const id = ticket(r, 'Main tree kotor', { lane: 'light' });
  r.k('start', id);
  r.kIn(work(r, id, 'x.txt', 'x\n'), 'submit', id);
  fs.writeFileSync(path.join(r.dir, 'titipan.txt'), 'belum diuji\n');
  r.git('add', 'titipan.txt');
  const out = r.k('land', id);
  assert.equal(out.code, 4);
  assert.match(out.out, /HELD .*(git refused the merge|is not the content the tests passed on)/s);
  assert.ok(!r.git('log', '--format=%s', 'main').out.includes('Main tree kotor'), 'nothing was merged');
  r.git('reset', '-q', 'titipan.txt');
  fs.rmSync(path.join(r.dir, 'titipan.txt'));
  assert.match(r.k('land', id).out, /LANDED/);
});

test('a failing worktree_setup puts the ticket back in todo, and the board is free while it runs', () => {
  const r = repo({ settings: { worktree_setup: 'echo "$K2_WORKTREE" > env.out; test -f ../../boleh' } });
  const id = ticket(r, 'Setup gagal', { lane: 'light' });
  const bad = r.k('start', id);
  assert.equal(bad.code, 1);
  assert.match(bad.out, /worktree_setup failed .* back in todo/);
  assert.equal(statusOf(r, id), 'todo');
  assert.equal(r.git('branch', '--list', 'k2/*').out.trim(), '');
  assert.match(r.k('doctor').out, /healthy/);
  fs.writeFileSync(path.join(r.dir, 'boleh'), '');
  assert.match(r.k('start', id).out, /STARTED/);
  assert.equal(fs.readFileSync(path.join(wtOf(r, id), 'env.out'), 'utf8').trim(), wtOf(r, id), 'the setup sees K2_WORKTREE');
});

test('tickets born in one session are listed together', () => {
  const r = repo();
  const env = (sid) => ({ ...cleanEnv(), CLAUDE_SESSION_ID: sid, CLAUDE_CODE_SESSION_ID: sid });
  const mk = (title, sid) => spawnSync(K2, ['new', title], { cwd: r.dir, encoding: 'utf8', env: env(sid) }).stdout;
  mk('Dari sesi satu A', 'aaaa1111-0000');
  mk('Dari sesi satu B', 'aaaa1111-0000');
  mk('Dari sesi dua', 'bbbb2222-0000');
  const out = r.k('ls', '--session', 'aaaa1111').out;
  assert.match(out, /backlog \(2\)/);
  assert.ok(out.includes('Dari sesi satu A') && out.includes('Dari sesi satu B') && !out.includes('Dari sesi dua'));
});

test('doctor finds a worktree and a branch nobody owns, and --fix removes them', () => {
  const r = repo();
  const id = ticket(r, 'Ditinggal', { lane: 'light' });
  r.k('start', id);
  r.k('move', id, 'backlog', '--force', '--why', 'ditunda');
  const found = r.k('doctor');
  assert.equal(found.code, 1);
  assert.match(found.out, /worktree .* belongs to no ticket in flight/);
  r.k('doctor', '--fix');
  assert.match(r.k('doctor').out, /healthy/);
  assert.equal(r.git('branch', '--list', 'k2/*').out.trim(), '');
});

test('the stop hook sends back a worker that ends before handing over, and lets a stopped one go', () => {
  const r = repo();
  const id = ticket(r, 'Belum selesai');
  r.k('start', id);
  r.k('agent', id, 'worker', 'agent-7');
  const hook = (extra = {}) => sh(r.dir, K2, ['hook', 'subagent-stop'], JSON.stringify({ cwd: r.dir, agent_id: 'agent-7', agent_type: 'kerjaan2:worker', ...extra })).out;
  assert.match(hook(), /"decision":"block"/);
  assert.equal(hook({ stop_hook_active: true }).trim(), '');
  assert.equal(hook({ agent_id: 'someone-else' }).trim(), '');
  r.k('ask', id, '--blocking', 'Boleh hapus?');
  assert.match(hook(), /"decision":"block"/, 'a question for the owner is no reason to stop');
  const start = sh(r.dir, K2, ['hook', 'session-start'], JSON.stringify({ cwd: r.dir })).out;
  assert.match(JSON.parse(start).hookSpecificOutput.additionalContext, /1 item\(s\) wait for the owner/);
});

// The worker surveys before any code; ORDER and CONFLICT stop it through the
// stopped path that already exists (ticket 261210101301).
test('a worker surveys first, and one stopped by ORDER waits for the owner without holding the queue', () => {
  const r = repo();
  const a = ticket(r, 'Uang sebelum Kontrak');
  const b = ticket(r, 'Tiket berikutnya');
  r.k('start', a);
  const brief = r.k('brief', a, '--role', 'worker').out;
  assert.match(brief, /1\. Survey before any code, only reading: .*`Done when` and `Decisions`.*the code\s+you will touch.*k2 ls.*k2 show/s);
  assert.match(brief, /ORDER: something must land first \(evidence\s+`file:line`\)\. CONFLICT: two\s+`Done when` lines, or one and `Out of scope`, cannot both hold\. Write no\s+code: .*decide .*Survey: ORDER\|CONFLICT.*report `STOPPED — <that reason>`, end\./s);
  assert.match(brief, /STOPPED` only when the work is truly impossible or your survey\s+stops you/);
  r.k('agent', a, 'worker', 'w-a');
  const hook = sh(r.dir, K2, ['hook', 'subagent-stop'], JSON.stringify({ cwd: r.dir, agent_id: 'w-a', agent_type: 'kerjaan2:worker' })).out;
  assert.match(JSON.parse(hook).reason, /or your survey found ORDER .* or CONFLICT .* report STOPPED/);
  const why = 'Survei: URUTAN — saldo ditahan dihitung dari Kontrak, saldo.mjs:12';
  r.k('decide', a, why);
  assert.match(r.k('release', a, 'worker', '--stopped', why).out, /waits for the owner/);
  const next = r.k('next').out;
  assert.match(next, new RegExp(`OWNER  ${a} its worker stopped: ${why}`), next);
  assert.match(next, new RegExp(`START  ${b}`), next);
  assert.match(r.k('start', b).out, /STARTED/);
});

// An agent that stops to wait for its own submit or test in the background is
// not an agent that ended (ticket 261113211001).
const runFile = (r, id) => {
  const dir = path.join(r.dir, '.kerjaan2', '.state', 'progress');
  return fs.existsSync(dir) && fs.readdirSync(dir).some((f) => f.startsWith(`${id}.run.`));
};
const until = async (ok, what) => {
  for (let i = 0; i < 200 && !ok(); i++) await new Promise((res) => setTimeout(res, 50));
  assert.ok(ok(), what);
};
const asAgent = async (r, cwd, role, agent, args) => {
  const { spawn } = await import('node:child_process');
  const p = spawn(K2, args, { cwd, stdio: 'ignore', env: { ...cleanEnv(), K2_ROLE: role, K2_AGENT: agent, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' } });
  p.done = new Promise((res) => p.on('exit', res));
  return p;
};
const lineOf = (out, id, role) => out.split('\n').find((l) => l.includes(`${id} ${role}`) && /^(WAIT|RESUME|STUCK)/.test(l)) || '';

test('a worker that stops to wait for its own submit is waited for, and sent for again once that run fails or dies', async () => {
  const r = repo({ settings: { max_parallel: 4 } });
  const [a, b, c, d] = ['Uji panjang', 'Menunggu gilirannya', 'Prosesnya mati', 'Berhenti saja'].map((t) => ticket(r, t, { lane: 'light' }));
  together(r, a, b, c, d);
  for (const id of [a, b, c, d]) r.k('start', id);
  const stop = (agent) => sh(r.dir, K2, ['hook', 'subagent-stop'], JSON.stringify({ cwd: r.dir, agent_id: agent, agent_type: 'kerjaan2:worker' })).out;
  // A run that holds the test turn, so the submits below wait in line.
  const holder = await asAgent(r, r.dir, 'worker', 'wa', ['test', a, '--', 'sleep', '60']);
  await until(() => fs.existsSync(path.join(r.dir, '.kerjaan2', '.state', 'test.lock', 'child')), 'the long run holds the test turn');

  // d: stopped with nothing running, told to finish, then ended: RESUME as before.
  r.k('agent', d, 'worker', 'wd');
  work(r, d, 'd.txt', 'd\n');
  assert.match(stop('wd'), /"decision":"block"/);
  sh(r.dir, K2, ['hook', 'subagent-stop'], JSON.stringify({ cwd: r.dir, agent_id: 'wd', agent_type: 'kerjaan2:worker', stop_hook_active: true }));
  assert.match(lineOf(r.k('next').out, d, 'worker'), /^RESUME .* wd — it ended without handing over/);

  // b and c: each submits, waits for the turn, and its agent stops meanwhile.
  r.k('agent', b, 'worker', 'wb');
  r.k('agent', c, 'worker', 'wc');
  const wtB = work(r, b, 'b.txt', 'BROKEN\n');
  const wtC = work(r, c, 'c.txt', 'c\n');
  const subB = await asAgent(r, wtB, 'worker', 'wb', ['submit', b]);
  const subC = await asAgent(r, wtC, 'worker', 'wc', ['submit', c]);
  await until(() => runFile(r, b) && runFile(r, c), 'both submits are under way');
  assert.equal(stop('wb').trim(), '', 'not told to submit again while its submit runs');
  assert.equal(stop('wc').trim(), '');
  let next = r.k('next').out;
  assert.match(lineOf(next, b, 'worker'), /^WAIT .* wb is waiting for its own `\S*k2 submit`/, next);
  assert.match(lineOf(next, c, 'worker'), /^WAIT .* wc is waiting for its own `\S*k2 submit`/, next);
  assert.match(lineOf(next, d, 'worker'), /^RESUME/, 'a run of another ticket does not keep d waiting');

  // c's submit dies: the foreman is told to act.
  subC.kill('SIGKILL');
  await subC.done;
  await new Promise((res) => setTimeout(res, 200));
  next = r.k('next').out;
  assert.match(lineOf(next, c, 'worker'), /^RESUME .* wc — it ended without handing over/, next);
  assert.match(lineOf(next, b, 'worker'), /^WAIT .* wb is waiting/);

  // b's submit gets its turn and fails its tests: the foreman is told to act.
  holder.kill('SIGKILL');
  await holder.done;
  await subB.done;
  assert.equal(statusOf(r, b), 'in_progress');
  assert.match(lineOf(r.k('next').out, b, 'worker'), /^RESUME .* wb — it ended without handing over/);
});

test('a reviewer released while its own test runs is waited for, and sent for again once the run ends', async () => {
  const r = repo();
  const id = ticket(r, 'Ditinjau pelan');
  r.k('start', id);
  r.k('agent', id, 'worker', 'w');
  work(r, id, 'x.txt', 'x\n');
  assert.equal(r.k('submit', id).code, 0);
  r.k('agent', id, 'reviewer', 'rv-1');
  const run = await asAgent(r, r.dir, 'reviewer', 'rv-1', ['test', id, '--', 'sleep', '60']);
  await until(() => runFile(r, id), 'the reviewer run is under way');
  r.k('release', id, 'reviewer');
  let next = r.k('next').out;
  assert.match(lineOf(next, id, 'reviewer'), /^WAIT .* rv-1 is waiting for its own `\S*k2 test`/, next);
  run.kill('SIGKILL');
  await run.done;
  await new Promise((res) => setTimeout(res, 200));
  next = r.k('next').out;
  assert.match(lineOf(next, id, 'reviewer'), /^RESUME .* rv-1/, next);
});

// The word budget is per reader: what one agent reads in one step (owner,
// 2026-12-08, audit K5). It replaced the total of 6,250 words.
const FOREMAN_LIMIT = 2500; // skills/kerjaan2/: SKILL.md and every file beside it, plus commands/: a slash command is read with the skill
const BRIEF_LIMIT = 1500; // agents/<role>.md and the blocks of roles/<role>.md one brief prints
const LESSONS_ALLOWANCE = 400; // lessons, printed on top of BRIEF_LIMIT; held by the lessons audit, not here
const countWords = (text) => text.split(/\s+/).filter(Boolean).length;
const readerLoads = (root) => {
  const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
  const skill = ['skills/kerjaan2', 'commands'].flatMap((d) => fs.readdirSync(path.join(root, d)).map((f) => `${d}/${f}`));
  const loads = [{ reader: 'foreman', lane: '-', mode: '-', words: skill.reduce((n, f) => n + countWords(read(f)), 0), limit: FOREMAN_LIMIT, files: skill }];
  for (const [role, lane, mode, tags] of W.briefCombos())
    loads.push({ reader: role, lane: lane || '-', mode: mode || '-', words: countWords(read(`agents/${role}.md`)) + countWords(W.roleText(role, tags, {}, root)), limit: BRIEF_LIMIT });
  return loads;
};
const overBudget = (root) => readerLoads(root).filter((l) => l.words > l.limit).map((l) => `${l.reader}, lane ${l.lane}, mode ${l.mode}: ${l.words} words, over the limit of ${l.limit}`);
const pluginCopy = () => {
  const root = path.join(path.dirname(K2), '..');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'k2-budget-'));
  made.push(dir);
  for (const d of ['skills', 'commands', 'roles', 'agents']) fs.cpSync(path.join(root, d), path.join(dir, d), { recursive: true });
  return dir;
};
const addToBlock = (dir, role, tag, n) => {
  const f = path.join(dir, 'roles', `${role}.md`);
  const text = fs.readFileSync(f, 'utf8');
  assert.ok(text.includes(`\n@@ ${tag}\n`), tag);
  fs.writeFileSync(f, text.replace(`\n@@ ${tag}\n`, `\n@@ ${tag}\n${'extra '.repeat(n)}\n`));
};

test('every reader stays under its word budget: the foreman, and every brief k2 can print', () => {
  const root = path.join(path.dirname(K2), '..');
  const loads = readerLoads(root);
  assert.ok(loads[0].files.includes('skills/kerjaan2/explaining.md'), 'every file beside the skill counts');
  assert.ok(loads[0].files.includes('commands/backlog.md'), 'every slash command counts for the foreman');
  for (const role of ['worker', 'reviewer']) for (const lane of T.ENUMS.lane) assert.ok(role === 'reviewer' && lane === 'light' ? !loads.some((l) => l.reader === role && l.lane === lane) : loads.some((l) => l.reader === role && l.lane === lane), `${role} ${lane}`);
  assert.ok(loads.some((l) => l.reader === 'planner'));
  assert.ok(FOREMAN_LIMIT === 2500 && BRIEF_LIMIT === 1500 && LESSONS_ALLOWANCE === 400);
  assert.deepEqual(overBudget(root), []);
});

test('the budget test knows every mode a brief can be printed in', () => {
  const src = fs.readFileSync(path.join(path.dirname(K2), '..', 'core', 'cmd-work.mjs'), 'utf8') + fs.readFileSync(path.join(path.dirname(K2), '..', 'core', 'cmd-record.mjs'), 'utf8');
  const set = [...src.matchAll(/mode: '(\w+)'/g)].map((m) => m[1]);
  assert.ok(set.length >= 4);
  for (const m of set) assert.ok(W.BRIEF_MODES.worker.includes(m), m);
  for (const m of ['integrate', 'round2']) assert.match(src, new RegExp(`mode = '${m}'`));
});

test('the word budget fails on the one brief that grows too long, and only on it', () => {
  const longest = (dir, role, lane, mode) => readerLoads(dir).find((l) => l.reader === role && l.lane === lane && l.mode === mode).words;
  const grown = pluginCopy();
  addToBlock(grown, 'worker', 'mode:fix', BRIEF_LIMIT - longest(grown, 'worker', 'strict', 'fix') + 1);
  const over = overBudget(grown);
  assert.ok(over.length >= 1);
  assert.ok(over.every((m) => /^worker, lane \w+, mode fix: \d+ words, over the limit of 1500$/.test(m)), over.join('\n'));
  assert.ok(over.includes(`worker, lane strict, mode fix: ${BRIEF_LIMIT + 1} words, over the limit of 1500`), over.join('\n'));

  // No total any more: a block never read with the longest one may grow while every brief fits.
  const wide = pluginCopy();
  const before = readerLoads(wide);
  const room = BRIEF_LIMIT - Math.max(...before.filter((l) => l.reader === 'worker' && l.mode === 'integrate').map((l) => l.words));
  assert.ok(room > 20, `room left in worker integrate: ${room}`);
  addToBlock(wide, 'worker', 'mode:integrate', room);
  const total = ['skills/kerjaan2', 'roles', 'agents'].flatMap((d) => fs.readdirSync(path.join(wide, d)).map((f) => path.join(wide, d, f))).reduce((n, f) => n + countWords(fs.readFileSync(f, 'utf8')), 0);
  assert.ok(total > 6250, `the files together hold ${total} words, past the old total of 6,250`);
  assert.deepEqual(overBudget(wide), []);
  assert.equal(readerLoads(wide).filter((l) => l.reader === 'worker' && l.mode === 'integrate').reduce((m, l) => Math.max(m, l.words), 0), BRIEF_LIMIT);
});

test('a slash command counts for the foreman: one grown past the limit fails the foreman alone', () => {
  const grown = pluginCopy();
  const foreman = readerLoads(grown)[0];
  fs.appendFileSync(path.join(grown, 'commands', 'backlog.md'), `\n${'extra '.repeat(FOREMAN_LIMIT - foreman.words + 1)}\n`);
  assert.deepEqual(overBudget(grown), [`foreman, lane -, mode -: ${FOREMAN_LIMIT + 1} words, over the limit of ${FOREMAN_LIMIT}`]);
});

test('/kerjaan2:backlog only reads the board', () => {
  const text = fs.readFileSync(path.join(path.dirname(K2), '..', 'commands', 'backlog.md'), 'utf8');
  assert.match(text, /^---\ndescription: \S.*\n---\n/);
  const used = [...text.matchAll(/`k2 (\w+)/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(used)].sort(), ['ls', 'show']);
  for (const mark of ['✅', '❓', '⚠️', '⏸️', 'needs you present', 'newest first']) assert.ok(text.includes(mark), mark);
});

// A rule several readers are told is one text, word for word (ticket
// 261209044001): changing it in one file alone fails here.
const SHARED_RULES = [
  {
    name: 'open business decision',
    files: ['roles/worker.md', 'roles/planner.md', 'skills/kerjaan2/SKILL.md'],
    text: "An open business decision is what users see or live through, money, the service's rules, how the owner works, not settled by the ticket, the code or a recorded decision. A technical duty (two simultaneous actions must not both succeed: a customer withdrawing an offer as the partner accepts it) or a clear answer is not one. Still one: does a withdrawn offer refund the partner's fee?",
  },
  {
    name: 'a test run in the background',
    files: ['roles/worker.md', 'roles/reviewer.md'],
    text: 'One moved to the background: wait for its completion notice, never start it twice; its result is in `{k2} test {id} --last`. Never wait with a sleep loop, `tail -f`, or a command with nothing to read (`cat > f` with no heredoc): they never end, and are refused.',
  },
];
const driftedRules = (root) => SHARED_RULES.flatMap((r) => r.files
  .filter((f) => !fs.readFileSync(path.join(root, f), 'utf8').replace(/\s+/g, ' ').includes(r.text))
  .map((f) => `${r.name}: ${f}`));

test('a rule several readers are told is the same text in each, and changing it in one alone fails', () => {
  const root = path.join(path.dirname(K2), '..');
  assert.deepEqual(driftedRules(root), []);
  for (const r of SHARED_RULES) for (const f of r.files) {
    const copy = pluginCopy();
    const file = path.join(copy, f);
    const text = fs.readFileSync(file, 'utf8');
    const edited = r === SHARED_RULES[0] ? text.replace(/partner's fee\?/, "partner's costs?") : text.replace(/never start(\s+)it twice/, 'never start$1it again');
    assert.notEqual(edited, text, `${r.name} in ${f}`);
    fs.writeFileSync(file, edited);
    assert.deepEqual(driftedRules(copy), [`${r.name}: ${f}`]);
  }
  // Every reader actually gets it in its brief.
  const W2 = (role, tags) => W.roleText(role, tags, {}, root).replace(/\s+/g, ' ');
  for (const tags of [['always', 'lane:standard', 'mode:first'], ['always', 'lane:strict', 'mode:round2']])
    assert.ok(W2('reviewer', tags).includes(SHARED_RULES[1].text), tags.join());
  assert.ok(W2('worker', ['always', 'mode:fix']).includes(SHARED_RULES[1].text));
  assert.ok(W2('worker', ['always', 'mode:fix']).includes(SHARED_RULES[0].text));
  assert.ok(W2('planner', ['always']).includes(SHARED_RULES[0].text));
});

test('the worker reads that ask is only for an open business decision before the ways to settle a doubt', () => {
  const root = path.join(path.dirname(K2), '..');
  const worker = W.roleText('worker', ['always', 'mode:first'], {}, root).replace(/\s+/g, ' ');
  const limit = worker.indexOf('`ask` is only for an open business decision');
  assert.ok(limit > 0);
  for (const way of ['Cheap to undo:', 'Cannot be undone', 'A question that changes nothing you build'])
    assert.ok(worker.indexOf(way) > limit, way);
  assert.ok(worker.indexOf(SHARED_RULES[0].text) > limit && worker.indexOf(SHARED_RULES[0].text) < worker.indexOf('Cheap to undo:'));
});

test('the planner brief keeps room, drops what happens after landing, and keeps every dependency rule', () => {
  const root = path.join(path.dirname(K2), '..');
  const planner = readerLoads(root).find((l) => l.reader === 'planner');
  assert.ok(BRIEF_LIMIT - planner.words >= 100, `planner: ${planner.words} words`);
  const text = W.roleText('planner', ['always'], {}, root).replace(/\s+/g, ' ');
  assert.ok(!/a week|unanswered/.test(text), 'a manual check closing a week after landing is not the planner\'s');
  for (const rule of [/Serial by default/, /\{k2\} set <id> blocked_by=<ids>`; it starts once those are in `\{main\}`/,
    /\{k2\} set <id> solo=true`\. Nothing runs beside it or starts ahead of it/, /\*\*may run beside\*\* others, those in flight included, only where you can say why/,
    /--together "<id> <id>\.\.\.: <why, one sentence>"/, /why a ticket is solo or waits/, /Pieces sharing a file or data are not split/])
    assert.match(text, rule);
});

test('the strict reviewer names what it judged by reading, and is not told to skip a test that passed at submit', () => {
  const root = path.join(path.dirname(K2), '..');
  const block = (lane) => W.roleText('reviewer', [`lane:${lane}`], {}, root).replace(/\s+/g, ' ');
  for (const lane of ['standard', 'strict'])
    assert.match(block(lane), /"By reading" is for what truly cannot be run here, and you name each such line in your verdict/, lane);
  assert.match(block('standard'), /is not run again/);
  assert.ok(!/not run again|already passed/.test(block('strict')));
});

test('every agent is told: scratch files in a folder of its own, Python with -I, no script left that calls k2', () => {
  const root = path.join(path.dirname(K2), '..');
  for (const role of ['worker', 'reviewer', 'planner']) {
    const text = fs.readFileSync(path.join(root, 'roles', `${role}.md`), 'utf8').replace(/\s+/g, ' ');
    assert.match(text, /[Ss]cratch files (go in a folder of your own|there too)/, role);
    assert.match(text, /Python (with|runs with) `-I`/, role);
    assert.match(text, /leave (no|a) script that calls `\{k2\}`/, role);
  }
});

test('the foreman puts every question to the owner in writing, one at a time, never as a dialog of options', () => {
  const root = path.join(path.dirname(K2), '..');
  const texts = ['skills/kerjaan2/SKILL.md', ...['roles', 'agents'].flatMap((d) => fs.readdirSync(path.join(root, d)).map((f) => `${d}/${f}`))]
    .map((f) => fs.readFileSync(path.join(root, f), 'utf8'));
  assert.ok(!texts.some((t) => /AskUserQuestion/.test(t)), 'no agent text tells it to use the choice dialog');
  const skill = texts[0].replace(/\s+/g, ' ');
  assert.match(skill, /written in prose, one at a time\*\*, never as a dialog of options/);
  assert.match(skill, /ask first what blocks work/);
  assert.match(skill, /never from memory, then put the question again/);
  assert.match(skill, /old answer is struck/);
  // Each rule in one place (ticket 261209043701): what k2 prints when it is
  // needed is not repeated here.
  assert.equal((skill.match(/one at a time/g) || []).length, 1, 'one at a time, said once');
  assert.equal((skill.match(/ticket number/g) || []).length, 1, 'never open with a ticket number, said once');
  assert.ok(!/BUSINESS ASSUMPTIONS|--agrees/.test(skill), 'what k2 land and the OWNER line print is not repeated');
  const never = skill.slice(skill.indexOf('## What you never do'));
  assert.match(never, /move or rename a ticket file by hand/);
});

test('the foreman explains from the situation, not from internal codes, and agents write questions the same way', () => {
  const root = path.join(path.dirname(K2), '..');
  const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\s+/g, ' ');
  const skill = read('skills/kerjaan2/SKILL.md');
  assert.match(skill, /situation in plain words, with one real example/);
  assert.match(skill, /never open with a ticket number, question number or rule code/);
  assert.match(skill, /define every term the first time/);
  const order = ['situation in plain words', 'each option and what follows', 'your recommendation and why', 'the one question'].map((s) => skill.indexOf(s));
  assert.ok(order.every((i, n) => i >= 0 && (n === 0 || i > order[n - 1])), `order: ${order}`);
  assert.match(skill, /report never shares a message with a question/);
  assert.match(skill, /explain again from the start with a different example/);
  assert.match(skill, /never move on before they understand/i);
  assert.ok(!/recommendation and why first/.test(skill), 'the recommendation comes after the consequences');
  const cases = read('skills/kerjaan2/explaining.md');
  assert.match(skill, /`explaining\.md`/);
  assert.equal((cases.match(/Unclear:/g) || []).length, 5, 'five real cases');
  assert.equal((cases.match(/Clear:/g) || []).length, 5, 'each with its fix');
  for (const role of ['roles/planner.md', 'roles/worker.md']) {
    assert.match(read(role), /understood without reading the ticket/, role);
    assert.ok(!/<question; the options;/.test(read(role)), role);
  }
});

test('the planner works on the owner\'s target, answers the foreman\'s advice and may object; the owner decides', () => {
  const root = path.join(path.dirname(K2), '..');
  const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\s+/g, ' ');
  const skill = read('skills/kerjaan2/SKILL.md');
  assert.match(skill, /Target: <the tickets or one goal they named; or none, propose one>/);
  assert.match(skill, /Your advice \(order, size, clash risk\) goes in that message with reason and evidence, never into a ticket/);
  assert.match(skill, /Its objections, and advice it did not follow that changes something real, go to the owner with both views, like any question/);
  const planner = read('roles/planner.md');
  assert.match(planner, /Without one, propose one in your report's `Target:` line; the owner approves or replaces it/);
  assert.match(planner, /Prepare only the target's tickets/);
  assert.match(planner, /the decision stays yours/);
  assert.match(planner, /never move, hold back or cancel a ticket on your own objection/);
  const report = planner.slice(planner.indexOf('K2 planner:'));
  for (const line of ['Target:', 'Advice:', 'Objections:']) assert.ok(report.includes(line), line);
});

// ----- found by the independent review of 0.9.0 -----

const passLight = (r, title, file, content) => {
  const id = ticket(r, title, { lane: 'light' });
  alongside(r, id);
  r.k('start', id);
  r.kIn(work(r, id, file, content), 'submit', id);
  return id;
};

test('a commit that fails at the merge leaves the ticket where it was, and loses nothing', () => {
  const r = repo();
  const a = passLight(r, 'Commit gagal', 'a.txt', 'a\n');
  const b = passLight(r, 'Tiket berikutnya', 'b.txt', 'b\n');
  const hook = path.join(r.dir, '.git', 'hooks', 'pre-commit');
  fs.writeFileSync(hook, '#!/bin/sh\nexit 1\n', { mode: 0o755 });
  const before = r.git('rev-parse', 'main').out.trim();
  const out = r.k('land', a);
  assert.equal(out.code, 4);
  assert.match(out.out, /HELD .*commit/s);
  assert.equal(statusOf(r, a), 'review', 'not in done: it did not land');
  assert.equal(r.git('rev-parse', 'main').out.trim(), before);
  assert.notEqual(r.git('rev-parse', '-q', '--verify', 'MERGE_HEAD').code, 0, 'no merge is left open in the main tree');
  assert.ok(!fs.readFileSync(path.join(r.dir, '.kerjaan2', 'log', `${a}.jsonl`), 'utf8').includes('"landed"'));
  fs.rmSync(hook);
  assert.match(r.k('land', b).out, /LANDED/);
  assert.ok(fs.existsSync(r.k('show', a, '--path').out.trim()), 'the held ticket is still on the board');
  assert.match(r.k('land', a).out, /LANDED/);
  assert.match(r.k('doctor').out, /healthy/);
});

test('a merge the owner has open in the main tree is never aborted by land', () => {
  const r = repo();
  const a = passLight(r, 'Pemilik sedang merge', 'a.txt', 'a\n');
  r.git('checkout', '-q', '-b', 'sisi');
  fs.writeFileSync(path.join(r.dir, 'app.txt'), 'sisi\n');
  r.git('commit', '-qam', 'sisi');
  r.git('checkout', '-q', 'main');
  fs.writeFileSync(path.join(r.dir, 'app.txt'), 'utama\n');
  r.git('commit', '-qam', 'utama');
  r.git('merge', 'sisi');
  fs.writeFileSync(path.join(r.dir, 'app.txt'), 'diselesaikan pemilik\n');
  r.git('add', 'app.txt');
  const out = r.k('land', a);
  assert.equal(out.code, 4);
  assert.match(out.out, /HELD .*middle of a merge/s);
  assert.equal(r.git('rev-parse', '-q', '--verify', 'MERGE_HEAD').code, 0, "the owner's merge is still open");
  assert.equal(fs.readFileSync(path.join(r.dir, 'app.txt'), 'utf8'), 'diselesaikan pemilik\n');
});

test('only what was judged lands: a commit after the verdict sends the ticket back to be handed over again', () => {
  const r = repo();
  const id = ticket(r, 'Commit sesudah putusan', { lane: 'strict' });
  r.k('start', id);
  r.k('agent', id, 'worker', 'w1');
  const wt = work(r, id, 'x.txt', 'x\n');
  r.k('decide', id, 'Red-proof: batas dirusak, uji merah');
  r.kIn(wt, 'submit', id);
  r.k('agent', id, 'reviewer', 'r1');
  r.k('verdict', id, 'pass', '--note', '1: ok');
  fs.writeFileSync(path.join(wt, 'selundupan.txt'), 'tidak ditinjau\n');
  sh(wt, 'git', ['add', '-A']);
  sh(wt, 'git', ['commit', '-qm', 'sesudah putusan']);
  const out = r.k('land', id);
  assert.equal(out.code, 3);
  assert.match(out.out, /changed after it passed/);
  assert.equal(statusOf(r, id), 'in_progress');
  assert.ok(!fs.existsSync(path.join(r.dir, 'selundupan.txt')));
  assert.match(r.k('brief', id, '--role', 'worker').out, /mode: resubmit/);
  assert.match(r.kIn(wt, 'submit', id).out, /It is in review/);
});

test('a fix made after the tests failed on the merged state is seen by a reviewer before it lands', () => {
  const r = repo();
  const a = passLight(r, 'Mendarat dulu', 'a.txt', 'a\n');
  const b = ticket(r, 'Rusak bila digabung');
  alongside(r, b);
  r.k('start', b);
  r.k('agent', b, 'worker', 'wb');
  const wb = work(r, b, 'check.js', "const fs=require('fs');process.exit(fs.existsSync('a.txt')?1:0)\n");
  r.kIn(wb, 'submit', b);
  r.k('agent', b, 'reviewer', 'rb');
  r.k('verdict', b, 'pass', '--note', '1: ok');
  r.k('land', a);
  const out = r.k('land', b);
  assert.equal(out.code, 3);
  assert.match(out.out, /tests fail on what would enter main/);
  fs.writeFileSync(path.join(wb, 'check.js'), 'process.exit(0)\n');
  sh(wb, 'git', ['commit', '-qam', 'perbaikan']);
  assert.match(r.kIn(wb, 'submit', b).out, /INTEGRATED .*reviewer/s);
  assert.match(r.k('land', b).out, /waiting for its reviewer/);
  r.k('verdict', b, 'pass', '--note', 'perbaikan uji dilihat');
  assert.match(r.k('land', b).out, /LANDED/);
});

test('an agent that ended without handing over does not stall its ticket: release, stopped, and the stuck clock', () => {
  const r = repo({ settings: { stuck_after_minutes: '0' } });
  const id = ticket(r, 'Agen menghilang');
  r.k('start', id);
  r.k('agent', id, 'worker', 'hilang');
  assert.match(r.k('next').out, /STUCK  .* worker hilang/);
  assert.match(r.k('inbox').out, /stuck \(1\)/);
  assert.match(r.k('release', id, 'worker').out, /released/);
  assert.match(r.k('next').out, /RESUME .* worker hilang — it ended without handing over/);
  r.k('agent', id, 'worker', 'baru');
  // the stop hook, second time round, marks the agent as ended by itself
  sh(r.dir, K2, ['hook', 'subagent-stop'], JSON.stringify({ cwd: r.dir, agent_id: 'baru', agent_type: 'kerjaan2:worker', stop_hook_active: true }));
  assert.match(r.k('next').out, /RESUME .* worker baru — it ended without handing over/);
  assert.match(r.k('release', id, 'worker', '--stopped', 'pustaka yang dibutuhkan tidak ada').out, /waits for the owner/);
  const next = r.k('next').out;
  assert.match(next, /OWNER  .* its worker stopped: pustaka yang dibutuhkan tidak ada/);
  assert.match(next, /IDLE/);
  assert.match(r.k('inbox').out, /stopped \(1\)/);
  r.k('retry', id);
  assert.match(r.k('next').out, /RESUME .* worker baru/);
});

test('tickets that only wait for the owner use no room, do not block a solo ticket, and leave the queue idle', () => {
  const r = repo({ settings: { max_parallel: '2' } });
  const held = [1, 2].map((n) => {
    const id = ticket(r, `Ditahan ${n}`, { lane: 'light' });
    r.k('start', id);
    r.k('ask', id, '--blocking', 'Boleh? Saran: ya');
    r.kIn(work(r, id, `h${n}.txt`, 'x\n'), 'submit', id);
    return id;
  });
  const solo = ticket(r, 'Fondasi', { lane: 'light' });
  r.k('set', solo, 'solo=true');
  let next = r.k('next').out;
  assert.match(next, new RegExp(`START  ${solo}`), 'two held tickets do not fill max_parallel 2, nor block solo');
  assert.equal((next.match(new RegExp(`OWNER  ${held[0]} Q1`, 'g')) || []).length, 1, 'each question is printed once');
  assert.match(r.k('start', solo).out, /STARTED/);
  r.kIn(work(r, solo, 's.txt', 's\n'), 'submit', solo);
  r.k('land', solo);
  next = r.k('next').out;
  assert.match(next, /IDLE   no agent has anything to do/);
  assert.ok(!/^(DISPATCH|RESUME|START|LAND|WAIT)/m.test(next), next);
});

test('one unreadable ticket file is named and stepped over; CRLF files read fine', () => {
  const r = repo();
  const good = ticket(r, 'Sehat', { lane: 'light' });
  const crlf = r.k('show', good, '--path').out.trim();
  fs.writeFileSync(crlf, fs.readFileSync(crlf, 'utf8').replace(/\n/g, '\r\n'));
  const bad = path.join(r.dir, '.kerjaan2', 'backlog', '261231235901 Rusak.md');
  fs.writeFileSync(bad, 'tanpa frontmatter\n');
  const next = r.k('next').out;
  assert.match(next, /FIX    cannot read .*261231235901 Rusak\.md/);
  assert.match(next, new RegExp(`START  ${good}`), 'the rest of the board still works, CRLF ticket included');
  assert.equal(r.k('inbox').code, 0);
  assert.match(r.k('ls', 'backlog').out, /!! cannot read .*Rusak\.md/);
  assert.match(r.k('show', '261231235901').out, /Rusak/);
  assert.match(r.k('doctor').out, /cannot read .*Rusak\.md/);
  const hookOut = sh(r.dir, K2, ['hook', 'session-start'], JSON.stringify({ cwd: r.dir })).out;
  assert.match(hookOut, /cannot read/);
});

test('settings are validated: a YAML list is read, a bad number or an unknown key is refused', () => {
  const r = repo();
  const file = path.join(r.dir, '.kerjaan2', 'settings.yml');
  const base = fs.readFileSync(file, 'utf8');
  fs.writeFileSync(file, base.replace(/^strict_paths:.*$/m, 'strict_paths:\n  - pay/\n  - "*.sql"'));
  const id = ticket(r, 'Menyentuh pembayaran', { lane: 'light' });
  r.k('start', id);
  const wt = wtOf(r, id);
  fs.mkdirSync(path.join(wt, 'src', 'pay'), { recursive: true });
  work(r, id, 'src/pay/tarif.txt', '10\n');
  assert.match(r.kIn(wt, 'submit', id).out, /LANE RAISED to strict: it changes src\/pay\/tarif\.txt/, 'a block-style list is read, and pay/ matches at any depth');
  fs.writeFileSync(file, base.replace(/^max_parallel:.*$/m, 'max_parallel: three'));
  assert.match(r.k('next').out, /max_parallel must be a whole number, not "three"/);
  fs.writeFileSync(file, base + '\nmax_paralel: 2\n');
  assert.match(r.k('status').out, /unknown setting "max_paralel"/);
});

test('strict_paths globs: the common shapes', async () => {
  const { globHit } = await import('../core/cmd-work.mjs');
  const hit = globHit;
  assert.ok(hit('*.sql', 'db/m.sql') && hit('*.sql', 'm.sql'));
  assert.ok(hit('auth/', 'src/auth/login.txt') && hit('auth/', 'auth/x'));
  assert.ok(hit('src/pay/**', 'src/pay/a/b.js') && !hit('src/pay/**', 'lib/src/pay/a.js'));
  assert.ok(hit('/config.yml', 'config.yml') && !hit('/config.yml', 'a/config.yml'));
  assert.ok(!hit('*.sql', 'm.sqlite') && !hit('auth/', 'authx/y'));
});

test('every checklist line counts however it is typed, and the contract cannot change under the work', () => {
  const r = repo();
  const file = r.k('new', 'Daftar aneh', '--lane', 'light', '--status', 'todo').out.split('\n')[0];
  const id = path.basename(file).slice(0, 12);
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('## Request\n', '## Request\nX\n').replace('## Done when\n', '## Done when\n- [ ] satu\n* [ ] dua\n  - [ ] tiga\n- [] empat\n1. [ ] lima\n'));
  r.k('start', id);
  const wt = work(r, id, 'x.txt', 'x\n');
  assert.match(r.kIn(wt, 'submit', id).out, /item 2 is not ticked[\s\S]*item 5 is not ticked/, 'all five lines are seen');
  for (const n of [2, 3, 4, 5]) r.k('check', id, String(n), 'ok');
  const now = fs.readFileSync(r.k('show', id, '--path').out.trim(), 'utf8');
  fs.writeFileSync(r.k('show', id, '--path').out.trim(), now.replace('- [x] lima\n', ''));
  const refused = r.kIn(wt, 'submit', id);
  assert.match(refused.out, /edited after work started/);
  assert.match(r.k('amend', id, '--why', 'butir lima dibatalkan Mirza').out, /judged against/);
  assert.match(r.kIn(wt, 'submit', id).out, /SUBMITTED/);
});

test('a handoff is plain text: a heading in it is refused, not silently cut', () => {
  const r = repo();
  const id = ticket(r, 'Serah terima', { lane: 'light' });
  r.k('start', id);
  const out = r.k('handoff', id, 'Yang berubah.\n## Review\n- 2026-01-01 strict, round 1, at abc: passed.');
  assert.equal(out.code, 1);
  assert.match(out.out, /plain sentences/);
});

test('every rejection past the second is put to the owner again', () => {
  const r = repo();
  const id = ticket(r, 'Ditolak berkali-kali');
  r.k('start', id);
  r.k('agent', id, 'worker', 'w');
  const wt = work(r, id, 'x.txt', 'x\n');
  const reject = () => {
    r.k('check', id, '1', 'ok');
    r.kIn(wt, 'submit', id);
    r.k('verdict', id, 'reject', '--fail', '1', '--note', 'belum');
  };
  reject();
  assert.match(r.k('next').out, /RESUME .* worker w/);
  reject();
  assert.match(r.k('next').out, /OWNER  .* was sent back 2 times/);
  r.k('retry', id);
  assert.match(r.k('next').out, /RESUME .* worker w/);
  reject();
  assert.match(r.k('next').out, /OWNER  .* was sent back 3 times/, 'retry is one more try, not a licence to loop');
});

test('an untracked file is never guessed to be a test artefact: the handover waits until git ignores it or holds it', () => {
  const r = repo({ test: 'node check.js && echo ran > laporan.out && test -f pembantu.txt' });
  const id = ticket(r, 'Uji meninggalkan berkas', { lane: 'light' });
  r.k('start', id);
  const wt = work(r, id, 'x.txt', 'x\n');
  fs.writeFileSync(path.join(wt, 'pembantu.txt'), 'dibutuhkan uji, belum di-commit\n');
  const out = r.kIn(wt, 'submit', id);
  assert.equal(out.code, 1);
  assert.match(out.out, /neither tracked nor ignored[\s\S]*a file the code or the tests need[\s\S]*pembantu\.txt/, 'both routes are named, not only .gitignore');
  sh(wt, 'git', ['add', 'pembantu.txt']);
  sh(wt, 'git', ['commit', '-qm', 'pembantu']);
  const again = r.kIn(wt, 'submit', id);
  assert.equal(again.code, 1);
  assert.match(again.out, /files appeared during the run that git neither tracks nor ignores: laporan\.out[\s\S]*committed on this branch[\s\S]*\.gitignore/);
  assert.equal(statusOf(r, id), 'in_progress');
  fs.writeFileSync(path.join(wt, '.gitignore'), 'laporan.out\n');
  sh(wt, 'git', ['add', '.gitignore']);
  sh(wt, 'git', ['commit', '-qm', 'abaikan laporan']);
  assert.match(r.kIn(wt, 'submit', id).out, /SUBMITTED/);
  assert.match(r.k('land', id).out, /LANDED/);
  assert.ok(fs.existsSync(path.join(r.dir, 'pembantu.txt')), 'what the tests needed is in main');
  assert.equal(sh(r.dir, 'sh', ['-c', 'node check.js && test -f pembantu.txt']).code, 0);
});

test('a new source file that was never added still stops the handover', () => {
  const r = repo();
  const id = ticket(r, 'Lupa git add', { lane: 'light' });
  r.k('start', id);
  const wt = work(r, id, 'x.txt', 'x\n');
  fs.writeFileSync(path.join(wt, 'lupa.txt'), 'belum di-add\n');
  assert.match(r.kIn(wt, 'submit', id).out, /neither tracked nor ignored[\s\S]*lupa\.txt/);
});

test('a k2 that is killed takes its test run with it, so the turn is not held by an orphan', async () => {
  const r = repo();
  const a = ticket(r, 'Uji lama', { lane: 'light' });
  const b = ticket(r, 'Uji berikutnya', { lane: 'light' });
  together(r, a, b);
  r.k('start', a);
  r.k('start', b);
  const { spawn } = await import('node:child_process');
  const first = spawn(K2, ['test', a, '--', 'sleep', '30'], { cwd: r.dir, stdio: 'ignore', env: cleanEnv() });
  const child = path.join(r.dir, '.kerjaan2', '.state', 'test.lock', 'child');
  for (let i = 0; i < 100 && !fs.existsSync(child); i++) await new Promise((res) => setTimeout(res, 50));
  assert.ok(fs.existsSync(child), 'the run recorded itself in the lock');
  const group = Number(fs.readFileSync(child, 'utf8'));
  first.kill('SIGKILL');
  await new Promise((res) => setTimeout(res, 200)); // let this process reap it
  const t0 = Date.now();
  const second = r.k('test', b, '--', 'echo', 'giliran-kedua');
  assert.match(second.out, /giliran-kedua/);
  assert.ok(Date.now() - t0 < 10000, `the second run did not wait for the 30s one (${Date.now() - t0}ms)`);
  assert.throws(() => process.kill(group, 0), 'the orphaned run was stopped with its k2');
});

// ----- the standard way to run tests: it always ends (261202135501) -----

const guardOf = (r) => (command) => {
  const out = sh(r.dir, path.join(path.dirname(K2), 'k2-guard'), [], JSON.stringify({ cwd: r.dir, hook_event_name: 'PreToolUse', tool_name: 'Bash', agent_id: 'a-1', agent_type: 'kerjaan2:worker', tool_input: { command } })).out;
  return JSON.parse(out).hookSpecificOutput;
};

test('hang pattern 1: a command that reads a keyboard nobody types on is refused before it runs', () => {
  const r = repo();
  const guard = guardOf(r);
  // The real case: skeleto, 2026-12-02, ticket 261201203304.
  const real = guard('python3 - <<\'EOF\'\nprint(1)\nEOF\ngit diff skills | head; cat > /tmp/x 2>/dev/null; k2 test 261201203304 2>&1 | tail -30');
  assert.equal(real.permissionDecision, 'deny');
  assert.match(real.permissionDecisionReason, /`cat` here has nothing to read[\s\S]*k2 test <id>/);
  for (const c of ['cat', 'cat -', 'tee out.txt', 'FOO=1 cat >> log']) assert.equal(guard(c).permissionDecision, 'deny', c);
  for (const c of ['cat a.txt', 'echo x | cat > f', 'cat < in > out', 'npm test 2>&1 | tee out.txt', "cat > f <<'EOF'\ncat > x\nEOF", 'git commit -m "cat > /tmp/x"', 'x=$(cat f)']) {
    assert.ok(guard(c).updatedInput, `${c} runs`);
  }
});

test('hang pattern 2: a wait loop with no limit, and a follow for ever, are refused; a counted loop runs', () => {
  const r = repo();
  const guard = guardOf(r);
  // The real cases: nukitu 2026-12-07 (four loops alive 1.5 to 3 hours); pencatat-keuangan 2026-11-15, ticket 261115105301.
  for (const c of ['until grep -q "^# fail" out.txt; do sleep 5; done', 'until [ -s out ]; do sleep 5; done', 'until ! pgrep -f "k2 submit 1" >/dev/null; do sleep 5; done; tail -30 f', 'while true; do sleep 1; done']) {
    const g = guard(c);
    assert.equal(g.permissionDecision, 'deny', c);
    assert.match(g.permissionDecisionReason, /no limit/);
  }
  for (const c of ['tail -f app.log', 'tail -n 5 -F app.log', 'watch ls']) assert.match(guard(c).permissionDecisionReason, /never ends|for ever/, c);
  for (const c of ['for i in $(seq 30); do curl -s x && break; sleep 1; done', 'i=0; while [ $i -lt 30 ]; do sleep 1; i=$((i+1)); done', 'while read l; do echo $l; done < f', 'tail -n 50 app.log', 'k2 learn "never until x; do sleep 1; done"']) {
    assert.ok(guard(c).updatedInput, `${c} runs`);
  }
  // Even where the owner switched the role guard off.
  const off = repo({ settings: { role_guard: 'false' } });
  assert.equal(guardOf(off)('until [ -s out ]; do sleep 5; done').permissionDecision, 'deny');
  assert.equal(sh(off.dir, path.join(path.dirname(K2), 'k2-guard'), [], JSON.stringify({ cwd: off.dir, tool_name: 'Bash', agent_id: 'a', agent_type: 'kerjaan2:worker', tool_input: { command: 'ls' } })).out.trim(), '', 'other commands stay untouched there');
});

test('hang pattern 3: the wait for the test turn ends, and a run whose k2 is gone is ended past its deadline', async () => {
  const r = repo();
  const id = ticket(r, 'Menunggu giliran', { lane: 'light' });
  r.k('start', id);
  const lock = path.join(r.dir, '.kerjaan2', '.state', 'test.lock');
  // A live holder that never lets go: the wait ends at twice the time limit.
  fs.mkdirSync(lock, { recursive: true });
  fs.writeFileSync(path.join(lock, 'pid'), String(process.pid));
  const waited = sh(r.dir, 'env', ['K2_TEST_TIMEOUT_SECONDS=1', K2, 'test', id]);
  assert.notEqual(waited.code, 0);
  assert.match(waited.out, /TESTS NOT RUN: no turn to run tests came within/);
  // An orphan: its k2 is dead, its run lives on past the deadline it wrote.
  // (Started through a shell that exits, so it is nobody's child here, as a real orphan.)
  const orphan = Number(sh(r.dir, 'sh', ['-c', 'sleep 60 >/dev/null 2>&1 & echo $!']).out.trim());
  fs.writeFileSync(path.join(lock, 'pid'), '999999');
  fs.writeFileSync(path.join(lock, 'child'), String(orphan));
  fs.writeFileSync(path.join(lock, 'deadline'), String(Date.now() - 1000));
  const t0 = Date.now();
  assert.match(r.k('test', id, '--', 'echo', 'dapat-giliran').out, /dapat-giliran/);
  assert.ok(Date.now() - t0 < 5000);
  await new Promise((res) => setTimeout(res, 300));
  assert.throws(() => process.kill(orphan, 0), 'the orphan was ended');
});

test('hang pattern 4: tests that pass but never end are stopped at the time limit, with all they started', () => {
  const r = repo({ test: `node -e 'require("http").createServer().listen(0); console.log("# pass 3"); console.log("# fail 0")'` });
  const id = ticket(r, 'Server tidak ditutup', { lane: 'light' });
  r.k('start', id);
  const wt = work(r, id, 'x.txt', 'x\n');
  const t0 = Date.now();
  const res = sh(wt, 'env', ['K2_TEST_TIMEOUT_SECONDS=2', K2, 'submit', id]);
  assert.ok(Date.now() - t0 < 15000, 'submit ended');
  assert.equal(res.code, 1);
  assert.match(res.out, /TESTS TIMED OUT[\s\S]*says the tests passed, yet the run did not end[\s\S]*Nothing was handed over/);
  assert.equal(statusOf(r, id), 'in_progress');
  assert.match(r.k('inbox').out, /test timeout \(1\)[\s\S]*a test run \(submit\) reached the/);
  assert.match(r.k('history', id).out, /stopped at the time limit/);
  // A run that ends while something it started goes on: that is ended too.
  const marker = `k2-left-${process.pid}`;
  r.k('test', id, '--', `sh -c 'exec -a ${marker} sleep 60' & echo dimulai`);
  assert.equal(sh(r.dir, 'pgrep', ['-f', marker]).code, 1, 'nothing the run started outlives it');
});

test('hang pattern 5: a timed-out ticket is told to the owner, a second time stops it, and its worker may end', () => {
  const r = repo({ test: 'sleep 60' });
  const id = ticket(r, 'Dua kali', { lane: 'light' });
  r.k('start', id);
  r.k('agent', id, 'worker', 'w-1');
  const once = sh(r.dir, 'env', ['K2_TEST_TIMEOUT_SECONDS=1', K2, 'test', id]);
  assert.match(once.out, /TESTS TIMED OUT[\s\S]*a second time stops the ticket/);
  assert.doesNotMatch(r.k('next').out, /OWNER  .*stopped/);
  assert.match(r.k('test', id, '--last').out, /LAST test_command run .*TIMED OUT/);
  const twice = sh(r.dir, 'env', ['K2_TEST_TIMEOUT_SECONDS=1', K2, 'test', id, '--', 'sleep 60']);
  assert.match(twice.out, /time 2 for .*the ticket is stopped and waits for the owner/);
  assert.match(r.k('next').out, new RegExp(`OWNER  ${id} its worker stopped: its tests reached the .*time limit 2 times`));
  assert.match(r.k('inbox').out, /stopped \(1\)[\s\S]*test timeout \(2\)/);
  assert.match(r.k('test', id, '--last').out, /LAST own run .*`sleep 60`.*TIMED OUT/);
  const stop = sh(r.dir, K2, ['hook', 'subagent-stop'], JSON.stringify({ cwd: r.dir, agent_id: 'w-1', agent_type: 'kerjaan2:worker' })).out;
  assert.doesNotMatch(stop, /"decision":"block"/, 'a worker whose ticket stopped for the owner may end');
  r.k('retry', id);
  sh(r.dir, 'env', ['K2_TEST_TIMEOUT_SECONDS=1', K2, 'test', id]);
  assert.doesNotMatch(r.k('next').out, /OWNER  .*stopped/, 'after the owner\'s retry the count starts again');
});

test('every board has a test time limit of 15 minutes and calls an agent stuck after 30', () => {
  const r = repo();
  const s = fs.readFileSync(path.join(r.dir, '.kerjaan2', 'settings.yml'), 'utf8');
  assert.match(s, /^test_timeout_minutes: 15$/m);
  assert.match(s, /^stuck_after_minutes: 30$/m);
  const zero = repo({ settings: { test_timeout_minutes: '0' } });
  assert.match(zero.k('status').out, /test_timeout_minutes must be at least 1/);
  const old = repo();
  const f = path.join(old.dir, '.kerjaan2', 'settings.yml');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/^(test_timeout_minutes|stuck_after_minutes):.*\n/gm, ''));
  const id = ticket(old, 'Papan lama', { lane: 'light' });
  old.k('start', id);
  assert.match(old.k('test', id, '--last').out, /no test run on record/);
});

test('quick makes a ticket that can start; an unknown option is refused; a short blocker ID is stored in full', () => {
  const r = repo();
  const file = r.k('quick', 'Ganti satu kata').out.split('\n')[0];
  const id = path.basename(file).slice(0, 12);
  assert.equal(statusOf(r, id), 'todo');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('## Request\n', '## Request\nX\n').replace('## Done when\n', '## Done when\n- [ ] satu\n'));
  assert.match(r.k('start', id).out, /STARTED/);
  assert.match(r.k('new', 'Judul', '--prioritas', 'high').out, /unknown option --prioritas/);
  assert.equal(r.k('ask', id, '--', '--force itu apa?').code, 0, 'text beginning with -- goes after a lone --');
  const other = ticket(r, 'Bergantung');
  r.k('set', other, `blocked_by=${id.slice(-4)}`);
  assert.match(fs.readFileSync(r.k('show', other, '--path').out.trim(), 'utf8'), new RegExp(`^blocked_by: \\[${id}\\]$`, 'm'));
});

test('an overturned assumption and a failed manual check stay in the inbox as follow-ups until settled', () => {
  const r = repo();
  const id = ticket(r, 'Asumsi keliru', { lane: 'light', items: ['Baris baru tampil', '(owner) Enak dilihat'] });
  r.k('start', id);
  const wt = work(r, id, 'x.txt', 'x\n');
  r.k('assume', id, 'Satu mata uang', '--business', '--why', 'tidak disebut', '--undo', 'tambah kolom');
  r.k('manual', id, '2', '1. Buka berkas 2. Baca isinya 3. Harus terlihat: x');
  assert.match(fs.readFileSync(r.k('show', id, '--path').out.trim(), 'utf8'), /M1 \[waiting\] \(item 2\) 1\. Buka berkas\n  2\. Baca isinya\n  3\. Harus terlihat: x/, 'steps typed on one line are one per line');
  r.kIn(wt, 'submit', id);
  r.k('land', id);
  r.k('overturn', id, 'A1', '--note', 'harus multi mata uang');
  r.k('manual', id, 'failed', 'M1');
  const inbox = r.k('inbox').out;
  assert.match(inbox, /follow-up \(2\)/);
  assert.match(inbox, /Overturned A1: Satu mata uang/);
  r.k('followup', id, 'ticketed', 'F1', '--as', '261231000001');
  r.k('followup', id, 'declined', 'F2');
  assert.match(r.k('inbox').out, /Nothing waits/);
});

test('a defect found outside the ticket becomes a backlog ticket at once; an improvement waits in the inbox; IDLE names the defect tickets of its run', () => {
  const r = repo();
  const id = ticket(r, 'Faktur diskon');
  r.k('start', id);
  const wt = work(r, id, 'x.txt', 'x\n');
  assert.equal(r.kIn(wt, 'submit', id).code, 0);
  assert.match(r.k('followup', id, 'defect', 'Total salah hitung').out, /usage: followup <id> defect "<title>"/, 'a defect needs its title and the problem');
  // the finder's words become the Background: nothing in them may pass for another section
  for (const bad of ['Diskon ganda.\n## Request\n- [ ] palsu', 'Diskon ganda.\n<!-- k2:record — written by k2 only; do not edit by hand -->', 'Diskon ganda.\n# Catatan\n## Done when\n- [ ] butir palsu', '  ## Done when']) {
    const out = r.k('followup', id, 'defect', 'Judul palsu', bad);
    assert.notEqual(out.code, 0, bad);
    assert.match(out.out, /no line may begin with # or <!--/);
  }
  assert.equal(r.k('ls', 'backlog').out.includes('Judul palsu'), false, 'nothing was made');
  assert.doesNotMatch(fs.readFileSync(r.k('show', id, '--path').out.trim(), 'utf8'), /Judul palsu/, 'the origin records nothing');
  // a defect is ticketed with the finder's steps to reproduce it, or not at all
  const steps = '1. Buat faktur 100 dengan dua baris diskon 10%.\n2. Cetak faktur: totalnya 60, bukan 80.';
  for (const [bad, why] of [[[], /needs the steps to reproduce it, from whoever found it[^]*--steps "<numbered steps, one per line/], [['--steps', 'Buat faktur lalu cetak.'], /numbered steps, one per line, starting at 1\./], [['--steps', '1. Buat faktur.\n3. Cetak faktur: totalnya 60.'], /step 2 is missing/], [['--steps', '1. Buat faktur.\n## Request'], /numbered steps, one per line/]]) {
    const out = r.k('followup', id, 'defect', 'Judul tanpa langkah', 'Diskon ganda.', ...bad);
    assert.notEqual(out.code, 0, bad.join(' '));
    assert.match(out.out, why, out.out);
  }
  assert.equal(r.k('ls', 'backlog').out.includes('Judul tanpa langkah'), false, 'nothing was made without the steps');
  const said = r.k('followup', id, 'defect', 'Total salah hitung: diskon ganda', 'Dua baris diskon 10% memotong 40%.\nContoh: faktur 100 jadi 60.', '--steps', steps);
  assert.equal(said.code, 0, said.out);
  const born = said.out.match(/backlog ticket: (\d{12})/)[1];
  assert.equal(r.k('followup', id, 'Pesan galat bisa lebih jelas').code, 0);
  // the new ticket: in backlog, a bug, related to its origin, in the finder's words, with the origin sentence
  assert.equal(statusOf(r, born), 'backlog');
  const file = fs.readFileSync(r.k('show', born, '--path').out.trim(), 'utf8');
  assert.match(file, /^type: bug$/m);
  assert.match(file, new RegExp(`^related: \\[${id}\\]$`, 'm'));
  assert.match(file, new RegExp(`## Background\\n\\nDua baris diskon 10% memotong 40%\\.\\nContoh: faktur 100 jadi 60\\.\\n\\nLahir dari tindak lanjut F1 tiket ${id}\\.\\n`));
  assert.match(file, /## How to reproduce\n\n1\. Buat faktur 100 dengan dua baris diskon 10%\.\n2\. Cetak faktur: totalnya 60, bukan 80\.\n\n## Request\n/, 'the finder\'s steps fill How to reproduce');
  assert.match(path.basename(r.k('show', born, '--path').out.trim()), /^\d{12} Total salah hitung diskon ganda\.md$/);
  // the origin records the new ticket's number
  const origin = fs.readFileSync(r.k('show', id, '--path').out.trim(), 'utf8');
  assert.match(origin, new RegExp(`- F1 \\[ticketed\\] Total salah hitung diskon ganda\\n  → ${born}\\n- F2 \\[open\\] Pesan galat bisa lebih jelas`));
  assert.equal(r.k('verdict', id, 'pass', '--note', '1: ok').code, 0);
  assert.equal(r.k('land', id).code, 0);
  const inbox = r.k('inbox').out;
  assert.match(inbox, /follow-up \(1\)\n  \S+ F2 Pesan galat bisa lebih jelas/, inbox);
  assert.doesNotMatch(inbox, /Total salah hitung/);
  // IDLE names it, as often as it is asked, until the queue runs again
  for (let i = 0; i < 2; i++) assert.match(r.k('next').out, new RegExp(`^IDLE[^]*Born from defects during this run[^]*\\n {9}${born} Total salah hitung diskon ganda \\(from ${id} F1\\)$`, 'm'));
  const later = ticket(r, 'Antrean berikutnya');
  assert.match(r.k('next').out, /^START/m);
  r.k('move', later, 'backlog');
  const next = r.k('next').out;
  assert.match(next, /^IDLE/m);
  assert.doesNotMatch(next, /Born from defects/, 'a new run starts without the last one\'s defects');
});

test('a ticket is born with what its contract needs later: success in the requester\'s words, the finder\'s steps, evidence copied in', () => {
  const root = path.join(path.dirname(K2), '..');
  const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\s+/g, ' ');
  const skill = read('skills/kerjaan2/SKILL.md');
  assert.match(skill, /from the owner or another session[^.]*Background in the requester's words[^.]*ends in one sentence of what success is, in their words[^.]*"Succeeds when [^"]+"[^.]*"Berhasil kalau …"/);
  assert.match(skill, /Evidence from outside the repo[^.]*is copied into the Background as a short summary; a link is only an extra/);
  assert.match(skill, /k2 followup <id> defect "<title>" "<its words>" --steps "<its steps>"`, a backlog ticket; a defect without steps goes back to its agent/);
  assert.match(read('roles/worker.md'), /Outside the ticket: <each problem you found beyond this ticket, as you saw it; for a defect, numbered steps to reproduce it, ending in what happens; or none>/);
  assert.match(read('roles/reviewer.md'), /followup \{id\} defect "<title>" "<the problem[^"]*" --steps "<numbered steps, one per line, the last ending in what happens>"/);
  assert.match(read('roles/planner.md'), /Write them from its Background, its "Succeeds when …" sentence first; they go to the owner/);
});

test('the origin sentence of a defect ticket follows the board\'s language', () => {
  const r = repo({ settings: { language: 'English' } });
  const id = ticket(r, 'Invoice');
  const born = r.k('followup', id, 'defect', 'Total off', 'Two discount lines take 40%.', '--steps', '1. Print an invoice of 100 with two 10% discounts: it says 60.').out.match(/backlog ticket: (\d{12})/)[1];
  assert.match(fs.readFileSync(r.k('show', born, '--path').out.trim(), 'utf8'), new RegExp(`Two discount lines take 40%\\.\\n\\nBorn from follow-up F1 of ticket ${id}\\.\\n`));
});

// A shell's "1. A\n2. B" passes a backslash and an n, not a line break: the
// board reads it as the break the finder meant (ticket 261210123801).
test('defect steps written with a typed \\n are steps, one per line, and the help shows a form that works in a shell', () => {
  const r = repo();
  const id = ticket(r, 'Faktur');
  const how = (out) => fs.readFileSync(r.k('show', out.out.match(/backlog ticket: (\d{12})/)[1], '--path').out.trim(), 'utf8').match(/## How to reproduce\n\n([^]*?)\n\n## Request/)[1];
  // typed \n, as a shell's double quotes give it
  const typed = r.k('followup', id, 'defect', 'Judul satu', 'Masalah.', '--steps', '1. Buat faktur.\\n2. Cetak: 60.');
  assert.equal(typed.code, 0, typed.out);
  assert.equal(how(typed), '1. Buat faktur.\n2. Cetak: 60.');
  // spaces around it
  const spaced = r.k('followup', id, 'defect', 'Judul dua', 'Masalah.', '--steps', '1. Buat faktur. \\n 2. Simpan.\\n3. Cetak: 60.');
  assert.equal(spaced.code, 0, spaced.out);
  assert.equal(how(spaced), '1. Buat faktur.\n2. Simpan.\n3. Cetak: 60.');
  // typed \n ends exactly as real line breaks do: a blank line between, a break at the end, a number without its space
  for (const [typed2, real2] of [['1. A.\\n\\n2. B.', '1. A.\n\n2. B.'], ['1. A.\\n \\n 2. B.\\n', '1. A.\n \n 2. B.\n'], ['1. A.\\n2.B.', '1. A.\n2.B.']]) {
    const a = r.k('followup', id, 'defect', 'Judul setara', 'Masalah.', '--steps', typed2);
    const b = r.k('followup', id, 'defect', 'Judul setara', 'Masalah.', '--steps', real2);
    assert.equal(a.code, b.code, `${typed2}: ${a.out} / ${b.out}`);
    if (a.code === 0) assert.equal(how(a), how(b), typed2);
    else assert.equal(a.out.replace(/\\n/g, '\n'), b.out, typed2);
    if (a.code === 0) assert.equal(how(a), '1. A.\n2. B.', typed2);
  }
  // a skipped number is still refused after the split
  const skipped = r.k('followup', id, 'defect', 'Judul tiga', 'Masalah.', '--steps', '1. Buat faktur.\\n3. Cetak: 60.');
  assert.notEqual(skipped.code, 0);
  assert.match(skipped.out, /step 2 is missing/);
  // a \n inside a step that is not followed by the next number is the finder's text
  const inText = r.k('followup', id, 'defect', 'Judul empat', 'Masalah.', '--steps', '1. Ketik `a\\nb` di kolom nama.\n2. Nama tersimpan dengan \\n harfiah.');
  assert.equal(inText.code, 0, inText.out);
  assert.equal(how(inText), '1. Ketik `a\\nb` di kolom nama.\n2. Nama tersimpan dengan \\n harfiah.');
  // real line breaks, as before
  const real = r.k('followup', id, 'defect', 'Judul lima', 'Masalah.', '--steps', '1. Buat faktur.\n2. Cetak: 60.');
  assert.equal(real.code, 0, real.out);
  assert.equal(how(real), '1. Buat faktur.\n2. Cetak: 60.');
  // the help: the followup line is one whole line, and its --steps, pasted into a shell, makes two steps
  const help = r.k('help').out;
  const line = help.split('\n').find((l) => l.includes('followup <id> defect'));
  assert.match(line, /followup <id> defect "<title>" "<problem>" --steps "[^"]+" · followup <id> ticketed\|declined F1 · learn "<one line>"$/, line);
  const example = line.match(/--steps ("[^"]+")/)[1];
  const shelled = sh(r.dir, 'sh', ['-c', `"${K2}" followup ${id} defect "Judul enam" "Masalah." --steps ${example}`]);
  assert.equal(shelled.code, 0, shelled.out);
  const steps = how(shelled).split('\n');
  assert.equal(steps.length, 2, how(shelled));
  assert.match(steps[0], /^1\. \S/);
  assert.match(steps[1], /^2\. \S/);
});

test('the hooks: an agent is recorded the moment it is sent, and the matchers are anchored', () => {
  const r = repo();
  const id = ticket(r, 'Dicatat hook');
  r.k('start', id);
  const sent = (payload) => sh(r.dir, K2, ['hook', 'agent-sent'], JSON.stringify({ cwd: r.dir, ...payload }));
  sent({ tool_name: 'Agent', tool_input: { subagent_type: 'kerjaan2:worker', prompt: `Ticket ${id}. Repo x.` }, tool_response: 'Async agent launched successfully. agentId: abc123def (internal)' });
  assert.match(r.k('next').out, /WAIT   .* worker abc123def is on it/);
  sent({ tool_name: 'Agent', tool_input: { subagent_type: 'general-purpose', prompt: `Ticket ${id}.` }, tool_response: { agentId: 'zzz999zzz' } });
  assert.match(r.k('next').out, /worker abc123def/, 'an agent of another kind is not bound');
  r.k('release', id, 'worker');
  sent({ tool_name: 'SendMessage', tool_input: { to: 'abc123def', message: `Ticket ${id}: finish and hand over.` }, tool_response: { success: true } });
  assert.match(r.k('next').out, /WAIT   .* worker abc123def is on it/, 'a resume binds the step again');
  const hooks = JSON.parse(fs.readFileSync(path.join(path.dirname(K2), '..', 'hooks', 'hooks.json'), 'utf8')).hooks;
  assert.equal(hooks.SubagentStop[0].matcher, '^kerjaan2:(worker|planner)$');
  assert.ok(!new RegExp(hooks.SubagentStop[0].matcher).test('kerjaan:kerjaan-worker'));
  const stop = (type) => sh(r.dir, K2, ['hook', 'subagent-stop'], JSON.stringify({ cwd: r.dir, agent_id: 'abc123def', agent_type: type })).out;
  assert.equal(stop('kerjaan:kerjaan-worker').trim(), '', "the old plugin's worker is not ours");
  assert.match(stop('kerjaan2:worker'), /"decision":"block"/);
});

// The foreman no longer records agents by hand (ticket 261208091101): the hook
// does. Where it does not, the same line comes back, and says to record the
// agent already sent rather than send a second one.
test('k2 next: an agent the hook records needs no step of the foreman; one it misses is asked for, not sent again', () => {
  const r = repo({ settings: { max_parallel: 4 } });
  const again = /This line was printed before and no agent is recorded for it\. Already (dispatched|resumed) one\? Record it: \S*k2 agent \d+ (worker|reviewer) <agentId>, and do not send another\./;
  const block = (out, id) => out.split(/\n(?! )/).find((l) => / (for )?(\d{12}) /.test(l) && l.includes(id) && /^(DISPATCH|RESUME|WAIT)/.test(l)) || '';
  const sent = (payload) => sh(r.dir, K2, ['hook', 'agent-sent'], JSON.stringify({ cwd: r.dir, ...payload }));
  const id = ticket(r, 'Hook mencatat');
  r.k('start', id);
  // The hook records it: nothing asks the foreman to, then WAIT.
  let out = r.k('next').out;
  assert.match(block(out, id), /^DISPATCH worker for/);
  assert.doesNotMatch(out, /record it|k2 agent/, out);
  sent({ tool_name: 'Agent', tool_input: { subagent_type: 'kerjaan2:worker', prompt: `Ticket ${id}. Repo x.` }, tool_response: { agentId: 'w1' } });
  assert.match(block(r.k('next').out, id), /^WAIT   .* worker w1 is on it/);
  // It ends without handing over: the first RESUME is plain, and the hook records the resume.
  r.k('release', id, 'worker');
  out = block(r.k('next').out, id);
  assert.match(out, /^RESUME .* worker w1/);
  assert.doesNotMatch(out, again, 'a step bound since the last print is not asked about');
  sent({ tool_name: 'SendMessage', tool_input: { to: 'w1', message: `Ticket ${id}: go on.` }, tool_response: { success: true } });
  assert.match(block(r.k('next').out, id), /^WAIT   .* worker w1 is on it/);
  // The hook misses the resume: the same RESUME comes back, with the sentence.
  r.k('release', id, 'worker');
  assert.doesNotMatch(block(r.k('next').out, id), again);
  out = block(r.k('next').out, id);
  assert.match(out, /^RESUME .* worker w1/);
  assert.match(out, again, out);
  assert.match(out.match(again)[0], new RegExp(`resumed one\\? Record it: \\S*k2 agent ${id} worker <agentId>`));
  // The foreman records it by hand, as asked: WAIT, and the mark is gone.
  assert.equal(r.k('agent', id, 'worker', 'w1').code, 0);
  assert.match(block(r.k('next').out, id), /^WAIT   .* worker w1 is on it/);
  r.k('release', id, 'worker');
  assert.doesNotMatch(block(r.k('next').out, id), again, 'recording clears what was printed');

  // The hook misses a dispatch: the first DISPATCH is plain, the second asks to record, not to send.
  const b = ticket(r, 'Hook gagal');
  alongside(r, b);
  r.k('start', b);
  out = block(r.k('next').out, b);
  assert.match(out, /^DISPATCH worker for/);
  assert.doesNotMatch(out, again);
  out = block(r.k('next').out, b);
  assert.match(out, /^DISPATCH worker for/);
  assert.match(out.match(again)?.[0] || '', new RegExp(`dispatched one\\? Record it: \\S*k2 agent ${b} worker <agentId>`), out);
  // A new step (handed over, so a reviewer) starts with no mark.
  work(r, b, 'b.txt', 'b\n');
  assert.equal(r.k('submit', b).code, 0);
  out = block(r.k('next').out, b);
  assert.match(out, /^DISPATCH reviewer for/);
  assert.doesNotMatch(out, again);

  // Other readers leave no mark: the session hook prints the line, k2 next alone remembers it.
  const c = ticket(r, 'Dibaca hook sesi');
  alongside(r, c);
  r.k('start', c);
  for (let n = 0; n < 2; n++) assert.match(sh(r.dir, K2, ['hook', 'session-start'], JSON.stringify({ cwd: r.dir })).out, new RegExp(`DISPATCH worker for ${c}`));
  assert.doesNotMatch(block(r.k('next').out, c), again, 'only k2 next remembers');

  // The command stays for a session without the hook, and its help says so.
  assert.match(r.k('agent', id).out, /usage: agent .*only where no hook runs/);
  assert.match(r.k('help').out, /agent <id> worker\|reviewer <agentId> \(by hand only without the hook\)/);
});

test('the hooks: the planner is recorded on the board while it works, tied to no ticket', () => {
  const r = repo();
  const id = ticket(r, 'Sedang dikerjakan');
  r.k('start', id);
  const file = path.join(r.dir, '.kerjaan2', '.state', 'planner.json');
  const read = () => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null);
  const call = (name, payload) => sh(r.dir, K2, ['hook', name], JSON.stringify({ cwd: r.dir, ...payload }));
  const sent = (payload) => call('agent-sent', { transcript_path: '/c/sess-1.jsonl', ...payload });
  const stop = (agent, type = 'kerjaan2:planner') => call('subagent-stop', { agent_id: agent, agent_type: type });
  const before = Date.now();

  // An agent that is not kerjaan2's, with or without a ticket in its prompt, writes nothing.
  sent({ tool_name: 'Agent', tool_input: { subagent_type: 'general-purpose', prompt: 'Plan the backlog.' }, tool_response: { agentId: 'orang-lain' } });
  sent({ tool_name: 'Agent', tool_input: { subagent_type: 'kerjaan:planner', prompt: 'Plan the backlog.' }, tool_response: { agentId: 'orang-lain' } });
  sent({ tool_name: 'SendMessage', tool_input: { to: 'orang-lain', message: 'go on' }, tool_response: { success: true } });
  stop('orang-lain', 'general-purpose');
  assert.equal(read(), null);
  assert.deepEqual(fs.readdirSync(path.join(r.dir, '.kerjaan2', '.state', 'tickets')), [`${id}.json`]);

  // Sent: at work, since now, and no ticket named, though the prompt names one.
  const first = sent({ tool_name: 'Agent', tool_input: { subagent_type: 'kerjaan2:planner', prompt: `Plan the backlog. Ticket ${id} is in flight.` }, tool_response: { status: 'async_launched', agentId: 'perencana1' } });
  assert.equal(first.code, 0);
  assert.equal(first.out, '');
  let p = read();
  assert.deepEqual(Object.keys(p).sort(), ['agent', 'at', 'transcript']);
  assert.equal(p.agent, 'perencana1');
  assert.ok(p.at >= before && p.at <= Date.now());
  assert.equal(p.transcript, path.join('/c/sess-1', 'subagents', 'agent-perencana1.jsonl'));
  assert.equal(JSON.parse(fs.readFileSync(path.join(r.dir, '.kerjaan2', '.state', 'tickets', `${id}.json`), 'utf8')).worker, undefined, 'the ticket the prompt names is not bound to the planner');

  // Stopped: the record ends, and the stop asks nothing of the planner.
  assert.equal(stop('perencana1').out, '');
  p = read();
  assert.equal(p.agent, 'perencana1');
  assert.ok(p.ended >= p.at);

  // Resumed with a message: alive again, from now.
  const was = p.at;
  sent({ tool_name: 'SendMessage', tool_input: { to: 'perencana1', message: `The owner answered Q1 of ${id}.` }, tool_response: { success: true } });
  p = read();
  assert.equal(p.ended, undefined);
  assert.ok(p.at >= was);
  assert.equal(p.transcript, path.join('/c/sess-1', 'subagents', 'agent-perencana1.jsonl'));
  // A message to somebody else leaves it alone.
  stop('perencana1');
  sent({ tool_name: 'SendMessage', tool_input: { to: 'orang-lain', message: 'go on' }, tool_response: { success: true } });
  assert.ok(read().ended);

  // A newer planner replaces it, and the older one stopping late does not end the newer.
  sent({ tool_name: 'Agent', tool_input: { subagent_type: 'kerjaan2:planner', prompt: 'Plan.' }, tool_response: 'Async agent launched successfully. agentId: perencana2 (internal)' });
  stop('perencana1');
  p = read();
  assert.equal(p.agent, 'perencana2');
  assert.equal(p.ended, undefined);

  // A planner run in the foreground is reported sent only when it is back: never shown at work.
  sent({ tool_name: 'Agent', tool_input: { subagent_type: 'kerjaan2:planner', prompt: 'Plan.' }, tool_response: { status: 'completed', agentId: 'perencana3' } });
  assert.ok(read().ended);
  stop('perencana4');
  sent({ tool_name: 'Agent', tool_input: { subagent_type: 'kerjaan2:planner', prompt: 'Plan.' }, tool_response: { agentId: 'perencana4' } });
  assert.equal(read().agent, 'perencana4');
  assert.ok(read().ended, 'its stop was seen first');

  // Workers and reviewers are recorded as before.
  sent({ tool_name: 'Agent', tool_input: { subagent_type: 'kerjaan2:worker', prompt: `Ticket ${id}.` }, tool_response: { agentId: 'pekerja77' } });
  assert.match(r.k('next').out, /WAIT   .* worker pekerja77 is on it/);
  assert.equal(read().agent, 'perencana4');
  // Nothing of this is committed or shown as a change of the board.
  assert.equal(sh(r.dir, 'git', ['status', '--porcelain', '--', '.kerjaan2/.state']).out.trim(), '');
});

test('the planner hooks never fail a session: no board, a board that cannot be read, a held lock', () => {
  const payload = { tool_name: 'Agent', tool_input: { subagent_type: 'kerjaan2:planner', prompt: 'Plan.' }, tool_response: { agentId: 'perencana1' } };
  const quiet = (dir, name, extra, why) => {
    const out = sh(dir, K2, ['hook', name], JSON.stringify({ cwd: dir, ...extra }));
    assert.equal(out.code, 0, why);
    assert.equal(out.out, '', why);
  };
  const each = (dir, why) => {
    quiet(dir, 'agent-sent', payload, why);
    quiet(dir, 'agent-sent', { tool_name: 'SendMessage', tool_input: { to: 'perencana1', message: 'go on' } }, why);
    quiet(dir, 'subagent-stop', { agent_id: 'perencana1', agent_type: 'kerjaan2:planner' }, why);
  };
  // No repository at all, and a repository with no board.
  const bare = fs.mkdtempSync(path.join(os.tmpdir(), 'k2-none-'));
  each(bare, 'not a repository');
  sh(bare, 'git', ['init', '-q']);
  each(bare, 'no board');
  assert.equal(fs.existsSync(path.join(bare, '.kerjaan2')), false);
  fs.rmSync(bare, { recursive: true, force: true });
  // Settings that cannot be read.
  const r = repo();
  const settings = path.join(r.dir, '.kerjaan2', 'settings.yml');
  const good = fs.readFileSync(settings, 'utf8');
  fs.writeFileSync(settings, 'max_parallel: banyak\n: : :\n');
  each(r.dir, 'bad settings');
  fs.writeFileSync(settings, good);
  const file = path.join(r.dir, '.kerjaan2', '.state', 'planner.json');
  assert.equal(fs.existsSync(file), false);
  // A record that is not JSON is replaced, not tripped over.
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, '{ setengah');
  quiet(r.dir, 'subagent-stop', { agent_id: 'perencana1', agent_type: 'kerjaan2:planner' }, 'a broken record');
  quiet(r.dir, 'agent-sent', { tool_name: 'SendMessage', tool_input: { to: 'perencana1', message: 'go on' } }, 'a broken record');
  quiet(r.dir, 'agent-sent', payload, 'a broken record');
  fs.rmSync(file);
  // The state lock held by a live process: the hook gives up within its ten seconds, in silence.
  const lock = path.join(r.dir, '.kerjaan2', '.state', 'state.lock');
  fs.mkdirSync(lock, { recursive: true });
  fs.writeFileSync(path.join(lock, 'pid'), String(process.pid));
  const t0 = Date.now();
  quiet(r.dir, 'agent-sent', payload, 'locked');
  assert.ok(Date.now() - t0 < 10000, 'within the hook\'s timeout');
  assert.equal(fs.existsSync(file), false);
  fs.rmSync(lock, { recursive: true, force: true });
  quiet(r.dir, 'agent-sent', payload, 'free again');
  assert.equal(JSON.parse(fs.readFileSync(file, 'utf8')).agent, 'perencana1');
});

test('a ticket taken out of flight forgets its agents', () => {
  const r = repo();
  const id = ticket(r, 'Ditarik lalu dimulai lagi', { lane: 'light' });
  r.k('start', id);
  r.k('agent', id, 'worker', 'lama');
  r.k('move', id, 'todo', '--force', '--why', 'ditunda');
  r.k('doctor', '--fix');
  r.k('start', id);
  assert.match(r.k('next').out, /DISPATCH worker/);
});

// ----- found by the second round of the independent review (0.10.0) -----

test('after a ticket comes back in the same round, its earlier reviewer no longer counts: a new one is sent, and nobody else can pass it', () => {
  const r = repo();
  const id = ticket(r, 'Kembali di putaran yang sama');
  r.k('start', id);
  r.k('agent', id, 'worker', 'w');
  const wt = work(r, id, 'x.txt', 'x\n');
  r.kIn(wt, 'submit', id);
  r.k('verdict', id, 'pass', '--note', '1: ok');
  fs.writeFileSync(path.join(wt, 'tambahan.txt'), 'belum dinilai\n');
  sh(wt, 'git', ['add', '-A']);
  sh(wt, 'git', ['commit', '-qm', 'sesudah putusan']);
  assert.equal(r.k('land', id).code, 3);
  r.kIn(wt, 'submit', id);
  const next = r.k('next').out;
  assert.match(next, /RESUME .* reviewer rv/, 'the reviewer is sent again, not waited for');
  assert.ok(!/WAIT .* reviewer/.test(next), next);
  assert.match(r.kIn(r.dir, 'verdict', id, 'pass', '--note', '1: ok').out, /no reviewer was sent for this step/);
  assert.equal(statusOf(r, id), 'review');
  assert.ok(!fs.existsSync(path.join(r.dir, 'tambahan.txt')));
});

test('a void mark or a tick typed into the file by hand does not get past the gates', () => {
  const r = repo();
  const id = ticket(r, 'Diketik tangan', { lane: 'light', items: ['Baris baru tampil', 'Hal sulit yang tidak dikerjakan'] });
  r.k('start', id);
  const wt = work(r, id, 'x.txt', 'x\n');
  const file = r.k('show', id, '--path').out.trim();
  const orig = fs.readFileSync(file, 'utf8');
  fs.writeFileSync(file, orig.replace('- [ ] Hal sulit yang tidak dikerjakan', '- [ ] ~~Hal sulit yang tidak dikerjakan~~ — void: tidak perlu'));
  assert.match(r.kIn(wt, 'submit', id).out, /edited after work started/);
  fs.writeFileSync(file, orig.replace('- [ ] Hal sulit yang tidak dikerjakan', '- [x] Hal sulit yang tidak dikerjakan'));
  assert.match(r.kIn(wt, 'submit', id).out, /item 2 was ticked by hand/);
  assert.equal(statusOf(r, id), 'in_progress');
});

test('a lane is lowered only on the owner\'s word', () => {
  const r = repo();
  const id = ticket(r, 'Jalur ketat', { lane: 'strict' });
  assert.match(r.k('set', id, 'lane=light').out, /lowers the lane/);
  assert.match(fs.readFileSync(r.k('show', id, '--path').out.trim(), 'utf8'), /^lane: strict$/m);
  assert.equal(r.k('set', id, 'lane=light', '--force').code, 0);
  assert.equal(r.k('set', id, 'lane=strict').code, 0, 'raising needs nothing');
});

test('a stopped ticket at the front of the merge queue steps aside, and the queue moves on', () => {
  const r = repo();
  const ids = ['A', 'B', 'C'].map((x) => ticket(r, `Antre ${x}`, { lane: 'light' }));
  together(r, ...ids);
  for (const id of ids) r.k('start', id);
  const wts = ids.map((id, i) => work(r, id, i === 2 ? 'c.txt' : 'app.txt', `baris ${i}\n`));
  ids.forEach((id, i) => r.kIn(wts[i], 'submit', id));
  const [a, b, c] = ids;
  r.k('land', a);
  assert.equal(r.k('land', b).code, 3);
  r.k('agent', b, 'worker', 'wb');
  assert.match(r.k('release', b, 'worker', '--stopped', 'konflik tidak bisa diselesaikan').out, /waits for the owner/);
  const next = r.k('next').out;
  assert.match(next, new RegExp(`OWNER  ${b} its worker stopped: konflik tidak bisa diselesaikan`));
  assert.match(next, new RegExp(`LAND   ${c}`));
  assert.match(r.k('land', c).out, /LANDED/);
  r.k('retry', b);
  assert.match(r.k('next').out, new RegExp(`RESUME ${b} worker wb`));
});

test('a contract changed during review is put to the owner, and an amendment sends the ticket back to its worker', () => {
  const r = repo();
  const id = ticket(r, 'Kontrak berubah saat ditinjau');
  r.k('start', id);
  r.k('agent', id, 'worker', 'w');
  const wt = work(r, id, 'x.txt', 'x\n');
  r.kIn(wt, 'submit', id);
  const file = r.k('show', id, '--path').out.trim();
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('## Done when\n', '## Done when\n- [ ] Butir baru dari pemilik\n'));
  assert.match(r.k('verdict', id, 'pass', '--note', '1: ok', '--note', '2: ok').out, /edited after work started/);
  const next = r.k('next').out;
  assert.match(next, new RegExp(`OWNER  ${id} .*edited after work started`));
  assert.ok(!/(WAIT|RESUME|DISPATCH) .* reviewer/.test(next), next);
  assert.match(r.k('inbox').out, /contract changed \(1\)/);
  assert.match(r.k('amend', id, '--why', 'pemilik menambah satu butir').out, /back with its worker/);
  assert.equal(statusOf(r, id), 'in_progress');
  assert.match(r.k('next').out, /RESUME .* worker w — the owner changed what it asks for/);
  assert.match(r.k('brief', id, '--role', 'worker').out, /mode: amended/);
});

test('a verdict can hold a note for every criterion however many there are; strict_paths follow .gitignore', async () => {
  const r = repo();
  const items = Array.from({ length: 16 }, (_, i) => `Butir ${i + 1}`);
  const id = ticket(r, 'Enam belas butir', { items });
  r.k('start', id);
  const wt = work(r, id, 'x.txt', 'x\n', { checks: items.map((_, i) => i + 1) });
  r.kIn(wt, 'submit', id);
  const notes = items.flatMap((_, i) => ['--note', `${i + 1}: ok`]);
  assert.match(r.k('verdict', id, 'pass', ...notes).out, /PASSED/);
  const { globHit } = await import('../core/cmd-work.mjs');
  assert.ok(globHit('pay', 'src/pay/x.js') && globHit('/pay', 'pay/x') && globHit('pay/*', 'pay/a/b') && !globHit('/pay', 'src/pay/x'));
  assert.ok(globHit('*.sql', 'db/m.sql') && globHit('auth/', 'src/auth/login.txt') && !globHit('auth/', 'src/auth') && !globHit('*.sql', 'm.sqlite'));
});

test('the agent-sent hook binds the ticket the prompt is about, not the first number in it', () => {
  const r = repo();
  const a = ticket(r, 'Tiket A');
  const b = ticket(r, 'Tiket B');
  together(r, a, b);
  r.k('start', a);
  r.k('start', b);
  r.k('agent', a, 'worker', 'pekerja-a');
  sh(r.dir, K2, ['hook', 'agent-sent'], JSON.stringify({ cwd: r.dir, tool_name: 'Agent', tool_input: { subagent_type: 'kerjaan2:worker', prompt: `Lessons from ${a} apply. Ticket ${b}. Repo x. Run k2 brief ${b} --role worker.` }, tool_response: { content: 'agent id: palsu999', agentId: 'pekerja-b' } }));
  const next = r.k('next').out;
  assert.match(next, new RegExp(`WAIT   ${a} worker pekerja-a`));
  assert.match(next, new RegExp(`WAIT   ${b} worker pekerja-b`));
});

test('the role guard: the hook hands the caller\'s role to the command, and k2 refuses what is not that role\'s', () => {
  const r = repo();
  const id = ticket(r, 'Dijaga peran');
  r.k('start', id);
  const wt = work(r, id, 'x.txt', 'x\n');
  const guard = (payload) => sh(r.dir, path.join(path.dirname(K2), 'k2-guard'), [], JSON.stringify({ cwd: r.dir, hook_event_name: 'PreToolUse', tool_name: 'Bash', ...payload })).out;
  const out = JSON.parse(guard({ agent_id: 'a-1', agent_type: 'kerjaan2:worker', tool_input: { command: 'cd x && k2 land 1', description: 'd', timeout: 5000 } })).hookSpecificOutput;
  assert.equal(out.updatedInput.command, `export K2_ROLE=worker K2_AGENT=a-1 K2_BOARD=${boardMark(r.dir)} K2_HOME='${r.dir}'; cd x && k2 land 1`);
  assert.equal(out.updatedInput.timeout, 5000, 'the rest of the input is kept');
  assert.equal(out.permissionDecision, undefined, 'the hook approves nothing by itself');
  assert.equal(guard({ tool_input: { command: 'k2 land 1' } }).trim(), '', 'the main session is left alone');
  assert.equal(guard({ agent_id: 'a-2', agent_type: 'general-purpose', tool_input: { command: 'k2 status' } }).trim(), '', 'so is an agent that is not ours');
  assert.match(JSON.parse(guard({ agent_id: 'a-1', agent_type: 'kerjaan2:worker', tool_input: { command: 'export K2_ROLE=reviewer; ls' } })).hookSpecificOutput.updatedInput.command, /^export K2_ROLE=worker /, 'a command that names a role itself is prefixed all the same');
  const outside = JSON.parse(sh(os.tmpdir(), path.join(path.dirname(K2), 'k2-guard'), [], JSON.stringify({ cwd: os.tmpdir(), tool_name: 'Bash', agent_id: 'a-1', agent_type: 'kerjaan2:reviewer', tool_input: { command: 'ls' } })).out).hookSpecificOutput.updatedInput.command;
  assert.equal(outside, 'export K2_ROLE=reviewer K2_AGENT=a-1; ls', 'the role travels even when the call starts outside the repo');

  // What the wrapped command then meets: k2 itself, deciding on its real arguments.
  const as = (role, script) => spawnSync('sh', ['-c', `export K2_ROLE=${role} K2_AGENT=a-1; ${script}`], { cwd: r.dir, encoding: 'utf8', env: { ...cleanEnv(), K: K2, ID: id } });
  const refused = (role, script) => {
    const x = as(role, script);
    return x.status === 6 && /Nothing was changed/.test(x.stderr + x.stdout);
  };
  // every shell form the parser-based guard let through
  for (const script of ['"$K" land $ID', "'" + K2 + "' land $ID", 'bash -c "$K land $ID"', 'eval "$K accept $ID --why x"', 'X=$K; $X land $ID', '"$K" status >/dev/null & "$K" land $ID', '"$K" \\\n land $ID', '"$K" "land" $ID', 'node "$(dirname "$K")/../core/run.mjs" land $ID', '"$K" verdict $ID pass --note "1: ok"', '"$K" amend $ID --why x', '"$K" agent $ID reviewer palsu', '"$K" answer $ID Q1 ya --agrees', '"$K" hook agent-sent </dev/null', '"$K" manual $ID ok M1', '"$K" set $ID lane=light --force=1']) {
    assert.ok(refused('worker', script), `a worker must not get through with: ${script}`);
  }
  assert.ok(refused('worker', '"$K" followup $ID defect "Judul" "Masalah"') && refused('worker', '"$K" followup $ID "Saran"'), 'a worker reports what it found outside its ticket; it writes no follow-up');
  assert.equal(statusOf(r, id), 'in_progress', 'none of them changed anything');
  // text that merely mentions a command or a flag is nobody's business
  assert.equal(as('worker', '"$K" decide $ID "kita membuang flag --force; lihat k2 land | nanti"').status, 0);
  assert.equal(as('worker', '"$K" handoff $ID "Mandor menjalankan k2 land sesudahnya."').status, 0);
  assert.equal(as('worker', 'git -C "' + wt + '" commit -q --allow-empty -m "docs: kapan k2 land menolak"').status, 0);
  assert.equal(as('worker', '"$K" submit $ID').status, 0, 'a worker hands over');
  assert.ok(refused('worker', '"$K" check $ID 1 x') === false);
  // a reviewer judges and nothing else
  r.kIn(r.dir, 'agent', id, 'reviewer', 'a-1');
  assert.ok(refused('reviewer', '"$K" check $ID 1 x') && refused('reviewer', '"$K" submit $ID') && refused('reviewer', '"$K" followup $ID declined F1'));
  assert.equal(as('reviewer', '"$K" followup $ID "Jalur --force belum diuji"').status, 0);
  assert.equal(as('reviewer', '"$K" followup $ID defect "Galat tertelan" "Galat simpan tidak dilaporkan" --steps "1. Simpan ke folder tanpa izin tulis: tidak ada pesan galat."').status, 0, 'a reviewer files a defect; the board makes its ticket');
  assert.ok(refused('reviewer', '"$K" new "Tiket sendiri"'), 'the reviewer still makes no ticket itself');
  assert.equal(as('reviewer', '"$K" verdict $ID pass --note "1: ok; lihat k2 land"').status, 0);
  // a planner prepares and nothing else
  const other = ticket(r, 'Untuk planner');
  const asP = (script) => spawnSync('sh', ['-c', `export K2_ROLE=planner; ${script}`], { cwd: r.dir, encoding: 'utf8', env: { ...cleanEnv(), K: K2, ID: other, FLY: id } });
  for (const script of ['"$K" start $ID', '"$K" land $FLY', '"$K" set $ID lane=light --force', '"$K" move $ID cancel --why x', '"$K" move --why siap $ID done']) assert.equal(asP(script).status, 6, script);
  assert.equal(asP('"$K" set $ID lane=strict touches=src/').status, 0);
  assert.equal(asP('"$K" move --why "siap" $ID backlog').status, 0, 'options before the status do not confuse it');
  r.k('ask', id, '--blocking', 'Boleh? Saran: ya');
  assert.match(asP('"$K" answer $FLY Q1 ya --agrees').stderr, /is in flight/);
  const hooks = JSON.parse(fs.readFileSync(path.join(path.dirname(K2), '..', 'hooks', 'hooks.json'), 'utf8')).hooks;
  assert.equal(hooks.PreToolUse[0].matcher, 'Bash');
  assert.ok(!hooks.PreToolUse[0].hooks[0].if, 'it runs for every Bash call: an if rule would let quoted forms slip');
});

// Found in the nukitu repo, 2026-12-07: a reviewer ran a Python script
// through `k2 test`, which clears the role for the project's own tests; an
// old script beside it re-recorded seven of the owner's answers.
test('a process an agent started keeps its role, however its environment was emptied or rewritten', () => {
  const r = repo();
  const id = ticket(r, 'Sedang ditinjau');
  r.k('start', id);
  work(r, id, 'x.txt', 'x\n');
  const other = ticket(r, 'Sudah dijawab pemilik');
  r.k('ask', other, '--blocking', 'Boleh? Saran: ya');
  assert.equal(r.k('answer', other, 'Q1', 'ya').code, 0);
  const answers = () => (fs.readFileSync(path.join(r.dir, '.kerjaan2', 'log', `${other}.jsonl`), 'utf8').match(/"event":"answer"/g) || []).length;
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'k2-scratch-'));
  made.push(scratch);
  // (the script, like nukitu's, goes back to the repo first)
  // The shell the hook's prefix sits in, as Claude Code runs it: it stays
  // alive above whatever the command starts.
  const shell = (mark, script) => spawnSync('sh', ['-c', `${mark ? `export K2_ROLE=reviewer K2_AGENT=a-1 K2_BOARD=${mark} K2_HOME='${r.dir}'; ` : ''}${script}; exit $?`], { cwd: r.dir, encoding: 'utf8', env: { ...cleanEnv(), K: K2, ID: id, OTHER: other, SCRATCH: scratch, REPO: r.dir } });
  const child = "node -e \"const x=require('child_process').spawnSync(process.env.K,['answer',process.env.OTHER,'Q1','ya'],{env:{PATH:process.env.PATH,HOME:process.env.HOME},stdio:'inherit'});process.exit(x.status)\"";
  const paths = {
    'through k2 test, as in nukitu': '"$K" test $ID --dir "$SCRATCH" -- \'cd "$REPO" && "$K" answer $OTHER Q1 ya\'',
    'with the environment emptied': 'env -i PATH="$PATH" HOME="$HOME" "$K" answer $OTHER Q1 ya',
    'from a child process with an empty environment': child,
    'with the role replaced by one that may answer': 'K2_ROLE=planner K2_AGENT=x "$K" answer $OTHER Q1 ya',
    'under a forged prefix of its own': `sh -c 'export K2_ROLE=planner K2_AGENT=x K2_BOARD=${boardMark(r.dir)}; "$K" answer $OTHER Q1 ya; exit $?'`,
  };
  for (const [how, script] of Object.entries(paths)) {
    const x = shell(boardMark(r.dir), script);
    assert.match(x.stdout + x.stderr, /not the reviewer's to run\. Nothing was changed/, `refused ${how}`);
    assert.equal(answers(), 1, `nothing recorded ${how}`);
  }
  // A test suite's own throwaway board is not the agent's board.
  assert.equal(shell(boardMark(path.join(r.dir, 'elsewhere')), paths['with the environment emptied']).status, 0, 'a board the agent was not sent to stays free');
  assert.equal(answers(), 2);
  // The main session: no prefix above it, nothing refused.
  for (const script of [paths['through k2 test, as in nukitu'], child]) assert.equal(shell(null, script).status, 0, script);
  assert.equal(answers(), 4);
  assert.ok(!/"event":"answer"[^\n]*"by"/.test(fs.readFileSync(path.join(r.dir, '.kerjaan2', 'log', `${other}.jsonl`), 'utf8')), 'and nobody is named but the owner');
});

test('while a merge is being committed the ticket is not yet done: nothing that waits for it starts', async () => {
  const r = repo();
  const a = passLight(r, 'Fondasi yang sedang di-commit', 'base.txt', 'b\n');
  const d = ticket(r, 'Menunggu fondasi', { lane: 'light', extra: ['--blocked-by', a] });
  const hook = path.join(r.dir, '.git', 'hooks', 'pre-commit');
  fs.writeFileSync(hook, '#!/bin/sh\nsleep 3\nexit 1\n', { mode: 0o755 });
  const { spawn } = await import('node:child_process');
  const landing = spawn(K2, ['land', a], { cwd: r.dir, stdio: 'ignore' });
  await new Promise((res) => setTimeout(res, 1500));
  const mid = r.k('start', d);
  await new Promise((res) => landing.on('exit', res));
  assert.ok(!/STARTED/.test(mid.out), 'it waited for the board, and the commit failed');
  assert.match(mid.out, /waits for/);
  assert.equal(statusOf(r, d), 'todo');
  assert.equal(statusOf(r, a), 'review');
});

test('a void does not seal a criterion somebody deleted by hand; rewording Background trips nothing', () => {
  const r = repo();
  const id = ticket(r, 'Hapus lalu batalkan', { lane: 'light', items: ['Satu', 'Dua', 'Tiga'] });
  r.k('start', id);
  r.k('ask', id, '--blocking', 'Dua masih perlu? Saran: tidak');
  r.k('answer', id, 'Q1', 'Tidak', '--agrees');
  const file = r.k('show', id, '--path').out.trim();
  const orig = fs.readFileSync(file, 'utf8');
  fs.writeFileSync(file, orig.replace('## Background\n', '## Background\nSatu kalimat penjelas tambahan.\n\n').replace('## Request\n', '## Request\n\n'));
  assert.equal(r.k('void', id, '2', 'Q1').code, 0, 'Background and blank lines are not the contract');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('- [ ] Tiga\n', ''));
  assert.match(r.k('void', id, '1', 'Q1').out, /will not seal somebody's edit/);
});

// ----- found by the fourth round (the live session and 0.13.0) -----

test('taking the box off a criterion breaks the seal: it cannot quietly become prose', () => {
  const r = repo();
  const id = ticket(r, 'Kotak dibuang', { lane: 'light', items: ['Satu', 'Dua', 'Hal ketiga yang sulit'] });
  r.k('start', id);
  const wt = work(r, id, 'x.txt', 'x\n', { checks: [1, 2] });
  const file = r.k('show', id, '--path').out.trim();
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('- [ ] Hal ketiga yang sulit', '- Hal ketiga yang sulit'));
  assert.match(r.kIn(wt, 'submit', id).out, /edited after work started/);
});

test('inside a subagent k2 finds the board from any folder, and a test run does not inherit the agent\'s role', () => {
  const r = repo({ test: 'test -z "$K2_ROLE" && test -z "$K2_AGENT" && node check.js' });
  const id = ticket(r, 'Dari folder lain', { lane: 'light' });
  r.k('start', id);
  const wt = work(r, id, 'x.txt', 'x\n');
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'k2-copy-'));
  made.push(copy);
  const from = (env, ...a) => spawnSync(K2, a, { cwd: copy, encoding: 'utf8', env: { ...cleanEnv(), ...env } });
  assert.match(from({}, 'test', id, '--dir', copy, '--', 'echo', 'x').stderr, /not inside a git repository/);
  const inAgent = { K2_ROLE: 'reviewer', K2_AGENT: 'a-1', K2_HOME: r.dir };
  const ran = from(inAgent, 'test', id, '--dir', copy, '--', 'echo "peran=[$K2_ROLE]"');
  assert.equal(ran.status, 0, ran.stderr);
  assert.match(ran.stdout, /peran=\[\]/, 'the command under test does not see the role');
  const sub = spawnSync(K2, ['submit', id], { cwd: wt, encoding: 'utf8', env: { ...cleanEnv(), K2_ROLE: 'worker', K2_AGENT: 'a-9', K2_HOME: r.dir } });
  assert.match(sub.stdout, /SUBMITTED/, 'the project\'s own tests ran without a role');
  const trail = fs.readFileSync(path.join(r.dir, '.kerjaan2', 'log', `${id}.jsonl`), 'utf8');
  assert.match(trail, /"event":"submitted".*"by":"worker:a-9"/, 'the trail says which kind of agent made each step');
});

test('the inbox shows every step of a manual check, not only the first', () => {
  const r = repo();
  const id = ticket(r, 'Langkah lengkap', { lane: 'light', items: ['Baris baru tampil', '(owner) Enak dilihat'] });
  r.k('start', id);
  const wt = work(r, id, 'x.txt', 'x\n');
  r.k('manual', id, '2', '1. Buka berkas 2. Baca isinya 3. Harus terlihat: x');
  r.kIn(wt, 'submit', id);
  r.k('land', id);
  assert.match(r.k('inbox').out, /M1 \(item 2\) 1\. Buka berkas\n\s+2\. Baca isinya\n\s+3\. Harus terlihat: x/);
});

// A manual check unanswered a week after its ticket landed is closed as not
// checked (owner, 2026-12-08, ticket 261208140601): Q1 seven days, Q2 the
// old ones too.
test('a manual check unanswered 7 days after landing is closed as not checked, and can still be settled', () => {
  const r = repo();
  const landedDaysAgo = (id, days) => {
    const f = path.join(r.dir, '.kerjaan2', 'log', `${id}.jsonl`);
    const at = new Date(Date.now() - days * 86400000);
    const pad = (n) => String(n).padStart(2, '0');
    const t = `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())} ${pad(at.getHours())}:${pad(at.getMinutes())}:${pad(at.getSeconds())}`;
    fs.writeFileSync(f, fs.readFileSync(f, 'utf8').split('\n').map((l) => (l.includes('"event":"landed"') ? l.replace(/"t":"[^"]*"/, `"t":"${t}"`) : l)).join('\n'));
  };
  const landWithCheck = (title) => {
    const id = ticket(r, title, { lane: 'light', items: ['Baris baru tampil', '(owner) Enak dilihat'] });
    r.k('start', id);
    const wt = work(r, id, `${id}.txt`, 'x\n');
    r.k('manual', id, '2', '1. Buka berkas 2. Harus terlihat: x');
    assert.equal(r.kIn(wt, 'submit', id).code, 0);
    assert.equal(r.k('land', id).code, 0);
    return id;
  };
  const old = landWithCheck('Lama');
  const young = landWithCheck('Muda');
  landedDaysAgo(old, 8);
  landedDaysAgo(young, 6);
  const file = (id) => fs.readFileSync(r.k('show', id, '--path').out.trim(), 'utf8');
  // Before anything writes it, the old check already waits for nobody.
  assert.match(file(old), /M1 \[waiting\]/);
  const ls = r.k('ls', 'done').out;
  assert.doesNotMatch(ls.split('\n').find((l) => l.includes(old)), /manual/, ls);
  assert.match(ls.split('\n').find((l) => l.includes(young)), /✋1 manual/, ls);
  for (const cmd of ['inbox', 'status', 'next']) {
    const out = r.k(cmd).out;
    assert.doesNotMatch(out, new RegExp(old), `${cmd}:\n${out}`);
  }
  const inbox = r.k('inbox').out;
  assert.match(inbox, /manual check \(1\)/);
  assert.match(inbox, new RegExp(young));
  assert.match(r.k('status').out, /1 manual check/);
  // Written into the ticket, with its date; the item stays unticked.
  const text = file(old);
  assert.match(text, new RegExp(`M1 \\[unchecked\\] \\(item 2\\)[\\s\\S]*Not checked: no answer 7 days after the ticket landed; closed ${new Date().getFullYear()}-\\d\\d-\\d\\d`));
  assert.match(text, /- \[ \] \(owner\) Enak dilihat/);
  assert.match(file(young), /M1 \[waiting\]/);
  assert.match(fs.readFileSync(path.join(r.dir, '.kerjaan2', 'log', `${old}.jsonl`), 'utf8'), /"event":"manual-unchecked","key":"M1"/);
  r.k('inbox');
  assert.equal((file(old).match(/Not checked/g) || []).length, 1, 'closed once');
  // The owner may still answer it, with the same effect as before.
  assert.equal(r.k('manual', old, 'ok', 'M1').code, 0);
  assert.match(file(old), /M1 \[ok\]/);
  assert.match(file(old), /- \[x\] \(owner\) Enak dilihat/);
  const late = landWithCheck('Gagal belakangan');
  landedDaysAgo(late, 30);
  r.k('inbox');
  assert.match(r.k('manual', late, 'failed', 'M1').out, /F1 holds it/);
  assert.match(r.k('inbox').out, /follow-up \(1\)/);
});

test('a worker or reviewer writes only to the ticket it was sent for', () => {
  const r = repo();
  const mine = ticket(r, 'Tiket saya');
  const theirs = ticket(r, 'Tiket orang lain');
  together(r, mine, theirs);
  r.k('start', mine);
  r.k('start', theirs);
  r.k('agent', mine, 'worker', 'saya');
  r.k('agent', theirs, 'worker', 'dia');
  const as = (...a) => spawnSync(K2, a, { cwd: r.dir, encoding: 'utf8', env: { ...cleanEnv(), K2_ROLE: 'worker', K2_AGENT: 'saya', K2_HOME: r.dir } });
  assert.equal(as('decide', mine, 'keputusan sendiri').status, 0);
  const no = as('handoff', theirs, 'bukan tiket saya');
  assert.equal(no.status, 6);
  assert.match(no.stderr, /belongs to worker dia/);
  assert.equal(as('show', theirs).status, 0, 'reading another ticket is fine');
  assert.equal(as('learn', 'satu pelajaran').status, 0);
});

test('a command that has to wait for the board says so instead of hanging in silence', () => {
  const r = repo();
  const lock = path.join(r.dir, '.kerjaan2', '.state', 'board.lock');
  fs.mkdirSync(lock, { recursive: true });
  fs.writeFileSync(path.join(lock, 'pid'), String(process.pid));
  const out = spawnSync(K2, ['learn', 'menunggu'], { cwd: r.dir, encoding: 'utf8', env: cleanEnv(), timeout: 6000 });
  fs.rmSync(lock, { recursive: true, force: true });
  assert.match(out.stderr, /waiting for the board/);
});

// Owner, 2026-12-08 (ticket 261208174501): k2 init asks nothing, so the
// settings only the owner can choose are put to them by k2 next until answered.
const settingsAsk = /OWNER  settings\.yml: (.*) never put to the owner/;

test('a new board marks parallel_tests and strict_paths as not yet answered, and keeps the safe values meanwhile', () => {
  const r = repo();
  const file = path.join(r.dir, '.kerjaan2', 'settings.yml');
  const text = fs.readFileSync(file, 'utf8');
  assert.match(text, /Not yet: parallel_tests and strict_paths/);
  assert.match(text, /^answered: \[\]$/m);
  const next = r.k('next').out;
  assert.equal(next.match(settingsAsk)?.[1], 'parallel_tests and strict_paths were');
  assert.match(next, /isolated.*two worktrees run at the same time without sharing a port, a database or a file.*K2_SLOT.*Docker/);
  assert.match(next, /strict_paths \(now \[\]\): .*strict lane.*For example \[migrations\/, src\/auth\/\*\*, \*\.sql\]/);
  assert.match(next, /add parallel_tests, strict_paths to its `answered:` list/);
  assert.match(next, /IDLE/);
  // Meanwhile: test runs take turns, and no path is strict.
  const id = ticket(r, 'Baris baru');
  assert.equal(r.k('start', id).code, 0);
  assert.match(r.k('brief', id, '--role', 'worker').out, /Test runs take turns across worktrees/);
  assert.match(r.k('brief', '--role', 'planner').out, /strict_paths: \[\]/);
  const withWork = r.k('next').out;
  assert.match(withWork, /DISPATCH worker/);
  assert.match(withWork, settingsAsk, 'asked beside the work too, until answered');
  assert.doesNotMatch(sh(r.dir, K2, ['hook', 'session-start'], JSON.stringify({ cwd: r.dir })).out, /settings\.yml/, 'the session-start hook is as it was');
});

test('once settings.yml holds the answers, the question is gone; a part answered asks only the rest', () => {
  const r = repo();
  const file = path.join(r.dir, '.kerjaan2', 'settings.yml');
  const base = fs.readFileSync(file, 'utf8');
  fs.writeFileSync(file, base.replace(/^answered: \[\]$/m, 'answered: [parallel_tests]').replace(/^parallel_tests: false$/m, 'parallel_tests: true'));
  let next = r.k('next').out;
  assert.equal(next.match(settingsAsk)?.[1], 'strict_paths was');
  assert.ok(!/parallel_tests \(now/.test(next));
  fs.writeFileSync(file, base.replace(/^answered: \[\]$/m, 'answered:\n  - parallel_tests\n  - strict_paths').replace(/^strict_paths: \[\]$/m, 'strict_paths: [pay/**]'));
  next = r.k('next').out;
  assert.doesNotMatch(next, /OWNER/);
  assert.match(next, /^IDLE/);
});

test('a board made before the question existed is asked too, until its owner answers', () => {
  const r = repo();
  const file = path.join(r.dir, '.kerjaan2', 'settings.yml');
  // What k2 init wrote before: the same values, and no `answered:` at all.
  const old = fs.readFileSync(file, 'utf8').replace(/\n# Settings the owner has answered[\s\S]*$/, '\n');
  assert.doesNotMatch(old, /answered/);
  fs.writeFileSync(file, old);
  assert.equal(r.k('next').out.match(settingsAsk)?.[1], 'parallel_tests and strict_paths were');
  fs.writeFileSync(file, `${old}answered: [parallel_tests, strict_paths]\n`);
  assert.doesNotMatch(r.k('next').out, /OWNER/);
});

test('labels are gone from new tickets; an old ticket that has them still reads, and keeps them', () => {
  const r = repo();
  assert.match(r.k('new', 'Satu', '--labels', 'ui').out, /unknown option --labels/);
  const id = ticket(r, 'Baru');
  const file = r.k('show', id, '--path').out.trim();
  assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /^labels:/m);
  // A ticket written before: labels in its frontmatter.
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/^lane: standard$/m, 'lane: standard\nlabels: [ui, laporan]'));
  assert.equal(r.k('show', id).code, 0);
  assert.match(r.k('ls').out, new RegExp(id));
  assert.equal(r.k('set', id, 'priority=high').code, 0);
  assert.match(fs.readFileSync(file, 'utf8'), /^labels: \[ui, laporan\]$/m, 'what an old ticket holds is not thrown away');
  assert.match(r.k('set', id, 'labels=x').out, /"labels" is not a field that can be set/);
  assert.doesNotMatch(r.k('next').out, /FIX/);
});

// ----- model per role (ticket 261208104301) -----

const modelOf = (out, role) => out.match(new RegExp(`DISPATCH ${role} .*\\n.*subagent_type=kerjaan2:${role}( model=(\\S+))? run_in_background`))?.[2] ?? null;

test('a new board holds the per-role models, and next dispatches each role and lane with its own', () => {
  const r = repo();
  const text = fs.readFileSync(path.join(r.dir, '.kerjaan2', 'settings.yml'), 'utf8');
  for (const line of ['model_worker_light: sonnet', 'model_worker: sonnet', 'model_worker_strict: opus', 'model_reviewer: opus', 'model_planner: opus']) assert.match(text, new RegExp(`^${line}$`, 'm'));
  assert.doesNotMatch(r.k('next').out, /models \(now/, 'a new board is not asked');
  assert.match(r.k('brief', '--role', 'planner').out, /^# k2 brief/m);
  const seen = {};
  for (const lane of ['light', 'standard', 'strict']) {
    const id = ticket(r, `Tiket ${lane}`, { lane });
    alongside(r, id);
    r.k('start', id);
    seen[lane] = modelOf(r.k('next').out.split('\n').filter((l, i, a) => a.slice(0, i + 4).some((x) => x.includes(id))).join('\n'), 'worker');
    r.k('release', id, 'worker');
  }
  assert.deepEqual(seen, { light: 'sonnet', standard: 'sonnet', strict: 'opus' });
});

test('the reviewer is dispatched on the reviewer model, and a setting can go back to inherit', () => {
  const r = repo();
  const id = ticket(r, 'Ubah baris kedua');
  r.k('start', id);
  r.k('agent', id, 'worker', 'w1');
  const wt = work(r, id, 'app.txt', 'line one\nline 2\nline three\n');
  assert.match(r.kIn(wt, 'submit', id).out, /It is in review/);
  assert.equal(modelOf(r.k('next').out, 'reviewer'), 'opus');
  const file = path.join(r.dir, '.kerjaan2', 'settings.yml');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/^model_reviewer: opus$/m, 'model_reviewer: inherit'));
  assert.equal(modelOf(r.k('next').out, 'reviewer'), null, 'inherit prints no model');
});

test('a board that still says inherit is asked about models once, with the other questions, until answered', () => {
  const r = repo({ settings: { model_worker: 'inherit', model_reviewer: 'inherit', model_planner: 'inherit' } });
  const file = path.join(r.dir, '.kerjaan2', 'settings.yml');
  const next = r.k('next').out;
  assert.equal(next.match(settingsAsk)?.[1], 'parallel_tests, strict_paths and models were');
  assert.match(next, /models \(now .*worker: inherit.*reviewer: inherit.*planner: inherit\)/);
  assert.match(next, /add parallel_tests, strict_paths, models to its `answered:` list/);
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/^answered: \[\]$/m, 'answered: [parallel_tests, strict_paths]'));
  assert.equal(r.k('next').out.match(settingsAsk)?.[1], 'models was');
  // Answered by keeping inherit: not asked again.
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/^answered: .*$/m, 'answered: [parallel_tests, strict_paths, models]'));
  assert.doesNotMatch(r.k('next').out, /OWNER/);
  // A board from before model_worker_strict existed gets the new default for it.
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/^model_worker_strict:.*\n/m, ''));
  const id = ticket(r, 'Tiket strict', { lane: 'strict' });
  r.k('start', id);
  assert.equal(modelOf(r.k('next').out, 'worker'), 'opus');
});

test('the hook records the model an agent was sent with in the ticket log, for the audit', () => {
  const r = repo();
  const id = ticket(r, 'Dicatat modelnya');
  r.k('start', id);
  const sent = (payload) => sh(r.dir, K2, ['hook', 'agent-sent'], JSON.stringify({ cwd: r.dir, ...payload }));
  const events = () => fs.readFileSync(path.join(r.dir, '.kerjaan2', 'log', `${id}.jsonl`), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((e) => e.event === 'agent');
  sent({ tool_name: 'Agent', tool_input: { subagent_type: 'kerjaan2:worker', model: 'sonnet', prompt: `Ticket ${id}.` }, tool_response: { agentId: 'pekerja1' } });
  assert.deepEqual(events().map((e) => [e.role, e.agent, e.model]), [['worker', 'pekerja1', 'sonnet']]);
  r.k('release', id, 'worker');
  sent({ tool_name: 'Agent', tool_input: { subagent_type: 'kerjaan2:worker', prompt: `Ticket ${id}.` }, tool_response: { agentId: 'pekerja2' } });
  assert.equal(events().at(-1).model, 'inherit', 'no model given: the session\'s, written as inherit');
  r.k('agent', id, 'reviewer', 'rv1');
  assert.equal(events().at(-1).model, undefined, 'k2 agent by hand records none');
});

test('the reviewer role: a test that passed at submit is not run again nor proof; strict still breaks code and runs the test', () => {
  const root = path.join(path.dirname(K2), '..');
  const text = fs.readFileSync(path.join(root, 'roles', 'reviewer.md'), 'utf8');
  const block = (tag) => text.split(`\n@@ ${tag}\n`)[1].split('\n@@ ')[0];
  const std = block('lane:standard').replace(/\s+/g, ' ');
  assert.match(std, /already passed at `k2 submit` on this same content is not run again and is not proof/);
  assert.match(std, /the brief says when none did: then run it/);
  assert.match(std, /Break the code and run the test only when a test is a criterion's one proof/);
  assert.ok(!std.includes('a test by name'));
  const strict = block('lane:strict').replace(/\s+/g, ' ');
  assert.match(strict, /break the code behind the one or two criteria that matter most/);
  assert.match(strict, /run the tests that guard it/);
});

// ----- 261113211002: a scratch board of the agent's own -----

// The shell Claude Code runs an agent's command in, with the hook's prefix:
// the agent was sent to `own`, and its command runs from `cwd`.
const agentShell = (role, own, { home = own, mark = boardMark(own) } = {}) => (cwd, script) => {
  const x = spawnSync('sh', ['-c', `export K2_ROLE=${role} K2_AGENT=a-1 K2_BOARD=${mark}${home ? ` K2_HOME='${home}'` : ''}; cd '${cwd}' && ${script}; exit $?`], { encoding: 'utf8', env: { ...cleanEnv(), K: K2, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' } });
  return { code: x.status, out: (x.stdout || '') + (x.stderr || '') };
};

function bareRepo(parent) {
  const dir = parent || fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'k2-try-')));
  if (!parent) made.push(dir);
  fs.mkdirSync(dir, { recursive: true });
  sh(dir, 'git', ['init', '-q', '-b', 'main']);
  fs.writeFileSync(path.join(dir, 'check.js'), 'process.exit(0)\n');
  sh(dir, 'git', ['add', '-A']);
  sh(dir, 'git', ['commit', '-qm', 'init']);
  return dir;
}

for (const role of ['worker', 'reviewer']) {
  test(`a ${role} makes and drives a scratch board in the temporary folder, and the board it was sent to stays guarded`, () => {
    const r = repo();
    const real = ticket(r, 'Tiket papan sebenarnya');
    const as = agentShell(role, r.dir);
    const s = bareRepo();
    const k = (...a) => as(s, `"$K" ${a.map((x) => `'${x}'`).join(' ')}`);
    assert.equal(k('init', '--language', 'Bahasa Indonesia', '--test', 'node check.js').code, 0, 'init');
    const file = k('new', 'Coba-coba', '--type', 'task', '--status', 'todo').out.split('\n')[0];
    assert.ok(fs.existsSync(file), 'new');
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('## Request\n', '## Request\nSatu baris.\n').replace('## Done when\n', '## Done when\n- [ ] Baris ada\n'));
    const id = path.basename(file).slice(0, 12);
    assert.equal(k('start', id).code, 0, 'start');
    const wt = path.join(s, '.worktrees', fs.readdirSync(path.join(s, '.worktrees'))[0]);
    fs.writeFileSync(path.join(wt, 'baru.txt'), 'x\n');
    sh(wt, 'git', ['add', '-A']);
    sh(wt, 'git', ['commit', '-qm', 'baru']);
    k('check', id, '1', 'terlihat');
    k('handoff', id, 'Satu berkas baru.');
    assert.equal(as(wt, `"$K" submit ${id}`).code, 0, 'submit');
    k('agent', id, 'reviewer', 'rv');
    { const v = k('verdict', id, 'pass', '--note', '1: berkas terlihat'); assert.equal(v.code, 0, v.out); }
    assert.match(k('land', id).out, /LANDED|landed/i, 'land');
    assert.ok(fs.existsSync(path.join(s, 'baru.txt')));
    // The board it was sent to, from the same shell: refused as before.
    for (const [cmd, ...a] of [['new', 'Jangan'], ['start', real], ['land', real], ['init']]) {
      const x = as(r.dir, `"$K" ${cmd} ${a.map((v) => `'${v}'`).join(' ')}`);
      assert.equal(x.code, 6, `${cmd} on the real board`);
      assert.match(x.out, new RegExp(`not the ${role}'s to run`));
    }
    assert.equal(statusOf(r, real), 'todo');
  });
}

test('only a board in the system temporary folder that is not the agent\'s own counts as scratch', async () => {
  const r = repo();
  const id = ticket(r, 'Papan yang sedang dikerjakan');
  const newRefused = (as, cwd, how, cmd = 'new Jangan') => {
    const x = as(cwd, `"$K" ${cmd}`);
    assert.equal(x.code, 6, how);
    assert.match(x.out, /not the \w+'s to run/, how);
  };
  // The board it was sent to, its worktree, and a K2_HOME that lies about it.
  newRefused(agentShell('worker', r.dir), r.dir, 'its own board');
  r.k('start', id);
  newRefused(agentShell('worker', r.dir), wtOf(r, id), 'its own board, from the worktree');
  const elsewhere = bareRepo();
  newRefused(agentShell('worker', r.dir, { home: elsewhere }), r.dir, 'its own board, with K2_HOME pointing elsewhere');
  // Whose agent this is cannot be told: guarded.
  const s = bareRepo();
  sh(s, K2, ['init', '--test', 'node check.js']);
  newRefused(agentShell('worker', r.dir, { home: null }), s, 'no K2_HOME');
  // A repo inside the agent's own, or one holding it.
  const nested = bareRepo(path.join(r.dir, 'sub'));
  sh(nested, K2, ['init', '--test', 'node check.js']);
  newRefused(agentShell('worker', r.dir), nested, 'a board inside its own');
  fs.mkdirSync(path.join(s, 'inner'));
  newRefused(agentShell('worker', path.join(s, 'inner')), s, 'a board holding its own');
  // The planner is not given a scratch board.
  newRefused(agentShell('planner', r.dir), s, 'the planner', 'init');
  assert.equal(agentShell('reviewer', r.dir)(s, '"$K" new Boleh').code, 0, 'the same board is free to a reviewer sent elsewhere');
  // Outside the temporary folder (a real board anywhere on the machine),
  // the folder itself, a link out of it, and a forged $TMPDIR.
  const { isScratch } = await import('../core/roles.mjs');
  const source = path.dirname(path.dirname(K2));
  assert.equal(isScratch(source, [r.dir]), false, 'a folder outside the temporary folder');
  assert.equal(isScratch('/tmp', [r.dir]), false, 'the temporary folder itself');
  assert.equal(isScratch(os.tmpdir(), [r.dir]), false, 'the user temporary folder itself');
  const link = path.join(s, 'tautan');
  fs.symlinkSync(source, link);
  assert.equal(isScratch(link, [r.dir]), false, 'a link that leads out of it');
  assert.equal(isScratch(s, [r.dir]), true, 'a scratch board');
  const forged = spawnSync(process.execPath, ['--input-type=module', '-e', `import { isScratch } from ${JSON.stringify(path.join(source, 'core', 'roles.mjs'))}; process.stdout.write(String(isScratch(${JSON.stringify(source)}, [${JSON.stringify(r.dir)}])))`], { encoding: 'utf8', env: { ...cleanEnv(), TMPDIR: path.dirname(source) } });
  assert.equal(forged.stdout, 'false', 'a $TMPDIR set by the command');
});

// The viewer starts itself (ticket 261208180001): one per machine, found by its port.
const freePort = () => new Promise((r) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
const listeners = (port) => spawnSync('lsof', ['-nP', `-iTCP:${port}`, '-sTCP:LISTEN', '-t'], { encoding: 'utf8' }).stdout.split('\n').filter(Boolean);
const sessionStart = (r, port) => new Promise((resolve) => {
  const c = spawn(K2, ['hook', 'session-start'], { cwd: r.dir, env: { ...cleanEnv(), K2_VIEWER_PORT: String(port) } });
  let out = '';
  c.stdout.on('data', (d) => { out += d; });
  c.stdin.end(JSON.stringify({ cwd: r.dir }));
  c.on('close', () => resolve(out ? JSON.parse(out).hookSpecificOutput.additionalContext : ''));
});

test('a session on a board starts the viewer once; later sessions are told where it is, or that it does not show their board', async () => {
  const port = await freePort();
  const r = repo();
  let pids = [];
  try {
    const t0 = Date.now();
    const first = await sessionStart(r, port);
    assert.ok(Date.now() - t0 < 6000, 'the session is not held up');
    assert.match(first, new RegExp(`viewer started in the background at http://127\\.0\\.0\\.1:${port}/ \\(read-only; this board`));
    pids = listeners(port);
    assert.equal(pids.length, 1);
    // The same server `k2 view` is: read-only, on 127.0.0.1, the boards beside this repo.
    const lsof = spawnSync('lsof', ['-nP', `-iTCP:${port}`, '-sTCP:LISTEN'], { encoding: 'utf8' }).stdout;
    assert.match(lsof, new RegExp(`127\\.0\\.0\\.1:${port} \\(LISTEN\\)`));
    const api = await (await fetch(`http://127.0.0.1:${port}/api/viewer`)).json();
    assert.equal(api.root, fs.realpathSync(os.tmpdir()));
    assert.ok(api.boards.includes(path.basename(r.dir)));
    assert.equal(api.depth, 1);
    assert.equal((await fetch(`http://127.0.0.1:${port}/api/projects`, { method: 'POST' })).status, 405);
    // A second session, on this board or a neighbour, starts nothing.
    const again = await sessionStart(r, port);
    assert.match(again, new RegExp(`viewer already running at http://127\\.0\\.0\\.1:${port}/ \\(read-only; this board`));
    const neighbour = repo();
    assert.match(await sessionStart(neighbour, port), /already running .*this board/);
    // A board the viewer does not show is told so, and how to start its own.
    const far = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'k2-far-')));
    made.push(far);
    const deep = repo({ parent: far });
    const told = await sessionStart(deep, port);
    assert.match(told, new RegExp(`already running at http://127\\.0\\.0\\.1:${port}/, but it shows the boards under .*, not this one\\..*k2 view --port <another port>`));
    assert.deepEqual(listeners(port), pids, 'still one viewer, the first');
    // The hook's news of the board comes with it.
    const id = ticket(r, 'Sedang jalan');
    r.k('start', id);
    const both = await sessionStart(r, port);
    assert.match(both, /work is in flight/);
    assert.match(both, /viewer already running/);
  } finally {
    for (const p of listeners(port)) process.kill(Number(p));
  }
});

test('sessions opened at the same moment start one viewer between them', async () => {
  const port = await freePort();
  const a = repo();
  const b = repo();
  try {
    const said = await Promise.all([sessionStart(a, port), sessionStart(b, port), sessionStart(a, port)]);
    for (const s of said) assert.match(s, new RegExp(`viewer (started in the background|already running) at http://127\\.0\\.0\\.1:${port}/ \\(read-only; this board`));
    assert.equal(said.filter((s) => /started in the background/.test(s)).length, 1, said.join('\n'));
    assert.equal(listeners(port).length, 1);
  } finally {
    for (const p of listeners(port)) process.kill(Number(p));
  }
});

test('a port another program holds does not fail or hold up the session: it says how to start a viewer by hand', async () => {
  const r = repo();
  const t0 = Date.now();
  const said = await sessionStart(r, OTHER_PORT);
  assert.ok(Date.now() - t0 < 4000);
  assert.match(said, new RegExp(`port ${OTHER_PORT} is used by another program, so no viewer was started\\. To start one by hand, run \`.*k2 view --port <another port>\``));
  // Nothing in flight on the board: the viewer's line is the whole note.
  assert.doesNotMatch(said, /in flight/);
});

test('a backlog idea may be only a title and a Background: the board reads it, k2 new does not ask for the rest, and todo refuses it', () => {
  const r = repo();
  const made1 = r.k('new', 'Ide mentah');
  assert.equal(made1.code, 0, made1.out);
  assert.doesNotMatch(made1.out, /Fill in Background, Request and Done when/);
  assert.match(made1.out, /Background/);
  const id = path.basename(made1.out.split('\n')[0]).slice(0, 12);
  const next = r.k('next');
  assert.doesNotMatch(next.out, /cannot read|FIX/, next.out);
  const status = r.k('status');
  assert.doesNotMatch(status.out, /cannot read|!!/, status.out);
  const mv = r.k('move', id, 'todo');
  assert.notEqual(mv.code, 0);
  assert.match(mv.out, /Request is empty/);
  assert.match(mv.out, /Done when has no item/);
  assert.match(r.k('quick', 'Kecil').out, /Request and Done when/);
});

// Owner, 2026-12-08 (ticket 261208162001, Q1 A): lessons are kept by relevance
// through an audit apart from the work, never dropped for their age; IDLE
// offers the audit while they run past 400 words, a trigger, not a cutter.
test('k2 learn keeps every lesson: the 61st drops nothing', () => {
  const r = repo();
  for (let i = 1; i <= 61; i++) r.k('learn', `pelajaran nomor ${i}`);
  const lines = fs.readFileSync(path.join(r.dir, '.kerjaan2', 'lessons.md'), 'utf8').split('\n').filter((l) => l.startsWith('- '));
  assert.equal(lines.length, 61);
  assert.equal(lines[0], '- pelajaran nomor 1');
  assert.ok(!/keeps the last/.test(fs.readFileSync(path.join(r.dir, '.kerjaan2', 'lessons.md'), 'utf8')));
});

test('IDLE offers a lessons audit with the word count once the lessons pass 400 words, on both ways to IDLE', () => {
  const offer = /^ {7}Lessons: (\d+) words .*audit/m;
  const r = repo();
  // 20 lessons of 20 words each, as printed ("- " and 19 words): exactly 400, no offer
  for (let i = 1; i <= 20; i++) r.k('learn', `pelajaran ${i} ${'kata '.repeat(17).trim()}`);
  let next = r.k('next').out;
  assert.match(next, /^IDLE   nothing to dispatch/m);
  assert.ok(!offer.test(next), next);
  r.k('learn', 'satu lagi');
  next = r.k('next').out;
  assert.equal(next.match(offer)?.[1], '403', next);
  assert.ok(next.indexOf('IDLE') < next.search(offer), 'the offer belongs to IDLE');
  // the other IDLE: only the owner's answers are left
  const id = ticket(r, 'Ditahan', { lane: 'light' });
  r.k('start', id);
  r.k('ask', id, '--blocking', 'Boleh? Saran: ya');
  r.kIn(work(r, id, 'h.txt', 'x\n'), 'submit', id);
  next = r.k('next').out;
  assert.match(next, /IDLE   no agent has anything to do/);
  assert.equal(next.match(offer)?.[1], '403', next);
  // while agents still have work, no offer
  const busy = ticket(r, 'Sibuk', { lane: 'light' });
  next = r.k('next').out;
  assert.match(next, new RegExp(`START  ${busy}`));
  assert.ok(!offer.test(next), next);
});
