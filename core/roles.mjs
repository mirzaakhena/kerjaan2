// What each kind of agent may run. The role reaches k2 through its
// environment (K2_ROLE, set by the plugin's hook for every command a kerjaan2
// subagent runs); with none set, the caller is the main session or a person,
// and nothing is refused. Decided on k2's real arguments, never on a guess at
// a shell command line.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { parseArgs } from './util.mjs';

const READ = ['help', 'brief', 'show', 'ls', 'status', 'history', 'inbox', 'next', 'ready', 'test'];

export const MAY = {
  worker: [...READ, 'submit', 'check', 'uncheck', 'handoff', 'decide', 'assume', 'ask', 'learn', 'void', 'manual'],
  reviewer: [...READ, 'verdict', 'followup', 'learn'],
  planner: [...READ, 'new', 'set', 'rename', 'move', 'queue', 'ask', 'answer', 'assume', 'decide', 'commit-board', 'learn'],
};

// Why this role may not run this command, or null.
export function refusal(role, cmd, argv) {
  const allowed = MAY[role];
  if (!allowed) return `unknown role "${role}"`;
  if (!allowed.includes(cmd)) return `\`k2 ${cmd}\` is not the ${role}'s to run`;
  let pos = [];
  let opt = {};
  try {
    ({ pos, opt } = parseArgs(argv));
  } catch {
    return null; // the command itself will say what is wrong with its arguments
  }
  if (opt.force) return `--force is the owner's word, given through the main session; it is not the ${role}'s to pass`;
  if (opt.by) return `--by names who decided; the ${role} does not speak for anybody else`;
  if (cmd === 'manual' && ['ok', 'failed'].includes(pos[1])) return 'a manual check is settled by the owner, through the main session';
  if (cmd === 'followup' && ['ticketed', 'declined'].includes(pos[1])) return 'a follow-up is settled by the owner, through the main session';
  if (cmd === 'move' && !['todo', 'backlog'].includes(pos[1])) return 'the planner moves tickets between backlog and todo only';
  return null;
}

// The environment is the child's to change: a script may empty it, and
// `k2 test` itself clears the role so a project's own test suite can call k2.
// What a child cannot change is the command line of the shell it descends
// from, and the hook writes the role there. So k2 also reads its ancestors:
// the outermost one carrying the hook's prefix for this board is the agent
// that started it all (an inner one may be a script's forgery). The prefix
// names the board by `boardMark`, so a test suite's throwaway boards stay
// free, and an agent of another board above (one running this repo's own
// suite) neither frees nor binds the board k2 is asked about.
export const boardMark = (root) => createHash('sha1').update(String(root)).digest('hex').slice(0, 12);

const PREFIX = /export K2_ROLE=(worker|reviewer|planner) K2_AGENT=([A-Za-z0-9_-]+) K2_BOARD=([0-9a-f]{12})/;

export function ancestorRole(board) {
  if (process.platform === 'win32') return null;
  const r = spawnSync('ps', ['-A', '-ww', '-o', 'pid=,ppid=,args='], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  if (r.status !== 0 || !r.stdout) return null;
  const procs = new Map();
  for (const line of r.stdout.split('\n')) {
    const m = line.match(/^\s*(\d+)\s+(\d+)\s(.*)$/);
    if (m) procs.set(Number(m[1]), { ppid: Number(m[2]), args: m[3] });
  }
  let found = null;
  const seen = new Set();
  for (let pid = process.ppid; pid > 1 && procs.has(pid) && !seen.has(pid); pid = procs.get(pid).ppid) {
    seen.add(pid);
    const m = procs.get(pid).args.match(PREFIX);
    if (m && m[3] === board) found = { role: m[1], agent: m[2], board: m[3] };
  }
  return found;
}
