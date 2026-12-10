// Commands that write a ticket's record: questions, assumptions, decisions,
// manual checks, the handoff, follow-ups, and the project's lessons.
import fs from 'node:fs';
import path from 'node:path';
import { die, now, parseArgs, today } from './util.mjs';
import * as B from './board.mjs';
import * as T from './ticket.mjs';

const K = () => B.k2Name();

function edit(ref, fn) {
  const board = B.openBoard();
  return B.withLock(board, 'board', () => {
    const t = B.load(B.findTicket(board, ref));
    const said = fn(t, board);
    B.save(t);
    if (said) console.log(said);
  });
}

const who = (opt) => opt.by || 'owner';

const openBlocking = (t) => t.record.questions.filter((q) => q.status === 'blocking');
const HOLD = (keys) => `waits for the owner's answer to ${keys.join(', ')}`;

export function ask(argv) {
  const { pos, opt } = parseArgs(argv, ['blocking']);
  edit(pos[0], (t, board) => {
    const e = T.addKeyed(t.record, 'questions', opt.blocking ? 'blocking' : 'open', pos.slice(1).join(' '));
    B.log(board, t.id, 'question', { key: e.key, blocking: !!opt.blocking });
    if (!opt.blocking) return `${t.id} ${e.key} recorded. It does not hold the work up: carry on.`;
    if (['in_progress', 'review'].includes(t.status)) {
      return `${t.id} ${e.key} recorded for the owner. Do not stop: build the option you recommended, and submit as usual. The ticket will be reviewed, then held before it merges until the owner has answered.`;
    }
    return `${t.id} ${e.key} recorded: the ticket cannot enter todo until the owner has answered.`;
  });
}

export function answer(argv) {
  const { pos, opt } = parseArgs(argv, ['agrees', 'differs']);
  edit(pos[0], (t, board) => {
    const q = T.findKeyed(t.record, 'questions', pos[1]);
    const a = T.makeEntry(pos.slice(2).join(' '));
    // The owner changed their mind: the old answer is struck, never left
    // looking as valid as the new one to a worker reading the ticket.
    const changed = q.status === 'answered';
    const wasBlocking = q.status === 'blocking' || (changed && B.readLog(board, t.id).some((e) => e.event === 'question' && e.key === q.key && e.blocking));
    const flying = ['in_progress', 'review'].includes(t.status);
    if (flying && process.env.K2_ROLE === 'planner') die(`${t.id} is in flight: an answer there decides whether work that is already built merges, and that goes through the foreman.`);
    // The worker went ahead with its recommendation: was the owner's answer that one?
    if (wasBlocking && flying && !opt.agrees && !opt.differs) {
      die(changed
        ? `${t.id} ${q.key} is already answered and its work is built on that answer. Say which the new answer is: --agrees (what is built still fits it; nothing moves) or --differs (it goes back to its worker).`
        : `${t.id} was built on the option the worker recommended for ${q.key}. Say which it is: --agrees (the owner chose that option; the ticket goes on to merge) or --differs (the owner chose otherwise; it goes back to its worker).`);
    }
    if (changed) q.sub = q.sub.map((l) => (l.startsWith('→ ') ? `~~${l}~~ changed below` : l));
    q.status = 'answered';
    q.sub.push(`→ ${changed ? 'changed: ' : ''}${[a.text, ...a.sub].join(' ')} (${who(opt)}, ${today()})`);
    B.log(board, t.id, 'answer', { key: q.key, agrees: opt.agrees ? true : opt.differs ? false : undefined, changed: changed || undefined });
    const done = changed ? `${t.id} ${q.key} answer changed; the old one is struck.${t.status === 'done' ? ' The ticket already landed: what the change asks for needs a new ticket.' : ''}` : `${t.id} ${q.key} answered.`;
    if (!wasBlocking || !flying) return done;
    const st = B.getState(board, t.id);
    if (opt.differs) {
      if (t.status === 'review') B.moveFile(board, t, 'in_progress');
      B.setState(board, t.id, { mode: 'answered', answers: (st.answers || 0) + 1, passed: false, passedAt: null, needs: null, held: null });
      return `${t.id} ${q.key} ${changed ? 'changed its answer to one that differs' : 'answered differently'} from what was built: it is in in_progress again. Run \`${K()} next\` to resume its worker.`;
    }
    const left = openBlocking(t).map((x) => x.key);
    if (st.passed && !left.length) {
      B.setState(board, t.id, { held: null, passedAt: Date.now() });
      return `${t.id} ${q.key} answered as built: it joins the merge queue. Run \`${K()} next\`.`;
    }
    if (st.passed) B.setState(board, t.id, { held: HOLD(left) });
    return `${t.id} ${q.key} answered as built.${left.length ? ` Still open: ${left.join(', ')}.` : ''}`;
  });
}

