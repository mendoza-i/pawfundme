# Keep revisions small and recoverable

**Documentation context added:** 2026-11-07, Asia/Manila. This describes the V1.2 implementation; see [the project record](PROJECT.md), [ADR-008](decisions/ADR-008-simple-persistent-stack.md), [ADR-009](decisions/ADR-009-private-application-reference.md) and [ADR-014](decisions/ADR-014-modular-revisions-and-project-records.md) for the dated rationale and future change process.

## Modules

- `server.js`: HTTP routing, persistence, sessions, ownership and request validation. Node 24 built-in SQLite, crypto, and HTTP; no third-party runtime library.
- `public/config.js`: shared workflow vocabulary and display version. Imported by browser and server.
- `public/ui.js`: escaping, local peso/date formatting, icons, links, field helpers, and headings.
- `public/app.js`: public listings and profile pages, client state, routing, API calls and event binding. It coordinates view modules.
- `public/views/dashboard.js`: shelter and admin workspace views.
- `public/views/application.js`: private application receipt and status views.
- `public/views/content.js`: mission, FAQ, adoption guide, transparency, privacy, and reports.
- `public/style.css`: fonts, palette, shared components and original identity.
- `public/site.css`: discovery, profile, workspace, auth, tracking, and information-page layouts.

Routes use fragments so public animal/campaign links can be shared without server rewrites. The renderer discards late responses when a newer render starts. User-provided strings are escaped before insertion into templates; public evidence/payment destinations accept HTTPS only.

## Storage and boundaries

SQLite `records` stores shelter, animal, campaign, update, application, and report documents by kind and ID. Separate `users`, `sessions`, `application_access`, and `audit` tables handle authentication, private reference hashes, and staff activity. Schema additions use `CREATE TABLE IF NOT EXISTS`; existing JSON records get defaults when older fields are absent.

Public responses contain approved shelters and published animals/campaigns only. A campaign linked to an unpublished animal and its updates are hidden too. Pending payment requests and admin review notes are stripped from shelter responses.

Applications are session/ownership-protected in the workspace. The private lookup endpoint accepts a secret reference in a POST body and returns status, timestamps, animal name/image, and public shelter contact only. It never returns applicant contact information, answers, or internal staff notes. The secret is stored as a SHA-256 hash, not plaintext. The browser keeps it in the fragment during tracking, not in persistent storage; it must not be copied into public links or logs.

New application references are issued once. Older application records continue to work in the workspace; they do not receive guessed or retroactive references. A lost reference requires contact with the shelter.

Care updates are append-only through the API. Corrections are additional dated updates. Audit records document staff actions but do not make the database immutable.

## Behavior changes

Add a focused integration test for a permission, persistence, or lifecycle change. Keep ordinary visual adjustments proportionate: syntax and relevant browser checks are usually sufficient. Use a disposable database for browser acceptance tests. Back up persistent data before migrations and test restoration separately from Git recovery.

Avoid introducing live services as incidental dependencies. Email, gateways, multi-user roles, and remote storage are explicit future decisions requiring suitable configuration. Keep V1 and future deployments' databases separate.

## Current repository workflow — 2026-11-08

The canonical repository is `mendoza-i/pawfundme`, with `main` as the only working/published branch. Modular code, requirement IDs, dated decisions and immutable tags support revisions without additional branches. See [the repository policy](project/REPOSITORY_POLICY.md).
