# Canonical repository and main-only workflow

> Recovery note — November 13, 2026: this document contains the earlier session’s historical record. Missing historical commits/tags are not present in this recovered checkout. Current verification and local-only status are in the [recovery record](../RECOVERY-2026-11-13.md).

**Effective / recorded:** November 8, 2026 (`2026-11-08`), Asia/Manila (UTC+08:00)<br>
**Source:** explicit user request naming the target repository and requiring only `main`.<br>
**Decision:** [ADR-015](../decisions/ADR-015-canonical-repository-main-only.md).

## Canonical source

- GitHub repository: **[mendoza-i/pawfundme](https://github.com/mendoza-i/pawfundme)**.
- HTTPS remote: `https://github.com/mendoza-i/pawfundme.git`.
- Working and published branch: **`main`**.
- The earlier repository `ianmendoza-git/pawfundme` remains part of the historical publication record. It is not the destination for future work under the current instruction.

Use `main` for subsequent revisions. Do not create or publish feature, design, release or documentation branches unless the user explicitly changes this policy. Previous documents describing branch-based work record what happened then; they are not current instructions to recreate those branches.

## Preserve versions without additional branches

Every earlier milestone is an ancestor in the history carried onto `main`. Existing annotated tags provide convenient immutable names for V1, visual revisions and the complete-site release. **Tags are version markers, not working branches.** They allow old and new portfolio versions to be referenced without keeping separate release branches.

For a future revision:

1. Inspect the working tree and verify `origin` is the canonical URL and the current branch is `main`.
2. Fetch `origin/main` and check for other people's changes before editing/publishing. Preserve and reconcile remote work; never force-push to make a divergent history disappear.
3. Read the current requirements, relevant decisions, architecture and latest journal. Implement the smallest coherent change on `main`.
4. Run appropriate checks, update the dated records and save a meaningful commit. Use a new version/tag for a real application milestone rather than moving an old tag.
5. When publishing is authorized, push the explicit `main` ref. Publish only the intended version tags; avoid `--all` or `--mirror` pushes.
6. Verify the remote commit and branch list. Do not treat a GitHub push as hosting deployment or a database backup.

Example read-only inspection and explicit publication commands:

```sh
git status --short --branch
git remote -v
git log --oneline --decorate main
git show v1.0.0:README.md
git push origin main:main
```

The push command requires authorization for the task. Do not paste credentials into a command or saved file. Use the supplied Git authentication normally.

## Initial commit and today's complete project

The requested repository was inspected on November 8 and contained `main` at the original README-only commit `e065415dbcde7dadb4cd414390dee8f0d5c29da9`. That commit's date remains **November 5, 2026, 19:56:59 Manila time**.

Today's publication adds the completed website and the detailed founding record on top of that history. The source includes the original concept, requirements, alternatives, decisions, implementation, tests and future work. It does not rewrite the original first commit to falsely date later work as November 5 or erase the development milestones to manufacture a new root commit.

## Portfolio and operating boundaries

Separate portfolio deployments can pin different tags or commit IDs from this same `main` history. Use separate deployment data/configuration for each. GitHub source publication alone does not create two live websites, preserve ignored databases/photos, or authorize collecting real donations or applications.

A local history bundle was made before consolidation as a recoverable archive of the old ref arrangement. Historical branch names may be documented for provenance; they are not to be published to this target. Only fully merged legacy local branch pointers may be removed after remote verification. Retain all commits and version tags.
