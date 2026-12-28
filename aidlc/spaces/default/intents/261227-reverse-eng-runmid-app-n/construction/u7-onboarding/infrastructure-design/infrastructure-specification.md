# Especificação de infraestrutura — U7 u7-onboarding

Fontes: `construction/u7-onboarding/nfr-design/performance-design.md` (performance-design), `security-design.md` (security-design) e `logical-components.md` (logical-components), mais o `reviews/review-01.md` (R-01 a R-03); `construction/u7-onboarding/nfr-requirements/` (NFR1, NFR5, NFR6); `construction/u7-onboarding/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary), contratos 5, 6, 8 e 10; `inception/delivery-planning/bolt-plan.md` (U9 = B8, U10 = B9, U7 = B10); `team.md` e `project.md`. Código conferido em 27/dez/2026: `runmind-app-flutter/lib/core/storage/secure_key_value.dart`, `android/app/src/main/AndroidManifest.xml`, `lib/core/observability/error_reporter.dart`, `env/*.example.json`; `runmid-api/internal/training/adapters/handler.go`.

A U7 não cria recurso de nuvem. Usa a rota de perfil que já existe no `runmid-api` (C-T1) e os retornos de provedor da U1/U6.

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Modelo de execução | App Flutter no aparelho, telas O0–O12 em `lib/features/onboarding/` | Unidade `ui` |
| Rede | Saída HTTPS só para o `runmid-api`; conexões de provedor pelo `ProviderReturns` (entrada `runmind://` da U1) | contratos 5 e 8 |
| Armazenamento | Rascunho em `SecureStore`, chave `runmind_onboarding_draft` (Keychain `first_unlock_this_device`; Keystore com backup do Android desligado, conferido) | NFR3.1 |
| Ambientes | Sabores `staging` e `prod`, URL do `runmid-api` por sabor | `team.md` |
| Configuração | Nenhuma chave nova em `env/*.json` | usa `RUNMID_API_URL` |
| Plataforma | Nenhuma mudança em `AndroidManifest.xml` nem `Info.plist` | `allowBackup="false"`, `fullBackupContent="false"` e `dataExtractionRules` já existem |
| IaC | Nenhuma | serviços existentes no Google Cloud |
| Tamanho | Não se aplica | 2 chamadas no fluxo todo |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| `runmid-api` (Cloud Run, existente) | perfil de treino | `GET /api/v1/training/profile` com 5 s no arranque e 30 s depois; `POST /api/v1/training/profile` com 30 s; sem repetição | 404 com `PROFILE_NOT_FOUND` = sem perfil (conferido); não muda |
| Strava / Garmin (via U6) | conexão depois do perfil | nenhuma configuração nova; as da U6 | a U7 só chama a interface `IntegrationStatus` |
| Sentry (projeto do app, U1) | relatórios de erro | eventos `onboarding.*` só com código, variante e status | ver monitoring-design |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| `SecureStore`, chave `runmind_onboarding_draft` | U1 (arquivo); chave da U7 | só `OnboardingDraft` | `clear()` da U1 passa a apagar a chave |
| `ProfileGate` em `startup.dart` | U1 (interface); U7 (implementação) | guarda de rotas | a U7 troca o `ProvisionalProfileGate` pelo `TrainingProfileGate` |
| `ErrorReporter.reportFailure` e tags `failure.*` | U1 (arquivo); **construído na U9 (B8)** | U7 só reaproveita | ver `construction/u9-plano-triagem/infrastructure-design/` |

**Resposta ao R-01 da revisão:** a U9 (B8) vem antes da U7 (B10) no plano de Bolts, então `reportFailure` já existe quando a U7 começa. Se a ordem mudar e a U7 vier antes, a U7 cria a API com o mesmo formato (código `[a-z0-9_.]`, variante, status, sem texto livre) e as tags `failure.*` no `_allowedTags`, com teste antes. R-02 (falha de leitura do Keychain começa do O0 sem repetir) e R-03 (duração da revelação) são do plano de código, não de infraestrutura.
