# ADR-009: Use a limited private reference for applicant status

- **Recorded on:** 2026-11-07 (Asia/Manila, UTC+08:00).
- **Status:** Adopted at the recorded baseline; operational and validation limits remain below.
- **Source classification:** Adopted implementation choice to complete the application flow without an email service or adopter account.
- **Decision timing / evidence:** Introduced at V1.2.0.
- **Related requirements:** FR-026/027; NFR-005/011; OPS-003 in [the register](../project/REQUIREMENTS.md).
- **Supersession:** None of the accepted current decisions is superseded as of this record. Historical alternatives described below are retained as context.

## Context

A submitted application previously ended without a way for an applicant to check it. Full adopter accounts or email delivery would add services and account operations before they were validated.

## Decision

Issue a high-entropy reference once after applying. Store its SHA-256 hash server-side. Use a POST-body reference for status/withdrawal calls; keep the browser route reference in the fragment. Return status/timestamps, animal information and public shelter contact, never applicant answers or internal notes. Do not email or persist the reference in browser storage.

## Alternatives and scope exclusions

A predictable public application ID, contact-based unauthenticated lookup, automatically published application status or full adopter account system was not chosen.

## Rationale

The limited capability completes the low-cost workflow and avoids exposing private answers. Withdrawal respects a change in the applicant’s circumstances.

## Consequences and limits

Anyone with the reference has its limited powers. A lost reference is not recoverable through an automated flow. Older applications have no retroactive reference. Retention/deletion and account recovery remain operator procedures.

## Revisit when

Revisit if lost references, accessibility, household sharing, recovery needs or measured misuse justify verified contact delivery or adopter accounts. Never widen the response to include answers without a new privacy decision.

## Supporting records

See the [foundation](../project/FOUNDATION.md), [Git chronology](../project/CHRONOLOGY.md), [architecture](../ARCHITECTURE.md), and [decision index](README.md). The original conversation and referenced code establish the source; this document does not create a new external verification result.
