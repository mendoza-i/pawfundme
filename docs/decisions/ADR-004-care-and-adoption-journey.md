# ADR-004: Connect care and adoption through the animal journey

- **Recorded on:** 2026-11-07 (Asia/Manila, UTC+08:00).
- **Status:** Adopted at the recorded baseline; operational and validation limits remain below.
- **Source classification:** Adoption proposed by the girlfriend and relayed by the user; integrated workflow selected during design.
- **Decision timing / evidence:** Adoption added to scope before V1.0.0; tracking and consistency improvements landed in V1.2.0.
- **Related requirements:** FR-002, FR-009, FR-021 through FR-031 in [the register](../project/REQUIREMENTS.md).
- **Supersession:** None of the accepted current decisions is superseded as of this record. Historical alternatives described below are retained as context.

## Context

Fundraising alone stops at obtaining support. Shelters also need suitable homes and capacity for the next rescue. The user asked how fundraising and adoption should fit together rather than become unrelated products.

## Decision

Use one animal page for its story, care needs, shelter, status and related requests. Introduce adoption applications only when the shelter marks it ready. Keep shared expenses at shelter level when assigning them to an animal would be misleading.

## Alternatives and scope exclusions

Separate disconnected fundraising and adoption sites, instant adoption checkout and forcing all expenses onto animal records were rejected for the first version.

## Rationale

The continuing story lets supporters follow rescue, care, recovery and a possible home. A donor, adopter and person sharing a page can all help without using the same action.

## Consequences and limits

Adoption must not hide unsuccessful care or outstanding expenses. The platform does not automatically close all care requests when an animal is adopted, and cannot prove a real-world handover occurred.

## Revisit when

Revisit if shelters cannot maintain the shared record or if real users confuse donations with adoption eligibility. Keep “donations never buy priority” explicit.

## Supporting records

See the [foundation](../project/FOUNDATION.md), [Git chronology](../project/CHRONOLOGY.md), [architecture](../ARCHITECTURE.md), and [decision index](README.md). The original conversation and referenced code establish the source; this document does not create a new external verification result.
