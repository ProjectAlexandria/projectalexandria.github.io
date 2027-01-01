---
title: "Architecture"
description: "The mental model in one page: who starts an analysis, who does the work, where data lives."
---

Alexandria is a set of small Spring Boot services around a BPMN workflow engine. **Initiators start a process, workers pull tasks by topic, and everyone shares one database, one folder and one configuration server.**

```mermaid
flowchart LR
  subgraph Initiators
    FS[filesystem-initiator]
    GH[github-initiator]
    GL[gitlab-initiator]
  end
  CFG[config-server]
  WE["workflow-engine<br/>(Operaton, Camunda 7 REST)"]
  subgraph Workers
    MI[module-identification]
    DA[dockerfile-analyzer]
    MA[maven-analyzer]
    ML[maven-license]
    NA[npm-analyzer]
    NL[npm-license]
    CL[cleanup]
  end
  DB[(PostgreSQL)]
  VOL[/shared folder/]
  Initiators -- start process --> WE
  Workers -- poll topics --> WE
  Initiators -- write project files --> VOL
  Workers -- read / delete --> VOL
  Initiators --> DB
  Workers --> DB
  WE --> DB
  CFG -. config .-> Initiators
  CFG -. config .-> Workers
  CFG -. config .-> WE
```

There is no shared library. Services are coupled only through the engine topics and process variables, the database schema, the shared folder and the configuration. Every service is described on its own page: [Services](/understand/services/).

## How one analysis runs

1. An **initiator** runs once shortly after it starts, then every 24 hours. For each configured source it registers the project, its version and a new analysis in the database.
2. It puts the project files into the shared folder at `/alexandriadata/<analysis-id>`. The filesystem initiator copies; the GitHub and GitLab initiators clone one branch per version.
3. It starts the process `alexandria-default` in the engine. The **business key is the analysis id**.
4. The engine runs the process below. Each **worker** polls for its topic, works in `/alexandriadata/<business-key>` and completes the task.

```mermaid
flowchart TD
  S((start)) --> P{parallel split}
  P --> MI[maven-module-identification]
  P --> NI[npm-project-identification]
  P --> DA[dockerfile-analysis]
  MI --> GM{"Maven modules found?"}
  GM -- yes --> MA[maven-analysis] --> ML[maven-license-analysis] --> J1(( ))
  GM -- no --> J1
  NI --> GN{"npm projects found?"}
  GN -- yes --> NA[npm-analysis] --> NL[npm-license-analysis] --> J2(( ))
  GN -- no --> J2
  DA --> J{parallel join}
  J1 --> J
  J2 --> J
  J --> CL[cleanup] --> E((end))
```

## Topics

| Topic | Worker |
|---|---|
| `maven-module-identification`, `npm-project-identification` | [module-identification](/understand/services/module-identification/) |
| `dockerfile-analysis` | [dockerfile-analyzer](/understand/services/dockerfile-analyzer/) |
| `maven-analysis` | [maven-analyzer](/understand/services/maven-analyzer/) |
| `maven-license-analysis` | [maven-license](/understand/services/maven-license/) |
| `npm-analysis` | [npm-analyzer](/understand/services/npm-analyzer/) |
| `npm-license-analysis` | [npm-license](/understand/services/npm-license/) |
| `cleanup` | [cleanup](/understand/services/cleanup/) |

`maven-analyzer` and `npm-license` take one task at a time per replica with a 10-minute lock; compose runs two replicas of each.

## Shared folder

The volume `alexandriadata` is mounted at `/alexandriadata` in the initiators (not `maven-license`), module-identification, dockerfile-analyzer, maven-analyzer, npm-analyzer, npm-license, cleanup and sftp. The initiator creates one sub-folder per analysis; `cleanup` deletes it as the last step.

## Configuration

Every service starts with `SPRING_CLOUD_CONFIG_URI=http://config-server:8080` and fetches its YAML from the [config-server](/understand/services/config-server/). It fails fast and retries up to 10 times. Files live in the `config` volume; defaults are copied in on first start and never overwrite your edits. Details: [Configuration reference](/understand/configuration/).

## Database

All services share the PostgreSQL database `postgres`. Each service declares its own tables and Hibernate creates or extends them on start (`ddl-auto: update`), so there are no migration steps.

<details>
<summary>Tables by service</summary>

| Tables | Written by |
|---|---|
| `source`, `project`, `project_metadata`, `version`, `version_metadata`, `analysis` | the three initiators |
| `docker_file`, `docker_image`, `docker_image_file` | dockerfile-analyzer |
| `maven_module`, `maven_distribution_management`, `maven_module_dependency`, `maven_dependency` | maven-analyzer |
| `license`, `maven_rule` | maven-license |
| `npm_project`, `npm_project_dependency`, `npm_dependency` | npm-analyzer |
| `license` (linked to `npm_dependency`) | npm-license |
| engine tables | workflow-engine |

</details>

**Next:** [Services](/understand/services/) or the [Configuration reference](/understand/configuration/).
