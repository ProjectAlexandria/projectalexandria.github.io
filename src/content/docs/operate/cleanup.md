---
title: "Stop, reset, cleanup"
description: Stop the stack, keep or delete its data, and what the cleanup service does.
---

## Stop, keep data

```bash
docker compose down
```

Containers are removed; the volumes `config`, `db`, `alexandriadata` and `grafana_data` stay.

## Reset everything

```bash
docker compose down -v
```

:::danger
`down -v` **deletes all volumes**: the database, Grafana data, the shared folder and your edited configuration (including the database password and sources).
:::

## The `cleanup` service

Unrelated to resetting the stack: `cleanup` is the last step of every analysis. It deletes `/alexandriadata/<analysis-id>` and marks the analysis as the latest of its version. See [cleanup](/understand/services/cleanup/).

On Kubernetes: `helm uninstall` and deleting the PVCs, see [Deploy on Kubernetes](/kubernetes/#remove-it).
