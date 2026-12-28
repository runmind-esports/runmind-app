# Requisitos de segurança — U11 u11-atividades

Fontes: `construction/u11-atividades/functional-design/functional-spec.md` (functional-spec), "Endpoints usados", fluxo 5 e "Lista em memória"; `construction/u11-atividades/functional-design/frontend-components.md` (frontend-components); `inception/requirements-analysis/requirements.md` (requirements), NFR2, NFR3, NFR8 e C-T1; `inception/contract-design/contract-summary.md` (contract-summary), contrato 6; `inception/domain-design/decisions.md`, ADR-004; `construction/u1-esqueleto/nfr-requirements/security-requirements.md`, que a U11 herda (NFR2.1 a NFR2.6 e NFR8.1 da U1).

A U11 traz dois dados novos para o aparelho: o token curto do Strava e as atividades do corredor, que incluem frequência cardíaca.

## Modelo de ameaças da U11

| Ativo | Ameaça | Requisito |
|---|---|---|
| Token curto do Strava | Vazamento por disco, log, Sentry ou envio a outro servidor | NFR2.7, NFR2.8 |
| Sessão do RunMind | Um erro do Strava derruba a sessão ou dispara refresh à toa | NFR2.9 |
| Atividades, FC, nomes de atividade | Exposição de dado pessoal (LGPD) por disco ou relatório de erro | NFR8.2 |
| Segredo do Strava | `client_secret` no app | NFR2.10 |

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR2.7 | O token curto de `/api/v1/strava/access-token` vive só em memória, dentro do `StravaDetailClient`. Nunca vai para o armazenamento seguro, `shared_preferences`, arquivo, log ou Sentry, e é descartado ao fim da sessão. | Teste de unidade: depois de usar o token, nenhum dublê de armazenamento recebe escrita; teste que captura log e eventos do Sentry num fluxo de detalhe com falha e não acha o token de teste |
| NFR2.8 | O token curto só é enviado a `https://www.strava.com/api/v3/`. O `StravaDetailClient` usa um cliente HTTP próprio, sem os interceptadores do `ApiClient`, com a URL base fixa no código. O JWT do RunMind nunca vai ao Strava, e o token do Strava nunca vai aos serviços do RunMind. | Teste com `http_mock_adapter`: a chamada ao Strava não leva o JWT; a chamada ao `runmid-api` não leva o token curto; host diferente de `www.strava.com` é recusado |
| NFR2.9 | A regra do `providerNotConnected` (NFR4.4) olha o `code` da resposta antes da regra geral do 401 e só vale para `STRAVA_NOT_CONNECTED` e `STRAVA_TOKEN_EXPIRED`. Um 401 sem esses códigos continua renovando e, no segundo 401, encerrando a sessão. | Testes em `api_client_test.dart` para os dois códigos e para um 401 comum |
| NFR2.10 | O app não troca código do Strava nem guarda `client_secret`: o detalhe usa só o token curto que o servidor entrega (ADR-004). | Revisão do plano de código; busca de segredo no APK/IPA na U14 |
| NFR8.2 | As atividades (nomes, datas, distâncias, FC, cadência, calorias) ficam só em memória, nunca em disco, e não vão para log nem Sentry. Um erro da U11 chega ao Sentry com o tipo de erro, o status HTTP e o endpoint sem query, sem corpo de resposta e sem cabeçalho de autorização. | Teste do filtro de eventos com um erro do `StravaDetailClient` que carrega um corpo com dados de atividade: o evento enviado não tem o corpo nem o cabeçalho |

## Fora da U11

- **NFR3 (dados de Saúde):** não se aplica. Saúde saiu da v1 (ADR-007), e a U11 não usa HealthKit nem Health Connect. A FC que vem do Strava é tratada como dado pessoal em NFR8.2.
- **Conexão e reconexão do Strava:** é da U6. A U11 só leva ao W1.

## Riscos aceitos

| Risco | Por que aceito | Revisão |
|---|---|---|
| O aparelho chama a API do Strava direto com um token curto | Decidido no ADR-004; o backend não pode ganhar o endpoint de detalhe (C-T1). O token é curto, fica em memória e só vai ao Strava | Quando o backend puder servir o detalhe |
