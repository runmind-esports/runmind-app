# Especificação de infraestrutura — U10 u10-eventos

Fontes: `construction/u10-eventos/nfr-design/performance-design.md` (performance-design), `security-design.md` (security-design) e `logical-components.md` (logical-components), mais o `reviews/review-01.md` (R-01 e R-02); `construction/u10-eventos/nfr-requirements/` (NFR1, NFR5, NFR6, NFR10); `construction/u10-eventos/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary), contrato 6; `inception/delivery-planning/bolt-plan.md` (U10 = B9, U8 = B11); `team.md` e `project.md`. Código conferido em 27/dez/2026: `runmid-api/internal/event/adapters/handler.go`; `runmind-app-flutter/android/app/src/main/AndroidManifest.xml`, `lib/core/network/call_deadline.dart`, `lib/features/force_update/store_launcher.dart`.

A U10 não cria recurso de nuvem. Lê uma rota que já existe no `runmid-api` (C-T1).

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Modelo de execução | App Flutter no aparelho, tela de Eventos em `lib/features/events/` | Unidade `ui` |
| Rede | Saída HTTPS para o `runmid-api`; capas por HTTPS do host que o evento indicar; inscrição abre no navegador do sistema | security-design |
| Armazenamento | Nada em disco; lista em memória (`autoDispose`); capas no `imageCache` em memória | NFR2.10 |
| Ambientes | Sabores `staging` e `prod`, URL do `runmid-api` por sabor | `team.md` |
| Configuração | Nenhuma chave nova em `env/*.json` | usa `RUNMID_API_URL` |
| Plataforma | `AndroidManifest.xml`: acrescenta ao `<queries>` existente o `intent` `VIEW` + `BROWSABLE` + `scheme="https"`; `Info.plist` sem mudança | hoje o `<queries>` só tem `PROCESS_TEXT` (conferido) |
| IaC | Nenhuma | serviços existentes no Google Cloud |
| Tamanho | Não se aplica | lista curta, sem paginação |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| `runmid-api` (Cloud Run, existente) | lista de eventos | `GET /api/v1/events`, com JWT (grupo protegido, conferido em `handler.go`); 30 s; sem repetição | só eventos ativos; não muda |
| Hosts das capas | imagens | só `https`; `Image.network` com `cacheWidth` | origem é a que o portal gravar no evento [assumption: o app não fixa host, só o esquema] |
| Navegador do sistema | inscrição | `launchUrl(..., externalApplication)`, sem `canLaunchUrl` | igual ao `StoreLauncher` da U1 |
| Sentry (projeto do app, U1) | relatórios de erro | eventos `events.*` só com código e `id` | ver monitoring-design |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| `SafeUrl` em `lib/core/links/safe_url.dart` | **U10** (B9 vem antes da U8, B11; resposta ao R-02) | U8 reaproveita | função pura; regras de link e de mídia |
| `<queries>` `https` no `AndroidManifest.xml` | **U10** | U8 (links do chat) | só a consulta `VIEW` + `https` |
| `ApiClient` com `CancelToken? cancel` | U1 (arquivo); construído na U10 | qualquer tela que cancele ao sair | o `runWithDeadline` passa a ouvir os dois tokens pais, o da sessão e o do chamador; cancelar qualquer um cancela a chamada (resposta ao R-01) |
| `ErrorReporter.reportFailure` | U1 (arquivo); construído na U9 | U10 reaproveita | ver U9 |
