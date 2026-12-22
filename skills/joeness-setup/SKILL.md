---
name: joeness-setup
description: Use when the user asks to install or connect JOENESS in a project, organize its working documents, or revise or detach its project setup. Ordinary coding, questions, and status updates do not require setup.
---

# JOENESS Setup

Make project goals, current work, evidence and unresolved risks retrievable by
their owners. Write each detailed fact once; link it from relevant summaries.
Write concisely at source, retaining cause, uncertainty, evidence and approval
boundaries. Current views stay bounded so the next action stays visible: a ROADMAP
line or cell at most 600 characters and 3 links, a stage heading only its name and
status, and per-file budgets with lossless archives (below). No history purge.

"Install JOENESS in this project" requests a project setup proposal, not a
personal package installation. Show changed paths, ownership transfers and
recording scope; apply after approval. No global payload, background worker,
stage engine, vendor routing or product/design decision-making.

## Light or full setup

Choose before proposing. **Light** is the default for a new or small project:
[assets/light/AGENTS.md](assets/light/AGENTS.md) as the connection body and one
[NOTES.md](assets/light/NOTES.md) at the root, nothing else. It keeps what a fresh
agent cannot rebuild from code: decisions with the user's words, date and reason,
options tried and ruled out, what was not verified, and the next step. Trials on
Claude Opus 5.5 (2026-12-22) found the model already refuses forged approvals, names
conflicts and keeps stated limits without rules; the light body adds only the record
and "done means checked", at about a sixth of the full body's size.

Propose **full** setup (the rest of this skill: ROADMAP, TASK, ISSUES, DESIGN, the
long body) when the user asks for it, or the project has staged required items whose
Checks gate completion, JOEFLOW revisions or JOEDESIGN report stamps to track,
several workers sharing records, or a NOTES.md past its 20KB budget. Say which one
you propose and why. A project already on full setup stays on it; moving either way
is a setup revision the user approves, and keeps every live fact and link (old
records stay where they are and NOTES.md links them, or they are folded into the
four owners). In a light project, `records-check` checks the NOTES.md budget and the
light connection rules; `--complete` does not apply. The sections below describe
full setup unless they say otherwise.

## Inspect and normalize

Inspect the explicit root, AGENTS hierarchy, Git state, project goals, active
plans, work records, relevant code/target and linked proof. Follow topic links
as needed; do not exhaustively reread unrelated code, assets or history.
Current evidence outranks stale status; handoffs locate sources, not new scope.

An approved full JOENESS setup establishes these canonical project files:
[AGENTS.md](assets/AGENTS.md), [ROADMAP.md](assets/ROADMAP.md),
[TASK.md](assets/TASK.md), [ISSUES.md](assets/ISSUES.md) and
[DESIGN.md](assets/DESIGN.md). ROADMAP is required, not an optional connection
to an arbitrary plan. Existing documents are inputs to normalization.
Retain compliant content; do not rewrite it just for appearance.
Where a role has no content, state "none", "not applicable" or "undecided"
truthfully. Do not invent issues, visual approval, goals or a staged sequence.

| Owner | Stores | Excludes |
| --- | --- | --- |
| AGENTS | Concise work rules, owner paths, reading/update triggers | Work history, progress, copied checklists |
| ROADMAP | Project delivery scope, ordered stages, required outcomes/checks, current states, gaps, next eligible work | Common operating rules, ownership tables, detailed execution/research |
| TASK | Per-work result, changed files, target/check/result/limits, proof; links roadmap item | A second current-stage ledger, reusable research detail |
| ISSUES | Open defects and effective workarounds: cause/uncertainty, residual risk, closure condition and proof link; one-line log of user rejections and corrections with a pattern tag | Every unfinished feature, complete task logs |
| DESIGN | Visual rules and authority/version/scope; approved versus proposed changes | Product meaning, delivery progress, execution proof |
| Library/ | Topic-based research, references and reusable technical knowledge with sources | Current progress, adopted product/design approval, competing plans |

