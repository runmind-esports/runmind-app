---
phase: 261212-rsp-change-deploy-sh-to-build-docker-image-l
plan: 01
subsystem: infra
tags: [docker, gcloud, cloud-run, artifact-registry, deploy-script]

# Dependency graph
requires: []
provides:
  - deploy_prod() builds and pushes the Docker image locally instead of invoking `gcloud builds submit --config cloudbuild.yaml`
  - Local Docker layer cache reuse across repeat `./scripts/deploy.sh prod` runs
affects: [deploy workflow, cloudbuild.yaml (now reference-only, not invoked)]

# Tech tracking
tech-stack:
  added: []
  patterns: ["Local docker build + push + gcloud run deploy --image, replacing Cloud Build submit flow"]

key-files:
  created: []
  modified: ["scripts/deploy.sh"]

key-decisions:
  - "Build locally with `docker build --platform linux/amd64` and push both a timestamped tag and `:latest` to Artifact Registry, then deploy the timestamped image via `gcloud run deploy --image` — timestamp preserves per-deploy traceability in Cloud Run revision history while `:latest` stays available for reference."
  - "cloudbuild.yaml left untouched in the repo as a reference even though it's no longer invoked by this script."

patterns-established:
  - "deploy_prod() error handling: each docker/gcloud step chained with `|| { echo red error; return 1; }` so failures short-circuit immediately with a clear message."

requirements-completed: []

# Metrics
duration: 3min
completed: 2026-12-12
---

# Quick Task 261212-rsp: Local Docker build for prod deploy Summary

**`scripts/deploy.sh`'s `deploy_prod()` now builds the Docker image locally (`docker build --platform linux/amd64`), pushes timestamped + `:latest` tags to Artifact Registry, and deploys via `gcloud run deploy --image`, replacing the `gcloud builds submit --config cloudbuild.yaml` cold-build flow.**

## Performance

- **Duration:** ~3 min
- **Started:** 2026-12-12T23:00:00Z (approx)
- **Completed:** 2026-12-12T23:03:53Z
- **Tasks:** 1 completed
- **Files modified:** 1

## Accomplishments
- Replaced the `gcloud builds submit --config cloudbuild.yaml` call in `deploy_prod()` with a local `docker build` + `docker push` + `gcloud run deploy --image` flow
- Repeat deploys now reuse Docker's real layer cache (no `--no-cache`), skipping unchanged layers (deps, base image) instead of paying the full Cloud Build cold-build cost every time
- Images tagged with both a timestamp (`YYYYMMDD-HHMMSS`) and `:latest`, both pushed to `us-central1-docker.pkg.dev/${PROJECT_ID}/cloud-run-source-deploy/${SERVICE_NAME}`
- Cloud Run deployed from the timestamped image explicitly via `--image`, preserving per-deploy traceability in revision history

## Task Commits

1. **Task 1: Replace deploy_prod() to build/push Docker image locally instead of Cloud Build** - `67a66b4` (chore)

_No separate plan-metadata commit — orchestrator handles docs commit._

## Files Created/Modified
- `scripts/deploy.sh` - `deploy_prod()` function rewritten to build+push Docker image locally and deploy via `gcloud run deploy --image`, replacing the Cloud Build submit call. All other functions (`run_local()`, `kill_port()`, `print_usage()`) and the final `case` statement are unchanged.

## Decisions Made
- Used a timestamped tag (not just `:latest`) so each deploy maps to a traceable Cloud Run revision, per threat register item T-261212-02 (Repudiation mitigation already specified in the plan).
- Left `cloudbuild.yaml` untouched in the repo as a reference, per plan instruction — it is simply no longer invoked from this script.

## Deviations from Plan

None - plan executed exactly as written. The plan's code block was applied verbatim; pre-edit file content matched the plan's documented "before" state exactly (confirmed via diff before committing).

## Issues Encountered
None.

## User Setup Required

None - no external service configuration required. Note: this change only affects the local operator's `./scripts/deploy.sh prod` workflow; it requires the operator to have `docker` installed and authenticated to push to `us-central1-docker.pkg.dev` (same Artifact Registry repo already used by `cloudbuild.yaml`, so no new registry/auth setup needed).

## Next Phase Readiness
- `scripts/deploy.sh` is ready for use; next live `./scripts/deploy.sh prod` run will build+push+deploy via the new local Docker flow (not executed in this quick task — `bash -n` syntax check only, per constraint).
- No blockers.

---
*Phase: 261212-rsp-change-deploy-sh-to-build-docker-image-l*
*Completed: 2026-12-12*

## Self-Check: PASSED

- FOUND: scripts/deploy.sh
- FOUND: .planning/quick/261212-rsp-change-deploy-sh-to-build-docker-image-l/261212-rsp-SUMMARY.md
- FOUND: commit 67a66b4
