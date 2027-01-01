---
title: "npm-license"
description: Adds license information to npm dependencies.
card:
  role: "Worker"
  image: "ghcr.io/projectalexandria/npm-license:main"
  repo: "ProjectAlexandria/npm-license"
  ports: "none; needs access to the npm registry"
  io: "npm_project_path → license table linked to npm_dependency"
---

Adds license information to npm dependencies.

Topic: `npm-license-analysis`, with the process variable `npm_project_path`. It runs `npm install` and `npx -y license-checker-rseidelsohn --json` in the project folder, so it needs network access to the npm registry.

Compose runs **2 replicas**, each with `max-tasks: 1` and a 10-minute lock. Config file: `alexandria-npm-license/application.yml`.

[Back to all services](/understand/services/)
