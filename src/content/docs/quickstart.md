---
title: "Quickstart: docker-compose"
description: Get from nothing to a running Alexandria stack on one machine.
path: { step: 2, of: 4, label: "Quickstart" }
prev: { link: /, label: Start here }
next: { link: /first-analysis/, label: Your first analysis }
---

Five steps, about 10 minutes plus image download time.

## 1. Check the prerequisites

- Docker Engine with the Compose plugin: `docker compose version` prints a version.
- Several GB of free RAM and a few CPU cores. The stack runs 18 containers, 14 of them JVMs, so the first start can be slow.
- Internet access to pull images from `ghcr.io` (no login needed).

## 2. Get the files

```bash
git clone https://github.com/ProjectAlexandria/docker-compose
cd docker-compose
```

## 3. Set your passwords

Copy the example settings and replace every `example` value with your own password:

```bash
cp .env.example .env
```

| Variable | What to set |
|---|---|
| `POSTGRES_PASSWORD` | Database password. **Remember it for step 4.** |
| `SFTP_PASSWORD` | Password of the SFTP user. |
| `GRAFANA_PASSWORD` | Password of the Grafana `admin` user. |
| `HTTP_PORT` | Host port for the web UIs. Default `8080`. |
| `PROJECTS_PATH` | Folder with the projects to analyse, for example `./projects`. Each sub-folder is one project. |

`.env` is git-ignored. Never commit it. All variables are in the [configuration reference](/understand/configuration/).

## 4. Start the stack

```bash
docker compose up -d
docker compose ps
```

Before the workers can reach the database, the database password in the config volume has to match `POSTGRES_PASSWORD`. The default file uses a placeholder. Change it once the stack is created:

```bash
docker compose exec config-server sh
# inside the container: edit /config/general/application.yml
# set spring.datasource.password to your POSTGRES_PASSWORD, then exit
docker compose restart
```

:::caution[Change the default engine login]
The workflow engine ships with a demo administrator. Change it in `/config/camunda/application.yml` (keys `operaton.bpm.admin-user` and `camunda.bpm.admin-user`) and restart `workflow-engine`.
:::

Workers retry fetching their configuration up to 10 times, so the first minutes may show restarts. That is normal while `config-server` and the engine start.

## 5. You're done when…

- `docker compose ps` shows all services running, none restarting in a loop.
- This lists the engine (replace `8080` if you changed `HTTP_PORT`):

  ```bash
  curl http://localhost:8080/engine-rest/engine
  ```

  Expected output: a JSON list that names the engine.
- `http://localhost:8080/operaton/app/` opens the engine login page.

:::note
Images use the floating tag `main`: `docker compose pull` fetches the latest build. See [Upgrades](/operate/upgrade/).
:::

**Next:** [Your first analysis](/first-analysis/). Something failing? See [Troubleshooting](/operate/troubleshooting/).
