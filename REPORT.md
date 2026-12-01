# Practice Work #13 — Team workflow: issues, branch, pull request, review

**Student (author):** Serik Dias · **ID:** 24B032021 · **Class:** Tuesday 16:00–19:00 · 1 Dec 2026
**AI tool:** Claude (Anthropic), model Claude Opus 5.5, used through the Claude app
**Repository:** `Serik-Dias/Practice-13` · **Baseline commit:** `679a7e8` · **Feature branch:** `fix/duration-feedback`

> Steps that happen on GitHub (issues, pull request, teammate review, merge) are recorded in the submitted PDF with screenshots. Nothing in this file claims a review or merge that did not happen.

## Task 01 — Repository and baseline

- Source: the final code-based Smart Campus checker from Practice 12 (React + Vite).
- `README.md` has setup and test commands. `.gitignore` excludes `node_modules/`, `dist/`, `coverage/`, `.env`, `.env.*`, `*.log`. Verified with `git check-ignore` for `node_modules`, `.env` and `dist`.
- Secret scan of `src/` and `scripts/` for key/secret/password/token patterns: no matches.
- **Baseline commit `679a7e8`:** `npm test` 51/51, `npm run lint` and `npm run build` pass (`evidence13/logs/01–03`).

## Task 02 — Issues

**Issue #1 — Improve feedback for invalid duration > 120 minutes** (labels: `enhancement`, `ux`; owner: Serik Dias)
- *Current:* 121 minutes shows the general message "Duration must be a whole number from 1 to 120 minutes and end by 24:00."
- *Expected:* a specific message that names the entered value and the 120-minute limit.
- *Acceptance criteria:* 121 → "121 minutes is too long. Choose a duration of 120 minutes or less."; reason code stays `INVALID_DURATION`; 0 keeps the general message; 120 is still accepted; booking decisions and fixture unchanged.

**Issue #2 — Add a regression test for 121 minutes** (label: `tests`; owner: Serik Dias; related to #1)
- *Acceptance criteria:* tests for 0, 120 and 121 minutes; re-check overlap, blocked and adjacent intervals; assert bookings unchanged; all existing tests still pass.

## Task 03 — Branch and implementation

Branch `fix/duration-feedback` from `main`. Nothing was pushed to `main` directly.

| Commit | Message | Files |
| --- | --- | --- |
| `cddc79e` | Fix #1: specific feedback for durations over 120 minutes | `src/validation.js`, `src/availability.js`, `src/contract.js` (+8 / −2) |
| `09ca54c` | Test #2: regression tests for 0, 120 and 121 minutes | `src/duration-feedback.test.js` (new) |
| `d556b5d` | Test #2: UI test for the 121-minute message (AI review finding TST-1) | `src/App.test.jsx` |

`src/booking.js`, the booking fixture and the check order are unchanged. The reason code is unchanged; only the visible message for whole numbers above 120 is new.

## Task 04 — Tests

| Case | Expected | Before fix (`main`) | After fix (branch) |
| --- | --- | --- | --- |
| Duration 0 | INVALID_DURATION, general message | general message | general message ✓ |
| Duration 120 | AVAILABLE | AVAILABLE | AVAILABLE ✓ |
| Duration 121 | INVALID_DURATION, "121 minutes is too long. Choose a duration of 120 minutes or less." | general message (R1 **failed**) | specific message ✓ |
| Overlap 10:30 + 60 | OVERLAP | OVERLAP | OVERLAP ✓ |
| Blocked room | BLOCKED | BLOCKED | BLOCKED ✓ |
| Adjacent 11:00 + 30 | AVAILABLE | AVAILABLE | AVAILABLE ✓ |
| Bookings after checks | unchanged | unchanged | unchanged ✓ |
| UI shows the 121 message | visible in the result panel | — | UI6 passes ✓ |

- Command: `npm test` (Vitest). New tests before the fix: **1 failed, 5 passed** (`evidence13/logs/04`). Full suite after the fix: **58/58 passed** (`evidence13/logs/05`). Lint and build pass (`07`, `08`).
- Before/after screenshots of the message: `evidence13/screenshots/before-after-121.png`.

## Task 07 — Simulated AI-agent review (read-only)

The PR diff was reviewed from three perspectives by the AI assistant in a separate pass. Each finding was checked with a probe script (`evidence13/logs/06-ai-review-probes.txt`) or by reading the code. **Limitation:** the reviewer is the same assistant that drafted the change, so the review is not independent; the teammate's human review is the real gate.

| ID | Role | Severity | Finding (file:line) | Verification | Label |
| --- | --- | --- | --- | --- | --- |
| SEC-1 | Security | Low | `Number()` accepts hex and exponent text: `"0x3C"` → 60 minutes (AVAILABLE), `"1e3"` → 1000 (`src/validation.js:15`). Exists on `main` too, not introduced by this PR | Probe output | **Confirmed**, pre-existing → follow-up issue, not a merge blocker |
| SEC-2 | Security | — | "Putting the number into the message allows XSS" (`src/contract.js:15`) | Value is a validated number; React escapes text; probe `"<b>1</b>"` gets the general message, input is never echoed | **Unsupported** |
| PERF-1 | Performance | — | "The message function adds runtime cost" | Runs only on the error path, constant time; bundle 192.50 → 192.74 kB | **Unsupported** |
| TST-1 | Tests | Medium | No UI test shows that the new message reaches the screen | Read `src/App.test.jsx`: only the general message was tested | **Confirmed** → fixed in `d556b5d` (UI6) |
| TST-2 | Tests | Low | Very large values format oddly: `"999999999999999999999"` → "1e+21 minutes is too long…" | Probe output | **Confirmed**, cosmetic → follow-up |
| DOC-1 | Maintainability | Low | The Practice 12 low-code (Appsmith) version still shows the old message, so the two versions now differ | Compare with `evidence/low-code/Rules.js` | **Confirmed**, out of scope → noted |

## Task 08 — Background-agent task (hypothetical, for Issue #2)

**Task:** "On a new branch `agent/issue-2-duration-test` from `main`, add a regression test for a 121-minute request. Use only the fictional fixture. Do not change booking rules or data."

- **Allowed files:** `src/duration-feedback.test.js` (create/edit), read-only access to `src/`.
- **Allowed commands:** `npm ci`, `npm test`, `npm run lint`, `npm run build`, read-only `git status/diff/log`, `git commit` on its own branch.
- **Runtime / sandbox:** isolated cloud sandbox or worktree, Node 20, no network except the npm registry, 15-minute limit, no access to other repositories.
- **Forbidden:** secrets or tokens, production systems, deploying or publishing, pushing to or merging into `main`, editing `src/booking.js`, the fixture or CI settings, deleting or weakening existing tests, adding dependencies.
- **Required output:** branch + diff, raw `npm test` and lint output, build result, and a PR description linking #2 that lists files changed, tests run and anything not run.
- **Human approval:** a teammate reviews the diff and reruns `npm test` locally; only a human can approve and merge.
- **Rollback:** if a problem appears after merge, `git revert <merge commit>` in a new PR; the agent branch is deleted after merge or rejection.

## Reflection

To be completed after the teammate's review: what the review prevented or improved (see the PDF).
