# Especificação de infraestrutura — U1 u1-esqueleto

Fontes: `construction/u1-esqueleto/nfr-design/performance-design.md` (performance-design), `security-design.md` (security-design) e `logical-components.md` (logical-components); `construction/u1-esqueleto/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary); `team.md` (Deployment) e `project.md` (Forbidden: nada fora do Google Cloud); respostas Q1–Q2 de `infrastructure-design-questions.md`.

A U1 não cria recurso de nuvem. Ela roda no aparelho e fala com serviços que já existem no Google Cloud e não mudam (C-T1). Os desenhos de escala, confiabilidade e observabilidade de servidor não se aplicam a uma unidade `ui`.

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Modelo de execução | App nativo Flutter no aparelho (iOS 15+, Android 9+) | Unidade `ui`; nada roda em servidor |
| Rede | Saída HTTPS para os quatro serviços existentes; entrada só por `runmind://` (ProviderReturns) | security-design, porta única |
| Armazenamento | Keychain/Keystore via `flutter_secure_storage`; `shared_preferences` para preferências | security-design, Armazenamento |
| Ambientes | Sabores `staging` (`com.br.runmind.app.staging`) e `prod` (`com.br.runmind.app`), cada um com as URLs do seu ambiente | FR1.1; `team.md`, Deployment |
| Configuração | `env/staging.json` e `env/prod.json` via `--dart-define-from-file`, fora do git; só `env/*.example.json` versionados | NFR2.4 |
| IaC | Nenhuma: a U1 não provisiona recurso | Serviços existentes; nada fora do Google Cloud |
| Tamanho | Não se aplica | — |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| `runmid-api` (Cloud Run, existente) | API do produto | URL por sabor | `GET /api/v1/auth/google`; não muda |
| `cara-cracha` (Cloud Run, existente) | refresh de sessão | URL por sabor | `POST /api/auth/refresh`; não muda |
| `chat-agent` (Cloud Run, existente) | chat | URL por sabor | `POST /api/v1/chat/message`; não muda |
| `backoffice` (existente) | cliente previsto (FR1.3) | URL por sabor | sem chamada na U1 |
| Sentry | relatórios de erro | um projeto para o app Flutter, `environment` = sabor [Q1]; DSN em `env/*.json` | sem alerta automático [Q2] |
| App Store / Google Play | link da M1 | ID do app por sabor na configuração | só abre a página da loja |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| Projeto Sentry do app | U1 | todas as unidades de tela | só pelo `ErrorReporter` da U1 |
| Configuração `env/*.json` | U1 | todas as unidades de tela | chaves novas entram pelo `BuildConfig` da U1 |
