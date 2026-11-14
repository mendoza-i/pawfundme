# ADR-011: Preserve original commits, versions and Manila dates

- **Recorded on:** 2026-11-07 (Asia/Manila, UTC+08:00).
- **Status:** Adopted at the recorded baseline; operational and validation limits remain below.
- **Source classification:** Explicit user request for recoverability, portfolio growth, future revisions and today’s detailed dated record.
- **Decision timing / evidence:** Version preservation requested before the first app build; detailed record explicitly requested on 2026-11-07.
- **Related requirements:** NFR-007/008/009/012; OPS-006 in [the register](../project/REQUIREMENTS.md).
- **Supersession:** None of the accepted current decisions is superseded as of this record. Historical alternatives described below are retained as context.

## Context

The user wanted to show V1 and V2 side by side and was concerned that work in another chat might overwrite an earlier version. On November 7 they asked for today’s date and a structured account of every discussed decision, mentioning the first commit.

## Decision

Keep original first commit e065415 and existing release tags unchanged. Add the consolidated foundation as a new dated documentation commit. Use Manila dates and exact Git timestamps for milestones; leave uncertain discussion dates uncertain. Preserve each portfolio milestone as a new commit/tag; separate source recovery from deployment/data recovery.

## Alternatives and scope exclusions

Relying on an interface revert button, rewriting the first commit with today’s date, moving old tags, force-resetting work or assuming tags keep two sites live were not chosen.

## Rationale

An honest append-only project history shows growth and allows recovery without falsifying when work happened. Today’s record can explain the original intent without pretending it was present in the initial README.

## Consequences and limits

Local tags are not a remote backup. Separate deployments need separate databases, credentials and hosting. Git does not back up ignored SQLite/photo data. The unrelated project mentioned in the conversation was not inspected or recovered here.

## Revisit when

For each meaningful future release, allocate a new checkpoint and date. Revisit deployment arrangements only with an authorized publishing task; never rewrite old evidence merely to simplify a portfolio story.

## Supporting records

See the [foundation](../project/FOUNDATION.md), [Git chronology](../project/CHRONOLOGY.md), [architecture](../ARCHITECTURE.md), and [decision index](README.md). The original conversation and referenced code establish the source; this document does not create a new external verification result.

## Policy refinement — 2026-11-08

The user now requires `mendoza-i/pawfundme` with `main` only. [ADR-015](ADR-015-canonical-repository-main-only.md) supersedes earlier suggestions to create extra working/release branches. History preservation, original dates and immutable tags remain required. Multiple deployments can pin tags/commits from the same main history.