// A ticket that passed with a question still open for the owner is held
// before it merges; nothing that cannot be undone reaches main unanswered.
export function holdReason(t) {
  const keys = openBlocking(t).map((q) => q.key);
  return keys.length ? HOLD(keys) : null;
}

// No assumption waits for the owner. A business one (what users see or go
// through, money, the rules of the service) is told to them when its ticket
// lands; a technical one is read by the reviewer alone.
export function assume(argv) {
  const { pos, opt } = parseArgs(argv, ['business', 'technical']);
  if (!opt.business === !opt.technical) die('mark the assumption --business (what users see or go through, money, the rules of the service: the owner hears of it when the ticket lands) or --technical (how it is built: only the reviewer reads it)');
  if (!opt.why) die('an assumption needs --why "<why this reading>" (and --undo "<what to change if it is wrong>")');
  edit(pos[0], (t, board) => {
    const sub = [`Why: ${opt.why}`];
    if (opt.undo) sub.push(`If wrong: ${opt.undo}`);
    const kind = opt.business ? 'business' : 'technical';
    const e = T.addKeyed(t.record, 'assumptions', kind, pos.slice(1).join(' '), sub);
    B.log(board, t.id, 'assumption', { key: e.key, kind });
    return `${t.id} ${e.key} recorded. Carry on as assumed.`;
  });
}

// The owner overturns any assumption, at any time; confirming one is gone
// (owner, 2026-12-08, Q2 of ticket 261208135601).
export function overturn(argv) {
  const { pos, opt } = parseArgs(argv);
  edit(pos[0], (t, board) => {
    const keys = pos[1] === 'all' ? t.record.assumptions.filter((a) => a.status !== 'overturned').map((a) => a.key) : pos.slice(1);
    if (!keys.length) die('which assumption? give A1, A2 ... or "all"');
    let tail = '';
    for (const k of keys) {
      const a = T.findKeyed(t.record, 'assumptions', k);
      if (a.status === 'overturned') die(`${t.id} ${a.key} is already overturned`);
      a.status = 'overturned';
      a.sub.push(`Overturned by ${who(opt)}, ${today()}${opt.note ? `: ${opt.note}` : ''}`);
      B.log(board, t.id, 'assumption-overturned', { key: a.key });
      const f = T.addKeyed(t.record, 'followups', 'open', `Overturned ${a.key}: ${a.text}${opt.note ? ` — the owner: ${opt.note}` : ''}`.slice(0, 600));
      tail += ` ${f.key} holds it until it is ticketed or declined.`;
    }
    tail += ` Create the ticket: \`${K()} new "<title>" --related ${t.id}\`, then \`${K()} followup ${t.id} ticketed <F>\`.`;
    return `${t.id}: ${keys.join(', ')} overturned.${tail}`;
  });
}

export function decide(argv) {
  const { pos } = parseArgs(argv);
  edit(pos[0], (t) => {
    t.record.decisions.push(T.makeEntry(pos.slice(1).join(' ')));
    return `${t.id}: decision recorded.`;
  });
}

