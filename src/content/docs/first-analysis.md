---
title: "Your first analysis"
description: Trigger one analysis and see the results in PostgreSQL.
path: { step: 3, of: 4, label: "First analysis" }
prev: { link: /quickstart/, label: "Quickstart: docker-compose" }
next: { link: /understand/architecture/, label: Architecture }
---

Before you start, the `alexandria-default` process must be deployed ([Quickstart step 5](/quickstart/#5-deploy-the-analysis-process) or [Kubernetes step 5](/kubernetes/#5-deploy-the-analysis-process)). Otherwise the analysis has no process to run.

You will point Alexandria at one local project, start an analysis and look at the rows it writes. About 5 minutes.

## 1. Put a project in the projects folder

The filesystem initiator scans the folder set as `PROJECTS_PATH` in your `.env` (default `./projects`). **Each sub-folder is one project.**

```bash
mkdir -p projects
cp -r <path-to-one-of-your-projects> projects/
```

A folder containing a `pom.xml`, a `package.json` or a Dockerfile gives the most to see.

## 2. Start the analysis

The initiator runs once when it starts, then every 24 hours. Restart it to run now:

```bash
docker compose up -d filesystem-initiator   # picks up a changed PROJECTS_PATH
docker compose restart filesystem-initiator
docker compose logs filesystem-initiator | grep -i "starting analysis"
```

Expected output: a log line containing `starting analysis`.

On Kubernetes use `kubectl -n alexandria rollout restart deployment/filesystem-initiator` and `kubectl -n alexandria logs deployment/filesystem-initiator`. The projects folder is then `persistence.projects` in the chart values.

## 3. Watch it run

Open `http://localhost:8080/operaton/app/`, log in and open the cockpit: a process instance of `alexandria-default` is running or has finished. The process ends with the `cleanup` step.

## 4. You're done when…

Tables with rows exist in PostgreSQL:

```bash
docker compose exec db psql -U postgres -c '\dt'
docker compose exec db psql -U postgres -c 'select count(*) from analysis;'
```

These commands run `psql` inside the `db` container, so they use the container port 5432 and the host port does not matter. Expected: the table list includes `analysis`, `project` and `version`, and the count is at least 1. If your project has a `pom.xml`, `maven_dependency` has rows too.

## Where are the results?

Alexandria has **no results UI**. The data is in PostgreSQL. Grafana is running with a Postgres data source but no dashboards; see [Infrastructure](/understand/services/infrastructure/). Table overview: [Architecture](/understand/architecture/#database).

## Optional: analyse a GitHub or GitLab organisation

<details>
<summary>Show the steps</summary>

1. Open the config file: `docker compose exec config-server sh`, then edit `/config/alexandria-github-initiator/application.yml`.
2. Set `organization` to `<your-github-org>`, `accessUsername` to your user and `accessToken` to `<read-only-token>` (read access is enough).
3. Make sure `id` is unique across all initiators.
4. Restart: `docker compose restart github-initiator`.

For GitLab use `alexandria-gitlab-initiator/application.yml` with `url`, `group-id`, `accessUsername`, `accessToken`. Optional `repositoryNamePattern` and `branchNamePattern` are regex filters. All keys: [Configuration reference](/understand/configuration/).

</details>

**Next:** [Architecture](/understand/architecture/) to see what just happened.
