---
title: "npm-analyzer"
description: Reads npm projects and their dependency trees.
card:
  role: "Worker"
  image: "ghcr.io/projectalexandria/npm-analyzer:main"
  repo: "ProjectAlexandria/npm-analyzer"
  ports: "none"
  io: "npm_project_path → npm_project, npm_project_dependency, npm_dependency"
---

Reads npm projects and their dependency trees.

Topic: `npm-analysis`, with the process variable `npm_project_path`. It runs `npm ls --all --package-lock-only --json` in the project folder (image based on `node:24`) and stores the dependency tree.

Config file: `alexandria-npm-analyzer/application.yml`.

[Back to all services](/understand/services/)
