# PAWFUND Me development

Read `docs/RECOVERY-2026-11-13.md` first: this is a reconstructed checkout, not the missing complete Git history. The current user selected workspace-only recovery; do not push or deploy without a new instruction.

Use the existing checkout. Cloud tasks are already isolated; do not create a Git worktree unless the user asks.

The canonical repository is `https://github.com/mendoza-i/pawfundme.git`. As explicitly requested on 2026-11-08 (Asia/Manila), work and publish on `main` only. Do not create or push feature, design, release or documentation branches unless the user explicitly changes this policy. Keep portfolio versions in commit history and immutable tags. Read `docs/project/REPOSITORY_POLICY.md`.

Before edits, inspect `git status` and history. Preserve user changes and existing release tags. Save meaningful tested milestones as commits. For a new portfolio release, create a new version tag instead of moving an old tag. Never reset, overwrite a previous release, or push/deploy without task authorization. Read `docs/PROJECT.md`, the relevant requirements/ADRs, `docs/VERSIONS.md` and `docs/ARCHITECTURE.md` when planning revisions. Keep user requirements distinct from implementation choices and unvalidated proposals. Record meaningful changes in a dated journal using Asia/Manila; follow `docs/project/MAINTENANCE.md`. Never invent earlier decision dates or rewrite the first commit to add later context.

The accepted identity is the chocolate-brown Aspin and calico cat, with berry, lavender, peach, and warm cream. Do not replace it as an incidental part of another feature. `public/mascot.png` is the shared asset. `style.css` owns the base palette and shared components; `site.css` owns full-page layouts.

Maintain the low-cost workflow: no paid service, blockchain, gateway integration, or third-party runtime dependency is required. Donations go directly to reviewed shelter destinations. Display shelter-reported amounts honestly. Only admins can assign Provider-confirmed after independent checks; never manufacture evidence or transactions.

Adoption answers and internal notes are private to authorized staff. A private tracking reference exposes only status and public shelter information; never put it in public listings, logs, or a share prompt. Drafts and care updates linked to drafts must remain private. Respect withdrawn applications. Recording an adoption updates the animal's status atomically. Donations must never influence adoption priority.

Use the shared workflow constants in `public/config.js`, helpers in `public/ui.js`, and view modules in `public/views/`. When changing persistent data, prefer additive, backwards-compatible changes; preserve existing databases and photos. Do not seed real people or payment destinations into the demo.

Run `npm run check` and meaningful tests for behavior changes. `npm test` uses temporary databases. Browser tests are optional Playwright scripts requiring a disposable demo server; they create fictional records. Do not run those against real shelter data. Hosting, GitHub pushes, and environment snapshots are separate from local commits.
