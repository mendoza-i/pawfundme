# PAWFUND Me developer guide

> Moved here from the old README on 2026-11-15. The project front page is now the [README](../README.md). Recovery notes below describe the November 13 reconstruction.

## Recovered V1.2 notes

**Recovered:** November 13, 2026 · Asia/Manila. **Status:** local workspace only; no deployment or GitHub push.

The original website, brown Aspin/calico branding, backend, and detailed project record were reconstructed from your supplied transcript. All 16 integration checks pass. Browser checks were not rerun because the browser-control tool was unavailable.

Read [the recovery record](RECOVERY-2026-11-13.md) for exactly what was restored, repaired, and verified. The missing intermediate Git history and old user data were not recovered. Documents dated November 7–8 below are historical records; their publication and validation statements refer to that earlier session.

The canonical repository remains `mendoza-i/pawfundme`; future work uses `main` only. This recovery is saved locally as a new checkpoint, without impersonating any missing original release tag.

## Start here

- Run the website: Node.js 24+, `npm ci`, then `npm start`; open `http://localhost:3000`.
- Product and planning: [project record](PROJECT.md).
- Recovery details and limits: [recovery record](RECOVERY-2026-11-13.md).

## Product decisions at a glance

| Area              | Current decision                                   | Rationale and boundary                                                                               |
| ----------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| People served     | Small Philippine shelters and rescue volunteers    | Free core participation; actual pilot city/partners and demand remain unvalidated                    |
| Care and adoption | One continuing animal journey                      | Link needs, care updates and suitable homes; donations never buy adoption priority                   |
| Transparency      | Dated evidence with clear provenance labels        | Shelter reports and attached receipts are distinct from independent provider confirmation            |
| Money             | Direct to a reviewed shelter destination           | No wallet, escrow or integrated gateway; reported amounts are not reconciled transactions            |
| Changed plans     | State unused-support policy before payment         | Donations generally final subject to rights/provider rules; no blanket refund waiver                 |
| Screening         | Private applications and shelter-led review        | App supports decisions and follow-up, not a guarantee of adopter safety                              |
| Brand             | Chocolate-brown Aspin and calico cat               | Accepted cute berry/lavender/cream identity, readable dark text and locally hosted fonts             |
| Stack             | Node 24, SQLite, browser modules                   | No paid runtime service or third-party runtime dependency; persistent hosting still has to be chosen |
| Distribution      | Lightweight Facebook/community recruitment         | User lacks time for formal interviews; no real outreach or conversion result is claimed              |
| Revisions         | `main` only, stable commits/tags and dated records | Preserve portfolio growth without multiple working branches or rewriting earlier history             |

The detailed record contains **40 functional requirements, 13 non-functional requirements, 8 validation hypotheses, 6 operational prerequisites and 15 decision records**. Each decision records its source, timing, alternatives, consequences and revisit triggers. The original foundation was assembled on November 7; November 8 updates the explicit repository and branch policy rather than backdating prior decisions.

- [Foundation and discussion context](project/FOUNDATION.md)
- [Requirements and acceptance register](project/REQUIREMENTS.md)
- [Decision index](decisions/README.md)
- [Exact Git chronology](project/CHRONOLOGY.md)
- [Current main-only workflow](project/REPOSITORY_POLICY.md)
- [Maintenance process for future revisions](project/MAINTENANCE.md)

## Run

Requires **Node.js 24+**. There are no third-party runtime dependencies, paid APIs, or compile steps.

```sh
npm ci
npm start
```

The server uses port 3000 by default. In your local browser, open that port and choose **For shelters**. The fictional demo has two entry points: **Explore the shelter demo** and **Explore admin review**. Use fictional information only. `npm run dev` restarts the server as code changes.

Data persists in ignored `data/pawfund.sqlite`; uploaded images are in `data/photos/`. Never point the shared demo at a real shelter database. Restarting preserves data; Git commits do not back it up.

## Pages and workflows

