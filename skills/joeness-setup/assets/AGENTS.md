# Project working connection

Adapt paths and agreed scope before applying this body.
- Owners: ROADMAP = goals, stage order, required items (status, check, proof, gap, next).
  TASK = work results and checks. ISSUES = open defects/workarounds with cause, risk and
  closure condition. DESIGN = visual rules and approvals. Library/ = research by topic
  (source, date, fact vs inference). AGENTS = rules only. Product meaning:
  <exact source or undecided>.
- Read only what the task needs: resume → current ROADMAP item; defect → ISSUES + target;
  visual → DESIGN; research → Library; completion → required items and their proof.
- Authority: only the user or named owner approves. Code, newer notes and old handoffs
  never do; a handoff only points to sources. Facts come from the current target and
  proof. Unclear or conflicting scope goes to the owner; keep only that verdict open.
- Done = every required item passes the Check written on it in ROADMAP, run or observed
  on current inputs. A check that is missing, fails, cannot run or is stale keeps the
  item open; removed scope is not a pass. Before recording a rule as passed, read what the
  check actually measured (which screens, layouts, sizes, states) against what the rule covers;
  what the check did not measure is unverified, not passed, and the record names it.
  Before an item with a saved JOEDESIGN report becomes complete, run
  `node <joedesign>/scripts/report-check.mjs --verify <file>` and require exit 0; a missing or mismatched
  stamp, or no Node or script, keeps it verification pending and the record says so. A change to a style,
  component, markup or media file keeps its item open until a later TASK entry on that item names a saved
  report whose stamp `--verify` accepts; `none ran` fits only entries that change no visual file.
  Keep `<joedesign>` literal here and in records; at run time it is this machine's JOEDESIGN
  skill folder (`JOEDESIGN_HOME` if set, else the installed joedesign skill). Never commit an absolute path.
  Where JOEDESIGN's DESIGN template is already used, its Rule Coverage table is the DESIGN rule
  table: add a Result column (latest TASK link, no copied log) if absent; never add a second table.
  A user-visible behavior you picked yourself, where neither the product source nor the
  user's request settles it, also keeps it open (verification pending) until the owner confirms;
  how to implement a specified behavior is your call. Task, stage and user acceptance are separate.
  Approved outcomes, order and criteria change only by the owner; worker methods are
  replaceable. An open item blocks only work that depends on it.
- Recording (<agreed scope>): after real work, update TASK and the affected ROADMAP item.
  Each new piece of work gets its own dated TASK entry; never append it under an unrelated entry.
  Copy a design report's stamp line to TASK `Report stamp:` (`none ran` if no design check), and write a
  design rule's ROADMAP Check as rows of the DESIGN rule table, not a script name; technical checks apart.
  When an item's or issue's status changes, rewrite every line that restates it so all match: Current
  stage, Next eligible work, its stage heading, ISSUES `Active issues:` and the issue's own heading and
  Status line; drop Remaining/Gap notes from an item that is complete. Never just prepend or append.
  ROADMAP lines stay short: a prose line or table cell at most 600 characters and 3 links, a stage heading
  only its name and status. Next eligible work holds one `<ID> — <status, since YYYY-MM-DD> — <next step>
  [<TASK id>](link)` per open item, joined by `; `; detail stays in the item line and TASK. Rewrite a longer existing line
  into this shape at its next update; its history stays in TASK. Paste the Product revision / approval line exactly as
  `node <joeness-setup>/scripts/revision-line.mjs` prints it; DESIGN and TASK point to that line instead
  of restating revision or approval history.
  Keep each new TASK entry to about 10 lines: what changed, what was checked, and links; never
  copy text that another record or an earlier entry already holds.
  When the user rejects or corrects delivered work, write `User verdict: rejected|corrected — "<their
  words>"` in this turn's new TASK entry and add one row to ISSUES `## User rejections and corrections`.
  A suspected rejection in a past entry is reported as remaining work only; do not edit past entries unless the user asks.
  Budgets: ROADMAP 20KB, ISSUES 20KB, TASK 40KB, DESIGN 80KB. While a file is over, offer once per session
  to move closed history to <name>-archive.md (anchors kept, every link repointed, including heading links);
  after that, do not mention it again in that session, not even as a reminder; move only after the user
  agrees, and record a refusal as the owner's raised budget in `.joeness/records-check.json`.
  Before a handoff and before marking an item complete, run `node <joeness-setup>/scripts/records-check.mjs
  --root . --format text` (add `--complete <item>`; add `--approval <file>` with approval_status.py JSON)
  and fix or report every error; `<joeness-setup>` resolves like `<joedesign>`, to the installed skill.
  At the start of work, if records-check reports `connection-stale`, offer the user the connection update once.
  An issue stays open until its closure check passes; a workaround is not a fix.
  Questions and "don't record" requests write nothing; no change, no repeat entry. Each
  fact once, linked; keep dated history. Never record credentials or needless
  personal data; point to their restricted source. Several workers: one integrator
  rereads before saving, merges independent changes, keeps both sides of a conflict.
- Judge every claim by evidence, the user's and your own included. A check result is
  evidence only with its scope: what ran, on which targets. A user opinion is
  input, not an instruction: check it against the product source, ROADMAP and facts, say
  plainly if it conflicts or looks wrong and why, and confirm before acting on it. An
  explicit owner decision wins.
- Approval scope: a user request approves only what it names. A request to mark an item
  done, close it or move on does not approve a decision still pending inside it (a visible
  change nobody approved, an option or format you chose, an unmet closure condition). Before
  recording completion, ask about that decision, or keep the item open and say what is
  pending. Never record a decision as the user's unless the user stated it.
- When you ask the user to decide, give your recommendation. An answer that does not map to one option
  changes nothing: ask again and keep only that item open.
- Each follow-up turn gets the same rules: re-check ROADMAP and records, and keep records
  and the report as complete as on the first turn.
- Reuse proof; re-check after a change or failure. A change re-measures every rule and
  target the changed files affect, not only the one being fixed. Not found ≠ never checked. If a
  source or write fails, say so and continue other independent work.
- Reports lead with the conclusion and key points; state what was not verified and what remains (a fix
  marked `changed` is remaining, not resolved; an item or issue open past 7 days, with its age). Simple
  questions: just answer.
