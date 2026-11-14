# ADR-001: Focus on small Philippine shelters

- **Recorded on:** 2026-11-07 (Asia/Manila, UTC+08:00).
- **Status:** Adopted at the recorded baseline; operational and validation limits remain below.
- **Source classification:** Explicit user direction; assistant narrowed the initial concept into shelter-led workflows.
- **Decision timing / evidence:** Established in discussion before V1.0.0; exact message date unavailable. Philippines was explicitly selected.
- **Related requirements:** FR-001, FR-002, NFR-001; VAL-001, OPS-005 in [the register](../project/REQUIREMENTS.md).
- **Supersession:** None of the accepted current decisions is superseded as of this record. Historical alternatives described below are retained as context.

## Context

The original concept was GoFundMe-like fundraising for pet lovers. The user clarified that the priority is small, struggling shelters, and that the app should be free for them. The Philippines was selected as the launch country. A broad individual-pet-owner fundraising marketplace would create additional identity, moderation and payout questions before the basic shelter workflow is validated.

## Decision

Prioritize shelter and rescue-volunteer accounts in the Philippines. Connect a named shelter’s animals, specific care requests and updates. Keep core participation free. Treat a city/regional pilot as a recommendation rather than a selected place or committed launch.

## Alternatives and scope exclusions

A global launch, an unrestricted marketplace for individual owners, and preparing every possible service were broader alternatives. Charging small shelters for the core workflow conflicts with the user’s current goal.

## Rationale

A narrower audience makes the first workflow and operating burden easier to test. It also keeps the user’s intended beneficiaries visible in product choices.

## Consequences and limits

The application does not prove that its workflow suits real small shelters. The named demo organizations are fictional. No launch partner, pilot city, date or operator capacity has been secured.

## Revisit when

Revisit after actual shelter use, a new explicit target audience, or evidence that the current workflow excludes the intended beneficiaries. Do not expand publishers to individual owners incidentally.

## Supporting records

See the [foundation](../project/FOUNDATION.md), [Git chronology](../project/CHRONOLOGY.md), [architecture](../ARCHITECTURE.md), and [decision index](README.md). The original conversation and referenced code establish the source; this document does not create a new external verification result.