| Page                           | Behavior                                                                                                                |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Home                           | Care requests, animal introductions, transparency, shelter invitation                                                   |
| Find a cause                   | Category, city, request-status filters; search and sorting                                                              |
| Care request                   | Cost breakdown, change-of-use policy, reported progress, dated evidence, reviewed shelter payment link                  |
| Find a friend                  | Species, city, adoption-status filters; search and sorting                                                              |
| Animal                         | Story, temperament, suitable home, associated care record, adoption application                                         |
| Shelters                       | Directory search and city filter; individual profile, animals, needs, updates                                           |
| Apply                          | Private form, household agreement, privacy consent, one-time tracking reference                                         |
| Check an application           | Private status lookup and withdrawal before closure; no applicant answers or internal notes shown                       |
| Shelter workspace              | Overview, animals, drafts, campaigns, care updates, application review, follow-up completion, profile, password changes |
| Admin review                   | Shelter approval, changed payment destinations, concern resolution, admin-only evidence confirmation                    |
| About, FAQ, adoption guide     | Mission, practical questions, preparation and screening workflow                                                        |
| Transparency, privacy, reports | Evidence definitions, data handling, private concern submission                                                         |

Amounts are dated shelter reports, not a payment ledger. PAWFUND Me does not hold or process money. Fictional demo shelters cannot add real donation links. Payment-destination changes on non-demo shelters stay pending until admin approval. Draft animals, linked campaigns, and their care updates stay out of public results.

Adoption applications get an unguessable private reference. Save it after submission; the app does not send email or persist it in browser storage. Anyone holding it can see the limited status and withdraw an open application. The reference is hashed in the database. Withdrawn applications cannot be reopened by staff. Marking an application adopted also updates the animal's status and schedules a private follow-up reminder. Staff perform the actual conversations, meetings, agreements, handover, and contact.

## Validation

```sh
npm run check
npm test
```

The integration suite covers authentication, private applications, tracking and withdrawal, draft visibility, ownership, shelter approval, payment changes, evidence permissions, reports, follow-up, password/session rotation, persistence, and a fresh production configuration. It uses isolated temporary databases and no external services.

Optional browser tests require Playwright and an installed Chromium browser:

```sh
npm install --no-save --package-lock=false playwright
node test/full-site.browser.mjs
```

Use a **disposable demo server**: the browser test creates fictional profiles, requests, updates, applications, and reports. Set `APP_URL` if it is on a different port, and `CHROMIUM_PATH` if needed. Desktop/mobile screenshots are written to `/tmp/pawfund-preview-*.png`. `test/browser-smoke.mjs` retains the earlier shorter workflow test.

## Administration and hosting

For a real instance, bootstrap an admin with secure `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment bindings (minimum 12 characters). There is no live default password. Shared demo entry points exist only with demo mode enabled. An existing account is not reset by changing the bootstrap variables.

The server reads process variables. With a local ignored `.env`, use `node --env-file=.env server.js`. See `../.env.example`. Configure HTTPS, a persistent disk, privacy/report operations, backups, and account recovery before accepting real users. See [docs/DEPLOYMENT.md](DEPLOYMENT.md). Hosting and payment-provider fees depend on the chosen service; zero ongoing cost is not guaranteed. The user specified `mendoza-i/pawfundme` as the canonical GitHub target on November 8, 2026 (Asia/Manila), with `main` only. See [the current publication record](journal/2026-11-08-main-only.md) and [repository policy](project/REPOSITORY_POLICY.md). The earlier configured-repository publication remains in its dated historical journal. The website has not been publicly deployed in this session.

## Future revisions

[docs/ARCHITECTURE.md](ARCHITECTURE.md) maps the modules and data boundaries. [docs/ROADMAP.md](ROADMAP.md) separates completed functionality from future pilot work. [docs/VERSIONS.md](VERSIONS.md) explains saved releases and separate portfolio deployments. The original V1 and every mascot revision remain available by tag. Source updates are compatible with existing records; older applications without a tracking reference remain available to their shelter through the workspace.
