# Especificação de infraestrutura — U2 u2-login

Fontes: `construction/u2-login/nfr-design/security-design.md` (security-design), `performance-design.md` (performance-design), `logical-components.md` (logical-components) e `reviews/review-01.md`; `construction/u2-login/functional-design/functional-spec.md` (functional-spec), configuração por sabor; `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary), contratos 1, 4 e 5 e open items; `construction/u1-esqueleto/infrastructure-design/` (padrão de configuração e Sentry); `team.md` (Deployment). Código conferido em 27/dez/2026 no `runmind-app-flutter`: `ios/Runner/Runner-prod.entitlements` e `Runner-staging.entitlements` (já com `com.apple.developer.applesignin` e `applinks:runmind.com.br` / `applinks:staging.runmind.com.br`), `android/app/src/{main,prod,staging}/`, `android/app/src/main/AndroidManifest.xml` (só `runmind://oauth`), `lib/core/config/build_config.dart`, `env/*.example.json`.

A U2 não cria recurso de nuvem. Ela precisa de configuração por sabor, de registros nos portais dos provedores e da Apple, e depende de dois serviços de outras unidades: a rota `/auth/apple` (U3) e os arquivos de associação (U5).

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Modelo de execução | App Flutter no aparelho, sabores `staging` e `prod` | unidade `ui` |
| Rede | Saída HTTPS para `runmid-api` (`/auth/strava`, `/auth/garmin`, `/auth/apple`) e para as páginas dos provedores pelo navegador do sistema; entrada por `runmind://oauth/callback` (Google) e por `https://<WEB_ORIGIN>/auth/{strava,garmin}/callback` | security-design, links por sabor |
| Configuração | três chaves novas em `env/<sabor>.json` e nos `env/*.example.json`: `STRAVA_CLIENT_ID`, `GARMIN_CLIENT_ID`, `WEB_ORIGIN` (`https://runmind.com.br` no `prod`; `https://staging.runmind.com.br` no `staging`, se o host existir — decisão aberta da U5) | NFR2.6; o `BuildConfig` falha no arranque sem elas |
| Links por sabor, iOS | entitlements que já existem (Associated Domains e Sign in with Apple); sem mudança | código conferido |
| Links por sabor, Android | `intent-filter` novo em `android/app/src/prod/AndroidManifest.xml` e `src/staging/AndroidManifest.xml`: `autoVerify="true"`, `https`, host do sabor, `android:path` exato `/auth/strava/callback` e `/auth/garmin/callback` | security-design; hoje só há o filtro `runmind://oauth` no `main` |
| IaC | nenhuma | nada provisionado |
| Custo | zero novo | — |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| `runmid-api` `/auth/apple` (U3) | troca do token Apple | `APPLE_BUNDLE_IDS` com os dois bundle IDs | `aud` do token = bundle ID do sabor |
| `runmid-api` `/auth/strava`, `/auth/garmin` (existentes) | troca do código | sem mudança (C-T1) | o `client_secret` fica só no backend |
| Arquivos de associação (U5) | verificação de Universal Link e App Link | `runmind.com.br` (e `staging.runmind.com.br`, se decidido) | pré-condição do roteiro de NFR4.7 |
| Apple Developer | identidade do app | App IDs `com.br.runmind.app` e `com.br.runmind.app.staging` com Sign in with Apple e Associated Domains ligados; perfis de provisionamento gerados de novo | sem isso o build assinado perde o entitlement |
| Strava (app de API) | provedor | "Authorization Callback Domain" = `runmind.com.br`; `STRAVA_CLIENT_ID` do app cujo domínio é esse [assumption: o Strava aceita o subdomínio `staging.` com o mesmo domínio de callback; conferir no roteiro] | client ID de produção em aberto (263776 ou 165299) |
| Garmin Connect (portal de desenvolvedor) | provedor | `redirect_uri` `https://runmind.com.br/auth/garmin/callback` (e o de staging) registrado | open item do contrato 4 |
| Sentry (projeto da U1) | relatórios de erro | `environment` = sabor; evento `login_failed` com 3 tags; regra de limpeza de dados do lado do servidor ligada no projeto como segunda barreira [assumption: a limpeza padrão do Sentry já vem ligada] | a primeira barreira é o filtro do `ErrorReporter` |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| Chaves `STRAVA_CLIENT_ID`, `GARMIN_CLIENT_ID`, `WEB_ORIGIN` no `BuildConfig` | U2 | U6 | lidas só pelo `BuildConfig` |
| `intent-filter` https por sabor e entitlements | U2 (Android) / U1 (iOS) | U6 (mesmos caminhos para `connect`) | dois caminhos exatos |
| Arquivos de associação | U5 | U2, U6 | um app por host |
| Projeto Sentry | U1 | U2, U6 | só pelo `ErrorReporter` |