export function check(argv) {
  const { pos } = parseArgs(argv);
  edit(pos[0], (t, board) => {
    const n = Number(pos[1]);
    const c = T.criteria(t.contract).find((x) => x.n === n);
    if (!c) die(`Done when has no item ${pos[1]}`);
    if (c.void) die(`item ${n} is void; there is nothing to tick`);
    if (c.owner) die(`item ${n} is the owner's to check. Write its steps instead: ${K()} manual ${t.id} ${n} "<steps, and what they should see>"`);
    const evidence = pos.slice(2).join(' ').trim();
    if (!evidence) die('say what you ran and what you saw: check <id> <n> "<evidence>"');
    if (evidence.length > 400) die('evidence is one or two lines: what you ran and what you saw');
    t.contract = T.setCriterion(t.contract, n, true);
    B.log(board, t.id, 'check', { n, evidence });
    return `${t.id}: item ${n} ticked.`;
  });
}

// Named `void_` because void is a reserved word.
export function void_(argv) {
  const { pos } = parseArgs(argv);
  edit(pos[0], (t, board) => {
    const n = Number(pos[1]);
    const reason = pos.slice(2).join(' ').replace(/\s+/g, ' ').trim();
    if (!reason) die('void <id> <n> "<the decision that made it pointless: Q2, or the owner\'s words and date>"');
    if (reason.length > 200) die('the reason is one line');
    if (B.contractMoved(board, t)) die(`${t.id}: what it asks for was edited by hand after work started. A void seals the contract again, and it will not seal somebody's edit: restore the wording first, or the owner confirms the change through the foreman (\`${K()} amend\`).`);
    const keys = reason.match(/\bQ\d+\b/g) || [];
    const answered = keys.filter((k) => t.record.questions.some((q) => q.key === k && q.status === 'answered'));
    if (!answered.length) die(`a criterion is voided only by a decision of the owner that is on record: name the answered question (Q<n>) that made it pointless. ${keys.length ? `${keys.join(', ')} is not an answered question of this ticket.` : 'No question is named.'} No such answer yet? Ask it: ${K()} ask ${t.id} --blocking "<question>"`);
    t.contract = T.voidCriterion(t.contract, n, reason);
    let raised = '';
    if (t.fm.lane === 'light') {
      t.fm.lane = 'standard';
      t.record.decisions.push(T.makeEntry(`${today()} lane raised to standard by k2: item ${n} was voided, and a reviewer checks that`));
      raised = ' The lane is now standard: a reviewer checks the void.';
    }
    B.log(board, t.id, 'void', { n, reason, contract: B.contractPrint(t.contract) });
    return `${t.id}: item ${n} struck as void.${raised}`;
  });
}

export function uncheck(argv) {
  const { pos } = parseArgs(argv);
  edit(pos[0], (t, board) => {
    t.contract = T.setCriterion(t.contract, Number(pos[1]), false);
    B.log(board, t.id, 'uncheck', { n: Number(pos[1]) });
    return `${t.id}: item ${pos[1]} unticked.`;
  });
}

export function manual(argv) {
  const { pos, opt } = parseArgs(argv);
  const verb = pos[1];
  // Steps typed on one line are still steps: one per line in the ticket.
  const steps = (text) => (text.includes('\n') ? text : text.replace(/\s+(?=(?:[2-9]|[1-9]\d)[.)]\s)/g, '\n'));
  if (verb === 'ok' || verb === 'failed') {
    return edit(pos[0], (t, board) => {
      const m = T.findKeyed(t.record, 'manual', pos[2]);
      m.status = verb;
      m.sub.push(`${verb === 'ok' ? 'Checked' : 'Failed'} by ${who(opt)}, ${today()}${opt.note ? `: ${opt.note}` : ''}`);
      const n = Number(m.text.match(/^\(item (\d+)\)/)?.[1]);
      if (n && verb === 'ok') t.contract = T.setCriterion(t.contract, n, true);
      B.log(board, t.id, 'manual-' + verb, { key: m.key });
      if (verb !== 'failed') return `${t.id} ${m.key}: ${verb}.`;
      const f = T.addKeyed(t.record, 'followups', 'open', `Manual check ${m.key} failed: ${m.text}${opt.note ? ` — the owner: ${opt.note}` : ''}`.slice(0, 600));
      return `${t.id} ${m.key}: failed. ${f.key} holds it until it is ticketed or declined: \`${K()} new "<title>" --type bug --related ${t.id}\`, then \`${K()} followup ${t.id} ticketed ${f.key}\`.`;
    });
  }
  edit(pos[0], (t, board) => {
    const n = Number(verb);
    const c = T.criteria(t.contract).find((x) => x.n === n);
    if (!c) die(`usage: manual <id> <item number> "<steps>"  |  manual <id> ok|failed <M1>`);
    const old = t.record.manual.find((m) => m.text.startsWith(`(item ${n})`));
    const e = T.makeEntry(steps(pos.slice(2).join(' ')), 1800);
    if (old) {
      old.text = `(item ${n}) ${e.text}`;
      old.sub = e.sub;
      old.status = 'waiting';
      return `${t.id} ${old.key} rewritten.`;
    }
    const m = T.addKeyed(t.record, 'manual', 'waiting', `(item ${n}) ${steps(pos.slice(2).join(' '))}`, [], 1800);
    B.log(board, t.id, 'manual', { key: m.key, n });
    return `${t.id} ${m.key} recorded for item ${n}: the owner checks it by hand; it does not hold the ticket.`;
  });
}

