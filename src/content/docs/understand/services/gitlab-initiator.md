---
title: "gitlab-initiator"
description: Starts analyses for the projects of a GitLab group.
card:
  role: "Initiator for GitLab"
  image: "ghcr.io/projectalexandria/gitlab-initiator:main"
  repo: "ProjectAlexandria/GitLab-Initiator"
  ports: "none; needs outbound HTTPS"
  io: "GitLab group → analysis rows, clones in shared folder, process start"
---

Starts analyses for the projects of a GitLab group.

It lists the projects of a GitLab group and clones each branch (one version per branch) to `/alexandriadata/<analysis-id>`.

It runs once shortly after start, then every 24 hours. Restart it to trigger a run.

## Configure

In `/config/alexandria-gitlab-initiator/application.yml`:

| Key | Meaning |
|---|---|
| `...gitlab.sources[n].id` / `name` | Unique source id and display name |
| `...gitlab.sources[n].url` | GitLab base URL, default `https://gitlab.com/` |
| `...gitlab.sources[n].group-id` | Group to scan, for example `<your-group-id>` |
| `...gitlab.sources[n].accessUsername` / `accessToken` | Credentials; use `<read-only-token>` |
| `...gitlab.sources[n].repositoryNamePattern` / `branchNamePattern` | Optional regex filters |

The prefix is `alexandria.initiator.gitlab.`.

[Back to all services](/understand/services/)
