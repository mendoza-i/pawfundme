# ADR-005: Use final-donation language with stated exceptions

- **Recorded on:** 2026-11-07 (Asia/Manila, UTC+08:00).
- **Status:** Adopted at the recorded baseline; operational and validation limits remain below.
- **Source classification:** User initially requested no refunds; the refined policy was recommended during design and included in the build.
- **Decision timing / evidence:** Discussed before V1.0.0; current policy retained at V1.2.0.
- **Related requirements:** FR-017/018; OPS-002 in [the register](../project/REQUIREMENTS.md).
- **Supersession:** None of the accepted current decisions is superseded as of this record. Historical alternatives described below are retained as context.

## Context

An absolute no-refund promise could conflict with provider disputes, mistakes, fraud or applicable rights. Care targets can be missed, treatment can change, an animal can die, or funds can exceed the listed need.

## Decision

Describe donations as generally final, subject to applicable rights, payment-provider rules and the receiving shelter’s policy. Require a change-of-use/unused-funds policy on each request and donor acknowledgement before leaving for payment. Restricted support should not be redirected without permission.

## Alternatives and scope exclusions

An unconditional no-refund guarantee and automatic unrestricted redirection of excess funds are not adopted. The platform does not invent legal waivers or handle refunds on behalf of an external provider.

## Rationale

Explaining what happens when plans change supports the transparency goal and avoids promising more control than a direct-link service has.

## Consequences and limits

The policy text is not legal review. The app does not capture a separate per-donor redirection choice, settle disputes, or enforce external refunds. A Philippine pilot needs an actual provider and reviewed procedures.

## Revisit when

Revisit before real money is accepted or if payment architecture, applicable rules or shelter policy changes.

## Supporting records

See the [foundation](../project/FOUNDATION.md), [Git chronology](../project/CHRONOLOGY.md), [architecture](../ARCHITECTURE.md), and [decision index](README.md). The original conversation and referenced code establish the source; this document does not create a new external verification result.
