// Reads TAP (the Test Anything Protocol: one `ok` or `not ok` line per test)
// as it is written, a piece at a time: what a page needs to draw one box per
// test while a run goes on. Output that is not TAP is not this module's: the
// page shows it raw. Nothing here knows which runner wrote the lines.
//
// A test's children come before its own result line, indented deeper, so a
// test is a group when results deeper than it arrived since the last result
// at its depth. `# Subtest: name` lines (node:test and TAP 14) say earlier
// which group a test belongs to, and which test is under way.

const ERROR_MAX = 4000;
const RESULT = /^(not ok|ok)\b\s*(\d+)?\s*(?:-\s*)?(.*)$/;
const DIRECTIVE = /(?:^|\s)#\s*(SKIP|TODO)\b\S*\s*(.*)$/i;

const depthOf = (raw) => {
  const m = /^[ \t]*/.exec(raw)[0];
  return m.replace(/\t/g, '    ').length;
};
const unescape = (s) => s.replace(/\\#/g, '#').replace(/\\\\/g, '\\');

export function tapParser() {
  const tests = []; // every result, groups included, in the order they arrived
  const pending = []; // results not yet claimed by a parent: { depth, node }
  const open = []; // `# Subtest:` lines not yet answered: { depth, name, deeper }
  let partial = '';
  let seen = false; // a line only TAP writes
  let yaml = null; // { node, depth, lines }
  let plan = null;
  let nested = false; // a test inside another: the plan of the top level counts groups, not boxes
  const summary = {};
  let bailed = null;

  function result(raw, depth, m) {
    const [, okWord, , rest] = m;
    let name = rest;
    let status = okWord === 'ok' ? 'pass' : 'fail';
    let reason = '';
    const d = DIRECTIVE.exec(name);
    if (d) {
      name = name.slice(0, d.index);
      reason = d[2].trim();
      // A failing TODO is not a failure, in TAP's own words.
      status = d[1].toUpperCase() === 'SKIP' ? 'skip' : 'todo';
    }
    name = unescape(name.trim()) || '(unnamed)';
    const children = [];
    while (pending.length && pending.at(-1).depth > depth) children.unshift(pending.pop().node);
    // The Subtest line this result answers, and every deeper one left open.
    let frame = null;
    while (open.length && open.at(-1).depth >= depth) {
      const f = open.pop();
      if (f.depth === depth) { frame = f; break; }
    }
    // Until the parent's own line comes, the open Subtest lines say where a test sits.
    const above = open.filter((f) => f.depth < depth).map((f) => f.name);
    if (depth > 0) nested = true;
    const node = { name, status, reason, ms: null, error: null, above, parent: null, group: children.length > 0 || !!frame?.deeper };
    for (const c of children) c.parent = node;
    tests.push(node);
    pending.push({ depth, node });
    // Only a failing test keeps what its YAML block says.
    yaml = { node, depth, lines: [], inBlock: false };
  }
  const path = (t) => (t.parent ? [...path(t.parent), t.parent.name] : t.above);

  function line(raw) {
    const text = raw.replace(/\r$/, '');
    const trimmed = text.trim();
    const depth = depthOf(text);
    if (yaml) {
      if (!yaml.inBlock && trimmed === '---' && depth > yaml.depth) { yaml.inBlock = true; return; }
      if (yaml.inBlock) {
        if (trimmed === '...' && depth > yaml.depth) { closeYaml(); return; }
        yaml.lines.push(text);
        return;
      }
      yaml = null;
    }
    if (!trimmed) return;
    if (/^TAP version \d+/i.test(trimmed)) { seen = true; return; }
    let m = /^# Subtest:\s*(.*)$/.exec(trimmed);
    if (m) {
      seen = true;
      for (const f of open) if (f.depth < depth) f.deeper = true;
      if (depth > 0) nested = true;
      open.push({ depth, name: unescape(m[1].trim()), deeper: false });
      return;
    }
    m = RESULT.exec(trimmed);
    // Until a line only TAP writes, an `ok` with no number is plain output (`ok  pkg 0.2s` of go test).
    if (m && (seen || m[2])) {
      seen = true;
      for (const f of open) if (f.depth < depth) f.deeper = true;
      return result(text, depth, m);
    }
    m = /^1\.\.(\d+)/.exec(trimmed);
    if (m) {
      seen = true;
      if (depth === 0) plan = Number(m[1]);
      return;
    }
    m = /^Bail out!\s*(.*)$/.exec(trimmed);
    if (m) { seen = true; bailed = m[1] || 'bailed out'; return; }
    m = /^#\s*(tests|suites|pass|fail|cancelled|skipped|todo|duration_ms)\s+([\d.]+)\s*$/.exec(trimmed);
    if (m && depth === 0) summary[m[1]] = Number(m[2]);
  }

  function closeYaml() {
    const { node, lines } = yaml;
    yaml = null;
    const indent = Math.min(...lines.filter((l) => l.trim()).map(depthOf), Infinity);
    const body = lines.map((l) => l.slice(Number.isFinite(indent) ? indent : 0));
    const dm = body.map((l) => /^duration_ms:\s*([\d.]+)/.exec(l)).find(Boolean);
    if (dm) node.ms = Number(dm[1]);
    if (node.status !== 'fail') return;
    const said = body.filter((l) => !/^(duration_ms|type):/.test(l)).join('\n').trim();
    node.error = said.length > ERROR_MAX ? `${said.slice(0, ERROR_MAX)}\n…` : said || null;
  }

  return {
    feed(chunk) {
      const lines = (partial + chunk).split('\n');
      partial = lines.pop();
      for (const l of lines) line(l);
    },
    // Where the run stands: the boxes, and the test under way, if one is known.
    view() {
      const leaves = tests.filter((t) => !t.group);
      const failedGroups = tests.filter((t) => t.group && t.status === 'fail');
      const under = open.length && !open.at(-1).deeper ? open.at(-1) : null;
      const groups = new Map();
      const box = (t) => ({ name: t.name, status: t.status, ms: t.ms, error: t.error, reason: t.reason || undefined });
      for (const t of leaves) {
        const key = path(t).join(' › ');
        if (!groups.has(key)) groups.set(key, { name: key, tests: [], error: null });
        groups.get(key).tests.push(box(t));
      }
      // A group that failed with no failing test in it (a hook, a crash in
      // the group itself) says why on the group.
      for (const g of failedGroups) {
        const key = [...path(g), g.name].join(' › ');
        const mine = [...groups.values()].filter((x) => x.name === key || x.name.startsWith(`${key} › `));
        if (mine.some((x) => x.tests.some((t) => t.status === 'fail'))) continue;
        if (!groups.has(key)) groups.set(key, { name: key, tests: [], error: null });
        groups.get(key).error = g.error || 'this group failed';
      }
      if (under) {
        const key = open.filter((f) => f !== under).map((f) => f.name).join(' › ');
        if (!groups.has(key)) groups.set(key, { name: key, tests: [], error: null });
        groups.get(key).tests.push({ name: under.name, status: 'running', ms: null, error: null });
      }
      const count = (s) => leaves.filter((t) => t.status === s).length;
      return {
        tap: seen,
        // Comparable with the boxes only when every test planned is a box.
        plan: nested ? null : plan,
        bailed,
        summary,
        counts: { pass: count('pass'), fail: count('fail'), skip: count('skip'), todo: count('todo') },
        groups: [...groups.values()],
      };
    },
  };
}

// The whole of a text at once: for a file read from its start, and for tests.
export function readTap(text) {
  const p = tapParser();
  p.feed(text.endsWith('\n') ? text : `${text}\n`);
  return p.view();
}
