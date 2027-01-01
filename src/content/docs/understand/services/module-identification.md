---
title: "module-identification"
description: Finds Maven modules and npm projects in a checkout.
card:
  role: "Worker"
  image: "ghcr.io/projectalexandria/module-identification:main"
  repo: "ProjectAlexandria/module-identification"
  ports: "none"
  io: "/alexandriadata/<analysis-id> → process variables maven_module_paths, npm_project_paths"
---

Finds Maven modules and npm projects in a checkout.

It subscribes to two topics:

- `maven-module-identification` finds Maven modules (by `pom.xml`) and stores their paths in `maven_module_paths`.
- `npm-project-identification` finds npm projects (by `package.json`) and stores them in `npm_project_paths`.

The process uses the number of entries to decide whether Maven or npm analysis follows. The service uses no database tables. Config file: `alexandria-module-identification/application.yml`.

[Back to all services](/understand/services/)
