---
phase: 261212-rsp-change-deploy-sh-to-build-docker-image-l
plan: 01
type: execute
wave: 1
depends_on: []
files_modified: [scripts/deploy.sh]
autonomous: true
requirements: []

must_haves:
  truths:
    - "Running `./scripts/deploy.sh prod` builds the Docker image locally and pushes it to Artifact Registry instead of invoking `gcloud builds submit`"
    - "Repeat deploys reuse Docker layer cache (no `--no-cache` flag), so unchanged layers (deps, base image) are skipped on subsequent builds"
    - "Cloud Run service is deployed from the freshly pushed image via `gcloud run deploy --image`"
  artifacts:
    - path: "scripts/deploy.sh"
      provides: "deploy_prod() builds+pushes Docker image locally, then deploys to Cloud Run via --image flag"
      contains: "docker build --platform linux/amd64"
  key_links:
    - from: "scripts/deploy.sh deploy_prod()"
      to: "gcloud run deploy --image"
      via: "timestamped image tag pushed to us-central1-docker.pkg.dev Artifact Registry"
      pattern: "gcloud run deploy.*--image"
---

<objective>
Change `scripts/deploy.sh`'s `deploy_prod()` function to build the Docker image locally (reusing Docker's real layer cache) and push it to Artifact Registry, then deploy that image to Cloud Run via `gcloud run deploy --image` — replacing the current `gcloud builds submit --config cloudbuild.yaml` flow, which rebuilds from scratch every time (~5min, no cache reuse).

Purpose: Speed up repeat production deploys by reusing local Docker layer caching instead of paying the full Cloud Build cold-build cost every time. This is a deliberate user choice for today's workflow.

Output: Updated `scripts/deploy.sh` with a modified `deploy_prod()` function; `cloudbuild.yaml` is left untouched as a reference (no longer invoked from this script).
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md

Current `scripts/deploy.sh` (confirmed via direct read — `RED` color var already exists at line 6, no need to add it):
```bash
#!/bin/bash

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Project configuration
PROJECT_ID="runmind-483617"
REGION="us-central1"
SERVICE_NAME="runmind-app"
```

`deploy_prod()` is the only function being changed. `run_local()`, `kill_port()`, `print_usage()`, and the final `case` statement at the bottom of the file must remain byte-for-byte unchanged.
</context>

<tasks>

<task type="auto" tdd="false">
  <name>Task 1: Replace deploy_prod() to build/push Docker image locally instead of Cloud Build</name>
  <files>scripts/deploy.sh</files>
  <action>
In `scripts/deploy.sh`, find this exact `deploy_prod()` function body:

```bash
deploy_prod() {
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}  Deploying to Production (Cloud Run)${NC}"
    echo -e "${GREEN}========================================${NC}"

    # Change to project directory
    cd "$(dirname "$0")/.."

    echo -e "${YELLOW}Project: $PROJECT_ID${NC}"
    echo -e "${YELLOW}Region: $REGION${NC}"
    echo -e "${YELLOW}Service: $SERVICE_NAME${NC}"
    echo ""

    # Build and deploy using cloudbuild.yaml
    echo -e "${YELLOW}Building and deploying...${NC}"

    gcloud builds submit \
        --project "$PROJECT_ID" \
        --config cloudbuild.yaml

    echo ""
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}  Deployment Complete!${NC}"
    echo -e "${GREEN}========================================${NC}"

    # Show service URL
    SERVICE_URL=$(gcloud run services describe $SERVICE_NAME \
        --project $PROJECT_ID \
        --region $REGION \
        --format 'value(status.url)' 2>/dev/null || echo "")

    if [ -n "$SERVICE_URL" ]; then
        echo -e "${GREEN}Service URL: $SERVICE_URL${NC}"
    fi
}
```

Replace it verbatim with:

