# ADR-006: Use private, shelter-led adoption screening

- **Recorded on:** 2026-11-07 (Asia/Manila, UTC+08:00).
- **Status:** Adopted at the recorded baseline; operational and validation limits remain below.
- **Source classification:** Girlfriend’s safety concern and user adoption request; specific privacy/workflow controls are implementation choices.
- **Decision timing / evidence:** Core screening support in V1.0.0; automatic status sync, withdrawal and completion controls in V1.2.0.
- **Related requirements:** FR-021 through FR-031; NFR-005/011; OPS-003/004 in [the register](../project/REQUIREMENTS.md).
- **Supersession:** None of the accepted current decisions is superseded as of this record. Historical alternatives described below are retained as context.

## Context

The concern about harmful adopters calls for thoughtful screening, not a promise that technology can identify every harmful intention. The example involving snakes was not independently researched and must not become a prevalence claim.

## Decision

Collect only proportionate application details privately. Shelters handle conversations, meetings, home assessment as appropriate, agreements, handover and returns. Record review states, update animal status atomically on completed adoption, reject another completed placement for the same animal, and provide a 14-day manual follow-up reminder and completion flag.

## Alternatives and scope exclusions

Instant adoption checkout, donation-based priority, public applicant details, public blacklists, automated background checks and “abuse-proof” or “verified safe adopter” badges are not implemented.

## Rationale

Shelter knowledge and a practical conversation are central to fit. Privacy reduces unnecessary exposure while keeping a simple form feasible for the first version.

## Consequences and limits

Status updates are records, not proof of screening or safety. The code does not enforce a rigid sequence of interview steps or perform calls, visits, agreements, recovery/deletion or messages. Identity documents and exact addresses should not be submitted in the public form.

## Revisit when

Revisit with shelter experience, operational guidance, privacy review or evidence of a specific gap. More intrusive fields require a clear purpose and suitable secure handling.

## Supporting records

See the [foundation](../project/FOUNDATION.md), [Git chronology](../project/CHRONOLOGY.md), [architecture](../ARCHITECTURE.md), and [decision index](README.md). The original conversation and referenced code establish the source; this document does not create a new external verification result.
