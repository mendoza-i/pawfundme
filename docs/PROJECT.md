# PAWFUND Me project record

> Recovery note — November 13, 2026: this document contains the earlier session’s historical record. Missing historical commits/tags are not present in this recovered checkout. Current verification and local-only status are in the [recovery record](RECOVERY-2026-11-13.md).

**Recorded:** November 7, 2026 (`2026-11-07`)<br>
**Latest review:** November 8, 2026 (`2026-11-08`)<br>
**Canonical repository:** [mendoza-i/pawfundme](https://github.com/mendoza-i/pawfundme), `main` only<br>
**Time zone:** Asia/Manila (UTC+08:00)<br>
**Application baseline:** `v1.2.0`, commit `d92b04155405bf2ed020282e12d6a385b8fc2987`<br>
**Record type:** founding product record assembled from this conversation and repository evidence.

PAWFUND Me helps small Philippine animal shelters share specific care needs, explain what happened to support, and find suitable homes. The idea originated with the user and their girlfriend. The girlfriend also raised adoption and the need to screen potential adopters. The user is developing the project with a strong constraint: keep it free for shelters and inexpensive to operate.

This is the first consolidated project record, not a replacement for the repository’s first commit. The original first commit is `e065415dbcde7dadb4cd414390dee8f0d5c29da9`, authored on **November 5, 2026, 19:56:59 Asia/Manila**, with a one-line `README.md`. The original commit, application release tags, and mascot revisions remain preserved. The founding documentation adds context to that history without rewriting it or backdating decisions.

The current repository/branch instruction, adopted on November 8, is [main only in mendoza-i/pawfundme](project/REPOSITORY_POLICY.md). Earlier branch recommendations are historical and superseded by [ADR-015](decisions/ADR-015-canonical-repository-main-only.md). This retains the detailed founding record and all prior source milestones.

**Publication status as of November 8:** prepared on local `main`; the target push is blocked by GitHub write permissions. [The dated result](journal/2026-11-08-main-only.md#result-write-access-blocker) records the exact denial and remote state.

## Read in this order

| Record                                                          | Purpose                                                                                                    |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| [Repository and main-only policy](project/REPOSITORY_POLICY.md) | Current canonical destination, single-branch procedure and version preservation                            |
| [November 8 follow-up](journal/2026-11-08-main-only.md)         | Explicit target, today’s review and publication verification                                               |
| [Project foundation](project/FOUNDATION.md)                     | Origin, audience, constraints, product model, full discussion context, validation and business assumptions |
| [Requirements register](project/REQUIREMENTS.md)                | Stable requirement IDs, status, acceptance criteria, implementation boundaries and evidence                |
| [Decision index](decisions/README.md)                           | Dated rationale, alternatives, tradeoffs, and triggers for revisiting decisions                            |
| [Chronology](project/CHRONOLOGY.md)                             | Exact Git milestones in Manila time; discussion sequence where exact dates are unavailable                 |
| [November 7 journal](journal/2026-11-07.md)                     | What was recorded today, what changed, and what was verified for this documentation task                   |
| [Architecture](ARCHITECTURE.md)                                 | Current modules, storage and privacy boundaries                                                            |
| [Brand](BRAND.md)                                               | Accepted mascot, palette, fonts and asset provenance                                                       |
| [Release 1.2](RELEASE-1.2.md)                                   | Historical implementation and validation report                                                            |
| [Roadmap](ROADMAP.md)                                           | Operational prerequisites and candidate future changes                                                     |
| [Deployment](DEPLOYMENT.md)                                     | Hosting, credentials, HTTPS, persistence, policies and backups                                             |
| [Version preservation](VERSIONS.md)                             | Recovering code and showcasing multiple versions independently                                             |

## Date and evidence rules

1. All dates in this record use **Asia/Manila**, unless a quoted source explicitly says otherwise. Store dates as `YYYY-MM-DD`; include an offset when recording a time.
2. **Recorded on** means when a document was written. **Decision timing** means when a decision is evidenced. All founding ADRs were recorded on November 7; that does not mean every decision was made that day.
3. Git timestamps establish commit milestones. They do not establish the exact time of the earlier conversation, real-world deployment, external verification, or user acceptance testing.
4. Per-message timestamps are not available for every discussion. Such discussions are described in sequence or as “before the corresponding implementation milestone,” without fabricated dates.
5. User statements, assistant recommendations, implementation choices, and external evidence are distinct sources. Broad authorization to build is not proof that the user independently selected each technical detail.
6. A historical test report is not a new test run. The V1.2 record reports 16 automated checks and browser validation; those checks were not rerun merely to add this documentation.
7. At the original November 7 record, only local implementation and saved checkpoints were evidenced. November 8 publication work is recorded in the dated journals, including the later explicit canonical target. No public hosting, real payment, shelter verification or real adopter screening was performed in this conversation. Independent activity outside it is unknown.

## Status vocabulary

- **User requirement:** explicitly requested by the user, including requests attributed to their girlfriend.
- **Adopted implementation choice:** selected while carrying out the authorized build; not necessarily separately specified by the user.
- **Implemented locally:** supported by the current code and recorded validation; not a claim of live operation.
- **Proposed / unvalidated:** discussed as a possible strategy, metric, revenue source or pilot arrangement; not a commitment or demonstrated outcome.
- **Deferred:** intentionally outside the current version; requires a new decision before implementation.
- **Superseded:** retained for historical explanation, with a link to the decision that replaced it.
- **Operational prerequisite:** work needed to operate a real pilot, not supplied by a code release alone.

## Keep the record scalable

Use stable `FR-`, `NFR-`, `VAL-`, `OPS-` requirement IDs and `ADR-` decision IDs. Do not recycle IDs when deleting or replacing a feature. Add a new dated journal entry for each meaningful work session. Add an ADR for a changed payment model, privacy boundary, data architecture, target audience, business model or accepted identity. Small copy fixes do not require their own ADR.

Requirements describe current commitments; ADRs explain why; journals describe what happened; Git preserves exact source. When they conflict, inspect implementation evidence and explicitly resolve the discrepancy rather than silently treating a proposal as shipped.

For every future milestone, update affected requirements, add decision records as needed, record validation and remaining limitations, and create a new commit on `main` plus a new tag when appropriate. Do not create additional working branches under the current policy. Do not rewrite a published or portfolio checkpoint to make the history appear cleaner. See [the maintenance procedure](project/MAINTENANCE.md).
