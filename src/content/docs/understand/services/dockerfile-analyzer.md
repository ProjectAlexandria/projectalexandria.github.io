---
title: "dockerfile-analyzer"
description: Finds Dockerfiles and the images they use.
card:
  role: "Worker"
  image: "ghcr.io/projectalexandria/dockerfile-analyzer:main"
  repo: "ProjectAlexandria/dockerfile-analyzer"
  ports: "none"
  io: "/alexandriadata/<analysis-id> → docker_file, docker_image, docker_image_file"
---

Finds Dockerfiles and the images they use.

Topic: `dockerfile-analysis`. It scans the analysis folder for Dockerfiles and records the files and the base images they reference (without tag).

Config file: `alexandria-dockerfile-analyzer/application.yml`.

[Back to all services](/understand/services/)
