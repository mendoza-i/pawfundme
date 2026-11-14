# ADR-003: Prefer a clear evidence record to blockchain

- **Recorded on:** 2026-11-07 (Asia/Manila, UTC+08:00).
- **Status:** Adopted at the recorded baseline; operational and validation limits remain below.
- **Source classification:** User asked about blockchain and transparency; assistant recommendation adopted in the authorized build.
- **Decision timing / evidence:** Discussed before V1.0.0 and retained through V1.2.0.
- **Related requirements:** FR-010 through FR-014; NFR-002/003; VAL-002 in [the register](../project/REQUIREMENTS.md).
- **Supersession:** None of the accepted current decisions is superseded as of this record. Historical alternatives described below are retained as context.

## Context

The desired trust outcome is evidence that support was used for care. A blockchain transaction or unaltered uploaded document does not establish that a receipt is genuine, a payment settled, or an animal received treatment.

## Decision

Use normal persistent storage, restricted staff permissions, dated append-only updates and an internal audit record. Distinguish shelter-reported care stages from Shelter-reported, Receipt attached and Provider-confirmed evidence labels. Only an admin may assign Provider-confirmed after an independent check.

## Alternatives and scope exclusions

Blockchain, crypto tokens, wallets and immutable-ledger claims are excluded from the MVP. A cryptographic digest of records could be reconsidered later for record-integrity purposes; it would not prove care.

## Rationale

The chosen controls address provenance and accountability directly, cost less, and fit ordinary shelter/user workflows. Admitting uncertainty is more useful than a generic verified badge.

## Consequences and limits

The database operator can alter underlying storage. The application enforces permissions and append-only behavior through its API, not universal immutability or truth. Redacted evidence is supplied as HTTPS links, not an authenticated provider feed.

## Revisit when

Revisit if a concrete integrity threat remains unsolved after ordinary controls and can be addressed without confusing record integrity with truthful real-world evidence.

## Supporting records

See the [foundation](../project/FOUNDATION.md), [Git chronology](../project/CHRONOLOGY.md), [architecture](../ARCHITECTURE.md), and [decision index](README.md). The original conversation and referenced code establish the source; this document does not create a new external verification result.
