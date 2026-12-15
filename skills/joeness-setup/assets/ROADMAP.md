# Project roadmap

Project scope: <approved delivery goal, or direction pending>.
Product authority: <existing source/section, or undecided>.
Product revision / approval: <revision and approval status as the product source reports them, with date read (JOEFLOW: approval_status.py definition_revision, approval_status, approved_revision, definition_status; `node <joeness-setup>/scripts/revision-line.mjs` prints this whole line from that JSON, with pending_revisions when unapproved); none if the source has no revision record>.
Current stage: <stage and status, or direction pending>.
Next eligible work: <ID> — <status (since YYYY-MM-DD)> — <next step> [<TASK id>](TASK.md#<anchor>); one per open item, joined by `; `.
Status words: not started / in progress / verification pending / on hold / complete / removed from scope.
Line limits: each line or table cell at most 600 characters and 3 links; a stage heading holds only its name and status. Open statuses carry `since YYYY-MM-DD`. Detail lives in TASK; `records-check.mjs` checks these limits.

## Stage <ID> — <approved name> — <status>

Goal: <approved outcome>.
Entry condition: <required predecessor/result, or none>.
Completion condition: <required outcomes and checks; required acceptance separately>.

| ID | Required outcome | Status | Check / completion criterion | Evidence or gap |
| --- | --- | --- | --- | --- |
| <ID> | <independently checkable outcome> | <one status word above; open ones add since YYYY-MM-DD> | <test or target observation; undecided if unknown> | <latest TASK proof or exact gap; related ISSUE if applicable; no Remaining/Gap once complete> |

Check example for a design rule (name rule-table rows, not a script; technical checks apart): DESIGN.md#rule-coverage S1~S6 rows on current inputs, Spot check per row; result lines and stamp in TASK#spacing-v1. Technical (separate): tsc, vitest.

Scope decisions: <authorized scope/order change and reason/source, or none>.
User acceptance: <required scope and approval proof, pending, or not required>.
Optional/later: <separate non-blocking ideas, or none>.
