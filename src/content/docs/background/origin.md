---
title: "Origin and motivation"
description: "Why Alexandria exists: a bachelor-degree university project on automated dependency analysis, now revived as a playground for AI agents."
---

Alexandria began as **a university project from a bachelor degree**. It was written as a project paper titled, in English, *Developing a solution for automated dependency analysis*, and delivered as a working prototype plus a written evaluation. Since then it has been brought back to life and is used as a **playground for AI agents**: the code, the docs you are reading and this site are maintained in a spec-driven, pull-request-only workflow where agents do much of the work.

## The problem it was built for

Almost every project uses external libraries, and almost every library brings its own dependencies. Three things follow:

- **Information is scattered.** Software is split into many components (repositories, modules, services), each with its own dependency management (Maven for Java, npm for Node.js, base images in Dockerfiles). To see the whole picture you have to look at each component one by one.
- **Licenses matter.** Each library comes under a license that says how you may use, modify, pass on and sell your software. Missing or ignored licenses have caused real trouble for real products.
- **Vulnerabilities matter.** A flaw in one library (the Log4j incident of late 2021 was the recent example when the paper was written) reaches every product that depends on it, often indirectly.

Checking this by hand is slow and costs money. Commercial tools exist (for example Black Duck or Nexus Lifecycle) but are not freely usable, and they do not follow an adjustable process.

## Goals of the paper

1. **Extract dependencies and metadata** from software projects in a structured form and store them in one place.
2. **Find projects automatically** from configured sources (GitHub, GitLab, a file system), instead of someone listing them by hand.
3. **Support Maven, Node.js (npm) and Dockerfiles** in the first version, and make adding more analyses easy without touching existing ones.
4. **Scale horizontally** and **run without complicated installation**, so anyone can start a complete instance quickly.
5. **Show the data**: a graphical evaluation (dashboards) that is meant to verify the collected data, not to be a finished reporting product.
6. **Prove it works** with a test scenario whose expected results were worked out by hand and then compared with what the system produced.

The paper presents this as a partial solution to *software architecture reconstruction*: getting architecture information (which component depends on which) out of source code automatically, because that knowledge is otherwise spread over many repositories and people.

## What came out of it

A prototype made of small services around a workflow engine: initiators find projects, worker services analyse them task by task, and everything lands in one PostgreSQL database with Grafana on top. Components talk only through the engine's tasks, the database and a shared folder, so a component can be replaced without touching the rest. The test scenario (three projects from three sources, six versions) produced exactly the hand-calculated numbers. The paper is honest about the limits: it tested only the happy path, left edge and error cases open, and called the result a proof of concept at the beginning of its road.

How the system is built today is on the [Architecture](/understand/architecture/) page; the design ideas behind it and how the paper differs from the current system are on [Design background](/background/design/).

## Why revive it as an AI-agent playground

The project has the properties that make a good agent test bed:

- **Real, but bounded.** A dozen small services with clear contracts (topics, process variables, tables). A change in one service can be specified, built and verified without understanding all the others.
- **Realistic engineering work.** Upgrading to Java 25 and Spring Boot 4.2.1, moving from Camunda 7 to its Operaton fork, hardening deployments (non-root SFTP, key-only access), a Helm chart next to docker-compose, documentation, CI.
- **The paper already names the next steps**: non-happy-path tests, CI/CD integration, more analyses and more metrics, operations at larger scale, multi-tenant use. These are real backlog items.
- **A safe rule set.** Nothing goes to `main` without a pull request and a human merge; see [Contribute](/contribute/).

The goal is to keep Alexandria useful as a dependency-analysis tool while learning how far agents can carry a small distributed system from spec to shipped change.
