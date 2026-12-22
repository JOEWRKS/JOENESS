# Record health check

`scripts/records-check.mjs` reads a project's ROADMAP.md, TASK.md, ISSUES.md and
DESIGN.md (and `*-archive.md` for links) and reports findings. It never writes a file.
It checks record shape and agreement between records; it does not judge prose meaning,
approval, visual quality or whether a check's numbers are true.

A light project (no ROADMAP.md, a non-empty NOTES.md) gets only three checks: the
NOTES.md budget (20KB), the light connection rules (`connection-stale` names any that
are absent), and `--complete`, which is an error there (`complete-needs-roadmap`):
a light project has no items to gate. The result carries `"mode":"light"` (else `"full"`).

```text
node <joeness-setup>/scripts/records-check.mjs --root <project> [--today YYYY-MM-DD]
  [--complete <item-id>] [--approval <approval_status.json>] [--joedesign <dir>] [--format json|text]
```

Exit 0: no errors (warnings may remain). Exit 1: one or more errors. Exit 2: bad
arguments or unreadable input. JSON output is `joeness.records-check.v1`
(`findings[]` with severity, code, file, line, message; `sizes`; `rejection_patterns`).
`--joedesign` defaults to `JOEDESIGN_HOME`; it runs that folder's
`scripts/report-check.mjs --verify` on each saved report of an open item.

| Code | Severity | Rule (ATELIER postmortem defect) |
| --- | --- | --- |
| roadmap-line-long | error | ROADMAP prose line or table cell over 600 characters (1) |
| roadmap-link-chain | error | more than 3 links in one ROADMAP line or cell (1) |
| heading-shape | error | `##` heading over 120 characters, holding a link, or naming two stages (1, 2) |
| duplicate-stage-heading | error | a second heading for the same stage (2) |
| stage-status-mismatch | error | a complete heading with open items, or an open heading whose items are all closed (2) |
| stale-pointer | error | a heading, Current stage or Next line restating an item's status or TASK pointer that the item no longer has (2) |
| stale-gap | error | `Remaining:`, `Gap:`, `Open:` or `Pending:` on a complete or removed item (2) |
| next-stale / next-missing | error | Next eligible work names a closed item, or is missing (1, 2) |
| next-shape | error | `Next eligible work:` is not one `<ID> — <status> — <next step> [link]` per open item joined by `; ` (a part with no item ID, or more than one link for an item) (1) |
| issues-active-mismatch | error | `Active issues:` differs from the open and mitigated entries (2) |
| issue-status-conflict | error | an issue heading and its Status line disagree (2) |
| revision-line-shape | error | the Product revision / approval line is not revision-line.mjs output (3); a plain `none`, with an optional short note in parentheses, is accepted when the project has no `product-definition/*/state.json` |
| revision-line-mismatch | error | with `--approval`, the line differs from what the printer makes of that JSON (3) |
| repeated-history | error | one ROADMAP line or DESIGN header line names more than 3 revisions (3) |
| design-header-long | error | a DESIGN line above the first `##` over 600 characters (3) |
| oversize | error | file over budget: ROADMAP 20000, ISSUES 20000, TASK 40000, DESIGN 80000 bytes (4); DESIGN's Rule coverage table is not counted |
| rule-cell-long | warn | a DESIGN Rule coverage cell over 600 chars: keep the latest reading, earlier readings in the linked TASK entry |
| broken-link | error | a link into a record or archive whose file or heading is gone (4) |
| rejection-unregistered | error | `User verdict: rejected/corrected` without an ISSUES rejection row linking it (5) |
| rejection-suspected | warn | rejection words in an entry with no verdict and no row (5; heuristic word list); report it, do not edit the past entry unless the user asks |
| rejection-pattern | warn | one rejection pattern recorded twice or more (5) |
| unchecked-visual-change | error / warn | `none ran` on an entry that changed a visual file, on an open item, with no later verified stamped report on that item; warn once covered or on a closed item (6) |
| stamp-without-report | error / warn | a stamp with no saved report path (error on an open item's latest stamp) (6) |
| stamp-unverified | error / warn | the saved report fails `--verify`, is missing, or could not be verified (error for the latest stamp; could-not-verify is an error only under `--complete`) (6) |
| stale-stamp | error | `--complete`: the item's last visual change has no stamped report at or after it (6) |
| stamp-predates-change | warn (error for `--complete` on that item) | a visual change recorded under another item after an open item's last stamped report (6) |
| stamp-streak | warn | 3 `none ran` entries in a row on an open design item (6) |
| aged-open | warn | an open item (`since` date, or the earliest date on its line) or open issue (heading date) older than 7 days (7) |
| missing-since | warn | an open item with no `since YYYY-MM-DD` (7) |
| connection-stale | warn | the AGENTS.md JOENESS-SETUP block lacks connection rules this joeness-setup carries (matched by a fixed phrase per rule, whitespace-insensitive, so path/scope adaptation does not trigger it); names the missing rules. Offer `project-setup.ps1 -Check`, then `-Apply` only after the project approves; never apply unasked. A project with no block gets no finding |

Visual files match `\.(css|scss|sass|less|tsx|jsx|vue|svelte|html?|svg|png|jpe?g|webp|avif|gif|mp4|webm|mov)$`
in a TASK `Changed files:` (or `Changed:`) line. A design item is one whose ROADMAP line
names `rule-coverage` or `DESIGN#`. A saved report is a `.md` path on a `Report:` or
`Report stamp:` line, or under a `reports/` folder in the entry.

Project overrides live in `.joeness/records-check.json` (keys: maxLine, maxLinks,
maxHeading, maxRevisions, ageDays, streak, budgets, visual, rejectionWords). The file is
the owner's recorded decision, for example a declined archive move; unknown keys fail.

Boundaries: parsing follows the JOENESS templates (`- ID — name — status` bullets,
`| ID | outcome | status |` rows, `## ID / date / title` entries). Records in another
shape produce fewer findings, not proof of health. `--complete` passing means the
records allow completion; the item's own Check, user acceptance and approval still apply.
