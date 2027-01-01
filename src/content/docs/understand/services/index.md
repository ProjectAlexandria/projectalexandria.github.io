---
title: "Services overview"
description: See every Alexandria service and what it does in one table.
---

Compose runs 16 services (18 containers, because two are replicated). Pick one to see its purpose, topic, image and configuration. How they fit together: [Architecture](/understand/architecture/).

| Service | What it does | Kind |
|---|---|---|
| [config-server](/understand/services/config-server/) | Serves configuration to all services | Infrastructure |
| [workflow-engine](/understand/services/workflow-engine/) | Runs the analysis process (Operaton) | Infrastructure |
| [filesystem-initiator](/understand/services/filesystem-initiator/) | Starts analyses for local project folders | Initiator |
| [github-initiator](/understand/services/github-initiator/) | Starts analyses for a GitHub organisation | Initiator |
| [gitlab-initiator](/understand/services/gitlab-initiator/) | Starts analyses for a GitLab group | Initiator |
| [module-identification](/understand/services/module-identification/) | Finds Maven modules and npm projects | Worker |
| [dockerfile-analyzer](/understand/services/dockerfile-analyzer/) | Finds Dockerfiles and their images | Worker |
| [maven-analyzer](/understand/services/maven-analyzer/) | Reads Maven dependency trees (2 replicas) | Worker |
| [maven-license](/understand/services/maven-license/) | Adds licenses to Maven dependencies | Worker |
| [npm-analyzer](/understand/services/npm-analyzer/) | Reads npm dependency trees | Worker |
| [npm-license](/understand/services/npm-license/) | Adds licenses to npm dependencies (2 replicas) | Worker |
| [cleanup](/understand/services/cleanup/) | Deletes working data, last step | Worker |
| [Infrastructure](/understand/services/infrastructure/) | Traefik, PostgreSQL, SFTP, Grafana | Supporting |

All Alexandria services are Spring Boot 4.2.1 on Java 25. Images come from `ghcr.io` with the floating tag `main`.

:::note[Planned, not shipped]
`maven-cve-resolver` is a prototype for looking up known vulnerabilities. It is not part of the compose file or the process.
:::
