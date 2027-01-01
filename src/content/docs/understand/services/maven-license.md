---
title: "maven-license"
description: Adds license information to Maven dependencies.
card:
  role: "Worker"
  image: "ghcr.io/projectalexandria/maven-license:main"
  repo: "ProjectAlexandria/maven-license"
  ports: "none"
  io: "maven dependencies + rules → license column in maven_dependency"
---

Adds license information to Maven dependencies.

Topic: `maven-license-analysis`. For each dependency it applies the rule with the matching `groupId` prefix from the table `maven_rule` and writes the license.

:::note
Rules are maintained **directly in the database**. There is no UI for them.
:::

It mounts no shared folder and uses only the database. Config file: `alexandria-maven-license/application.yml`.

[Back to all services](/understand/services/)
