---
title: "Deploy on Kubernetes"
description: Deploy Alexandria on a Kubernetes cluster as an alternative to docker-compose.
path: { step: 2, of: 4, label: "Kubernetes" }
prev: { link: /, label: Start here }
next: { link: /first-analysis/, label: Your first analysis }
---

A Helm chart deploys everything the compose file deploys. It is tested on a local **kind** cluster with Traefik v3. Use this page instead of the [docker-compose quickstart](/quickstart/), not in addition to it.

:::danger[No authentication on the engine]
The engine endpoints `/engine-rest`, `/operaton` and `/camunda` have no authentication. Keep the ingress on a private network or behind an authenticating proxy. Do not expose it to the internet.
:::

:::note[Not tested]
Real or multi-node clusters, ReadWriteMany storage classes, LoadBalancer or NodePort services, TLS and cert-manager, ingress controllers other than Traefik v3. Expect to adjust values there.
:::

## 1. Check the prerequisites

`docker`, `kind`, `helm` (version 3) and `kubectl`. Use one release per namespace.

## 2. Create a cluster and the ingress controller

Run these from a clone of the compose repository, which contains the chart:

```bash
git clone https://github.com/ProjectAlexandria/docker-compose
cd docker-compose
kind create cluster --config kubernetes/kind/kind-config.yaml
helm repo add traefik https://traefik.github.io/charts
helm install traefik traefik/traefik --version 43.4.0 \
  -n traefik --create-namespace --set image.tag=v3.8.3 \
  --set ingressClass.name=traefik \
  --set service.spec.type=ClusterIP --wait
```

## 3. Create the secret

The chart ships **no default passwords** and refuses to install without this secret:

```bash
kubectl create namespace alexandria
kubectl -n alexandria create secret generic alexandria-secrets \
  --from-literal=postgres-password="$(openssl rand -hex 16)" \
  --from-literal=grafana-admin-password="$(openssl rand -hex 16)" \
  --from-literal=sftp-password="$(openssl rand -hex 16)"
```

## 4. Install

```bash
helm install alexandria kubernetes/alexandria \
  -n alexandria -f kubernetes/ci-values.yaml
kubectl -n alexandria wait \
  --for=condition=Ready pod --all --timeout=15m
```

`ci-values.yaml` is sized for a single kind node. On a real cluster start from `kubernetes/alexandria/values.yaml` and pick a ReadWriteMany storage class for `persistence.alexandriadata.storageClassName`.

## 5. Deploy the analysis process

As with compose, nothing deploys `alexandria-default.bpmn` into the engine for you. Start the port-forward, copy the file out of the config volume and deploy it:

```bash
kubectl -n traefik port-forward svc/traefik 8080:80 &
kubectl -n alexandria exec deploy/config-server -- \
  cat /config/camunda/alexandria-default.bpmn > alexandria-default.bpmn
curl -F deployment-name=alexandria-default \
     -F deploy-changed-only=true \
     -F data=@alexandria-default.bpmn \
     http://localhost:8080/engine-rest/deployment/create
curl http://localhost:8080/engine-rest/process-definition/key/alexandria-default
```

Expected output of the last call: JSON with `"key":"alexandria-default"`.

:::note
These steps are checked against the code; a full end-to-end run is still pending.
:::

## 6. You're done when…

```bash
curl http://localhost:8080/engine-rest/engine
curl http://localhost:8080/grafana/api/health
```

Both calls answer with HTTP 200. `kubernetes/scripts/smoke.sh` runs these checks plus the service start checks. Nothing is reachable from outside the cluster except through the port-forward you started.

## Good to know

- The database password in the config volume is rewritten automatically to read from your secret. You do not edit it by hand, unlike on compose.
- Postgres and SFTP are not exposed. Reach them with `kubectl -n alexandria port-forward svc/db 5432:5432` (or `svc/sftp 2222:2222`). Postgres listens on 5432 here. The compose host port 5342 does not apply.
- The workers have no HTTP server, so readiness only shows that the process runs. Check the logs for `Started`.
- All settings are in [`values.yaml`](https://github.com/ProjectAlexandria/docker-compose/blob/main/kubernetes/alexandria/values.yaml). The most used ones and the design notes are in the [chart run guide](https://github.com/ProjectAlexandria/docker-compose/blob/main/kubernetes/README.md) and [decision log](https://github.com/ProjectAlexandria/docker-compose/blob/main/kubernetes/DECISIONS.md).

## Remove it

```bash
helm uninstall alexandria -n alexandria
kubectl -n alexandria delete pvc --all     # PVCs are kept otherwise
kind delete cluster --name alexandria
```

**Next:** [Your first analysis](/first-analysis/). There, use the Kubernetes equivalents: `kubectl -n alexandria rollout restart deployment/filesystem-initiator` instead of `docker compose restart`.
