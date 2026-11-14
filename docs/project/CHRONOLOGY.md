# Project chronology recovered from the transcript

**Reconstruction date:** November 13, 2026 · Asia/Manila.

The original Git-derived table could not be regenerated because the intermediate commit objects are missing. No dates or hashes were invented to fill it. The discussion sequence and historical notes below were recovered from the transcript. Statements about retained tags and branches describe the earlier workspace, not this recovered checkout. See [the recovery record](../RECOVERY-2026-11-13.md).

The transcript names the earlier README baseline as `e065415dbcde7dadb4cd414390dee8f0d5c29da9`. The actual canonical repository clone on November 13 has README commit `ac63b01d2bf30cf249a56ac8b38ca6c12b7b4cd5`; that current baseline is preserved locally. The transcript identifies these later milestones, whose original Git objects are unavailable here:

| Checkpoint | Recorded change |
| --- | --- |
| v1.0.0 | Initial complete website demo |
| v1.1.0 | Cuddle Club palette and dog/cat identity |
| v1.1.1 | Husky and calico mascot |
| v1.1.2 | Aspin and calico mascot |
| v1.1.3 | Chocolate-brown Aspin correction |
| v1.2.0 | Full public site and shelter/admin workflows |
| 8c1dffa | November 7 foundation and decision records |
| 52ee0b6 | Earlier GitHub publication recorded by the transcript |
| cd00200 | Last locally recorded main-only documentation checkpoint |

## Discussion sequence — exact per-message dates unavailable

1. The user requested managed-environment setup for `ianmendoza-git/pawfundme`. The checkout contained only the README. Git read access was verified using the existing platform proxy; no new GitHub token was requested. No application dependencies or tests existed at that baseline.
2. The user introduced the girlfriend’s pet-fundraising idea, prioritized transparency, asked about blockchain and final donations, and requested differentiation through market research. Live search/site access was blocked; preliminary competitor leads were qualified as unverified.
3. The user selected the Philippines, clarified that small/struggling shelters should be the main beneficiaries, required free participation, expressed minimal-spend constraints and planned Facebook reach rather than conducting formal interviews.
4. Adoption and screening were added after the girlfriend raised concern about harmful adopters. The combined animal journey, private applications and shelter-led assessment were proposed. No prevalence claim about abuse was verified.
5. The user asked about reverting work and showcasing V1/V2 simultaneously, including a concern originating from an unrelated project in another chat. Git milestones and separate deployments were explained; unrelated source was not inspected.
6. The user authorized the application build and emphasized version control. V1 implemented the public site, persistent server, private applications, care updates, shelter/admin controls and fictional demo.
7. The user rejected the original plain paw icon/muted-green design. The Cuddle Club redesign added a dog/cat heart mascot, cute rounded typography and pastel palette. The mascot was successively changed to husky/calico, Aspin/calico, then a clearly chocolate-brown Aspin/calico.
8. The user asked for the whole site and future revision support. V1.2 added the complete public information/discovery flows, dedicated workspace, private tracking/withdrawal, drafts, payment review, report resolution, account changes, shared modules and future-work documents.
9. The user requested today’s date and a structured, very detailed account of all discussion and decisions. The November 7 foundation, requirements, ADRs and journal are the response to that request. Existing first commit and release tags are retained.

Steps 1–8 occurred before the corresponding implementation checkpoints above. Their sequence is supported by the conversation; the exact date of each untimestamped message is not reconstructed from a later commit.

## Historical validation and artifacts

- At the V1 milestone, the reported integration run passed 12 checks and desktop/mobile browser checks. This is historical evidence, not a fresh run today.
- At V1.2, 16 automated integration checks passed. Browser acceptance exercised 18 public routes at five widths (1440, 900, 768, 390, 360px), plus drafts, care-record creation, private tracking, adoption/follow-up, shelter tabs and admin report resolution. See [the release record](../RELEASE-1.2.md).
- Preview PNGs, `/tmp/pawfundme-v1.2.0.zip` and `/tmp/pawfundme-version-history.bundle` were created as local artifacts. Temporary paths are not durable storage or live website URLs. The earlier bundle represents the history at its creation and does not automatically include today’s documentation.
- Local source, tags and branches are evidenced. A GitHub push, public website deployment, real fundraising transaction, live shelter partnership or real adopter screening was not performed in this conversation.

## Today’s documentation milestone

**2026-11-07:** assemble the founding project record with source distinctions and Manila dates, create stable requirements and ADRs, link existing implementation documents, and save an additive documentation checkpoint. The journal records the actual validation for this change. No application behavior or release tag is replaced.

## Reproduce the milestone timestamps

```sh
git log --reverse --date=iso-strict --format='%H %aI %s'
git show e065415:README.md
git log --oneline --decorate --all
```

When converting an offset-aware timestamp, use `Asia/Manila`; do not simply relabel UTC as local time. Keep the original timestamp in the evidence if there is any ambiguity.

## 2026-11-08 — Explicit target and single-branch policy

After the earlier GitHub publication, the user supplied `mendoza-i/pawfundme` and requested only `main`. The target was inspected at original commit `e065415` with no other branch or tag reported. The current source/record is a descendant; publication can preserve history without a force-push. This policy supersedes suggestions to create future feature/release branches. See the [same-day follow-up](../journal/2026-11-08-main-only.md) and [ADR-015](../decisions/ADR-015-canonical-repository-main-only.md). Original milestone timestamps above remain unchanged.
