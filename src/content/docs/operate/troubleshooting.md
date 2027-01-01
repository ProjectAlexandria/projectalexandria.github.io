---
title: "Troubleshooting"
description: Find the symptom, see the cause, apply the fix.
---

| Symptom | Likely cause | Fix |
|---|---|---|
| A worker restarts in a loop | config-server not reachable yet, or wrong database password | Wait a few minutes (10 retries). Check `docker compose logs <service>`. Make `spring.datasource.password` in `/config/general/application.yml` equal `POSTGRES_PASSWORD`, then restart |
| No tasks are picked up | Topic or `process-definition-key` differs between the process and the worker config | Compare the worker's `application.yml` with the [topics](/understand/architecture/#topics) |
| Initiator logs `Wrong source` | The `source.id` already exists with another type | Give each source a unique `id` across all initiators |
| Nothing happens after the first run | Initiators run once at start, then every 24 hours | `docker compose restart <initiator>` |
| Mount error for filesystem-initiator | `PROJECTS_PATH` points to a missing folder | Set it to an existing absolute path in `.env` |
| `docker compose` warns `version is obsolete` | Old key in the compose file | Harmless, ignore |
| `docker compose up` says a password variable is required | `.env` missing | `cp .env.example .env` and set passwords |

Still stuck? Look at the logs of the failing service and of `config-server`, and open an issue in the [repository](https://github.com/ProjectAlexandria/docker-compose/issues) without passwords or tokens.