Existing Product/decision authorities retain product meaning; do not create a
mandatory PRODUCT.md or replace them with ROADMAP. DESIGN may link an existing
approved visual source without copying it. A project keeps one DESIGN.md with
one `## Rule coverage` table (rule, check, spot check, layouts, sizes, states,
unmeasured, result link): this asset's table, or, where JOEDESIGN's DESIGN template
is already used, its Rule Coverage table with a Result column added; do not
duplicate rules across two tables or files. Canonical file names do not permit
overwriting an occupied file or bypassing project instructions.

For each existing source, check project, goal, scope and currency before using
it. A feature plan or evaluation run cannot represent the whole project.
Propose exact old section → new owner mappings. Transfer live ownership, keep
dated evidence and links, and mark superseded live summaries as historical or
limited in scope. Do not leave two active roadmaps. Preserve distinct decisions,
completed work, pending checks and effective workarounds. If a required transfer
is not authorized or cannot preserve its sources, report incomplete normalization,
not complete setup. Do not silently fall back to the old arbitrary-plan model.

Library uses topic files (for example research.md or references.md), not date
folders. Use an existing relevant topic/section before adding a file; split only
for independent retrieval/reuse/update needs or demonstrated navigation burden.
Create the folder when there is material to store, not empty placeholder notes.
Record source, checked date, observation versus inference, applicable scope and
remaining uncertainty. A research suggestion is not an adopted decision.
A one-off review normally belongs in TASK. Keep brief completion methods on
ROADMAP items; link an existing reusable method if detail warrants it. Do not
automatically create an EVALUATION.md, criteria file or report for each role.

## Proposal and application

Show:
- Actual files/sections to retain, create, transfer or mark superseded.
- A short AGENTS connection: exact owners, task-based reads/updates, concise
  records, stage-completion gate and the report principle below.
- Routine factual recording scope and preserved code/Product/approval boundaries.
- Unknown goals/criteria and any ownership conflict that prevents complete setup.
- When adding or replacing a body: outside-block AGENTS rules that would conflict
  with it (tool, commit or recording rules) with a proposed resolution, and ROADMAP
  required items lacking the Check the body relies on. Do not edit either silently.
- For a Git project used with Claude Code, optionally offer the
  [between-turn change notice](references/changes-hook.md) as a separate item.

Inspection/proposal alone authorizes no writes. Approval covers only this plan.
Within agreed recording scope, routine facts need no repeated approval.
A no-record request does not cancel separately authorized implementation.
Carry these recording boundaries into the short project connection: never copy
credentials or unnecessary personal data into records, reports or Git. Preserve
meaning with a redacted summary and an authorized restricted source locator
that does not itself expose secrets. If storage/access scope is unclear, leave
raw material at its source and report the evidence-access gap, not missing proof.

Use [project-setup.ps1](scripts/project-setup.ps1) for the owned AGENTS block.
It supports Windows PowerShell and an explicit Git root; do not run git init
for a non-Git project. Offer the proposed text/manual handoff instead.

1. Check with `-Check -ProjectPath <root>`. An oversized AGENTS or a block beyond
   the observed initial window is blocked. Do not displace or shorten user rules.
2. Apply the approved body with `-Apply -ExpectedRoot -ExpectedTargetHash
   -ExpectedStateHash -ManagedBodyBase64`; use actual Check values and UTF-8 body
   without markers. Recheck after any authorized outside-block AGENTS edit.
3. Only `current` confirms block application. `partial` names unresolved files.
   Inspect current targets before retrying. No blind retry or completion claim.
4. Verify actual instruction delivery separately in a fresh project context,
   when authorized and available; otherwise report that check unverified.

Hashes are lower-case SHA-256 or `absent`. The helper owns only JOENESS-SETUP
markers and .joeness/setup-state.json. State is the applied-block baseline,
not task memory, approval or a document-quality certificate. Keep it portable.
Edited/unowned/legacy markers, malformed state or root/source drift require
inspection and a scoped correction. Do not reseed state, move markers, replace
the whole file or overwrite outside bytes to bypass a conflict.

Other document edits are semantic work within the approved mapping, not helper
automation. Approved history transfer outside the block must preserve evidence;
do not copy this skill or the design proposal into AGENTS. Report per-file partial
application truthfully; block success cannot hide an unfinished document transfer.

