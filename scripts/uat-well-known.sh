#!/usr/bin/env bash
# UAT for the mobile app domain association files (unit u5-web-associacao):
#   /.well-known/apple-app-site-association and /.well-known/assetlinks.json
#
# Usage:
#   Local (server started with fictitious values in the environment):
#     APPLE_TEAM_ID=ABCDE12345 ANDROID_CERT_SHA256_PROD=<AA:BB:...> \
#       npm run start -- -p 3100
#     bash scripts/uat-well-known.sh http://localhost:3100
#   After deploy (run by the maintainer):
#     bash scripts/uat-well-known.sh https://runmind.com.br
#
# Local mode sends `Host: runmind.com.br` to simulate the production domain
# and skips the two checks that query Apple's and Google's public services.
# Optional: RUN_APP_URL overrides the Cloud Run service URL used in item 5.
#
# Exit code: 0 when no item fails, 1 otherwise.

BASE_URL="${1:-}"
if [ -z "$BASE_URL" ]; then
  echo "Usage: bash scripts/uat-well-known.sh <base-url>" >&2
  exit 2
fi
BASE_URL="${BASE_URL%/}"

if ! command -v node >/dev/null 2>&1; then
  echo "node is required to validate the JSON bodies" >&2
  exit 2
fi

RUN_APP_URL="${RUN_APP_URL:-https://runmind-app-620849332552.us-central1.run.app}"
PROD_HOST="runmind.com.br"
AASA_PATH="/.well-known/apple-app-site-association"
ASSETLINKS_PATH="/.well-known/assetlinks.json"

BASE_HOST="$(printf '%s' "$BASE_URL" | sed -E 's#^[a-z]+://##; s#[:/].*$##')"
case "$BASE_HOST" in
  localhost|127.0.0.1) MODE="local"; HOST_OVERRIDE="$PROD_HOST" ;;
  *) MODE="remote"; HOST_OVERRIDE="" ;;
esac

PASS=0
FAIL=0
SKIP=0

pass() { PASS=$((PASS + 1)); echo "PASS  $1"; }
fail() { FAIL=$((FAIL + 1)); echo "FAIL  $1"; }
skip() { SKIP=$((SKIP + 1)); echo "SKIP  $1"; }

# curl wrappers. Redirects are never followed, so a 3xx shows up as-is.
# $1 = URL, $2 = Host header (optional), $3 = extra header (optional)
get_headers() {
  if [ -n "${3:-}" ]; then
    curl -sS --max-time 15 -D - -o /dev/null -H "Host: $2" -H "$3" "$1" 2>&1 | tr -d '\r'
  elif [ -n "${2:-}" ]; then
    curl -sS --max-time 15 -D - -o /dev/null -H "Host: $2" "$1" 2>&1 | tr -d '\r'
  else
    curl -sS --max-time 15 -D - -o /dev/null "$1" 2>&1 | tr -d '\r'
  fi
}

head_headers() {
  if [ -n "${2:-}" ]; then
    curl -sS --max-time 15 -I -H "Host: $2" "$1" 2>&1 | tr -d '\r'
  else
    curl -sS --max-time 15 -I "$1" 2>&1 | tr -d '\r'
  fi
}

get_body() {
  if [ -n "${2:-}" ]; then
    curl -sS --max-time 15 -H "Host: $2" "$1"
  else
    curl -sS --max-time 15 "$1"
  fi
}

status_of() { printf '%s\n' "$1" | awk '/^HTTP\//{code=$2} END{print code}'; }

header_of() {
  printf '%s\n' "$1" | grep -i "^$2:" | tail -1 | cut -d: -f2- | sed -E 's/^ +//'
}

# Node validators read the JSON body from stdin.
validate_aasa() {
  node -e '
    let s = ""
    process.stdin.on("data", (d) => (s += d)).on("end", () => {
      try {
        const d = JSON.parse(s).applinks.details
        const ok = Array.isArray(d) && d.length === 1 &&
          Array.isArray(d[0].appIDs) &&
          ["runmind-app", "com.br.runmind.app", "com.br.runmind.app.dev"].every((b) =>
            d[0].appIDs.some((id) => new RegExp("^[A-Z0-9]{10}\\." + b.replace(/\./g, "\\.") + "$").test(id))) &&
          JSON.stringify(d[0].components) ===
            JSON.stringify([{ "/": "/auth/strava/callback*" }, { "/": "/auth/garmin/callback*" }])
        process.exit(ok ? 0 : 3)
      } catch (e) { process.exit(1) }
    })'
}

