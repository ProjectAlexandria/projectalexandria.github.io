---
title: "Design background"
description: "The requirements, concepts and decisions from the original project paper, and where the paper no longer matches the current system."
---

This page keeps the design thinking from the original project paper (a bachelor-degree university project, written early 2022) that the other pages do not spell out. Where the paper is out of date, the box **Today** says what is true now. Anything not marked is still accurate.

## Requirements the paper set

The functional requirements (numbered 01–12 in the paper) were about *what to store*:

| Area | Requirement (short) | Where you see it today |
|---|---|---|
| Licenses | Licenses can be stored; rules can assign a license by **groupId prefix** (most specific rule wins; a rule can be inherited by sub-prefixes or apply only to an exact match) | [maven-license](/understand/services/maven-license/) |
| Docker | Record the **base images** from `FROM` lines (image, tag, stage name) | [dockerfile-analyzer](/understand/services/dockerfile-analyzer/) |
| Maven | Export module metadata from each `pom.xml`; persist the full dependency tree | [maven-analyzer](/understand/services/maven-analyzer/) |
| npm | Export project metadata; persist the dependency tree; fetch licenses automatically where available | [npm-analyzer](/understand/services/npm-analyzer/), [npm-license](/understand/services/npm-license/) |
| Cleanup | Temporary data must be deleted **at the latest when an analysis ends** | [cleanup](/understand/services/cleanup/) |

Quality requirements: the system must not end up in an inconsistent state on failure (it runs unattended), failures must not silently continue through the process, results must match reality exactly, and the system must be **extensible** (new technologies without breaking existing ones) and **scalable**.

## Key concepts

- **Three kinds of component.** *Third-party* (database, workflow engine, config server, proxy, Grafana), *initiators* (find projects and start an analysis) and *task handlers* (workers that do one kind of analysis). Adding a feature usually means adding a new worker.
- **The workflow engine owns the flow.** The process is defined in BPMN, so it can be adapted per environment and plugged into other business processes. Initiators only *start* a process; they have no control logic. Workers are assigned work **only** through the engine.
- **External tasks and topics.** A worker polls the engine for one or more *topics* and does the work itself; the engine does not call it. Two replicas of a worker share the topic, which is how scaling works.
- **Core data model.** `project` (one analysed component, usually one repository), `version` (branch or tag), `source` (where it came from), `analysis` (the hook all analysis data hangs off) plus key-value `project_metadata` / `version_metadata` because each source delivers different fields. Every analysis table must be connected to `analysis` through any number of relations. Workers may add their own tables.
- **Process variables and business key.** The initiator passes the project and version metadata (prefixed `project_` / `version_`), the path to the files, version name, source type and source name. The **business key is the analysis id**, which is cheaper to look up than process variables and doubles as the folder name.
- **Do not re-analyse needlessly.** Because all metadata reaches the process, the process itself can skip a project already analysed in a configured period with no changes.
- **Licenses are checked after all modules finish**, because many modules share dependencies. Docker base images have no automatic license check (no standard procedure exists); those and libraries without a detectable license are entered by hand.
- **Central configuration** in a config server, so one change does not need editing every service. Services read their config at start; restart after changing it.

## Decisions and their reasons

| Decision | Reason given in the paper |
|---|---|
| Java (with Kotlin) on Spring | Large ecosystem; popularity; modern language features on the JVM |
| PostgreSQL only | SQL databases are by far the most widely used; supporting many databases multiplies test and dev effort; bigger tool ecosystem for further processing; open license |
| Workflow engine with BPMN | Loose coupling through a standard model; components easy to replace; process adapts to the environment |
| One repository and one image per service | Independent builds; open source focus; GitHub as the most used platform |
| Docker and docker-compose for deployment | Widely known, fast to start; one file describes the whole stack |
| Traefik as reverse proxy | Routes are configured automatically from the container setup |
| Separate GitHub and GitLab initiators | Both are git remotes, but the APIs and data models differ; only `git clone` is the same |
| Grafana for evaluation | Dashboards and data sources provisioned by default, many visual forms; used only to check the data |

The paper also singles out the **database and the workflow engine as critical** (make them highly available in production) and the config server as a soft dependency: if it is down, restarted services cannot fetch their settings, but corrupt data is unlikely.

## Where the paper is outdated

| Topic | Paper (early 2022) | Today |
|---|---|---|
| Runtime | Java/Kotlin with Spring Boot, Camunda 7 | Java 25, Spring Boot 4.2.1 |
| Workflow engine | Camunda 7 (`camunda-config-server-ready`), BPMN deployed **manually** with the desktop modeler | Operaton, the Camunda 7 fork, as `operaton-config-server-ready`; see [workflow-engine](/understand/services/workflow-engine/) and the [Quickstart](/quickstart/) for how the process is deployed |
| Reverse proxy | Traefik 2.x | Traefik v3 |
| File access | OpenSSH server, login with a password | SFTPGo as non-root user, key authentication only (`SFTP_PUBLIC_KEY`) |
| Deployment | docker-compose only; "operations not in focus" | docker-compose **and** a Helm chart for Kubernetes, tested on kind; images and infrastructure versions pinned in `.env` |
| Secrets | Passwords from environment variables | Required `.env` variables (no defaults), Postgres bound to 127.0.0.1 by default |
| Workers | Maven, npm, Dockerfile, cleanup | Same, plus `maven-cve-resolver`, a prototype that is not part of the compose file or the process |
| Tests | One happy-path proof of work | Repositories have their own tests and CI (see each README); broad edge and error-case testing is still an open topic |
| Evaluation | Grafana dashboards as verification only | Unchanged in role |

Everything else (the component categories, the data model, topics, business key and the flow) matches the code; the [Architecture](/understand/architecture/) page is the current reference.

## Open questions the paper left

- Which metrics and which data are actually useful in daily operation?
- How to fit real business processes, for example with CI/CD integration?
- Operations at larger data volumes, and a possible software-as-a-service mode with multiple tenants.
- Testing edge and error cases (the proof of work covered the positive case only).
