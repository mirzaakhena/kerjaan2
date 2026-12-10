// Hook handlers for the Claude Code adapter. Each reads the hook's JSON on
// stdin and answers on stdout. A hook never fails the session: any error
// here ends quietly.
import fs from 'node:fs';
import path from 'node:path';
import * as B from './board.mjs';
import { nextActions, inboxItems, bind } from './cmd-board.mjs';
import { boardMark } from './roles.mjs';
import { hangReason, hangMessage } from './hang.mjs';
import { ensureViewer } from './autoview.mjs';

function input() {
  try {
    return JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
  } catch {
    return {};
  }
}

function boardAt(cwd) {
  try {
    return B.openBoard({ cwd: cwd || process.cwd() });
  } catch {
    return null;
  }
}

// What a session needs to know when it starts, resumes, or was just summarized:
// the work in flight and its agents live on disk, not in anyone's memory; and
// where the viewer is, started here if none runs yet.
async function sessionStart(inp) {
  let board;
  try {
    board = B.openBoard({ cwd: inp.cwd || process.cwd() });
  } catch (e) {
    // A board that exists but cannot be read (bad settings) is worth saying; no board is not.
    if (/problem|settings/.test(e.message || '')) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: `kerjaan2: the board here cannot be read. ${e.message}` } }));
    return;
  }
  const k = B.k2Name();
  let viewer = null;
  try {
    viewer = await ensureViewer(board.root, k);
  } catch {
    // the board's own news is said all the same
  }
  const actions = nextActions(board);
  const inbox = inboxItems(board);
  const live = actions.filter((a) => !a.startsWith('START') && !a.startsWith('OWNER'));
  const text = [
    ...(live.length || inbox.length ? [
      `kerjaan2 board at ${board.dir}: work is in flight or waits for the owner. You are the foreman (skill kerjaan2).`,
      ...(live.length ? ['What to do next, from the board itself:', ...live] : []),
      ...(inbox.length ? [`${inbox.length} item(s) wait for the owner: run \`${k} inbox\` and put them to the owner.`] : []),
      `Run \`${k} status\` for the full picture before starting anything new.`,
    ] : []),
    ...(viewer ? [viewer] : []),
  ].join('\n');
  if (!text) return;
  console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } }));
}

// A worker that stops with its ticket neither handed over nor waiting on a
// recorded question looks finished to the foreman and is not.
function subagentStop(inp) {
  if (/^(kerjaan2:)?planner$/.test(inp.agent_type || '')) return plannerStopped(inp);
  if (!/^(kerjaan2:)?worker$/.test(inp.agent_type || '')) return;
  const board = boardAt(inp.cwd);
  if (!board) return;
  const dir = path.join(board.state, 'tickets');
  if (!fs.existsSync(dir)) return;
  for (const f of fs.readdirSync(dir)) {
    const id = f.replace(/\.json$/, '');
    const st = B.getState(board, id);
    if (st.worker?.agent !== inp.agent_id) continue;
    let t;
    try {
      t = B.load(B.findTicket(board, id));
    } catch {
      return;
    }
    const mine = !st.stopped && (t.status === 'in_progress' || (t.status === 'review' && st.passed && st.needs === 'worker'));
    if (!mine) return;
    // It stops to wait for its own submit or test in the background: let it,
    // for telling it to submit would run that twice. Recorded as ended, so
    // `next` says WAIT while the run lives and sends somebody if it fails.
    // Told once already and it ends all the same: say so on the board, so
    // `next` sends somebody instead of waiting for a report that is not coming.
    if (inp.stop_hook_active || B.ownRun(board, id, 'worker', inp.agent_id)) {
      B.setState(board, id, { worker: { ...st.worker, ended: true } });
      return;
    }
    const k = B.k2Name();
    console.log(JSON.stringify({
      decision: 'block',
      reason: `Ticket ${id} is still yours and not handed over. Finish it and run \`${k} submit ${id}\`. (If you are bringing main in and cannot tell what another ticket meant, you may end with your NEED line instead: the foreman brings you the answer.) A decision only the owner can make does not stop you: record it with \`${k} ask ${id} --blocking "<question; options; your recommendation>"\`, build the option you recommended, and submit. Only if the work is truly impossible, or your survey found ORDER (something must land first) or CONFLICT (two \`Done when\` lines, or one and \`Out of scope\`, cannot both hold) and you recorded it with \`${k} decide ${id}\`, report STOPPED — <reason> in one line.`,
    }));
    return;
  }
}

// ----- the planner -----
//
// A planner reads the whole backlog and belongs to no ticket, so the board
// keeps one record of it (`B.setPlanner`): written when it is sent, ended
// when it stops, alive again when a message resumes it. Nobody runs a command
// for this, and the viewer only reads it.
const WAIT = { waitMs: 6000 }; // a hook has ten seconds

// Claude Code keeps a subagent's transcript beside the session's own, under
// the session's ID. Recorded here, so the viewer never has to guess where.
function transcriptOf(inp, agentId) {
  const session = String(inp.transcript_path || '');
  return /\.jsonl$/.test(session) && /^[A-Za-z0-9_-]+$/.test(agentId) ? path.join(session.replace(/\.jsonl$/, ''), 'subagents', `agent-${agentId}.jsonl`) : undefined;
}

// The ID the Agent tool gave the agent it started: the tool's own field
// first; its text only when the answer is plain text.
function sentId(resp) {
  if (resp && typeof resp === 'object') return resp.agentId || resp.agent_id || null;
  return String(resp ?? '').match(/\bagentId: ([A-Za-z0-9_-]{6,})/)?.[1] || null;
}

