## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-28T02:06:35Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u5-web-associacao/nfr-design/security-design.md > regra de Host desconhecido (linha 46) | O código responde 200 (prod) para `www.runmind.com.br` (`PROD_HOSTS` em `src/app/well-known/hosts.ts`), seguindo o plano aprovado. O security-design ainda diz que `www` dá 404. O desvio está declarado no `code-summary.md`, mas o contrato de segurança ficou contraditório com o código. | Atualizar o security-design (ou registrar o desvio como decisão) para que `www` → prod seja a regra vigente. Manter o aviso de que a Apple não segue redirecionamento, caso `www` redirecione para a raiz na frente do Cloud Run. | New |
| R-02 | Minor | src/app/well-known/hosts.ts > `resolveFlavor` / scripts/uat-well-known.sh item 4 | Só o cabeçalho `Host` é usado e `X-Forwarded-Host` é ignorado, o que está correto. Porém a UAT remota aceita qualquer 4xx como sucesso no item 4, então ela não prova que o 404 vem do app. | Opcional: fazer a UAT local (modo `Host` forçado) ser o critério do 404. Manter o caso remoto só como informativo. | New |
| R-03 | Minor | src/app/well-known/aasa/route.ts / assetlinks/route.ts | `force-dynamic` e a rewrite estão corretos, e o build lista `/well-known/aasa` e `/well-known/assetlinks` como `ƒ`. A rota interna `/well-known/*` também fica acessível diretamente, mas pelo mesmo `Host` e sem expor nada além do que o domínio já serve. | Sem ação obrigatória. Se quiser, documentar que o caminho `/well-known/*` é interno. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| `npm run lint` | PASS, só warnings preexistentes de `<img>` (`@next/next/no-img-element`) em arquivos fora da unidade | Nenhum erro nos arquivos da unidade. |
| `npm run build` | PASS; rotas `ƒ /well-known/aasa` e `ƒ /well-known/assetlinks` geradas como dinâmicas | `rewrites()` compila e as rotas não são prerenderizadas. |
| Leitura do código (formato) | AASA usa `applinks.details[].appIDs` = `TEAMID.com.br.runmind.app` e `components` com `/auth/strava/callback*` e `/auth/garmin/callback*`. assetlinks usa `delegate_permission/common.handle_all_urls`, `android_app`, o package por flavor e fingerprints validados por regex (`AA:BB:...`, lista para rotação) | Formato correto. Nenhum valor hardcoded (Team ID e fingerprints vêm de `APPLE_TEAM_ID`, `ANDROID_CERT_SHA256_PROD` e `ANDROID_CERT_SHA256_STAGING`). Ausente ou malformado devolve 404 `no-store`, sem vazar valor. |
| Leitura do código (respostas) | 200 com `Content-Type: application/json`, `Cache-Control: public, max-age=3600` e `nosniff`; `HEAD` igual ao `GET`; sem redirecionamento | Atende. Prod e www usam o flavor prod; staging só com `WELL_KNOWN_STAGING=1`; host desconhecido, incluindo `*.run.app`, devolve 404. |
| `next.config.js` | `rewrites()` adicionado ao lado de `headers()`, sem alterá-lo. O `noCache` de `/auth` etc. não cobre `/.well-known` | Sem regressão nos cabeçalhos existentes. Não há `middleware.ts` que possa interferir. |
| `traceability.json` | AC12.1.2, NFR3.1 e NFR3.2 constam como `Deferred`, com a decisão do usuário registrada | Conforme a decisão já tomada. |
| Checagem ao vivo | Não executei curl nem a UAT contra o servidor. A verificação manual por host consta só no `code-summary.md` | Evidência só documental para o comportamento em runtime. A UAT pós-deploy cobre isso. |

### Summary

A implementação segue o contrato 4 e o formato Apple/Google. Lint e build passam, e a rewrite não quebra o `headers()` existente. O único ponto de atenção é o desvio `www` → prod, que o security-design ainda contradiz. Isso não bloqueia.