## Roadmap and suitability check

ROADMAP states project scope and Product source, current stage and next eligible
work. Beside Product source it records the product definition's revision and
approval status as that source reports them, with the date read (a JOEFLOW project
copies `approval_status.py` `definition_revision`, `approval_status`,
`approved_revision`, `definition_status`); a source without revisions gets `none`.
After each JOEFLOW approval or re-entry, pipe that JSON to
`node <joeness-setup>/scripts/revision-line.mjs` (this skill's folder; or
`--input <file>`, `--date`): it only prints the line, with `pending_revisions`
inside the parenthesis when revisions are unapproved; paste it yourself, since
you still own the ROADMAP edit. Paste it unchanged: decisions and history go to
TASK, and DESIGN or TASK point to this line instead of restating it; records-check
`--approval <file>` fails a line that differs from the printer's output. JOENESS records the reading only; the product
source owns approval. Each stage has an entry condition
and completion condition. Each required
outcome has an ID, status, check/criterion and proof or exact gap. Separate checks
that can independently pass; do not turn every implementation step into a gate.
`Next eligible work:` holds one `<ID> — <status> — <next step> [<TASK id>](link)` per
open item, joined by `; `, with detail in the item line and TASK; a longer existing
line is rewritten into this shape at its next update, history kept in TASK
(records-check `next-shape`).
Write each open status with `since YYYY-MM-DD`; an item or issue open past 7 days is
reported with its age and what it waits for, so the owner decides, closes or holds it.
Use the approved order. A small project can have one stage. With unknown goals,
write a direction-pending boundary and the decision needed, not a fictional stage.
Unconfirmed criteria remain pending and cannot support a completion verdict.
Keep optional/later ideas outside required stage outcomes.

States: not started, in progress, verification pending, on hold, complete,
removed from scope. Holds and missing required checks remain open. Scope removal
requires an authorized decision/reason; retain the item, never count it as passed.
Keep technical verification and required user acceptance distinct.
A question to the user about a decision carries a recommendation; an answer that
does not map to one option changes nothing, and that item alone stays open.
Where a required outcome depends on an external specialist verdict, write its exact
check in that item's Check column, e.g. the [review gate](references/review-gate.md)
command with pinned scope/criteria, current target inputs and result path. The
ordinary per-item check rule then applies; no separate AGENTS line is needed. Never
substitute technical checks for visual compliance. The gate is opt-in to that
required scope, not an always-on engine.
Without a gate, a design-rule Check names rows of the DESIGN rule-coverage table
(which rule, which layouts, sizes, states), not a script: one script that measures
one layout cannot stand in for a rule covering two. Example:
`DESIGN.md#rule-coverage S1~S6 rows on current inputs, Spot check per row; result
lines and stamp in TASK#spacing-v1. Technical (separate): tsc, vitest`.

Before reporting setup complete, read back actual documents, not just templates:
- Is this the whole project's approved scope, not merely an available subplan?
- Are required outcomes independently checkable, with entry/completion conditions,
  accurate proof/gaps and current/next work? Trace each required item.
- Does each fact have one owner? Check forbidden content, competing current
  summaries, obsolete restrictions and unnecessary files, not just field presence.
- Can a maintainer find the next action and its ground without reading all history?
  Does `records-check.mjs` report no errors on the written records?
- Are old evidence, effective workarounds and approval boundaries preserved?

Correct authorized gaps or identify them precisely. Report separately:
connection integrity; document suitability; fresh-context delivery; task-result
verification. A direction-pending starter is not a completed staged roadmap.
User acceptance remains separate. No general performance or token-saving claim.

For competing current summaries or unclear delivery limits, use the scoped
[roadmap diagnosis](references/roadmap-review.md). Review source interpretation
and coverage first; its read-only checks do not certify prose meaning or the
whole project. Keep one current view; old next-work notes remain history.
For an explicitly required planning preflight/projection audit, consume its
[captured execution](references/operation-review.md) without substituting old
output or turning an unreviewed axis into a pass. This does not launch tools.

