---
title: "cleanup"
description: Removes working data after an analysis.
card:
  role: "Worker, last step of the process"
  image: "ghcr.io/projectalexandria/cleanup:main"
  repo: "ProjectAlexandria/cleanup"
  ports: "none"
  io: "/alexandriadata/<analysis-id> → folder deleted, version.latest_analysis set"
---

Removes working data after an analysis.

Topic: `cleanup`. It deletes `/alexandriadata/<business-key>` and marks the finished analysis as `latest_analysis` of its version. Config file: `alexandria-cleanup/application.yml`.

[Back to all services](/understand/services/)