export function handoff(argv) {
  const { pos } = parseArgs(argv);
  // Read before the board is locked: an open stdin must not hold everybody up.
  const text = pos.slice(1).join(' ').trim() || (process.stdin.isTTY ? '' : fs.readFileSync(0, 'utf8').trim());
  edit(pos[0], (t) => {
    const words = text.split(/\s+/).filter(Boolean).length;
    if (!words) die('the handoff is empty');
    if (words > 180) die(`the handoff is ${words} words; keep it to about 150: what changed, why, what must not break.`);
    if (/^\s*(#|<!--)/m.test(text)) die('the handoff is plain sentences: no line may begin with # or <!--, which would cut it short and read as another section of the ticket');
    t.record.handoff = text;
    return `${t.id}: handoff written (${words} words).`;
  });
}

export function followup(argv) {
  const { pos, opt } = parseArgs(argv);
  const verb = pos[1];
  if (verb === 'ticketed' || verb === 'declined') {
    return edit(pos[0], (t) => {
      const f = T.findKeyed(t.record, 'followups', pos[2]);
      f.status = verb;
      if (opt.as) f.sub.push(`→ ${opt.as}`);
      return `${t.id} ${f.key}: ${verb}.`;
    });
  }
  if (verb === 'defect') return defect(pos, opt);
  edit(pos[0], (t) => {
    const f = T.addKeyed(t.record, 'followups', 'open', pos.slice(1).join(' '));
    return `${t.id} ${f.key} recorded as a suggested follow-up.`;
  });
}

// The sentence that tells where a ticket born from a defect came from, in the
// board's language (ticket prose follows it).
const originLine = (language, key, id) => (/indones/i.test(language || '')
  ? `Lahir dari tindak lanjut ${key} tiket ${id}.`
  : `Born from follow-up ${key} of ticket ${id}.`);

const DEFECT_USAGE = 'followup <id> defect "<title>" "<the problem, enough to write the ticket without opening the code>" --steps "<numbered steps, one per line: 1. ..., 2. ..., the last ending in what happens>"';

// The finder's steps to reproduce a defect, checked as the ticket's
// How to reproduce: numbered from 1, one per line, none skipped. Only the
// finder knows them, and only now (ticket 261210114701). A shell's
// "1. A\n2. B" passes a backslash and an n: one or more of them before a
// digit, or at the end, are the line breaks the finder meant, read exactly as
// real ones (so "2.B." is refused as it would be); elsewhere they are their
// text (261210123801).
function reproSteps(steps) {
  const lines = String(steps || '').replace(/\s*(?:\\n\s*)+(?=\d|$)/g, '\n').split('\n').map((l) => l.trim()).filter(Boolean);
  if (!lines.length) die(`a defect needs the steps to reproduce it, from whoever found it: numbered, one per line, ending in what happens. Add them: ${DEFECT_USAGE}`);
  lines.forEach((l, i) => {
    const m = l.match(/^(\d+)\.\s+\S/);
    if (!m) die(`--steps holds numbered steps, one per line, starting at 1. ("1. Open the invoice", a real line break, then "2. ..."), the last ending in what happens; this line is not one: ${l.slice(0, 80)}`);
    if (Number(m[1]) !== i + 1) die(`--steps: step ${i + 1} is missing; number the steps 1, 2, 3 in order, one per line`);
  });
  if (lines.join(' ').length > 1800) die(`--steps is too long (${lines.join(' ').length} characters; the limit is 1800). The ticket holds the steps, never a log.`);
  return lines.join('\n');
}

// A defect (something broken) found outside the ticket is not offered: the
// board makes it a backlog ticket at once, in the finder's words, with the
// finder's steps as its How to reproduce, and the ticket it was found on
// records it as ticketed (the owner's decision, P21a, Q1 of 261208155401).
// It can be cancelled like any other backlog idea.
function defect(pos, opt) {
  const text = pos.slice(3).join(' ').trim();
  if (!pos[2] || !text) die(`usage: ${DEFECT_USAGE}`);
  // The words become the new ticket's Background: a line that opens a heading
  // or a comment would end it there and pass for another section (a Done when
  // nobody wrote, the record line), as in a handoff.
  if (/^\s*(#|<!--)/m.test(text)) die('the problem is plain sentences: no line may begin with # or <!--, which would end the new ticket\'s Background and read as another section of it');
  const steps = reproSteps(opt.steps);
  const title = B.cleanTitle(pos[2]);
  edit(pos[0], (t, board) => {
    const f = T.addKeyed(t.record, 'followups', 'ticketed', title);
    const words = T.makeEntry(text, 1800);
    const id = B.newId(board);
    const file = path.join(board.dir, 'backlog', `${id} ${title}.md`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const fm = { type: 'bug', priority: 'medium', lane: 'standard', blocked_by: [], related: [t.id], touches: [], created: now().slice(0, 16) };
    const background = [words.text, ...words.sub].join('\n');
    const contract = T.template('bug')
      .replace('## Background\n', `## Background\n\n${background}\n\n${originLine(board.settings.language, f.key, t.id)}\n`)
      .replace('## How to reproduce\n', `## How to reproduce\n\n${steps}\n`);
    B.save({ id, title, status: 'backlog', file, fm, contract, record: T.emptyRecord() });
    f.sub.push(`→ ${id}`);
    B.log(board, id, 'created', { status: 'backlog', from: `${t.id} ${f.key}` });
    B.log(board, t.id, 'followup', { key: f.key, defect: id });
    B.setQueueRun(board, (r) => ({ ...r, born: [...r.born, { id, from: `${t.id} ${f.key}` }] }));
    return `${t.id} ${f.key}: a defect, so the board made it a backlog ticket: ${id} "${title}". Nothing waits in the inbox for it.`;
  });
}

// Lessons are kept by relevance, never dropped for their age: they leave only
// through the lessons audit (owner, 2026-12-08, ticket 261208162001 Q1).
export const LESSONS_AUDIT_WORDS = 400;

export function learn(argv) {
  const { pos } = parseArgs(argv);
  const board = B.openBoard();
  const text = pos.join(' ').replace(/\s+/g, ' ').trim();
  if (!text) die('learn "<one line the next ticket should know>"');
  if (text.length > 240) die('a lesson is one line (240 characters at most)');
  B.withLock(board, 'board', () => {
    const file = path.join(board.dir, 'lessons.md');
    const lines = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter((l) => l.startsWith('- ')) : [];
    lines.push(`- ${text}`);
    fs.writeFileSync(file, `# Lessons\n\nWhat earlier tickets learned about this project. Newest last; a lesson leaves only through the lessons audit.\n\n${lines.join('\n')}\n`);
    console.log(`lesson recorded (${lines.length} in all)`);
  });
}

export function lessons(board) {
  const file = path.join(board.dir, 'lessons.md');
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8').split('\n').filter((l) => l.startsWith('- '));
}

// The lessons' words as a brief prints them.
export const lessonWords = (board) => lessons(board).join(' ').split(/\s+/).filter(Boolean).length;