## Work after setup

Normal sessions follow the short AGENTS connection; do not invoke setup again.
AGENTS governs working method. For content, priority follows the question:
approved owners govern intent, actual target and applicable proof govern facts.
Neither working code nor a newer note grants approval. Resolve conflicts at the
owner; keep only affected verdicts open.

| Work | Read first → as needed | Update within recording consent |
| --- | --- | --- |
| New/resumed work | ROADMAP current item → related TASK, ISSUES and actual target | TASK result, related ISSUES, affected ROADMAP state/next |
| Defect | ISSUES and actual target → TASK proof, ROADMAP impact | TASK check, ISSUES residual risk/closure, affected ROADMAP |
| Visual | ROADMAP scope → DESIGN authority, relevant Library | TASK proof; DESIGN only for authorized decisions; ROADMAP |
| Research | ROADMAP question → relevant Library and sources | Library detail, TASK result/link, affected ROADMAP |
| Direction change | ROADMAP → Product/decision source and relevant evidence | Authorized direction in its owner; ROADMAP scope/order |
| Completion/handoff | ROADMAP required items → linked TASK proof, ISSUES, applicable approval; records-check | Changed facts only; no duplicate handoff ledger |

Read relevant sections, not every file in the row. Before selecting next work
or declaring evidence missing, inspect linked proof and the relevant record index.
Failed lookup does not establish that a check never occurred. Reuse applicable
proof; rerun only for an identified change, failure or uncovered condition.

The worker records execution/checks in TASK and updates affected ROADMAP
state/gap/next before handoff. The investigator records unresolved cause,
workaround, residual risk and closure evidence in ISSUES; a workaround is not
a complete fix. When the user rejects or corrects delivered work, this turn's new TASK entry
says `User verdict: rejected|corrected — "<words>"` and ISSUES gets one row under
`## User rejections and corrections` (date, what, words, pattern, TASK link,
follow-up); a pattern that recurs is proposed as a rule or check. A suspected rejection in a
past entry is reported as remaining work only; past entries are not edited unless the user asks. On verified closure, leave a concise closed status/proof link;
preserve detailed history in TASK, topic knowledge or retrievable Git.
A brief roadmap gap linked to ISSUES is not a second detailed issue record.
If nothing changed, report without appending a repeat verification entry.
Questions, opinions and no-record requests do not cause record writes.

For parallel work on shared records, name one integrator for affected entries;
other workers hand over scoped results and proof instead of overwriting them.
The integrator rereads current entries and compares the working baseline before saving,
merges independent changes, and preserves both sources if intent or approval conflicts.
Leave only the conflict and dependent verdict open; continue independent authorized work.
If the baseline changed, reconcile before retrying. This is not an atomic lock:
the setup helper protects only its AGENTS block/state, not TASK/ROADMAP writes.

Before starting dependent work, check its entry conditions. Independent authorized
work may proceed without falsely advancing a blocked stage. Before declaring a
stage/milestone/release complete, check every required item and actual evidence;
run each item's listed Check, a specialist gate included, on current inputs before
advancing its status. Missing/failed/stale results keep that verdict pending.
Implementation, technical verification, visual compliance and user acceptance
remain separate. The helper rejects invalid claims but cannot intercept direct
document edits or natural-language bypasses; do not claim host enforcement.
optional ideas do not block it. Changing approved scope/order/criteria requires
authorized direction. A finished task does not finish its stage. A read/write
failure does not erase completed implementation: report the handoff gap and
continue independent authorized work.

## Record health check

