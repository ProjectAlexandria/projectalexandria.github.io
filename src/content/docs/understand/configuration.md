---
title: "Configuration reference"
description: Where every setting lives and what it does.
---

Settings live in three places. Knowing which one to touch saves most of the confusion.

| Where | What | How to change |
|---|---|---|
| `.env` next to `docker-compose.yml` | ports, passwords, image versions | edit, then `docker compose up -d` |
| `docker-compose.yml` | volumes, replicas, JVM flags | edit, then `docker compose up -d` |
| `config` volume (served by the [config-server](/understand/services/config-server/)) | database connection, engine login, initiator sources, topics | edit the file, restart the service |

On Kubernetes everything is in the Helm values instead: see [Deploy on Kubernetes](/kubernetes/).

## `.env` variables

Start from `.env.example` (`cp .env.example .env`). `.env` is git-ignored.

| Variable | Default in `.env.example` | Meaning |
|---|---|---|
| `HTTP_PORT` | `8080` | Host port for engine, Grafana and the Traefik dashboard |
| `POSTGRES_PORT` | `5342` | Host port for PostgreSQL. The example publishes Postgres on host port **5342**, not the usual 5432. You can change it in `.env`. The container always listens on 5432, and services inside the stack connect to `db:5432` |
| `POSTGRES_BIND` | `127.0.0.1` | Host interface for the Postgres port; `127.0.0.1` means this machine only |
| `SSH_PORT` | `2222` | Host port for SFTP |
| `POSTGRES_PASSWORD` | placeholder | Password of user `postgres`. Required. Also used by Grafana |
| `SFTP_PASSWORD` | placeholder | Password of SFTP user `alexandria`. Required |
| `GRAFANA_PASSWORD` | placeholder | Password of Grafana `admin`. Required |
| `TRAEFIK_VERSION`, `POSTGRES_VERSION`, `GRAFANA_VERSION`, `SFTP_VERSION` | pinned versions | Image tags of the supporting containers |
| `TRAEFIK_INDENT` | `alexandria` | Label that ties containers to this Traefik instance; any name |
| `PROJECTS_PATH` | `./projects` | Host folder mounted read-only at `/projects` in filesystem-initiator. Use an absolute path on Windows, for example `C:/Users/<you>/projects` |

`CAMUNDA_VERSION` appears in `.env.example` but nothing uses it.

Alexandria service images use the floating tag `main` (no pinning). The compose file does not build anything.

## Environment of every Alexandria service

Set in `docker-compose.yml`: `SPRING_CLOUD_CONFIG_URI=http://config-server:8080` and `SPRING_PROFILES_ACTIVE=config-server`. Do not change them.

## Config-server files

All files live in `/config` in the `config` volume. Search order: `general`, `{application}`, `{application}/{profile}`, `{application}/{profile}/{label}`; application names are `alexandria-<service>`.

### `general/application.yml` (all services)

| Key | Default | Meaning |
|---|---|---|
| `spring.datasource.url` | `jdbc:postgresql://db:5432/postgres` | Database |
| `spring.datasource.username` | `postgres` | |
| `spring.datasource.password` | placeholder | **Must equal `POSTGRES_PASSWORD`** |
| `spring.jpa.hibernate.ddl-auto` | `update` | Services create and extend their tables |
| `alexandria.sharedfolder` | `/alexandriadata` | Shared analysis folder |
| `alexandria.camunda-endpoint` | `http://workflow-engine:8080/engine-rest/` | Engine REST URL |
| `alexandria.process-definition-key` | `alexandria-default` | Process to start; can be overridden per service |

### `camunda/application.yml` (engine)

Holds the engine administrator (`operaton.bpm.admin-user`, legacy `camunda.bpm.admin-user`). Change the demo login.

### Initiator sources

`alexandria-<x>-initiator/application.yml`, key prefix `alexandria.initiator.<x>.`. Source ids must be **unique across all initiators** (the samples use 1, 2, 3).

| Initiator | Keys of `sources[n]` |
|---|---|
| filesystem | `id`, `name`, `path` (default `/projects`) |
| github | `id`, `name`, `organization`, `accessUsername`, `accessToken`, `repositoryNamePattern`, `branchNamePattern` |
| gitlab | `id`, `name`, `url`, `group-id`, `accessUsername`, `accessToken`, `repositoryNamePattern`, `branchNamePattern` |

The files also contain a `cron` key. It is **not used**: initiators always run once at start and then every 24 hours.

### Workers

`alexandria-<service>/application.yml` holds the topic subscription. `maven-analyzer` and `npm-license` set `max-tasks: 1` and `lock-duration: 600000`. The subscriptions carry `variable-names` `maven_module_path` or `npm_project_path`.

## Ports

| What | Port |
|---|---|
| HTTP (engine, Grafana, Traefik dashboard) | `HTTP_PORT` |
| PostgreSQL | `POSTGRES_PORT` |
| SFTP | `SSH_PORT` |
| config-server | 8080, inside the network only |

## Volumes

`config`, `db`, `alexandriadata` (shared folder), `grafana_data`.
