---
title: "Infrastructure"
description: "Traefik, PostgreSQL, SFTP and Grafana: the supporting containers."
---

Four supporting containers run next to the Alexandria services. Versions are set in `.env`.

| Service | Image | Purpose |
|---|---|---|
| `loadbalancer` | `traefik:${TRAEFIK_VERSION}` | The only container that publishes ports: HTTP (`HTTP_PORT`), PostgreSQL (`POSTGRES_PORT`) and SFTP (`SSH_PORT`) |
| `db` | `postgres:${POSTGRES_VERSION}` | The shared database |
| `sftp` | `lscr.io/linuxserver/openssh-server:${SFTP_VERSION}` | SFTP access to the shared folder |
| `grafana` | `grafana/grafana:${GRAFANA_VERSION}` | Charts on top of the database |

## Routes

| What | Where |
|---|---|
| Engine UI and REST | `http://localhost:<HTTP_PORT>/operaton`, `/camunda`, `/engine-rest` |
| Grafana | `http://localhost:<HTTP_PORT>/grafana` |
| PostgreSQL | TCP `POSTGRES_PORT`, bound to `127.0.0.1` by default (`POSTGRES_BIND`); user `postgres`, database `postgres`. The example `.env` publishes it on host port **5342**, so from the host use `psql -h 127.0.0.1 -p 5342 -U postgres`. Inside the stack it is `db:5432` |
| SFTP | TCP `SSH_PORT`; user `alexandria`, password `SFTP_PASSWORD`, exposes the shared folder |
| Traefik dashboard | `/api` and `/dashboard` on the HTTP port |

:::caution
The Traefik dashboard is reachable without authentication on the HTTP port. Do not expose that port to untrusted networks.
:::

## Grafana

Log in as `admin` with `GRAFANA_PASSWORD`. A data source named **Postgres** (`db:5432`, database `postgres`) is provisioned. **No dashboards are included**: build your own on the tables listed in the [architecture](/understand/architecture/#database).

On Kubernetes, Postgres and SFTP are not exposed; use `kubectl port-forward` ([Kubernetes](/kubernetes/)).
