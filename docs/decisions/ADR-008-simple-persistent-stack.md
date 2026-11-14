# ADR-008: Use Node 24, SQLite and local browser modules

- **Recorded on:** 2026-11-07 (Asia/Manila, UTC+08:00).
- **Status:** Adopted at the recorded baseline; operational and validation limits remain below.
- **Source classification:** Adopted engineering choice, not a user-mandated framework.
- **Decision timing / evidence:** Implemented in the first application build; modularized further at V1.2.0.
- **Related requirements:** NFR-002 through NFR-005, NFR-009; OPS-001 in [the register](../project/REQUIREMENTS.md).
- **Supersession:** None of the accepted current decisions is superseded as of this record. Historical alternatives described below are retained as context.

## Context

The repository started with only a README. Earlier suggestions mentioned Next.js, PostgreSQL and hosted storage, but no framework or external provider was selected by the user. A small first version needed low installation and operating overhead.

## Decision

Run Node.js 24+ using built-in HTTP, crypto and SQLite; serve browser JavaScript modules, CSS, local fonts and image assets without a compile step or third-party runtime dependencies. Persist a single SQLite database and photo directory separately from Git.

## Alternatives and scope exclusions

A hosted database, cloud object storage, framework/build stack, custom containers and unrelated services are not prerequisites for this local version. They remain possible future choices.

## Rationale

This makes the prototype repeatable with minimal paid-service configuration. Optional browser-test packages are development tools rather than runtime dependencies.

## Consequences and limits

One persistent process/disk is required. Ephemeral serverless filesystems or independent writable replicas do not fit this architecture as-is. Raw photo metadata is not automatically stripped. Hosting costs and capacity must be verified, not assumed.

## Revisit when

Revisit after measured needs for availability, teams, volume, search, media handling or deployment compatibility. Back up and validate migrations; do not make a new stack an incidental dependency.

## Supporting records

See the [foundation](../project/FOUNDATION.md), [Git chronology](../project/CHRONOLOGY.md), [architecture](../ARCHITECTURE.md), and [decision index](README.md). The original conversation and referenced code establish the source; this document does not create a new external verification result.