function plannerSent(board, inp) {
  const agent = sentId(inp.tool_response);
  if (!agent) return;
  const transcript = transcriptOf(inp, String(agent));
  // A planner run in the foreground is reported sent only when it is back.
  const back = inp.tool_response && typeof inp.tool_response === 'object' && inp.tool_response.status === 'completed';
  B.setPlanner(board, (was) => {
    const now = Date.now();
    // Its stop was seen before this report of its start: it is not at work.
    if (was?.agent === agent && was.ended) return transcript && !was.transcript ? { ...was, transcript } : null;
    return { agent: String(agent), at: now, ...(transcript ? { transcript } : {}), ...(back || was?.stopped === agent ? { ended: now } : {}) };
  }, WAIT);
}

function plannerResumed(board, was) {
  B.setPlanner(board, (p) => (p?.agent === was.agent ? { agent: p.agent, at: Date.now(), ...(p.transcript ? { transcript: p.transcript } : {}) } : null), WAIT);
}

function plannerStopped(inp) {
  const board = boardAt(inp.cwd);
  const agent = String(inp.agent_id || '');
  if (!board || !agent) return;
  B.setPlanner(board, (p) => {
    // An older planner ending does not end the one that replaced it. Or it is
    // one whose start is not reported yet: remembered, for `plannerSent`.
    if (p && p.agent !== agent) return { ...p, stopped: agent };
    if (p?.ended) return null;
    const now = Date.now();
    return p ? { ...p, ended: now } : { agent, at: now, ended: now };
  }, WAIT);
}

// Records each agent the moment it is sent or resumed, so the foreman never
// has to, and no second worker is sent into the same worktree. Where it fails,
// `k2 next` prints the same line again and asks for `k2 agent` by hand.
function agentSent(inp) {
  const board = boardAt(inp.cwd);
  if (!board) return;
  const ti = inp.tool_input || {};
  if (inp.tool_name === 'SendMessage') {
    const planner = B.getPlanner(board);
    if (planner && planner.agent === String(ti.to || '')) return plannerResumed(board, planner);
  } else if (ti.subagent_type === 'kerjaan2:planner') return plannerSent(board, inp);
  const text = String(ti.prompt || ti.message || '');
  // The ticket the message is about: named as "Ticket <id>", or the only ID in it.
  const ids = [...new Set(text.match(/\b\d{12}\b/g) || [])];
  const id = text.match(/\bTicket (\d{12})\b/i)?.[1] || (ids.length === 1 ? ids[0] : null);
  if (!id) return;
  let t;
  try {
    t = B.load(B.findTicket(board, id));
  } catch {
    return;
  }
  if (!['in_progress', 'review'].includes(t.status)) return;
  const st = B.getState(board, t.id);
  let role = null;
  let agentId = null;
  if (inp.tool_name === 'SendMessage') {
    agentId = String(ti.to || '');
    role = ['worker', 'reviewer'].find((r) => st[r]?.agent === agentId) || null;
  } else {
    role = String(ti.subagent_type || '').match(/^kerjaan2:(worker|reviewer)$/)?.[1] || null;
    agentId = sentId(inp.tool_response);
  }
  if (!role || !agentId) return;
  const transcript = transcriptOf(inp, agentId);
  // A hook has ten seconds: if the board is busy that long, `k2 next` asks the foreman to record it.
  B.withLock(board, 'board', () => bind(board, t, role, agentId, transcript, inp.tool_name === 'SendMessage' ? undefined : String(ti.model || 'inherit')), { waitMs: 6000 });
}

// ----- the role guard -----
//
// k2 itself cannot tell who runs it. Claude Code can: a tool call made inside
// a subagent carries that agent's id and type. This hook does not try to
// read the shell command (no parser of shell is ever complete). It hands
// the caller's role to the command's environment, and k2 refuses, from its
// real arguments, what is not that role's to run (`core/roles.mjs`).
function guard(inp) {
  if (!inp.agent_id) return; // the main session: the foreman, who speaks for the owner
  if (inp.tool_name && inp.tool_name !== 'Bash') return;
  const role = String(inp.agent_type || '').match(/^kerjaan2:(worker|reviewer|planner)$/)?.[1];
  if (!role) return; // only kerjaan2's own agents are touched
  const ti = inp.tool_input || {};
  if (typeof ti.command !== 'string' || !ti.command.trim()) return;
  // A command that cannot end in an agent's shell is refused, on every board:
  // it costs the owner hours, and a wrong refusal one rewritten command.
  const hang = hangReason(ti.command);
  if (hang) {
    console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: hangMessage(hang) } }));
    return;
  }
  // The owner may switch the guard off for one board; with no board in sight
  // the role travels all the same (the command may `cd` into the repo).
  const board = boardAt(inp.cwd);
  if (board && !board.settings.role_guard) return;
  const agent = String(inp.agent_id).replace(/[^A-Za-z0-9_-]/g, '');
  // K2_BOARD stays in the shell's own command line, where k2 finds it from
  // any process below even after the environment is emptied (`ancestorRole`).
  const home = board ? ` K2_BOARD=${boardMark(board.root)} K2_HOME='${board.root.replace(/'/g, "'\\''")}'` : '';
  console.log(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      updatedInput: { ...ti, command: `export K2_ROLE=${role} K2_AGENT=${agent}${home}; ${ti.command}` },
    },
  }));
}

export function hook(argv) {
  try {
    const inp = input();
    if (argv[0] === 'session-start') return sessionStart(inp).catch(() => {});
    else if (argv[0] === 'subagent-stop') subagentStop(inp);
    else if (argv[0] === 'agent-sent') agentSent(inp);
    else if (argv[0] === 'guard') guard(inp);
  } catch {
    // never break the session
  }
}
