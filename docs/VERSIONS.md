# Version history on main

> Recovery note — November 13, 2026: this document contains the earlier session’s historical record. Missing historical commits/tags are not present in this recovered checkout. Current verification and local-only status are in the [recovery record](RECOVERY-2026-11-13.md).

**Current policy reviewed:** November 8, 2026 (`2026-11-08`), Asia/Manila<br>
**Canonical repository:** [mendoza-i/pawfundme](https://github.com/mendoza-i/pawfundme)<br>
**Working and published branch:** **`main` only**. See [ADR-015](decisions/ADR-015-canonical-repository-main-only.md) and [the repository policy](project/REPOSITORY_POLICY.md).

## Preserve the original first commit

The root commit is `e065415dbcde7dadb4cd414390dee8f0d5c29da9`, authored on **2026-11-05 at 19:56:59 +08:00**. It contains only the original README. Today's detailed review/publication is a new commit on top of that history. No original date, portfolio commit or version tag is replaced.

## Saved checkpoints

| Version marker               | Commit    | Purpose                                                                               |
| ---------------------------- | --------- | ------------------------------------------------------------------------------------- |
| `pre-app`                    | `e065415` | Original README-only repository                                                       |
| `v1.0.0`                     | `0c2cc6b` | First complete application                                                            |
| `v1.1.0`                     | `9278035` | Cuddle Club visual refresh; initial dog/cat, rounded fonts, strawberry/lavender/cream |
| `v1.1.1`                     | `cb5625e` | Husky and calico mascot                                                               |
| `v1.1.2`                     | `c560ba5` | Aspin and calico mascot                                                               |
| `v1.1.3`                     | `06690f4` | Accepted chocolate-brown Aspin correction                                             |
| `v1.2.0`                     | `d92b041` | Complete site, private tracking, drafts, payment/report review and modular views      |
| `docs-foundation-2026-11-07` | `8c1dffa` | First consolidated founding record with detailed requirements, decisions and dates    |

The current November 8 main commit adds the canonical repository and single-branch policy, updated README, requirement NFR-013, ADR-015 and the dated follow-up. Its full hash is obtained from `git log` rather than invented before committing.

**Tags are immutable version markers, not working branches.** Future revisions remain on `main`, using meaningful commits and new tags where appropriate. Do not recreate feature, design, release or documentation branches under the current instruction. The earlier source/tag snapshots remain fully recoverable from this history.

## Inspect and recover without another branch

```sh
git status --short --branch
git log --oneline --decorate main
git show v1.0.0:README.md
git show v1.2.0:docs/RELEASE-1.2.md
```

Inspect an unwanted commit before using `git revert <commit>` to record an undo on `main`. Avoid `git reset --hard`, moving tags or force-pushing. Git source recovery does not restore ignored application databases or photos; keep data backups separately.

## Multiple portfolio versions from one main history

Separate deployments can pin different tags or commit IDs. They do not require separate Git branches. Use separate databases, photo storage, session configuration and hosting URLs. Source markers do not keep two websites running by themselves. Never attach a public demo to a real shelter database.

## Publication chronology

- The [earlier November 8 publication](journal/2026-11-08.md) used `ianmendoza-git/pawfundme` and the previously saved branch arrangement. It remains a historical event.
- The user then explicitly selected **mendoza-i/pawfundme** and **main only**. The target was inspected with only `main` at the original root commit. The [same-day follow-up](journal/2026-11-08-main-only.md) records this policy and its publication checks.
- The current publication uses explicit `main` and intended tag refspecs, not `--all`/`--mirror` branch publication. Earlier commits are carried forward without a force-push.
- Historical local branch pointers may be removed only after archiving their mapping and verifying that their commits are reachable from main. Their old names do not create branches on the canonical target.

GitHub source publication, environment snapshots, database backup and live hosting are separate outcomes. No public hosting deployment was performed in this session.

The cloud task is already isolated. Use the existing checkout; do not create another worktree unless requested.
