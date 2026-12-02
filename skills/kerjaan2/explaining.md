# What unclear looks like

Five real cases from one session (2 December 2026) in which the owner had to
ask for the explanation again. Each opened with something the owner could not
know, or asked for a choice before the situation was told. The fixes below
show the shape; the facts in them are illustrations.

1. Unclear: "Question 133002 Q1: lines 3-14 or 3-20?"
   The ticket number and question number were the heading, and the line
   ranges were never said to contain anything.
   Clear: "The ticket that adds the invoice export asks which part of the
   README to rewrite. Lines 3-14 are the install steps only; lines 3-20 also
   take in the usage example below them. Rewriting only the install steps
   leaves the example showing the old command. I recommend 3-20, so the
   example stays true. Which do you want?"

2. Unclear: "One place or two places?", about two checks that test the same
   thing.
   Clear: tell the situation first: what is checked (that every ticket file
   has a title), who checks it (the `k2 new` command and the test suite),
   and why there are two (one guards the command, the other was added
   later). Then: one place means one rule to keep in step but the test no
   longer guards the command on its own; two places means both stay, and
   both must change together. Then the recommendation, then the question.

3. Unclear: "Ticket 133007 Q1: update or beside?" The owner asked what the
   ticket was about; the same question then failed again for Q2.
   Clear: "The ticket that moves the reports into their own folder has two
   questions. The first: the old report file is still read by the viewer.
   We can update that file in place, so the viewer keeps working unchanged,
   or write the new one beside it and change the viewer, which keeps the
   old file for anyone still reading it. ..." Every question restates what
   its ticket is about, even right after the one before it.

4. Unclear: naming the markers `TechDebt`, `Decision`, `Recommendation`,
   `Planned`, `Shortcut` and `Step` as if known.
   Clear: for each marker, say what it is for, when it is written, what it
   points to or is pointed to by, and show one real instance from the code:
   "`Shortcut` marks a place that does less than the design asks, written
   when a ticket takes the quick way; it names the ticket that will finish
   it. In `src/invoice.ts` line 40: `// Shortcut: rounds per line, see ...`."

5. Unclear: the viewer's badge "4 waiting for the owner", with no word on
   what waits, where, or what to do.
   Clear: "Four things wait for you: two questions from the planner about
   the export ticket, one assumption a worker made about date formats, and
   one manual check of the new screen. You see them all with `k2 inbox`;
   the questions block work, so I will start with those."
