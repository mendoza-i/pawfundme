# ADR-014: Keep page modules, shared rules and a dated decision trail

- **Recorded on:** 2026-11-07 (Asia/Manila, UTC+08:00).
- **Status:** Adopted at the recorded baseline; operational and validation limits remain below.
- **Source classification:** Explicit user request for future revisions; module split and record format are implementation/process choices.
- **Decision timing / evidence:** Module split in V1.2.0; consolidated requirements, ADRs and journal created on 2026-11-07.
- **Related requirements:** NFR-009/010/012; all affected functional requirements in [the register](../project/REQUIREMENTS.md).
- **Supersession:** None of the accepted current decisions is superseded as of this record. Historical alternatives described below are retained as context.

## Context

The site grew from a README into public discovery, care, adoption, shelter and admin flows. Future changes need to preserve accepted identity, permissions, data and earlier versions without repeatedly rebuilding everything.

## Decision

Share workflow constants between server and browser; centralize escaping/fields/icons; separate dashboard, application and content views; retain base identity CSS and full-site layout CSS. Maintain a canonical project index, requirement IDs, ADRs, a chronology and dated journals.

## Alternatives and scope exclusions

A total framework rewrite, disconnected duplicated status vocabularies, an undifferentiated conversation dump or rewriting past decisions in place were not chosen.

## Rationale

Smaller modules and stable decision IDs let a future change find its scope, reason, checks and migration implications. Journals preserve sequence while requirements describe current commitments.

## Consequences and limits

The app still has a central server and public-page coordinator; this is modest modularity, not a distributed architecture. Documents can drift unless future work updates them. A recorded assumption is not automatically validated.

## Revisit when

Add a new ADR for a changed payment model, privacy boundary, audience, business model, storage architecture or identity. Keep ordinary fixes proportional. Follow project/MAINTENANCE.md and preserve source/data separately.

## Supporting records

See the [foundation](../project/FOUNDATION.md), [Git chronology](../project/CHRONOLOGY.md), [architecture](../ARCHITECTURE.md), and [decision index](README.md). The original conversation and referenced code establish the source; this document does not create a new external verification result.

## Policy refinement — 2026-11-08

Future implementation and documentation revisions use `main` only in the explicitly named canonical repository. See [ADR-015](ADR-015-canonical-repository-main-only.md). The modularity and stable-ID decisions remain unchanged.
