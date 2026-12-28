# Especificação de infraestrutura — U6 u6-integracoes

Fontes: `construction/u6-integracoes/nfr-design/security-design.md` (security-design), `performance-design.md` (performance-design), `logical-components.md` (logical-components) e `reviews/review-01.md` (R-03); `construction/u6-integracoes/functional-design/functional-spec.md` (functional-spec), endpoints usados; `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary), contratos 4, 6 e 8; `construction/u2-login/infrastructure-design/infrastructure-specification.md` (chaves e links por sabor). Código conferido em 27/dez/2026 no `runmind-app-flutter`: `ios/Runner/*.entitlements` (HealthKit ainda declarado), `lib/core/network/api_client.dart` (`X-RunMind-Version` é cabeçalho de resposta do 426, não de pedido).

A U6 não cria recurso de nuvem nem chave de configuração nova. Ela reusa a configuração e os links da U2 e as rotas existentes do `runmid-api` (C-T1).

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Modelo de execução | App Flutter no aparelho, sabores `staging` e `prod` | unidade `ui` |
| Rede | Saída HTTPS para `runmid-api`: `GET /strava/status`, `GET /garmin/status`, `POST /strava/token`, `POST /garmin/token`, `DELETE` de desconexão (existentes); entrada pelos mesmos callbacks https da U2 | functional-spec; contrato 4 |
| Configuração | as chaves da U2 (`STRAVA_CLIENT_ID`, `GARMIN_CLIENT_ID`, `WEB_ORIGIN`); nenhuma nova | security-design, NFR2.4 |
| Armazenamento | uma chave por provedor para o fluxo pendente no Keychain/Keystore (`runmind_pending_flow_<provider>`); `IntegrationStatus` só em memória | performance-design, NFR4.4 e NFR2.5 |
| Links | os mesmos `intent-filter` e entitlements da U2; nada novo no manifesto | os callbacks servem login e conexão |
| IaC | nenhuma | nada provisionado |
| Custo | zero novo; uma métrica de log opcional no `runmid-api` (monitoring-design.md), dentro da cota gratuita [assumption] | — |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| `runmid-api` (rotas existentes de Strava e Garmin) | status, troca e desconexão | sem mudança | o segredo do cliente fica no backend |
| Arquivos de associação (U5) | retorno ao app | por sabor | sem eles, o cartão vai a `failed` em 5 min |
| Strava e Garmin (portais) | provedores | o mesmo callback domain e `redirect_uri` registrados para a U2 | conexão e login usam os mesmos caminhos |
| Sentry (projeto da U1) | relatórios | evento `integration_failed` com 3 tags | sem alerta automático |
| Cloud Logging do `runmid-api` | medição da reconexão | log de requisição do Cloud Run (já existe) | só leitura; nenhuma mudança no serviço |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| `IntegrationStatus` (contrato 8) | U6 | U7, U8, U11 | só `isConnected`, `anyConnected`, `changes()` |
| Chaves e links por sabor | U2 | U6 | lidos pelo `BuildConfig` |
| Arquivos de associação | U5 | U2, U6 | um app por host |

## Fora desta unidade

- **HealthKit:** os dois entitlements do iOS ainda declaram HealthKit. A U6 não acrescenta nada de Saúde; a retirada do entitlement é da U14 (NFR3.1, ADR-007).
