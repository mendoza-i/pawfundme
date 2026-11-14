# ADR-012: Use lightweight Facebook recruitment instead of making interviews a blocker

- **Recorded on:** 2026-11-07 (Asia/Manila, UTC+08:00).
- **Status:** Adopted at the recorded baseline; operational and validation limits remain below.
- **Source classification:** Explicit user time constraint and intended Facebook channel; experiment details remain proposals.
- **Decision timing / evidence:** Clarified in discussion before the application build; no real outreach executed in this conversation.
- **Related requirements:** FR-006; VAL-001 through VAL-008; OPS-005 in [the register](../project/REQUIREMENTS.md).
- **Supersession:** None of the accepted current decisions is superseded as of this record. Historical alternatives described below are retained as context.

## Context

The assistant initially proposed formal interviews. The user said they lacked time to do them and planned to reach people through Facebook. Skipping formal interviews does not establish that the workflow or market is validated.

## Decision

Do not block development on formal interviews. Recommend recruiting a small volunteer/shelter cohort through permitted organic Facebook posts and observing completed requests, updates, application reviews and effort. Keep real outreach a separate authorized action.

## Alternatives and scope exclusions

Five shelter/ten donor/three clinic interviews, a six-week cycle, multiple pilot sizes and a nine-out-of-ten evidence goal were suggestions, not commitments. Paid ads and automatic social posting were not implemented.

## Rationale

Behavioral observation can test the actual workflow with less scheduling overhead. Completed care records and volunteer burden are stronger evidence than likes alone.

## Consequences and limits

No posts, messages, interest form, partner signup, usage measurement or conversion test was executed. The market scan was blocked. Revenue ideas such as optional support, reporting subscriptions or sponsorship remain unvalidated.

## Revisit when

Revisit when actual recruitment, workflow friction, operating effort or competitor evidence is available. Record the exact sample, date and metric definitions before declaring validation.

## Supporting records

See the [foundation](../project/FOUNDATION.md), [Git chronology](../project/CHRONOLOGY.md), [architecture](../ARCHITECTURE.md), and [decision index](README.md). The original conversation and referenced code establish the source; this document does not create a new external verification result.
