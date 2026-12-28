# Especificação de infraestrutura — U9 u9-plano-triagem

Fontes: `construction/u9-plano-triagem/nfr-design/performance-design.md` (performance-design), `security-design.md` (security-design) e `logical-components.md` (logical-components), mais o `reviews/review-01.md` (R-01 a R-03); `construction/u9-plano-triagem/nfr-requirements/` (NFR1, NFR5, NFR6, NFR10); `construction/u9-plano-triagem/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary), contrato 6 e "Endpoints existentes"; `inception/delivery-planning/bolt-plan.md` (ordem dos Bolts); `team.md` (Deployment) e `project.md` (Forbidden: nada fora do Google Cloud, backend sem mudança). Código conferido em 27/dez/2026: `runmid-api/internal/groupmanagement/adapters/handler.go`, `internal/clinicaltriage/adapters/handler.go`; `runmind-app-flutter/lib/core/observability/error_reporter.dart`, `lib/core/network/api_client.dart`, `pubspec.yaml`.

A U9 não cria recurso de nuvem. Ela roda no aparelho e usa rotas do `runmid-api` que já existem (C-T1). Escala e alta disponibilidade de servidor não se aplicam a uma unidade `ui`.

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Modelo de execução | App Flutter no aparelho, telas G3–G10 em `lib/features/plan/` e `lib/features/triage/` | Unidade `ui` |
| Rede | Saída HTTPS só para o `runmid-api`, pelo `ApiClient` da U1 | NFR2.3 herdado; nenhuma origem nova |
| Armazenamento | Relato só em memória; marca da pausa em `shared_preferences` (`runmind_triage_pause`, `{sub, semana, data}`) | ADR-006; security-design |
| Ambientes | Sabores `staging` e `prod`, cada um com a URL do `runmid-api` do seu ambiente | `team.md`, Deployment |
| Configuração | Nenhuma chave nova em `env/*.json`; usa `RUNMID_API_URL` da U1 | `env/*.example.json` conferido |
| Plataforma | Nenhuma mudança em `AndroidManifest.xml` nem `Info.plist` | sem permissão nova; `PrivacyCurtain` é widget |
| IaC | Nenhuma | serviços existentes no Google Cloud |
| Tamanho | Não se aplica | — |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| `runmid-api` (Cloud Run, existente) | API do Plano e da triagem | URL por sabor; 30 s por chamada; sem repetição automática | `GET /api/v1/corredor/grupo`, `GET /api/v1/corredor/grupo/semana-atual`, `POST /api/v1/corredor/grupo/dias/skip`, `POST /api/v1/corredor/triage`, `GET`/`POST /api/v1/training/profile` (rotas conferidas); não muda |
| Sentry (projeto do app, U1) | relatórios de erro | `environment` = sabor; eventos `triage.*` e `plan.*` só com código, variante e status | ver monitoring-design; sem `sentry_dio` no `pubspec.yaml` (conferido), então nenhum corpo HTTP é capturado automaticamente |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| `ErrorReporter.reportFailure(code, error)` e as tags `failure.*` no filtro | U1 (arquivo); **construído na U9** | U7, U8, U10 e as seguintes | só códigos `[a-z0-9_.]`, variante, status e caminho; sem texto livre |
| `ApiClient` com `sensitive: true` | U1 (arquivo); **construído na U9** | qualquer unidade com corpo sensível | marca em `extra['runmind.sensitive']`; corpo limpo no erro |
| `Preferences`, chave `runmind_triage_pause` | U1 (arquivo); chave da U9 | só `PauseMarker` | entra em `Preferences.keys`; apagada em `ended` |
| Projeto Sentry e `env/*.json` | U1 | todas | como na U1 |

## Ordem das mudanças na U1 (resposta ao R-02 da revisão)

Pela ordem dos Bolts, a U9 (B8) é a primeira das unidades de tela desta leva a precisar das três mudanças. Elas entram e são testadas dentro do Bolt da U9, antes do código das telas, nesta ordem:

| # | Mudança | Por que nesta ordem |
|---|---|---|
| 1 | `ErrorReporter.reportFailure` + tags `failure.code`, `failure.variant`, `failure.status`, `failure.path` no `_allowedTags` | hoje o filtro só deixa passar `flavor`, `event.origin` e `event.environment` (conferido); sem isso, as tags somem no `beforeSend` |
| 2 | `ApiClient(..., sensitive:)` e limpeza de `requestOptions.data` | o `TriageApi` depende dela |
| 3 | `Preferences.runmind_triage_pause` e `clearTriagePause()` | o `PauseMarker` depende dela |

Se um Bolt anterior (U2, U6 ou U12) já tiver criado `reportFailure`, a U9 só confere que a API é a desta tabela e reaproveita. U7, U8 e U10 vêm depois e só reaproveitam.

## Cortina de privacidade (resposta ao R-01 da revisão)

| Estado do ciclo de vida | `PrivacyCurtain` |
|---|---|
| `inactive` | cobre G8 |
| `hidden` | cobre G8 |
| `paused` | cobre G8 |
| `resumed` | descobre |

A prova de que a miniatura do seletor de apps sai coberta é feita na rodada única em aparelho, antes das lojas, nos dois sistemas (cicd-pipeline). O teste de widget cobre os três estados.
