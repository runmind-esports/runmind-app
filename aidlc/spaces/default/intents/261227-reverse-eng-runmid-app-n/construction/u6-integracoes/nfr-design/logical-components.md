# Componentes lógicos — U6 u6-integracoes

Fontes: `construction/u6-integracoes/nfr-requirements/tech-stack-decisions.md` (tech-stack-decisions), `security-requirements.md` (security-requirements) e `performance-requirements.md` (performance-requirements); `construction/u6-integracoes/functional-design/frontend-components.md` e `functional-spec.md` (functional-spec); `inception/contract-design/contract-summary.md` (contract-summary), contratos 6 e 8; `construction/u2-login/nfr-design/logical-components.md`; `security-design.md` e `performance-design.md` desta etapa.

A U6 é uma unidade `ui`: não tem servidor nem infraestrutura própria, e o backend não muda (C-T1).

| Componente | Responsabilidade NFR | Depende de | Se falhar | Alcance |
|---|---|---|---|---|
| `IntegrationController` (família por provedor) | estado do cartão; toque repetido ignorado; limites; "Tentar de novo" da última ação; servidor decide | `IntegrationsApi`, `ProviderAuth`, `ProviderReturns`, `IntegrationStatus` | `failed(lastAction)` | um cartão |
| `IntegrationStatus` (contrato 8, `keepAlive`) | uma busca por sessão; memória; limpeza em `ended`; `changes()` | `IntegrationsApi`, `Session` | sem valor; a próxima chamada busca de novo | U6, U7, U8, U11 |
| `ConnectReturnHandler` (`keepAlive`, por sessão) | retorno de `connect` com o app fechado | `ProviderReturns.orphanReturns`, `IntegrationsApi`, `IntegrationStatus` | o fluxo termina como falha; o cartão mostra `failed` ao abrir | conexão |
| `ProviderAuth` | URLs da U2 com `purpose: connect` | `StravaAuth.buildUrl`, `GarminAuth.buildUrl` | — | conexão |
| `IntegrationsApi` | 5 chamadas, 30 s, modelo só com `connected` | `ApiClient` (U1) | `ApiError` | integrações |
| `ProviderReturns` (alterado, U1) | um fluxo por provedor, com chave própria no armazenamento seguro e migração da chave antiga | `SecureStore` | retorno descartado; fluxo expira em 5 min | todos os retornos de provedor |
| `ErrorReporter` (U1/U2) | evento `integration_failed` | — | o app segue | relatórios |

## Isolamento

- **Por provedor:** cada cartão tem o próprio controlador e o próprio fluxo pendente; a falha de um não muda o outro.
- **Por sessão:** `IntegrationStatus` e `ConnectReturnHandler` nascem com a sessão e morrem com ela.
- **Fluxo pendente:** continua escrito só pelo `ProviderReturns`. A mudança para um fluxo por provedor é a de maior alcance da U6, porque o login da U2 usa o mesmo componente; os testes de casamento da U2 rodam de novo com a mudança.
- As outras unidades só falam com o `IntegrationStatus` (contrato 8), nunca com o `IntegrationController`.

## Dependências externas

| Dependência | Sem ela |
|---|---|
| arquivos de associação da U5 por sabor | o retorno abre a web; o cartão vai a `failed` em 5 min |
| `redirect_uri` do Garmin registrado no portal (open item do contrato 4) | a conexão Garmin não fecha |
| rotas existentes de status, token e disconnect do `runmid-api` | cartão em `failed` com "Tentar de novo" |

## Qualidade

- Lógica com teste antes (RED → GREEN): `IntegrationController`, `IntegrationStatus`, `ConnectReturnHandler`, `IntegrationsApi` e o fluxo por provedor do `ProviderReturns`.
- Cartões e confirmação com teste de widget depois.
- Nenhum pacote novo. Piso de 60% de linhas pelo `scripts/check_coverage.sh`; `flutter analyze` sem erros.
