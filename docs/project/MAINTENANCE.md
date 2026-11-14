# Maintaining this record during future revisions

**Recorded:** 2026-11-07, Asia/Manila<br>
**Policy updated:** 2026-11-08, Asia/Manila<br>
**Applies from:** documentation foundation after V1.2.0; [ADR-015](../decisions/ADR-015-canonical-repository-main-only.md) now requires `main` only in `mendoza-i/pawfundme`.

## At the start of work

1. Verify the canonical origin and that the working branch is `main`; do not create feature/release branches. Inspect `git status`, recent commits and relevant release tags. Preserve unrelated user changes. Use the existing checkout unless the user asks for another worktree.
2. Read `docs/PROJECT.md`, the affected requirement entries, relevant ADRs and current source. Current user instructions take precedence over old assumptions; record the resulting change.
3. Identify whether the request is a requirement, implementation correction, design preference, experiment or operational step. Do not infer a live launch, payment service, partner relationship or fee commitment from a local build request.
4. Use Asia/Manila for user-facing dates. Do not manufacture an exact date or outcome when only a discussion sequence is known.

## During implementation

- Use stable IDs. A replacement decision receives a new ADR number and links back to the older one as superseded.
- ADRs need: recorded date, decision timing/evidence, source classification, status, context, decision, alternatives, rationale, consequences, requirements, validation limits and revisit triggers.
- Keep requirements current: what is accepted, what exists locally, what still needs operations or evidence. Link to a test or code boundary where useful.
- Update architecture for a meaningful module, storage or authorization change. Keep secrets and real applicant information out of examples.
- Keep the accepted brown Aspin/calico identity and low-cost/direct-payment model unless the user asks to change them or explicitly adopts a reviewed new decision.
- Keep schema changes additive when possible. Back up and test data migrations separately from source recovery. Do not assume a Git revert restores a database.

## At a milestone

1. Run checks appropriate to the change. Documentation-only work needs link/structure/factual checks; it does not justify claiming application tests were freshly run.
2. Add `docs/journal/YYYY-MM-DD.md` or append a clearly identified session entry for the same day. Explain request, changed files/behavior, decisions, evidence, failures/blockers, validation, open items and next triggers.
3. Update release notes if application behavior changed. Use a new version and tag for a meaningful portfolio release; a dated documentation checkpoint can have its own descriptive tag without changing the app version.
4. Commit the actual reviewed work on `main` without creating another working branch. Mention the date in the subject when useful, but let Git retain the real commit timestamp. Do not amend the original first commit or move existing tags to make an earlier decision appear contemporaneous.
5. Check the working tree and confirm previous tags remain recoverable. Push/deploy only within the authorized task. Local commits, remote backup, environment snapshots, and live deployment are separate outcomes.

## Suggested journal entry

```markdown
# YYYY-MM-DD — Short milestone

Recorded in Asia/Manila. Baseline/ref: ...

## Request and scope

## Decisions and sources

## Work completed

## Validation actually performed

## Outstanding assumptions and operational work

## Version checkpoint

## Next revisit triggers
```

## Review cadence

No recurring meeting or deadline has been agreed. Update this record when scope changes, a feature is released, an operating prerequisite is completed, a meaningful experiment finishes, or a prior assumption is contradicted. Record measurements with their collection dates and definitions; avoid replacing hypotheses with unqualified success statements.
