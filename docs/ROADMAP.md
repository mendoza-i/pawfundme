# After V1.2

**Status reconciled:** 2026-11-07, Asia/Manila. These remain candidate changes and operational prerequisites, not committed dates or evidence of completion. See [the foundation](project/FOUNDATION.md), [requirements register](project/REQUIREMENTS.md), and [decision records](decisions/README.md).

## Implemented and reviewable locally

The public care/adoption site, private applications and tracking, draft publication, shelter workspace, admin review, payment-destination approval, follow-up completion, private concerns, password changes, and local persistence are implemented. Fictional data is clearly marked and real donations are disabled on demo shelters.

## Before a real shelter pilot

- Choose hosting with Node 24 and persistent SQLite/photo storage; configure a real HTTPS origin and secure admin credentials.
- Use a fresh non-demo database, verify the first shelters and payment-account owners, and check the actual payment links with those providers.
- Establish a working privacy contact, retention/deletion and account-recovery procedures, and a monitored report queue. V1.2 uses manual operator action for deletion/recovery and does not send email.
- Agree on shelter evidence standards, adoption conversations/meetings/agreements, handover, follow-up, and a return process.
- Review the payment/change-of-use and privacy policies for the Philippine pilot. Test backup and restore, HTTPS sessions, and the full workflow in the deployed environment.

These are operational prerequisites; a working local demo or a Git tag does not establish completion.

## Candidate next revisions — validate before building

- Email notifications, recoverable accounts, and team members with narrower roles.
- More adoption fit fields, request withdrawals/deletions, and better evidence document handling if pilot use demonstrates the need.
- Publicly reconciled donations or direct-to-provider settlement only after selecting a provider and validating its fundraising/payout support and recurring fees.
- More animals per shelter, pagination, upload quotas, archive/retention automation, and a database/storage change if usage outgrows one process.
- Independent usability and accessibility review, including shelter volunteers using low-bandwidth mobile devices.

Keep blockchain and wallets out of the default plan: neither verifies a receipt or the care itself. No promised feature above is presented as already implemented.
