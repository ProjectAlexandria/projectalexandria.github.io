---
title: "maven-analyzer"
description: Reads Maven modules and their dependency trees.
card:
  role: "Worker"
  image: "ghcr.io/projectalexandria/maven-analyzer:main"
  repo: "ProjectAlexandria/maven-analyzer"
  ports: "none"
  io: "maven_module_path → maven_module, maven_dependency, maven_module_dependency, maven_distribution_management"
---

Reads Maven modules and their dependency trees.

Topic: `maven-analysis`, with the process variable `maven_module_path`. It reads each module's `pom.xml` and dependency tree; Maven is part of the image (`maven:3-eclipse-temurin-25`).

Compose runs **2 replicas**. Each takes one task at a time (`max-tasks: 1`) with a 10-minute lock (`lock-duration: 600000`). Config file: `alexandria-maven-analyzer/application.yml`.

[Back to all services](/understand/services/)
