## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-27T22:10:48Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u6-integracoes/functional-design/functional-spec.md > Fluxo 2, passos 2 a 5 | O spec diz que o `ProviderReturns` "entrega a esta unidade o retorno de um fluxo connect" e que o app troca o código. Mas o `ProviderReturns` construído na U1 (`lib/core/provider_returns/provider_returns.dart`) não entrega código nenhum. `register(provider, purpose)` não recebe `state` nem `pkceVerifier`, ao contrário do contrato 5 (`register(..., state?, pkceVerifier?)`). `PendingProviderFlow` não guarda `state` nem `verifier`. `ProviderReturn` só tem `ReturnAccepted`/`Cancelled`/`Expired`/`Failed`, sem `code`. Quem confere o `state` (Strava) e quem guarda o `code_verifier` do Garmin (PKCE) não está definido, nem como o verifier sobrevive se o sistema matar o app durante o navegador. | Definir o formato do retorno de um fluxo `connect` (por exemplo `ReturnCode(code, state)`) e onde `state` e `verifier` ficam guardados. Declarar que a U6 estende o `ProviderReturns` da U1 para isso, ou que a conferência de `state` e o verifier ficam no `IntegrationController`. Dizer o que acontece se o app for morto no meio do fluxo. | New |
| R-02 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u6-integracoes/functional-design/functional-spec.md > Fluxo 2, passo 4 | O spec diz que o retorno chega por Universal Link/App Link em `/auth/<provedor>/callback`. O `handleLink` construído só aceita `runmind://oauth/callback` e só para um fluxo Google de login. Um link https de Strava ou Garmin volta como `notACallback`, e um fluxo `connect` volta como `noFlow`. O mesmo vale para a abertura da URL: `FlutterWebAuth2Launcher` usa `callbackScheme: runmind`, e a sessão do navegador não captura um redirect https. | Dizer qual porta recebe o link https de conexão e como o `ProviderReturns` o liga a um fluxo `connect` registrado. Dizer também como a sessão do navegador retorna sem o esquema `runmind`, ou que o app depende só do App Link. Registrar a dependência em relação à U5 no Fluxo 2. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u6-integracoes/functional-design/functional-spec.md > Fluxo 4 e Máquina de estados | Não está dito quem escreve no `IntegrationStatus`: o `IntegrationController` depois de reler o status, ou o cache de forma independente. Também não está dito o que ele guarda quando o cartão cai em Falhou. Há risco de duas fontes de verdade, uma no cartão e outra no cache, que a U7, a U8 e a U11 leem. | Dizer que o `IntegrationStatus` é a única fonte, que o controller só publica o status que o servidor confirmou, e que Falhou mantém o último valor confirmado. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u6-integracoes/functional-design/traceability.json > AC8.1.5 | O rastreio aponta `frontend-components.md`, mas a regra de falha e de "Tentar de novo" está em `functional-spec.md` (Fluxo 2, passo 7). | Apontar para `functional-spec.md` ou para os dois arquivos. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Conferência manual dos endpoints em `runmid-api` | `POST /strava/token`, `GET /strava/status`, `DELETE /strava/disconnect`, `POST /garmin/token`, `GET /garmin/status` e `DELETE /garmin/disconnect` existem em `handler.go` | As afirmações sobre endpoints batem com o código. |
| Conferência do `ProviderReturns` da U1 | `register` sem `state` ou verifier, sem retorno com código, e `handleLink` só aceita Google em `login` | Confirma os dois Major. |

### Summary

Os endpoints, o escopo (Saúde fora da v1) e a máquina de estados do cartão estão sólidos e batem com o backend. A lacuna está na integração com o `ProviderReturns` já construído: o spec presume um retorno com código, `state` e verifier, e uma porta https, que ele não oferece. Com dois Major e nenhum Critical o veredito é READY, mas os dois Major precisam ser resolvidos antes da implementação.
