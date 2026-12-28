## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-27T22:08:28Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u2-login/functional-design/functional-spec.md > Fluxo 2 passos 2-3 e Fluxo 3 passos 2-3 | O Strava e o Garmin usam o `redirect_uri` da web (`https://<WEB_ORIGIN>/auth/<provedor>/callback`) e esperam o retorno por Universal Link/App Link. O `ProviderReturns` já construído na U1 (`lib/core/provider_returns/provider_returns.dart`) só aceita `runmind://oauth/callback` (`callbackScheme = 'runmind'`, e rejeita link com outro esquema). Além disso, o navegador do U1 é o `flutter_web_auth_2` (ASWebAuthenticationSession/Custom Tabs), e um Universal Link não dispara de dentro dessa sessão. A spec diz só "abre no navegador do sistema" e não define o mecanismo, nem a mudança necessária no `ProviderReturns` da U1. Um desenvolvedor teria de adivinhar como o retorno https chega ao app. | Definir como o navegador é aberto para Strava e Garmin (por exemplo navegador externo, não a sessão de autenticação) e como o retorno https chega ao `ProviderReturns`. Registrar a ampliação do `ProviderReturns` da U1 (aceitar link https dos dois caminhos, validando host contra `WEB_ORIGIN`) ou mudar o contrato 5. Incluir um teste para isso na seção de testes. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u2-login/functional-design/functional-spec.md > Configuração por sabor | Só o `STRAVA_CLIENT_ID` de produção tem valor (Q1). `GARMIN_CLIENT_ID` (staging e prod), `STRAVA_CLIENT_ID` de staging e o `WEB_ORIGIN` de staging (`staging.runmind.com.br`) não têm fonte citada. | Citar a origem de cada valor ou registrá-los como pendência com responsável antes da geração de código. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u2-login/functional-design/functional-spec.md > Fluxo 7 | A reautenticação reaproveita o login normal e `Session.signIn`, mas o `ProviderReturns` registra o fluxo com `purpose=login`. Um retorno recuperado no arranque a frio (app morto durante a folha) seria tratado como login comum, sem a conferência do `sub`, e poderia trocar a conta. A spec também não afirma que o backend aceita um login recente como prova para sair de `REAUTH_REQUIRED`. | Definir o que acontece com um retorno de reautenticação após o app ser morto (descartar ou checar o `sub`) e confirmar com o contrato do backend que um login novo satisfaz `REAUTH_REQUIRED`. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u2-login/functional-design/traceability.json > AC2.1.8 | A cobertura de AC2.1.8 aponta para `frontend-components.md`, mas o comportamento está no Fluxo 7 de `functional-spec.md`, e os demais critérios apontam para a spec. | Apontar AC2.1.8 também para `functional-spec.md` (Fluxo 7). | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Leitura do código (U1, web, backend) | `ProviderReturns` aceita só `runmind://`; campos de `/auth/strava` (`code`) e `/auth/garmin` (`code`, `codeVerifier`, `redirectUri`) conferem com a spec | O Major vem da lacuna de retorno https. Os corpos das chamadas estão corretos. |

### Summary

Os fluxos, os estados e os corpos dos endpoints conferem com o backend e com a web. A lacuna principal é o retorno https do Strava e do Garmin, que a U1 não aceita hoje. A spec precisa definir esse caminho. Com um Major e três Minor, o veredicto é READY.