validate_assetlinks() {
  node -e '
    let s = ""
    process.stdin.on("data", (d) => (s += d)).on("end", () => {
      try {
        const a = JSON.parse(s)
        const fp = /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/
        const valid = (st) =>
          JSON.stringify(st.relation) === JSON.stringify(["delegate_permission/common.handle_all_urls"]) &&
          st.target.namespace === "android_app" &&
          ["com.br.runmind.mobile", "com.br.runmind.mobile.dev"].includes(st.target.package_name) &&
          Array.isArray(st.target.sha256_cert_fingerprints) &&
          st.target.sha256_cert_fingerprints.length > 0 &&
          st.target.sha256_cert_fingerprints.every((f) => fp.test(f))
        const ok = Array.isArray(a) && a.length >= 1 && a.length <= 2 && a.every(valid) &&
          a.some((st) => st.target.package_name === "com.br.runmind.mobile")
        process.exit(ok ? 0 : 3)
      } catch (e) { process.exit(1) }
    })'
}

# Compares two JSON documents structurally: $1 and $2 are the raw bodies.
same_json() {
  A="$1" B="$2" node -e '
    try {
      const n = (s) => JSON.stringify(JSON.parse(s))
      process.exit(n(process.env.A) === n(process.env.B) ? 0 : 3)
    } catch (e) { process.exit(1) }'
}

echo "UAT /.well-known — base: $BASE_URL (mode: $MODE${HOST_OVERRIDE:+, Host: $HOST_OVERRIDE})"
echo

AASA_URL="$BASE_URL$AASA_PATH"
ASSETLINKS_URL="$BASE_URL$ASSETLINKS_PATH"

# 1. AASA: 200 and valid JSON with the expected shape
AASA_HEADERS="$(get_headers "$AASA_URL" "$HOST_OVERRIDE")"
AASA_BODY="$(get_body "$AASA_URL" "$HOST_OVERRIDE")"
AASA_STATUS="$(status_of "$AASA_HEADERS")"
if [ "$AASA_STATUS" = "200" ] && printf '%s' "$AASA_BODY" | validate_aasa; then
  pass "1. AASA 200 com JSON valido (appIDs runmind-app, com.br.runmind.app e .dev; so os dois callbacks)"
else
  fail "1. AASA: status $AASA_STATUS, corpo: ${AASA_BODY:0:200}"
fi

# 2. assetlinks.json: 200 and valid JSON with the expected shape
LINKS_HEADERS="$(get_headers "$ASSETLINKS_URL" "$HOST_OVERRIDE")"
LINKS_BODY="$(get_body "$ASSETLINKS_URL" "$HOST_OVERRIDE")"
LINKS_STATUS="$(status_of "$LINKS_HEADERS")"
if [ "$LINKS_STATUS" = "200" ] && printf '%s' "$LINKS_BODY" | validate_assetlinks; then
  pass "2. assetlinks.json 200 com JSON valido (com.br.runmind.mobile, SHA-256 bem formado)"
else
  fail "2. assetlinks.json: status $LINKS_STATUS, corpo: ${LINKS_BODY:0:200}"
fi

# 3. HEAD answers like GET on both files
HEAD_AASA="$(status_of "$(head_headers "$AASA_URL" "$HOST_OVERRIDE")")"
HEAD_LINKS="$(status_of "$(head_headers "$ASSETLINKS_URL" "$HOST_OVERRIDE")")"
if [ "$HEAD_AASA" = "200" ] && [ "$HEAD_LINKS" = "200" ]; then
  pass "3. HEAD 200 nos dois arquivos"
else
  fail "3. HEAD: AASA $HEAD_AASA, assetlinks $HEAD_LINKS"
fi

# 4. Unknown Host gets 404, even with a forged X-Forwarded-Host
FORGED="$(status_of "$(get_headers "$ASSETLINKS_URL" "exemplo.invalido")")"
FORGED_XFH="$(status_of "$(get_headers "$ASSETLINKS_URL" "exemplo.invalido" "X-Forwarded-Host: $PROD_HOST")")"
if [ "$FORGED" = "404" ] && [ "$FORGED_XFH" = "404" ]; then
  pass "4. Host trocado devolve 404 (X-Forwarded-Host ignorado)"
