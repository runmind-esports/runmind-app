# Especificação de infraestrutura — U11 u11-atividades

Fontes: `construction/u11-atividades/nfr-design/performance-design.md` (performance-design), `security-design.md` (security-design) e `logical-components.md` (logical-components), com a revisão `nfr-design/reviews/review-01.md`; `construction/u11-atividades/nfr-requirements/tech-stack-decisions.md`; `construction/u11-atividades/functional-design/functional-spec.md` (functional-spec), "Endpoints usados"; `inception/domain-design/components.md` (components), External Dependencies; `inception/contract-design/contract-summary.md` (contract-summary), contrato 6 e "Endpoints existentes"; `team.md` (Deployment) e `project.md` (Forbidden); o código do `runmind-app-flutter` (`env/*.example.json`, `android/app/build.gradle.kts`, `pubspec.yaml`) e do `runmid-api` (`internal/strava/adapters/handler.go`), conferidos em 27/dez/2026.

A U11 não cria recurso de nuvem. Ela lê dois endpoints que já existem no `runmid-api` (Cloud Run) e a API v3 do Strava. Nada muda no backend (C-T1).

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Modelo de execução | Telas e lógica no app Flutter (iOS 15+, Android 9+) | Unidade `ui`; nada roda em servidor |
| Rede | Saída HTTPS para o `runmid-api` (pelo `ApiClient` da U1) e para `https://www.strava.com/api/v3/` (pelo `StravaDetailClient`, host conferido antes do envio) | security-design, "Dois clientes, dois tokens" (NFR2.8) |
| Armazenamento | Nenhum novo: lista e token curto só em memória; cache HTTP do dio desligado | security-design (NFR2.7, NFR8.2) |
| Ambientes | Os dois sabores da U1; a URL do `runmid-api` vem de `env/<sabor>.json`; a URL do Strava é a mesma nos dois | U1; o Strava não tem ambiente de teste |
| Configuração | Nenhuma chave nova em `env/*.json`: a URL base do Strava é constante no código, fora do `BuildConfig` | security-design; evita apontar o token curto para outro host por configuração |
| Plataforma | Nenhuma permissão nova (a de internet já existe); nenhum `minSdk` nem alvo iOS novo | tech-stack-decisions, NFR1.2 |
| IaC | Nenhuma | Serviços existentes; nada fora do Google Cloud |
| Tamanho | Não se aplica; o teto de páginas (10 no Dashboard, 5 por toque na Semana) limita a carga por corredor | performance-design |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| `runmid-api` (Cloud Run, existente) | API do produto | URL por sabor; 30 s (U1) | `GET /api/v1/strava/activities?page&per_page=30` e `GET /api/v1/strava/access-token`, rotas conferidas em `internal/strava/adapters/handler.go`; não mudam |
| API v3 do Strava (terceiro) | detalhe, voltas, zonas | `GET /activities/{id}` e `/activities/{id}/zones`, `Authorization: Bearer <token curto>`; 30 s no total | o limite de pedidos é o da aplicação Strava do RunMind, o mesmo que o backend usa [assumption: os valores do limite são conferidos no painel de API do Strava]; cada detalhe aberto gasta 2 pedidos |
| Sentry (projeto da U1) | relatórios de erro | `environment` = sabor | `beforeBreadcrumb` passa a descartar migalhas de `www.strava.com` |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| `ApiClient` / `NetworkCore` | U1 | U11 e as outras unidades de tela | a U11 acrescenta só a regra do `providerNotConnected`, no mesmo commit com os testes da U1 |
| Projeto Sentry do app | U1 | U11 | só pelo `ErrorReporter` |
| Cota da aplicação Strava do RunMind | backend existente (`runmid-api`) | U11 (detalhe) | a U11 só usa o token curto entregue pelo `runmid-api` (ADR-004); sem `client_secret` no app |
| `IntegrationStatus` | U6 | U11 | só leitura |
