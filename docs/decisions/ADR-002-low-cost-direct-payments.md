# ADR-002: Use low-cost direct shelter payments

- **Recorded on:** 2026-11-07 (Asia/Manila, UTC+08:00).
- **Status:** Adopted at the recorded baseline; operational and validation limits remain below.
- **Source classification:** Explicit user cost constraints; adopted implementation choice for payment handling.
- **Decision timing / evidence:** Direct-payment direction adopted before V1.0.0; admin review of changed destinations added in V1.2.0.
- **Related requirements:** FR-009, FR-015, FR-016, FR-019, FR-020; NFR-001/002; OPS-001/002 in [the register](../project/REQUIREMENTS.md).
- **Supersession:** None of the accepted current decisions is superseded as of this record. Historical alternatives described below are retained as context.

## Context

The user asked whether the app could cost nothing or require only a one-time gateway payment. Holding donations, building escrow, or paying providers directly adds integration and operating obligations. A gateway’s exact pricing was not researched successfully.

## Decision

Use shelter-owned/authorized HTTPS payment destinations. PAWFUND Me does not collect or hold funds. Staff-submitted changes require admin approval, while the prior approved destination stays active. Keep the local runtime free of paid services and third-party runtime dependencies.

## Alternatives and scope exclusions

Integrated local checkout, a wallet, custom escrow, direct vet/vendor settlement and transaction-level reconciliation remain deferred. QR support was discussed but is not implemented. No GCash/Maya integration or particular gateway was selected.

## Rationale

Direct links let the prototype test discovery, evidence and adoption without a payment backend. Separating local cost from hosting and transaction charges avoids an unsupported “free forever” promise.

## Consequences and limits

The app cannot know how much arrived, calculate net settlement fees, issue refunds, or allocate each donor’s payment. Manual account ownership review is still necessary. Hosting, storage, domains, payment-provider charges and review labor may recur.

## Revisit when

Revisit only when real usage justifies integration and a provider’s fundraising/payout capabilities, fees, credentials and operating requirements are verified. Core shelter charges require an explicit product decision.

## Supporting records

See the [foundation](../project/FOUNDATION.md), [Git chronology](../project/CHRONOLOGY.md), [architecture](../ARCHITECTURE.md), and [decision index](README.md). The original conversation and referenced code establish the source; this document does not create a new external verification result.
