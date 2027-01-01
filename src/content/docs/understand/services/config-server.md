---
title: "config-server"
description: Serves configuration to all other services.
card:
  role: "Spring Cloud Config server (native profile); also holds the default process definition"
  image: "ghcr.io/projectalexandria/config-server:main"
  repo: "ProjectAlexandria/config-server"
  ports: "8080, internal only"
  io: "config volume → YAML for every service"
---

Serves configuration to all other services.

It reads the folder `/config` (the `config` volume). On every container start, `default-configs/` is copied into it **without overwriting existing files**, so your edits survive upgrades and new defaults do not reach an existing volume.

## Layout

```
/config/
├── general/application.yml             # database, folder, endpoint
├── camunda/application.yml             # engine admin user
├── camunda/alexandria-default.bpmn     # the analysis process
└── alexandria-<service>/application.yml # topics, initiator sources
```

Search locations are `general`, `{application}`, `{application}/{profile}` and `{application}/{profile}/{label}`. Application names are `alexandria-<service>`.

## Edit a file

```bash
docker compose exec config-server sh     # files are under /config
docker compose restart <service>         # the service reads it again on start
```

Key reference: [Configuration reference](/understand/configuration/). Topics: none.

[Back to all services](/understand/services/)