elif [ "$MODE" = "remote" ] && [ "${FORGED:0:1}" = "4" ] && [ "${FORGED_XFH:0:1}" = "4" ]; then
  pass "4. Host trocado recusado pela frente antes do app ($FORGED / $FORGED_XFH)"
else
  fail "4. Host trocado: $FORGED; com X-Forwarded-Host: $FORGED_XFH (esperado 404)"
fi

# 5. The *.run.app service URL gets 404
if [ "$MODE" = "local" ]; then
  RUN_APP_HOST="$(printf '%s' "$RUN_APP_URL" | sed -E 's#^[a-z]+://##; s#[:/].*$##')"
  RUN_APP_AASA="$(status_of "$(get_headers "$AASA_URL" "$RUN_APP_HOST")")"
  RUN_APP_LINKS="$(status_of "$(get_headers "$ASSETLINKS_URL" "$RUN_APP_HOST")")"
else
  RUN_APP_AASA="$(status_of "$(get_headers "$RUN_APP_URL$AASA_PATH")")"
  RUN_APP_LINKS="$(status_of "$(get_headers "$RUN_APP_URL$ASSETLINKS_PATH")")"
fi
if [ "$RUN_APP_AASA" = "404" ] && [ "$RUN_APP_LINKS" = "404" ]; then
  pass "5. *.run.app devolve 404 nos dois arquivos"
else
  fail "5. *.run.app: AASA $RUN_APP_AASA, assetlinks $RUN_APP_LINKS (esperado 404)"
fi

# 6. No redirect: no 3xx and no Location header
if [ "${AASA_STATUS:0:1}" != "3" ] && [ "${LINKS_STATUS:0:1}" != "3" ] &&
  [ -z "$(header_of "$AASA_HEADERS" location)" ] && [ -z "$(header_of "$LINKS_HEADERS" location)" ]; then
  pass "6. Nenhum redirecionamento (sem 3xx, sem Location)"
else
  fail "6. Redirecionamento encontrado: AASA $AASA_STATUS, assetlinks $LINKS_STATUS"
fi

# 7. Headers: application/json, public max-age=3600, nosniff
headers_ok() {
  local ct cc xcto
  ct="$(header_of "$1" content-type)"
  cc="$(header_of "$1" cache-control)"
  xcto="$(header_of "$1" x-content-type-options)"
  case "$ct" in application/json*) ;; *) return 1 ;; esac
  [ "$cc" = "public, max-age=3600" ] || return 1
  [ "$xcto" = "nosniff" ] || return 1
}
if headers_ok "$AASA_HEADERS" && headers_ok "$LINKS_HEADERS"; then
  pass "7. Cabecalhos: application/json, public, max-age=3600, nosniff"
else
  fail "7. Cabecalhos: AASA [$(header_of "$AASA_HEADERS" content-type) | $(header_of "$AASA_HEADERS" cache-control)], assetlinks [$(header_of "$LINKS_HEADERS" content-type) | $(header_of "$LINKS_HEADERS" cache-control)]"
fi

# 8. Apple CDN serves the same AASA (it may lag behind a fresh deploy)
if [ "$MODE" = "local" ]; then
  skip "8. CDN da Apple (app-site-association.cdn-apple.com): so depois do deploy"
else
  CDN_BODY="$(curl -sS --max-time 20 "https://app-site-association.cdn-apple.com/a/v1/$BASE_HOST")"
  if same_json "$CDN_BODY" "$AASA_BODY"; then
    pass "8. CDN da Apple devolve o mesmo AASA"
  else
    fail "8. CDN da Apple diferente do site (pode ser cache recente): ${CDN_BODY:0:200}"
  fi
fi

# 9. Google Digital Asset Links API returns the statement for the package
if [ "$MODE" = "local" ]; then
  skip "9. Digital Asset Links API do Google: so depois do deploy"
else
  DAL_BODY="$(curl -sS --max-time 20 "https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://$BASE_HOST&relation=delegate_permission/common.handle_all_urls")"
  if printf '%s' "$DAL_BODY" | grep -q '"packageName": *"com.br.runmind.mobile"'; then
    pass "9. Digital Asset Links API devolve a ligacao com com.br.runmind.mobile"
  else
    fail "9. Digital Asset Links API sem a ligacao: ${DAL_BODY:0:200}"
  fi
fi

echo
echo "Resultado: $PASS PASS, $FAIL FAIL, $SKIP SKIP"
[ "$FAIL" -eq 0 ]
