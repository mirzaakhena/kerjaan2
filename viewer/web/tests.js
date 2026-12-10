// The tests pane of a ticket: its test runs as the server reads them
// (viewer/testruns.mjs). TAP output is drawn as one small box per test, the
// way a disk defragmenter draws its blocks, grouped as the tests are, with a
// panel for what failed; any other output is shown as it is. Pure: it turns
// what the server sent into HTML, so the tests can run it without a browser.
(function (root) {
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const dur = (ms) => {
    const s = Math.max(0, Math.round(ms / 1000));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    return h ? `${h}h ${pad(m)}m` : m ? `${m}m ${pad(r)}s` : `${r}s`;
  };
  const took = (ms) => (ms === null || ms === undefined ? 'not reported' : ms < 1000 ? `${ms < 10 ? ms.toFixed(1) : Math.round(ms)} ms` : `${(ms / 1000).toFixed(ms < 10000 ? 2 : 1)} s`);
  const STATUS = { pass: 'passed', fail: 'failed', skip: 'skipped', todo: 'to do', running: 'running' };
  const OUTSIDE = 'Outside any group';

  // Who started a run, in words.
  function label(run) {
    if (run.kind === 'own') return ['own command', run.result?.command || null, run.result?.cwd || null];
    const by = run.running ? run.what : run.result?.by;
    const who = { submit: 'submit', merge: 'merge', land: 'merge', test: 'k2 test', manual: 'k2 test' }[by] || 'test_command';
    const role = run.running && run.role ? ` by ${run.role}` : '';
    return [`test_command · ${who}${role}`, run.result?.command || null, null];
  }

  // How a run that ended came out.
  function outcome(r) {
    if (!r) return null;
    if (r.timedOut) return ['bad', `timed out after ${dur(r.seconds * 1000)}`];
    if (r.exit === 0) return ['good', `passed in ${dur(r.seconds * 1000)}`];
    return ['bad', `failed (exit ${r.exit}) after ${dur(r.seconds * 1000)}`];
  }

  // The result that belongs to a run this page saw running: one recorded
  // when it ended, not one of an earlier run.
  const resultOf = (run, sawSince) => (run.result && (!sawSince || run.result.at >= sawSince - 2000) ? run.result : null);

  // A box's name on the page: the kind of run, its group, its place in it.
  const keyOf = (kind, gi, ti) => `${kind}:${gi}:${ti}`;

  // A group's line while folded: how many of its tests passed, failed and
  // were skipped, as one bar whose colours are as long as their counts, with
  // the test under way marked at its end.
  function bar(g) {
    const n = { pass: 0, fail: 0, skip: 0, running: 0 };
    for (const t of g.tests) n[t.status === 'todo' ? 'skip' : t.status] += 1;
    const words = [`${n.pass} passed`, `${n.fail} failed`, `${n.skip} skipped`].concat(n.running ? ['one under way'] : []).join(', ');
    const seg = (k) => (n[k] ? `<i class="${k}" style="flex-grow:${n[k]}"></i>` : '');
    return `<span class="tbar" role="img" aria-label="${words}" title="${words}">${seg('pass')}${seg('fail')}${seg('skip')}${n.running ? '<i class="running"></i>' : ''}</span>`;
  }

  // Groups are folded unless one of their tests failed or the group itself
  // did; a group the reader opened or folded stays as they left it
  // (`groupOpen`, by the group's key).
  function boxes(run, sel, foldShut, groupOpen = {}) {
    const v = run.output;
    const groups = v.groups.map((g) => ({ ...g, tests: g.tests.slice() }));
    // node:test says a test only when it ends: while the run goes on, one box
    // stands for the test under way.
    if (run.running && !groups.some((g) => g.tests.some((t) => t.status === 'running'))) {
      if (!groups.length) groups.push({ name: '', tests: [], error: null });
      groups.at(-1).tests.push({ name: null, status: 'running', ms: null, error: null });
    }
    const fails = [];
    groups.forEach((g, gi) => g.tests.forEach((t, ti) => { if (t.status === 'fail') fails.push({ g, t, key: keyOf(run.kind, gi, ti) }); }));
    for (const g of groups) if (g.error) fails.push({ g, t: { name: null, error: g.error }, key: null });
    const lastG = groups.length - 1;
    const parts = [];
    const c = v.counts;
    const total = c.pass + c.fail + c.skip + c.todo;
    parts.push(`<p class="tcounts"><span class="tc pass"><i></i>${c.pass} passed</span><span class="tc fail"><i></i>${c.fail} failed</span><span class="tc skip"><i></i>${c.skip + c.todo} skipped</span><span class="dim">${total} reported${v.plan ? ` of ${v.plan} planned` : ''}</span></p>`);
    if (v.bailed) parts.push(`<p class="notice">Bailed out: ${esc(v.bailed)}</p>`);
    if (fails.length) {
      parts.push(`<details class="tfails" data-tfails data-tfold="${run.kind}"${foldShut ? '' : ' open'}><summary>Failed · ${fails.length}</summary>${fails.map((f) => `<div class="tfail">
          ${f.key ? `<button class="linkish" data-tbox="${f.key}">${esc(f.g.name ? `${f.g.name} › ` : '')}<b>${esc(f.t.name)}</b></button>` : `<b>${esc(f.g.name || OUTSIDE)}</b> <span class="dim">(the group itself)</span>`}
          ${f.t.error ? `<pre>${esc(f.t.error)}</pre>` : ''}</div>`).join('')}</details>`);
    }
    groups.forEach((g, gi) => {
      const gkey = `${run.kind}:${gi}`;
      const failed = !!g.error || g.tests.some((t) => t.status === 'fail');
      const open = groupOpen[gkey] ?? failed;
      let detail = '', newestHere = false;
      const cells = g.tests.map((t, ti) => {
        const key = keyOf(run.kind, gi, ti);
        const newest = gi === lastG && ti === g.tests.length - 1;
        if (newest) newestHere = true;
        const on = sel === key;
        if (on) {
          detail = `<div class="tdetail" data-tdetail="${key}">
              <p><span class="tc ${t.status}"><i></i>${STATUS[t.status]}</span> <b>${esc(t.name ?? 'the next test (not reported yet)')}</b></p>
              <p class="dim">${g.name ? `${esc(g.name)} · ` : ''}${t.status === 'running' ? 'under way' : `took ${took(t.ms)}`}${t.reason ? ` · ${esc(t.reason)}` : ''}</p>
              ${t.error ? `<pre>${esc(t.error)}</pre>` : t.status === 'fail' ? '<p class="dim">The output says nothing more about this failure.</p>' : ''}
            </div>`;
        }
        const name = t.name ?? 'the next test, not reported yet';
        return `<button class="tbox ${t.status}${on ? ' on' : ''}" data-tbox="${key}"${newest && open ? ' data-newest' : ''} title="${esc(`${name} · ${STATUS[t.status]}`)}" aria-label="${esc(`${name}, ${STATUS[t.status]}`)}" aria-pressed="${on}"></button>`;
      }).join('');
      // Folded, the group's line stands for its newest box: following keeps it in view.
      parts.push(`<details class="tgroup" data-tgroup="${gkey}"${open ? ' open' : ''}><summary${newestHere && !open ? ' data-newest' : ''}><h4>${esc(g.name || OUTSIDE)}<span class="n">${g.tests.filter((t) => t.status !== 'running').length}</span>${g.error ? ' <span class="badge bad">group failed</span>' : ''}</h4>${bar(g)}</summary><div class="tboxes">${cells}</div>${detail}</details>`);
    });
    return parts.join('');
  }

  // One run: its head, then its boxes or its raw output.
  function runHtml(run, opts = {}) {
    const [what, command, cwd] = label(run);
    const res = run.running ? null : resultOf(run, opts.sawSince);
    const out = outcome(res);
    const head = run.running
      ? `<span class="badge good"><span class="dot blink"></span> running</span> <span data-since="${run.since}"></span> <span class="dim">·</span> <span class="q" data-quiet="${run.lastOutput}">last output <span></span> ago</span>`
      : out ? `<span class="badge ${out[0]}">${esc(out[1])}</span>${res.at ? ` <span class="dim">· ended <span data-since="${res.at}"></span> ago</span>` : ''}`
        : '<span class="badge plain">ended</span> <span class="dim">· its result is not recorded yet</span>';
    const tap = run.output && run.output.tap;
    const raw = run.tail && run.tail.length ? `<pre class="traw">${esc(run.tail.join('\n'))}</pre>` : `<p class="dim">${run.running ? 'No output yet.' : run.kind === 'test' && res && res.exit === 0 ? 'A run that passed leaves no output behind.' : 'No output kept.'}</p>`;
    let body;
    if (tap) body = boxes(run, opts.sel, opts.foldShut, opts.groupOpen) + (run.tail?.length ? `<details class="trawd"${opts.rawOpen ? ' open' : ''} data-traw="${run.kind}"><summary>Raw output, last lines</summary>${raw}</details>` : '');
    else if (run.running || run.tail?.length) body = `<p class="dim">${run.running ? 'Not TAP output: shown as it is.' : 'The output of this run, as it is.'}</p>${raw}`;
    else body = raw;
    // A passed run leaves no output: the boxes this page drew while it ran stay.
    if (!run.running && !tap && opts.seen?.tap) body = boxes({ ...run, output: opts.seen }, opts.sel, opts.foldShut, opts.groupOpen);
    return `<section class="trun" data-trun="${run.kind}">
        <div class="thead"><h3>${esc(what)}</h3>${head}</div>
        ${command || cwd ? `<p class="cmd">$ ${esc(command || '')}${cwd ? ` <span class="dim">in ${esc(cwd)}</span>` : ''}</p>` : ''}
        ${body}
      </section>`;
  }

  // The groups the reader opened or folded, the Failed panel folded and the
  // raw output opened belong to one run: when the run shown for a kind is
  // another one, its choices go. A run is named by its
  // start while it runs and by its end once it ended; the end of the run the
  // page saw start is the same run. A run that ended with no result recorded
  // yet, or with a result older than the run last shown (the server says a
  // run ended a moment before it records that run's result, and meanwhile
  // shows the result before it), changes nothing. Updates `state.mark`,
  // `state.groupOpen`, `state.foldShut` and `state.rawOpen` in place.
  function carry(state, runs) {
    state.mark ||= {};
    state.groupOpen ||= {};
    state.foldShut ||= {};
    state.rawOpen ||= {};
    for (const r of runs) {
      if (!r.running && !r.result) continue;
      const prev = state.mark[r.kind];
      const since = prev ? Number(prev.slice(1)) : 0;
      if (!r.running && prev && r.result.at < since - 2000) continue;
      const next = r.running ? `s${r.since}` : `e${r.result.at}`;
      const same = prev === next || (prev?.[0] === 's' && next[0] === 'e');
      if (prev && !same) {
        for (const k of Object.keys(state.groupOpen)) if (k.startsWith(`${r.kind}:`)) delete state.groupOpen[k];
        delete state.foldShut[r.kind];
        delete state.rawOpen[r.kind];
      }
      state.mark[r.kind] = next;
    }
  }

  // The whole pane. `state` holds what the page remembers: the box chosen,
  // the runs it saw running (kind -> since) and their last boxes, and the
  // groups the reader opened or folded (`kind:group` -> open).
  function paneHtml(data, state = {}) {
    if (!data) return '<p class="empty">Reading the test runs…</p>';
    if (data.error) return `<p class="empty">${esc(data.error)}</p>`;
    if (!data.runs.length) return '<p class="empty">No test run on record for this ticket. A run of <code>k2 test</code>, submit or the merge shows here while it goes on.</p>';
    // What runs first, then the run that began or ended last.
    const last = (r) => Math.max(r.since || 0, r.result?.at || 0);
    const runs = data.runs.slice().sort((a, b) => (b.running ? 1 : 0) - (a.running ? 1 : 0) || last(b) - last(a));
    return runs.map((r) => runHtml(r, { sel: state.sel, sawSince: state.saw?.[r.kind], seen: state.seen?.[r.kind], rawOpen: state.rawOpen?.[r.kind], foldShut: state.foldShut?.[r.kind], groupOpen: state.groupOpen })).join('');
  }

  root.K2Tests = { paneHtml, runHtml, outcome, resultOf, label, carry };
})(typeof window !== 'undefined' ? window : globalThis);
