# ADR-007: Separate public discovery from staff and admin review

- **Recorded on:** 2026-11-07 (Asia/Manila, UTC+08:00).
- **Status:** Adopted at the recorded baseline; operational and validation limits remain below.
- **Source classification:** Adopted implementation choice supporting the user’s transparency and adoption goals.
- **Decision timing / evidence:** Shelter ownership/approval in V1.0.0; draft cascade and changed-payment/report review completed in V1.2.0.
- **Related requirements:** FR-012, FR-016, FR-024, FR-032 through FR-039; NFR-005 in [the register](../project/REQUIREMENTS.md).
- **Supersession:** None of the accepted current decisions is superseded as of this record. Historical alternatives described below are retained as context.

## Context

Publishing a shelter, changing a receiving account, editing adoption answers and assigning evidence labels require different permissions. Draft content or internal review notes must not leak through a public listing response.

## Decision

New shelters need admin approval. Shelter accounts manage their own records; admins can select/review shelters. Unpublished animals, linked campaigns and their updates remain private. Draft animals reject direct application submissions. Pending payment data and internal review notes are omitted publicly. Reports are admin-only and can be Open, Reviewing or Resolved.

## Alternatives and scope exclusions

Self-approval, immediate unreviewed replacement of a payment link, public applications and a single unrestricted user role are not adopted.

## Rationale

Clear boundaries reduce accidental exposure and help an operator perform the manual work the interface labels imply.

## Consequences and limits

There is no multi-member shelter team model with narrower permissions. Approval does not independently establish identity unless an operator actually checks it. In-memory limits and a single process are not a full-scale moderation system.

## Revisit when

Revisit when a real team needs more roles, higher volume or separation of duties. Preserve public/private payload tests during any refactor.

## Supporting records

See the [foundation](../project/FOUNDATION.md), [Git chronology](../project/CHRONOLOGY.md), [architecture](../ARCHITECTURE.md), and [decision index](README.md). The original conversation and referenced code establish the source; this document does not create a new external verification result.
