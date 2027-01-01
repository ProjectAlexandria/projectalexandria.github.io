---
title: "Upgrades"
description: Update a running stack without losing your configuration.
---

```bash
docker compose pull
docker compose up -d
```

Images use the floating tag `main`, so every pull fetches the newest build. Versions of Traefik, PostgreSQL, Grafana and SFTP are pinned in `.env`; change them there.

## Your configuration is kept, new defaults are not applied

The config-server copies its defaults into the `config` volume **without overwriting** existing files. Edits survive an upgrade, but **new default settings do not reach an existing volume**. If a release adds a config key, compare your files with the new defaults in the [config-server repository](https://github.com/ProjectAlexandria/config-server/tree/main/default-configs) and add what is missing.

## Database

There are no migration steps. Services create and extend their tables themselves on start (`ddl-auto: update`).

## Kubernetes

Alexandria images in the chart are pinned by digest. Refresh them with `kubernetes/scripts/pin-digests.sh`, then `helm upgrade`. See [Deploy on Kubernetes](/kubernetes/).
