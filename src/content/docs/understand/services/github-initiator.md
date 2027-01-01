---
title: "github-initiator"
description: Starts analyses for the repositories of a GitHub organisation.
card:
  role: "Initiator for GitHub"
  image: "ghcr.io/projectalexandria/github-initiator:main"
  repo: "ProjectAlexandria/GitHub-Initiator"
  ports: "none; needs outbound HTTPS"
  io: "GitHub organisation → analysis rows, clones in shared folder, process start"
---

Starts analyses for the repositories of a GitHub organisation.

It lists the repositories of the configured organisation and clones each branch (one version per branch, the default branch is flagged) to `/alexandriadata/<analysis-id>`.

It runs once shortly after start, then every 24 hours. Restart it to trigger a run.

## Configure

In `/config/alexandria-github-initiator/application.yml`:

| Key | Meaning |
|---|---|
| `...github.sources[n].id` / `name` | Unique source id and display name |
| `...github.sources[n].organization` | GitHub organisation to scan, for example `<your-github-org>` |
| `...github.sources[n].accessUsername` / `accessToken` | Credentials; a read-only token is enough. Use `<read-only-token>`, never commit a real one |
| `...github.sources[n].repositoryNamePattern` | Optional regex filter for repository names |
| `...github.sources[n].branchNamePattern` | Optional regex filter for branch names |

The prefix is `alexandria.initiator.github.`. Whether public repositories work without a token has not been tested.

[Back to all services](/understand/services/)
