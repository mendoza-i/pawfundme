# ADR-013: Separate a fictional demo from real shelter operations

- **Recorded on:** 2026-11-07 (Asia/Manila, UTC+08:00).
- **Status:** Adopted at the recorded baseline; operational and validation limits remain below.
- **Source classification:** Adopted implementation and reporting boundary consistent with user transparency and budget goals.
- **Decision timing / evidence:** Demo present from V1; explicit admin demo and full-site checks at V1.2.0.
- **Related requirements:** FR-039/040; NFR-010/011; OPS-001 through OPS-006 in [the register](../project/REQUIREMENTS.md).
- **Supersession:** None of the accepted current decisions is superseded as of this record. Historical alternatives described below are retained as context.

## Context

A polished local app can look like an operating charity service. Shared demo access, fictional reports and synthetic animals must not be mistaken for real verification or a place for sensitive applications.

## Decision

Label demo content and use fictional records. Disable real payment links for demo shelters. Gate shared shelter/admin demo entry points on demo mode. Use a new non-demo database, secure admin setup and verified operations for a real pilot. Report local implementation, snapshots, pushes and deployments separately.

## Alternatives and scope exclusions

Collecting real applicant data in a shared demo, claiming local tests establish real care, publishing unreviewed payment links, or presenting an unmonitored test queue as emergency response is not adopted.

## Rationale

The demonstration should communicate the product without creating false claims about people, money, animals or operator capacity.

## Consequences and limits

No public launch, real transaction, partner verification, background check, policy review or monitoring operation was completed here. Hosting, privacy/deletion/retention/recovery, backups, reviewed payments and screening procedures are still operational prerequisites.

## Revisit when

Revisit only when a real pilot is explicitly authorized and each prerequisite has current evidence. Turn demo mode off and keep portfolio data isolated from real users.

## Supporting records

See the [foundation](../project/FOUNDATION.md), [Git chronology](../project/CHRONOLOGY.md), [architecture](../ARCHITECTURE.md), and [decision index](README.md). The original conversation and referenced code establish the source; this document does not create a new external verification result.
