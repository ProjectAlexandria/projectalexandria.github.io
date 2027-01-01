---
title: "filesystem-initiator"
description: Starts analyses for project folders on your machine.
card:
  role: "Initiator for local folders"
  image: "ghcr.io/projectalexandria/filesystem-initiator:main"
  repo: "ProjectAlexandria/Filesystem-Initiator"
  ports: "none"
  io: "folder mounted at /projects → analysis rows, copy in shared folder, process start"
---

Starts analyses for project folders on your machine.

Each **sub-folder** of the configured path is one project with the single version `folder`. The initiator copies it to `/alexandriadata/<analysis-id>` and starts the process.

It runs once shortly after start, then every 24 hours. Restart it to trigger a run.

## Configure

In `/config/alexandria-filesystem-initiator/application.yml`:

| Key | Meaning |
|---|---|
| `alexandria.initiator.filesystem.sources[n].id` | Unique source id across all initiators |
| `alexandria.initiator.filesystem.sources[n].name` | Display name |
| `alexandria.initiator.filesystem.sources[n].path` | Folder in the container, default `/projects` |

On compose the host folder comes from `PROJECTS_PATH` in your `.env`, mounted read-only at `/projects`.

Database tables: `source`, `project`, `project_metadata`, `version`, `version_metadata`, `analysis`.

[Back to all services](/understand/services/)
