---
title: "Quickstart: docker-compose"
description: Get from nothing to a running Alexandria stack on one machine.
path: { step: 2, of: 4, label: "Quickstart" }
prev: { link: /, label: Start here }
next: { link: /first-analysis/, label: Your first analysis }
---

Six steps, about 10 minutes plus image download time.

## 1. Check the prerequisites

- Docker Engine with the Compose plugin: `docker compose version` prints a version.
- A large host. The stack runs 18 containers, 14 of them JVMs. An 8-core / 15 GB host was overloaded during start-up, so plan for more than that. The real minimum has not been measured yet.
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

Before the workers can reach the database, the database password in the config volume has to match `POSTGRES_PASSWORD`. The default file uses a placeholder. Set it in one command. It reads the password from your `.env`, so it does not appear in your shell history:

```bash
set -a; . ./.env; set +a
docker compose exec -T -e PW="$POSTGRES_PASSWORD" config-server \
  sh -c 'sed -i "s|^\( *password:\).*|\1 \"$PW\"|" /config/general/application.yml'
docker compose restart
```

Check the result with `docker compose exec config-server grep -n password /config/general/application.yml`. Only the `spring.datasource` entry should have changed. If the file has other `password:` keys, edit it by hand instead: `docker compose exec config-server sh`, then set `spring.datasource.password` in `/config/general/application.yml`.

:::caution[Change the default engine login]
The workflow engine ships with a demo administrator. Change it in `/config/camunda/application.yml` (keys `operaton.bpm.admin-user` and `camunda.bpm.admin-user`) and restart `workflow-engine`.
:::

Workers retry fetching their configuration up to 10 times, so the first minutes may show restarts. That is normal while `config-server` and the engine start.

## 5. Deploy the analysis process

The engine starts empty. `config-server` only serves the process file `alexandria-default.bpmn`; nothing deploys it into the engine. Do it once, with the engine REST API (replace `8080` if you changed `HTTP_PORT`):

```bash
docker compose cp config-server:/config/camunda/alexandria-default.bpmn .
curl -F deployment-name=alexandria-default \
     -F deploy-changed-only=true \
     -F data=@alexandria-default.bpmn \
     http://localhost:8080/engine-rest/deployment/create
```

Expected output: a JSON object with an `id` and the process under `deployedProcessDefinitions`. If you changed the engine login in the caution box above, add `-u <user>:<password>` to the `curl` command. Running it again is harmless: `deploy-changed-only=true` skips an unchanged file.

Check that the process exists:

```bash
curl http://localhost:8080/engine-rest/process-definition/key/alexandria-default
```

Expected output: JSON with `"key":"alexandria-default"`. A `404` means the deployment did not happen.

:::note
These steps are checked against the code; a full end-to-end run is still pending.
:::

## 6. You're done when…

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