[records-check.mjs](scripts/records-check.mjs) is a read-only check of ROADMAP, TASK,
ISSUES and DESIGN; [records-check.md](references/records-check.md) lists its rules.
Run `node <joeness-setup>/scripts/records-check.mjs --root <project> --format text`
before a handoff, and with `--complete <item>` (plus `--approval <file>` for a JOEFLOW
source, `--joedesign <dir>` or `JOEDESIGN_HOME`) before marking an item complete. Fix
or report each error; it catches: long or link-chained ROADMAP lines; stage headings,
Next/Current lines, ISSUES `Active issues:` and issue headings that disagree with
their items; Remaining/Gap notes on complete items; a revision line that is not the
printer's output, or DESIGN header lines that restate revision history; files over
budget and links into records or archives that no longer resolve; rejections without
an ISSUES row; visual changes with no later verified stamped report; and aged open
items. It checks record shape and agreement, not prose meaning, approval or visuals.
It also warns `connection-stale` when the project's JOENESS-SETUP block predates this
skill and names the missing rules: offer `-Check` then `-Apply` once; apply only with
the project's approval. A block too old to name records-check never runs it by itself,
so run the check whenever this skill is used in a connected project.

Budgets: ROADMAP 20 KB, ISSUES 20 KB, TASK 40 KB, DESIGN 80 KB. Over budget, offer once
per session to move closed history (closed TASK entries, closed issues, complete stages,
withdrawn or superseded DESIGN revisions whose rules live on in the rule table) into
`<name>-archive.md` with anchors kept and every link repointed; the check then confirms
every link resolves. DESIGN's Rule coverage table is the live contract and is not
counted against the budget; each of its cells keeps only the latest reading (600 chars
at most, `rule-cell-long`), earlier readings live in the TASK entry its Result links. Move after the user agrees; a refusal is the owner's raised budget
in `.joeness/records-check.json` (keys: maxLine, maxLinks, maxHeading, maxRevisions,
ageDays, streak, budgets, visual, rejectionWords), not a silent exception.

For requested history cleanup, retrieve the latest actual detail at an exact
Git commit:path before replacing it with a locator. Older commits do not preserve
uncommitted updates; missing history or ZIP copies are not archives. Keep active
risks and workarounds visible. Do not add an archive engine or rewrite Git history.

## User guidance and reports

After confirmed setup, read [usage.md](references/usage.md). Explain actual
created/changed files, the five roles plus topic Library, recording scope and
ordinary work/resume/no-record requests. State what remains undecided or
unverified. Do not present unused templates as files already created.

Reports lead with the conclusion and key points, and state what was not verified
and what remains (Korean: 보고는 결론과 핵심을 먼저 요약한다. 검증하지 않은 것과
남은 일은 밝힌다.). A fix marked `changed` in a design results list is remaining
work, not resolved; an item or issue open past 7 days is named with its age.
Simple questions need no work report.

A JOEDESIGN report ends with a stamp line, `report-check: ok <chars> chars <sha8>`.
Save the sent report with that line in a file TASK names (e.g.
`work/reports/<date>-<id>.md`) and copy the line to TASK `Report stamp:`; a turn
with no design check writes `none ran`. A turn that changed a style, component,
markup or media file and ran no design check leaves its item open until a later
entry on that item names a saved report whose stamp `--verify` accepts; a stamp
with no saved report, or one written without `--verify`, is not a check. Before changing a ROADMAP item to complete,
run `node <joedesign>/scripts/report-check.mjs --verify <file>` on each report its
TASK entry names and require exit 0. `<joedesign>` stays literal in AGENTS, ROADMAP
and TASK: resolve it only when running, to `JOEDESIGN_HOME` if set, else the installed
joedesign skill folder on this machine. Never write an absolute or user-home path into
a committed project file; `-Apply` refuses a managed body that holds one and `-Check`
lists any in a current block under `warnings`. A missing or mismatched stamp makes it an
unchecked report: the item stays verification pending. Without Node or the script,
write "could not verify" and do not declare completion. The stamp shows only that
the checked text is the saved text in the required form; it does not show that the
numbers are true, stop a rewrite of both, or grant approval or visual acceptance.

## Stop recording, detach, uninstall

"Stop automatic recording" changes the authorized managed body to retain source
navigation but disable record writes; it is not Detach.
"Detach this project" uses a fresh Check then `-Detach` with the three expected
values above. Remove only the unchanged owned block and matching separators;
leave ordinary files, including an empty AGENTS. Edited blocks remain preserved.
Remove an installed change-notice hook as its reference says.
Package uninstall is separate; do not detach projects as its side effect.
Already open sessions may need restarting to reload instructions.
