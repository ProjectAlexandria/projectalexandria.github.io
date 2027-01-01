---
title: "workflow-engine"
description: The BPMN engine that runs the analysis process.
card:
  role: "Operaton (a Camunda 7 fork) with web apps and REST API"
  image: "ghcr.io/fabcelhaft/operaton-config-server-ready:main"
  repo: "fabcelhaft/operaton-config-server-ready"
  ports: "8080 inside; HTTP_PORT on the host at /operaton, /camunda, /engine-rest"
  io: "start requests and task polls → process state in PostgreSQL"
---

The BPMN engine that runs the analysis process.

Initiators start the process `alexandria-default` here and workers poll it for tasks. It runs Spring Boot 4.2.1 on Java 25 and fetches its settings from the [config-server](/understand/services/config-server/) (profile `config-server`, fail-fast with retries).

## Good to know

- **Web UI:** `http://localhost:<HTTP_PORT>/operaton/app/` (also `/camunda`). REST: `/engine-rest`.
- **Login:** a demo administrator is configured in `camunda/application.yml`. Change it (keys `operaton.bpm.admin-user` and `camunda.bpm.admin-user`). The engine has no other authentication.
- **History:** finished process data is kept for 30 days by default (`historyTimeToLive` `P30D`).
- **Memory:** compose sets `-Xmx256m` for this container.

[Back to all services](/understand/services/)
