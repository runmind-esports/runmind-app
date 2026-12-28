## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-27T22:45:49Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u5-web-associacao/nfr-requirements/tech-stack-decisions.md > Conteúdo por host | O handler escolhe o conteúdo pelo cabeçalho `Host`. Atrás do Cloud Run e de um domain mapping, o host original pode chegar em `X-Forwarded-Host`. O texto não diz qual cabeçalho vale nem o que fazer com um host desconhecido (ex.: o domínio `*.run.app`). | Registrar qual cabeçalho é lido e que um host desconhecido devolve 404, e não o arquivo de produção. Incluir um `curl` com `Host` trocado nos itens de UAT. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u5-web-associacao/nfr-requirements/security-requirements.md > NFR2.2 | O `intent-filter` de App Links do Android ainda não existe. O `AndroidManifest.xml` atual só tem o esquema `runmind://oauth`, e o requisito aponta para a U2. Além disso, `assetlinks.json` não restringe caminhos, então a restrição "só dois caminhos" no Android depende só do `intent-filter` (e `autoVerify`). | Dizer em NFR2.2 que, no Android, o limite de caminhos vem só do `intent-filter` da U2. Acrescentar o caminho do Android à verificação por aparelho. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u5-web-associacao/nfr-requirements/security-requirements.md > Riscos e pontos em aberto (host de staging) | Nada no `runmid-app` (código ou deploy) cria `staging.runmind.com.br`. Os dois caminhos de deploy só sobem o serviço de produção. A U5 já marca isso como pendência, mas sem host de staging NFR2.1, NFR2.3 e a UAT de NFR5.2 não podem ser verificados para staging. | Antes do Code Generation, decidir se o host de staging é criado (DNS, domain mapping e certificado) ou se o escopo de staging sai da U5. Registrar a decisão. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Conferência no repositório (`public/`, `next.config.js`, `src/middleware*`, `Dockerfile`) | `public/` sem `.well-known`; `headers()` só com `no-store` para rotas logadas (`/auth` incluído, sem tocar `/.well-known`); sem middleware | Confirma as afirmações da fonte. Um Route Handler com `rewrites()` cabe no stack atual. |
| Conferência no Flutter (`ios/Runner/*.entitlements`) | `applinks:runmind.com.br` (prod) e `applinks:staging.runmind.com.br` (staging) | Coincide com NFR2.3. |
| `traceability.json` | NFR1 a NFR10 cobertos (OK ou N/A com motivo) | Sem ID órfão. |

### Summary

Os requisitos são verificáveis, o escopo é limitado aos dois caminhos de login e cada host aponta para um app só. Não há Critical nem Major. Os três pontos Minor (resolução do host atrás do proxy, limite de caminhos no Android e existência do host de staging) podem ser tratados no Code Generation.
