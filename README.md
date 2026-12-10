# kerjaan2

A ticket board of markdown files inside your repo, worked by AI agents: every
ticket in its own git worktree, a process as heavy as the change is risky,
and one inbox for everything that waits for you.

It is a rewrite of [kerjaan](https://github.com/mirzaakhena/kerjaan) from what
that board taught over some 900 tickets. The design and its reasons are in
[`docs/blueprint.md`](docs/blueprint.md) (Indonesian).

Status: **stage 3 of 3** — the core (board, `k2`, skill, three agents, four
hooks), parallel work with a merge queue, and the viewer are built and being
tried on real tickets.

## The board

```
<repo>/
├── .kerjaan2/
│   ├── settings.yml     language, test command, lanes, models
│   ├── backlog/ todo/ in_progress/ review/ done/ cancel/     the folder is the status
│   ├── log/<id>.jsonl   machine trail per ticket
│   ├── queue.yml        the order of todo, and which tickets may run together
│   ├── lessons.md       what earlier tickets learned
│   └── .state/          locks and agent IDs; ignored by git
└── .worktrees/<id>-<short-title>/     one per ticket in flight; ignored by git
```

A ticket is `<id> <title>.md`, the ID being its creation time
(`yymmddhhmmxx`). The top of the file is the **contract**, written by people:
`Background`, `Request`, `Done when`. Below a marker is the **record**, written
only by `k2`, in a fixed shape: `Questions`, `Assumptions`, `Decisions`,
`Manual checks`, `Handoff`, `Review`, `Follow-ups`.
Its frontmatter holds `type`, `priority`, `lane`, `solo`, `blocked_by`,
`related`, `touches` and `created`. `labels` was dropped, as nothing read it;
an older ticket that has them still reads and keeps them.

Each role runs on a model of its own, set in `settings.yml`: planner and
reviewer `opus`; worker `sonnet` on the light and standard lanes, `opus` on
strict (`model_worker_strict`); the foreman keeps the session's model. Any of
them can be set to `inherit` (the session's model) or another model. The owner
chose this on 8 December 2026. A board that still says `inherit` is asked once
by `k2 next`. The model of every agent sent is written to the ticket's log, so
the reviewer's rejection rate per model can be counted.

## How a ticket moves

```
k2 start <id>      todo → in_progress; a worktree on branch k2/<id>-<title>
   the worker builds and commits there
k2 submit <id> [--tests "<command>"]
                   merges main in, runs the ticket's tests on the merged state, checks the gates
                   → review (the light lane counts as passed right there)
k2 verdict <id>    the reviewer: pass, or reject → back to the same worker
k2 land <id>       into main, one at a time → done; removes the worktree and the branch
k2 full-test       now and then, on the owner's yes: the full suite on main (below)
```

- **`done` means landed in main.** A ticket that passed waits in `review`,
  marked as passed, until its merge. `k2 history <id>` prints its journey.
- **Three lanes.** `light`: no separate reviewer, the gates of `submit`
  decide. `standard`: a reviewer. `strict`: the tests are proven able to fail.
  `submit` raises a lane by itself when the change touches `strict_paths` or
  grows past `light_max_files`.
- **A merge queue.** Tickets land in the order they passed, one at a time;
  the front one keeps its turn until it is in main, so a ticket is brought up
  to date at most once.
- **One at a time by default, side by side by reason.** A ticket starts
  beside the work in flight only when `queue.yml` pairs it with each of
  those tickets under `together:`, with one sentence on why they cannot
  disturb each other (separate code and data, no shared numbered file):
  `k2 queue set <ids> --together "<id> <id>: <why>"`. The planner writes
  these pairs, judging the tickets in flight too, and reads rules of the
  project's own ("one ticket at a time in `src/`") in its `CLAUDE.md`; a
  `k2 quick` ticket has none unless you ask for one. Without a pair,
  `k2 next` says which ticket it waits for. When a ticket starts, the
  reason is copied into its Decisions; a pair holds until its tickets are
  in main. `max_parallel` is only a ceiling, no longer a number to fill;
  `touches` is the planner's estimate for judging pairs, not a promise.
  `solo` and `blocked_by` work as before. An older `queue.yml` without the
  section reads as no pairs.
- **Work and review run in parallel** where tickets are paired. When main
  moved, `land` merges and tests by itself; only a real conflict goes back to
  the ticket's worker, with the handoff of every ticket that landed meanwhile.
  When the worker only resolved the conflicting files (checked per file
  against git's own merge) and the tests pass on the merged state, it lands
  with no second review; any other change gets a reviewer.
- **Doubt does not stop the queue.** What is cheap to undo becomes a recorded
  assumption; only a decision that cannot be undone blocks, and only its own
  ticket.
- **Questions come one at a time, in writing.** The main session puts each
  decision to you in prose: the situation first, with a real example, then
  the consequences of each option, then its recommendation, terms explained;
  say when something is unclear and it is explained again another way. A
  changed answer is recorded as changed, the old one struck.
- **Nothing that waits for you gets lost.** `k2 inbox` lists open questions,
  unseen assumptions, manual checks, held merges and suggested follow-ups,
  computed from the board every time.
- **State is on disk.** `k2 next` tells the main session what to do; a session
  that was summarized or replaced picks up from `k2 status`.

`k2 help` lists every command. In Claude Code, `/kerjaan2:backlog` shows
the backlog as one table, newest first: each ticket in one sentence and
whether it can run without you (✅, ❓ with the decision it waits for, ⚠️,
⏸️, or needs you present), then what can finish while you are away and a
recommendation. It reads the board and changes nothing.

## Tests and test data

- **A ticket lands on its own tests passing**, not the whole suite (your
  decision of 10 December 2026: "Tiket hanya menjalankan test yang
  terisolasi saja, tidak menyeluruh"). Its worker names them once:
  `k2 submit <id> --tests "<command>"`, the tests that prove its `Done when`
  and cover what it touched. Only that command runs, at submit and again
  before the merge, on exactly what enters main; when main moved meanwhile,
  on the merged state, and red merges nothing. The reviewer sees the command
  and judges whether it proves the ticket. A ticket that names none is
  tested with `test_command`, the full suite, as before. `k2 history <id>`
  shows the command and every run.
- **The full suite runs now and then, on your yes** (your decision of 10
  December 2026: a reminder, never forced, never automatic). Once
  `full_test_every` tickets (5 by default, in `settings.yml`; 0 never offers)
  entered main since the full suite last passed, `k2 next` at IDLE names them
  and the foreman offers you a full test. Only when you accept does it run
  `k2 full-test`: `test_command` in the main tree on main as committed, with
  the same time limit, the result kept in `.kerjaan2/.state/full-tests.jsonl`.
  Passed, the count is back to 0. Failed, it names the tickets that entered
  main since the last pass and the last lines of output, and the foreman makes
  one fix ticket related to all of them. You said no (`k2 full-test
  --declined`): not asked again until the next ticket lands. A ticket that
  landed on the full suite counts as a pass.
- **`test_command` passes by its exit status alone**, so it must exit non-zero
  whenever a test did not run to its end. Options that force a runner to exit
  once it thinks it is done (`--test-force-exit`, `--forceExit`, `--exit`) can
  end a process before its results are out, and a run then passes with tests
  missing. A hung test is stopped by k2's time limit instead (below).
- **Every test run ends.** k2 runs the tests in a process group of their
  own and stops the whole group at `test_timeout_minutes` (15 by default):
  the run fails with the limit named, its turn passes to the next run in
  line, and whatever the tests started (a server, a watcher) is stopped with
  them, as it is after any run. A run whose k2 is killed ends too. Waiting
  for the turn is bounded at twice the limit. Each timeout is recorded on
  the ticket and shown in `k2 inbox`; the second one stops the ticket for
  you (`k2 retry` to go on). A suite slower than 15 minutes needs a higher
  `test_timeout_minutes` in `.kerjaan2/settings.yml`. `k2 test <id> --last`
  tells where a ticket's runs stand. Inside kerjaan2's agents, a hook
  refuses commands that cannot end: a wait loop with `sleep` and no limit,
  `tail -f`, `watch`, and `cat` or `tee` with nothing to read.
- **An agent is called stuck** by `k2 next` when it has held one step for
  `stuck_after_minutes` (30 by default) without handing over. Set it per
  project in `.kerjaan2/settings.yml`: higher where tickets are large and
  slow, lower to hear of trouble sooner.
- **Test runs take turns** across worktrees unless `parallel_tests: true`:
  worktrees separate files, not ports, local databases or fixed temp paths.
  A project whose tests choose those per worktree may run them at once. Each
  run, and `worktree_setup` / `worktree_teardown`, gets `K2_TICKET`,
  `K2_SLOT` (a small number unique per worktree in flight), `K2_WORKTREE` and
  `K2_MAIN_TREE` — `PORT=$((4000 + K2_SLOT))`, `app_test_$K2_SLOT`.
- **A new board asks whether its tests are isolated.** `k2 init` writes the
  safe `parallel_tests: false` and `strict_paths: []` and marks both as not
  yet answered; `k2 next` puts them to you in one `OWNER` line until their
  names are listed under `answered:` in `settings.yml`. A board made before
  that list existed is asked the same way, once.
- **Each ticket carries its own test data.** Data a ticket owns is named after
  it; teardown removes only that, by its exact name, never by a pattern;
  shared data is read, never written.
- **Worktrees live inside the repo**, in `.worktrees/`, ignored by git.
  `node --test` and ripgrep skip that folder; a tool that walks hidden folders
  (plain `grep -r`, some test runners and linters) needs it excluded in its
  own configuration.

## Keeping the rules small

The budget is per reader: what one agent reads in one step, held by a test
(the owner's decision of 8 December 2026; it replaces the total of 6,250
words). The foreman reads the skill, the file beside it and the slash
commands: 2,500 words.
Every brief `k2 brief` can print — `agents/<role>.md` plus the blocks of
`roles/<role>.md` chosen for its lane and mode — stays under 1,500 words;
lessons get a fixed 400 words on top, held by the lessons audit. A rule that
replaces an old one deletes the old one; a purely new rule may be added
while its readers stay under their limit. An incident is first a reason to
sharpen a rule that exists.

## The viewer

```
k2 view [--port 4322] [--root <folder of projects>] [--lan]
```

Read-only pages for every board in the folder this repo sits in (or under
`--root`): a new board shows without a restart, and the pages follow the
board as it changes.

You do not need to run it. A Claude Code session opened on a repo with a
board starts `k2 view` in the background when none runs yet on port 4322,
and its opening note gives the address (`http://127.0.0.1:4322/`). Later
sessions find that one and start no second; a session whose board it does
not show (a board outside the folder it serves) is told so, and so is one
that finds port 4322 taken by another program: start a viewer by hand then,
with `k2 view --port <another port>`. The viewer started this way is the
same `k2 view`: read-only, on `127.0.0.1` only, the boards beside the repo
that started it. It stays up until the machine shuts down or you stop it;
there is no setting to turn this off. To stop it (or ask an agent to):

```
kill $(lsof -ti tcp:4322 -sTCP:LISTEN)
```

The next session starts it again. After `/plugin update kerjaan2`, stop it
once so the next session starts the new version.

Per project:

- **Board** (the page a project opens on): the six columns, with a badge for each thing that waits for you.
- **Control room** (`?tab=control`): what waits for you (questions, held merges, manual
  checks, new assumptions, anything stuck), every agent at work with its
  current step and test run, the merge queue, and what starts next.
- **History**: what landed per day, how long it took, how often it was
  rejected or had to bring main in.

The home page lists the boards in two tabs, Active and Archived
(`/?tab=archived`): each board's Archive or Unarchive button moves it to the
other tab. What is archived is remembered by this browser only, per address
(`127.0.0.1:4322` and `localhost:4322` each keep their own), never written to
a board; other tabs of the same browser follow at once.

With another active board, the project's name at the top right opens a list
of the active boards (with what runs and what needs you); picking one opens
it on the same tab. An archived board still opens from the Archived tab or by
its address.

A ticket opens as a drawer: its contract, its record, and its trail as a
timeline. The tab, the filters and the open ticket are in the address, so a
page can be bookmarked or sent.

The viewer never changes a board: everything is settled in a Claude session.
Without `--lan` it answers on `127.0.0.1` only. `--lan` opens it to your
network **without a password**: anyone there can read every ticket, every
agent command and the output of test runs, which may contain secrets. With
`--lan` it answers under this machine's own addresses and name only, so open
it by an address it prints.

An agent's current step is read from its transcript, whose place the plugin's
hook records when the agent is sent; outside Claude Code the viewer shows the
last line of the ticket's trail instead. Two themed mockups kept for a later
theme switch are in [`docs/mockups/`](docs/mockups/).

## Install

```
/plugin marketplace add /path/to/kerjaan2
/plugin install kerjaan2@kerjaan2
```

Then, in a git repo with at least one commit: ask Claude to "set up kerjaan2
here", or run `k2 init --language "<language>" --test "<test command>"`.

Needs Node 18+ and git 2.31+. No dependencies.

## Tests

```
node --test tests/*.test.mjs
```

Each test builds a throwaway repository and drives the real CLI against it.