```bash
deploy_prod() {
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}  Deploying to Production (Cloud Run)${NC}"
    echo -e "${GREEN}========================================${NC}"

    # Change to project directory
    cd "$(dirname "$0")/.."

    echo -e "${YELLOW}Project: $PROJECT_ID${NC}"
    echo -e "${YELLOW}Region: $REGION${NC}"
    echo -e "${YELLOW}Service: $SERVICE_NAME${NC}"
    echo ""

    local IMAGE_TAG="$(date +%Y%m%d-%H%M%S)"
    local IMAGE="us-central1-docker.pkg.dev/${PROJECT_ID}/cloud-run-source-deploy/${SERVICE_NAME}:${IMAGE_TAG}"
    local IMAGE_LATEST="us-central1-docker.pkg.dev/${PROJECT_ID}/cloud-run-source-deploy/${SERVICE_NAME}:latest"

    echo -e "${YELLOW}Building image locally (Docker layer cache reused when package.json/source unchanged)...${NC}"
    docker build --platform linux/amd64 -t "$IMAGE" -t "$IMAGE_LATEST" . || {
        echo -e "${RED}Docker build failed.${NC}"
        return 1
    }

    echo -e "${YELLOW}Pushing image to Artifact Registry...${NC}"
    docker push "$IMAGE" || {
        echo -e "${RED}Docker push failed.${NC}"
        return 1
    }
    docker push "$IMAGE_LATEST" || {
        echo -e "${RED}Docker push (latest tag) failed.${NC}"
        return 1
    }

    echo -e "${YELLOW}Deploying to Cloud Run...${NC}"
    gcloud run deploy "$SERVICE_NAME" \
        --project "$PROJECT_ID" \
        --region "$REGION" \
        --image "$IMAGE" \
        --allow-unauthenticated \
        --quiet || {
        echo -e "${RED}Cloud Run deploy failed.${NC}"
        return 1
    }

    echo ""
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}  Deployment Complete!${NC}"
    echo -e "${GREEN}========================================${NC}"

    # Show service URL
    SERVICE_URL=$(gcloud run services describe $SERVICE_NAME \
        --project $PROJECT_ID \
        --region $REGION \
        --format 'value(status.url)' 2>/dev/null || echo "")

    if [ -n "$SERVICE_URL" ]; then
        echo -e "${GREEN}Service URL: $SERVICE_URL${NC}"
    fi
}
```

Do not touch `run_local()`, `kill_port()`, `print_usage()`, the color variable block, the project configuration block, or the final `case "${1:-}" in ... esac` statement — only `deploy_prod()` changes. Do not delete or modify `cloudbuild.yaml`; it stays in the repo as a reference even though it's no longer invoked by this script.

Note on `RED`: confirmed already present at line 6 of the current file (`RED='\033[0;31m'`), so no addition is needed there — just use it in the new error-handling branches.
          </action>
  <verify>
    <automated>bash -n scripts/deploy.sh</automated>
  </verify>
  <done>`scripts/deploy.sh` passes `bash -n` syntax check; `deploy_prod()` now runs `docker build --platform linux/amd64`, pushes a timestamped + `:latest` tagged image to `us-central1-docker.pkg.dev/.../cloud-run-source-deploy/${SERVICE_NAME}`, and deploys via `gcloud run deploy "$SERVICE_NAME" --image "$IMAGE"`; no `gcloud builds submit` call remains in the function; all other functions and the case statement are unchanged; `cloudbuild.yaml` still exists untouched in the repo.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|--------------|
| local dev machine → Artifact Registry / Cloud Run | Developer's local Docker build is pushed and deployed with their own `gcloud`/`docker` credentials; no new untrusted input is introduced |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|--------------|-----------------|
| T-261212-01 | Tampering | `scripts/deploy.sh` deploy_prod() | accept | Script is a local operator tool, not an attack surface reachable by untrusted input; build args/env are developer-controlled, unchanged from before |
| T-261212-02 | Repudiation | Image tagging | mitigate | Images are tagged with a timestamp (not just `:latest`), preserving traceability in Cloud Run revision history for each deploy |
</threat_model>

<verification>
Run `bash -n scripts/deploy.sh` to confirm the script still parses without syntax errors after the edit. Do NOT actually execute `./scripts/deploy.sh prod` — this plan only changes the script, it does not perform a live deploy.
</verification>

<success_criteria>
- `scripts/deploy.sh` `deploy_prod()` builds the Docker image locally via `docker build`, tags it with both a timestamp and `:latest`, pushes both tags to Artifact Registry, and deploys the timestamped image to Cloud Run with `gcloud run deploy --image`.
- No remaining call to `gcloud builds submit` inside `deploy_prod()`.
- `bash -n scripts/deploy.sh` exits 0.
- Single commit created: `chore(deploy): build Docker image locally instead of via Cloud Build, for faster repeat deploys`.
</success_criteria>

<output>
Create `.planning/quick/261212-rsp-change-deploy-sh-to-build-docker-image-l/261212-rsp-SUMMARY.md` when done
</output>
