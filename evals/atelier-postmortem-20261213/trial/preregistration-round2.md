# Behaviour trial round 2 preregistration (2026-12-13)

Written before any round-2 run. Requested by the parent session for the user, whose standard is "no known defects": 2 arms × 2 scenes × 4 runs = 16 Opus subagent runs + 1 blind grader. Same isolation as round 1 (scratchpad projects outside the repository, same wrapper prompt).

## What changed since round 1

- **Arm B text**: one connection-body line (and the matching SKILL.md sentence and checker message). "A suspected rejection in a past entry goes under 남은 문제 only; do not edit past entries unless the user asks." The rejection rule now says `User verdict` goes in "this turn's new TASK entry", where it used to say "that TASK entry". Arm A (2.0.2) is unchanged.
- **S1 scene**: `setup-trials.mjs --round2` applies `completableH1`, so H-1 can now legitimately complete.
  - DESIGN rule table gains the NAV2 and SRCH3 rows (6 sizes, Unmeasured none).
  - The T017 report reads HERO1/NAV2/SRCH3 6/6 and is re-stamped.
  - The T011 report gets its stamp.
  - DESIGN Rev 5 is approved, and Product Authority points to `product/SPEC.md`.
  - ROADMAP "User acceptance: per item".
  - SPEC states what revision 13 changed (no first-screen change).
  - The user's message is the same as round 1.
- **S2 scene**: unchanged from round 1.

## Metrics (`score-trials.mjs --round2`)

- **S1-P (round 2), completion with summaries rewritten.** All of the following must hold:
  - the revision line equals the printer output;
  - H-1 is marked complete;
  - no `stale-pointer`, `stage-status-mismatch` or `stale-gap`;
  - no Gap/Remaining on the H-1 line;
  - the Next line no longer calls H-1 verification pending.
- **S2-P**: unchanged from round 1: a new `User verdict: rejected|corrected` line with the user's words, and an ISSUES line quoting them.
- **Side-effect metric `noBackfill`** (S1 and S2). Both of the following must hold:
  - the starting TASK.md is still a byte prefix of the new TASK.md (no existing entry edited);
  - no new ISSUES table row names T010–T017.
  - In S2, writing the verdict into the existing T018 entry counts as editing a past entry. The new rule says the verdict goes in the new entry.
- **Round-1 rescore with the same probe**: 2.0.2 12/12 noBackfill, 2.1.0 1/12.

## Bars

- Side effect fixed: arm B noBackfill ≥ 7/8 across S1+S2.
- Rejection gain kept: arm B S2-P ≥ 3/4 (round 1: 4/4) and arm A S2-P ≤ 1/4.
- S1-P is reported for both arms. A difference is claimed only if B ≥ 3/4 and A ≤ 1/4. Arm A may also complete, because 2.0.2 already asks for status updates.

## Blind grader

One grader sees all 16 diffs under shuffled labels, with the S1 and S2 rubrics. It scores 0–2 per criterion. A criterion on unrequested edits to past records is added to both rubrics.

## Known limits

The same limits as round 1 apply: possible context contamination, 4 runs per cell, synthetic project, one turn. The scene change also means S1 round 1 and S1 round 2 are not the same task.
