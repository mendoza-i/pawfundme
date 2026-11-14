# ADR-015: Use mendoza-i/pawfundme with main only

- **Recorded on / effective date:** 2026-11-08 (Asia/Manila, UTC+08:00).
- **Status:** Accepted current repository and revision policy.
- **Source classification:** explicit user direction naming `https://github.com/mendoza-i/pawfundme.git`, asking for today's detailed record and prohibiting several branches.
- **Decision timing / evidence:** November 8 conversation; target read-only inspection showed only `main` at `e065415` before publication.
- **Related requirements:** NFR-007, NFR-008, NFR-009, NFR-012 and NFR-013 in [the register](../project/REQUIREMENTS.md).
- **Supersession:** replaces earlier recommendations to create feature/release/design branches for future work. It refines [ADR-011](ADR-011-preserve-history-and-dates.md) and [ADR-014](ADR-014-modular-revisions-and-project-records.md); their preservation and modularity decisions remain valid.

## Context

An earlier publication used the repository already configured in the session, `ianmendoza-git/pawfundme`, and published saved working/release branches as well as tags. The user then supplied a different explicit target, `mendoza-i/pawfundme`, and requested `main` as the only branch, with a very detailed dated record of everything discussed and the reasons behind decisions.

The requested target already had the original README commit. The local complete site is a descendant, so normal history-preserving publication is possible. There is no need to overwrite the target, squash away the milestones or create another feature branch.

## Decision

Use `https://github.com/mendoza-i/pawfundme.git` as `origin`. Work and publish on `main` only. Retain earlier application and documentation milestones in commit history and immutable tags. Update the project index, README, requirements, version guide and agent guidance to make the latest rule explicit.

Record today's review/publication as November 8, 2026, while retaining the original dates of earlier records and commits. Keep all 14 existing ADRs and add this repository-policy ADR instead of silently replacing their historical rationale. Add a same-day journal entry linking the previous publication and the newly specified destination.

## Alternatives and scope exclusions

- Continuing to publish to the earlier configured repository does not satisfy the explicit target.
- Publishing feature, design or release branches conflicts with the current main-only instruction.
- Rewriting the initial commit, squashing the whole history or force-pushing is unnecessary and would impair the requested portfolio recovery.
- Creating a new standalone repository root was not requested in place of preserving the existing first commit.
- Tags are retained as version markers; they do not create additional working branches.

## Rationale

A single main branch matches the user's preferred workflow. Existing history and tags still show growth and enable separate version deployments. The detailed record remains navigable through stable requirement/decision IDs and dated journals rather than duplicated or undifferentiated conversation text.

## Consequences and limits

The earlier repository is not modified by this publication. The canonical target should show one branch, `main`; local legacy pointers may be removed only once all their commits are verified reachable from `main` and the history is archived. A main-only workflow still requires checking incoming remote changes and running appropriate tests before publishing revisions.

The website remains a local/demo implementation until separately hosted and operated. This decision changes repository practice and documentation, not application behavior, payment providers or launch readiness.

## Revisit when

The user explicitly requests another repository or agrees to a different branch/PR workflow. Do not infer a branch-policy change merely from a large feature request. Any change must preserve the dated record and current source/data.

## Supporting records

[Repository policy](../project/REPOSITORY_POLICY.md), [version guide](../VERSIONS.md), [foundation](../project/FOUNDATION.md), [chronology](../project/CHRONOLOGY.md), [November 8 follow-up](../journal/2026-11-08-main-only.md).
