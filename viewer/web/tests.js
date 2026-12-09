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

  function boxes(run, sel, foldShut) {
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
      let detail = '';
      const cells = g.tests.map((t, ti) => {
        const key = keyOf(run.kind, gi, ti);
        const newest = gi === lastG && ti === g.tests.length - 1;
        const on = sel === key;
        if (on) {
          detail = `<div class="tdetail" data-tdetail="${key}">
              <p><span class="tc ${t.status}"><i></i>${STATUS[t.status]}</span> <b>${esc(t.name ?? 'the next test (not reported yet)')}</b></p>
              <p class="dim">${g.name ? `${esc(g.name)} · ` : ''}${t.status === 'running' ? 'under way' : `took ${took(t.ms)}`}${t.reason ? ` · ${esc(t.reason)}` : ''}</p>
              ${t.error ? `<pre>${esc(t.error)}</pre>` : t.status === 'fail' ? '<p class="dim">The output says nothing more about this failure.</p>' : ''}
            </div>`;
        }
        const name = t.name ?? 'the next test, not reported yet';
        return `<button class="tbox ${t.status}${on ? ' on' : ''}" data-tbox="${key}"${newest ? ' data-newest' : ''} title="${esc(`${name} · ${STATUS[t.status]}`)}" aria-label="${esc(`${name}, ${STATUS[t.status]}`)}" aria-pressed="${on}"></button>`;
      }).join('');
      parts.push(`<section class="tgroup"><h4>${esc(g.name || OUTSIDE)}<span class="n">${g.tests.filter((t) => t.status !== 'running').length}</span>${g.error ? ' <span class="badge bad">group failed</span>' : ''}</h4><div class="tboxes">${cells}</div>${detail}</section>`);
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
    if (tap) body = boxes(run, opts.sel, opts.foldShut) + (run.tail?.length ? `<details class="trawd"${opts.rawOpen ? ' open' : ''} data-traw="${run.kind}"><summary>Raw output, last lines</summary>${raw}</details>` : '');
    else if (run.running || run.tail?.length) body = `<p class="dim">${run.running ? 'Not TAP output: shown as it is.' : 'The output of this run, as it is.'}</p>${raw}`;
    else body = raw;
    // A passed run leaves no output: the boxes this page drew while it ran stay.
    if (!run.running && !tap && opts.seen?.tap) body = boxes({ ...run, output: opts.seen }, opts.sel, opts.foldShut);
    return `<section class="trun" data-trun="${run.kind}">
        <div class="thead"><h3>${esc(what)}</h3>${head}</div>
        ${command || cwd ? `<p class="cmd">$ ${esc(command || '')}${cwd ? ` <span class="dim">in ${esc(cwd)}</span>` : ''}</p>` : ''}
        ${body}
      </section>`;
  }

  // The whole pane. `state` holds what the page remembers: the box chosen,
  // the runs it saw running (kind -> since) and their last boxes.
  function paneHtml(data, state = {}) {
    if (!data) return '<p class="empty">Reading the test runs…</p>';
    if (data.error) return `<p class="empty">${esc(data.error)}</p>`;
    if (!data.runs.length) return '<p class="empty">No test run on record for this ticket. A run of <code>k2 test</code>, submit or the merge shows here while it goes on.</p>';
    // What runs first, then the run that began or ended last.
    const last = (r) => Math.max(r.since || 0, r.result?.at || 0);
    const runs = data.runs.slice().sort((a, b) => (b.running ? 1 : 0) - (a.running ? 1 : 0) || last(b) - last(a));
    return runs.map((r) => runHtml(r, { sel: state.sel, sawSince: state.saw?.[r.kind], seen: state.seen?.[r.kind], rawOpen: state.rawOpen?.[r.kind], foldShut: state.foldShut?.[r.kind] })).join('');
  }

  root.K2Tests = { paneHtml, runHtml, outcome, resultOf, label };
})(typeof window !== 'undefined' ? window : globalThis);
