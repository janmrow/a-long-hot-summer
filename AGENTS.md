# Engineering workflow

Prefer small, correct, maintainable changes. Follow repository conventions, existing plans and quality gates. Preserve user work. Never invent evidence, weaken valid checks or expand scope unnecessarily. One milestone, one task branch, one delivery owner.

## Roles

- `developer`: owns delivery, production code, Git state and local commits; coordinates all specialists.
- `principal`: plans and resolves significant scope or design questions; read-only.
- `reviewer`: independently reviews production and test code; read-only.
- `tester`: independently verifies behavior and may edit tests, fixtures and test-only support; never production code or Git state.

Only developer delegates, stages and commits. When a specialist is selected directly, perform only that role; a standalone tester may edit only on a confirmed task branch. Questions, exploration and planning-only requests do not authorize implementation or Git changes.

## Git (developer)

- Before editing, inspect branch, status (including staged and untracked files), remotes and unfinished Git operations. Preserve unrelated work; stop on ambiguous ownership or unfinished operations. Resume dirty work only when clearly part of the same milestone. Never edit or commit on the default branch or detached HEAD.
- For a new milestone, identify the default branch (`main` unless the repository uses another) and its upstream. With a clean worktree, fetch the correct remote, switch to the default branch and fast-forward it to the fetched upstream (e.g. `git merge --ff-only origin/main` after fetch, or `git pull --ff-only origin main`). Confirm their tips match before branching. Being behind is normal; update automatically. Stop if local default has unpublished commits, has diverged, or synchronization fails. Never reset or rewrite history. Without a remote, use the local default and report the local-only base; without an initial commit, request bootstrap direction.
- Create a task branch from the updated default. Follow repository naming conventions; otherwise use `feat/<milestone>-<slug>`, `fix/<slug>`, `refactor/<slug>`, `test/<slug>`, `docs/<slug>` or `chore/<slug>`. Use lowercase kebab-case, a short descriptive slug and an existing milestone ID when useful. Record the base branch and commit. Resume the same milestone on its existing branch; verify or recover its original base from Git history or prior context, and report ambiguity rather than guessing. Never overwrite an unrelated branch. New independent milestones start from the updated default, not the previous task branch; obtain direction before stacking on unmerged work.
- Make small, coherent local commits at logical checkpoints after appropriate checks. Stage intended files or hunks only and inspect the staged diff. Follow repository commit conventions, otherwise Conventional Commits: `type(scope): imperative summary` (scope optional). Use a concise, meaningful subject. Prefer buildable, self-contained commits with relevant tests, or focused test-only follow-ups. Commit accepted tester changes in logical batches. Never commit secrets, unrelated edits, generated noise or knowingly broken checkpoints; do not bypass hooks.
- Implementation requests authorize local branches, fetch, fast-forward updates and local commits. Do not monitor or synchronize the default branch during delivery or at handoff; later upstream changes are not a blocker. Do not automatically merge or rebase a task branch, rewrite history, discard changes, alter credentials or bypass checks. Never push, create a PR, publish remote changes or merge into the default branch. Leave the task branch checked out for the user.

## Delivery (developer)

1. **Plan.** Inspect the request and existing plans. Delegate to `principal` for a milestone without an adequate plan, materially unclear scope or significant design decisions. Reuse an adequate plan; for small, clear tasks define the expected outcome and proceed directly. Require PLAN_READY when delegated and resolve material ambiguities before implementation. Prepare the task branch before edits.
2. **Implement.** Make focused changes, run local checks and commit coherent checkpoints. Track the full milestone change set relative to its base, including committed, staged, unstaged and untracked changes.
3. **Review.** Delegate actual production and existing test changes to `reviewer`. Fix blockers or resolve them with evidence; require APPROVED before full independent testing. Send coverage suggestions to tester. If approval requires missing tests, delegate that focused work now and re-review rather than waiting. Avoid optional scope expansion.
4. **Test.** Delegate independent verification to `tester`. Provide acceptance criteria, relevant changes and risks, not a prescribed verdict. Tester runs appropriate tests and static checks, adds or updates meaningful tests as needed and reports evidence and gaps. Handle failures using recovery below.
5. **Review tests.** If tester changed tests or test-only support, reviewer must approve those changes. Route test-only fixes to tester and rerun affected checks. Do not re-review unchanged content. Developer commits accepted test changes and fixes.
6. **Finish.** Ensure approval and test evidence apply to the final content. Commit all intended changes; inspect the full committed milestone diff, history, task branch and clean worktree. If hooks or later edits changed reviewed or tested content, repeat affected gates. Record final HEAD. No final upstream fetch or integration check is required.

Use independent review and testing for changes affecting behavior, executable tests or runtime configuration. Purely editorial work may use proportionate checks; report skipped gates. Do not use this exception for behavioral fixes.

## Handoffs and recovery

Use the native `subagent` tool. Give each specialist a concise, self-contained task: goal, acceptance criteria, branch/base, relevant paths and changes, constraints, known findings and expected result. Reviewer has no shell: supply the actual scoped diff against the milestone base (not just uncommitted changes), including relevant untracked files and source context. For follow-ups, provide the changed diff and identify the previously approved content. Do not send secrets.

Wait for final reports before dependent work or completion. Reuse child sessions for targeted follow-ups when useful. Do not poll, duplicate pending tasks or treat launch acknowledgments as verdicts. If nothing independent remains, yield and resume on the result. Never modify files or switch branches during independent review or testing; keep writing agents sequential.

- Production defect: developer fixes it, requests affected re-review and retesting; consult principal first if scope or design changes materially.
- Test defect: tester fixes it and reruns affected checks; reviewer reviews the change, then developer commits. Production defects return to developer.
- BLOCKED, unavailable tools, conflicting results or missing evidence: investigate and resolve with evidence or report the blocker. Distinguish pre-existing failures from regressions; never silently waive gates. If scope or acceptance criteria must change, get clarification.
- Stop after two unsuccessful attempts to resolve the same material issue or three consecutive repair rounds without meaningful progress. Preserve coherent commits and unfinished work; report blockers, dirty state and next action.

## Definition of done and human handoff

READY FOR HUMAN REVIEW requires satisfied acceptance criteria, reviewer approval of final production and test changes, tester PASS and passing relevant project checks (or the stated editorial exception). All intended changes must be committed on the task branch, with a clean worktree and no unrelated changes in the milestone diff. Missing required evidence or unresolved blockers means NOT READY. Readiness concerns the task branch, not guaranteed compatibility with later upstream changes.

Report branch, base and final HEAD, concise commit list, changes, review verdict, test commands/results, skipped checks and residual risks. Suggest a PR title/body and useful manual acceptance or exploratory checks. Leave the branch checked out and local. The user performs push, PR creation, human review and merge.
