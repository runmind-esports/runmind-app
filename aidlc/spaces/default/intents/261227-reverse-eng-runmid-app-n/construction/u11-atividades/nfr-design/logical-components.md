# Componentes lógicos — U11 u11-atividades

Fontes: `construction/u11-atividades/nfr-requirements/tech-stack-decisions.md` (tech-stack-decisions), `security-requirements.md` (security-requirements) e `performance-requirements.md` (performance-requirements); `construction/u11-atividades/functional-design/functional-spec.md` (functional-spec) e `frontend-components.md`; `inception/contract-design/contract-summary.md` (contract-summary), contratos 6 e 8; `security-design.md` e `performance-design.md` desta etapa.

A U11 é uma unidade `ui`: não tem servidor nem infraestrutura própria. O `runmid-api` e a API do Strava não mudam (C-T1).

| Componente | Responsabilidade NFR | Depende de | Se falhar | Alcance |
|---|---|---|---|---|
| `ActivitiesApi` | lista e token curto pelo `ApiClient`, 30 s | `ApiClient` (U1) | `ApiError` tipado, incluindo `providerNotConnected` | a chamada |
| `ActivitiesRepository` | lista da sessão, um pedido por vez, tetos de 10 e 5 páginas, regra de 15 min | `ActivitiesApi`, `IntegrationStatus` (U6), relógio injetado, `Session` | primeira página: `ErrorState`; página seguinte: itens ficam e linha de erro | as três abas |
| `StravaDetailClient` | dio próprio para `www.strava.com`, token só em memória, um novo pedido em 401, 30 s | `ActivitiesApi.shortToken()` | "Detalhes indisponíveis agora"; o resumo fica | a tela de detalhe |
| `TrainingStats` | totais só com `isRun`, semanas de segunda a domingo, formatação no idioma do app | lista | — (função pura) | Dashboard e Semana |
| Ajuste no `NetworkCore` (U1) | `providerNotConnected` antes da regra do 401 | `ApiClient` | — (regra) | todo o app autenticado |
| Ajuste no `ErrorReporter` (U1) | descarta migalhas de HTTP de `www.strava.com` | `sentry_flutter` | Sentry fora do ar: o app segue | relatórios |
| Gráficos (`WeeklyKmChart`, `HeartRateZonesChart`) | barras do DesignSystem com valor em texto (NFR10.2) e "sem dados" escrito | `TrainingStats` | — | Dashboard e detalhe |

## Isolamento

- **Domínio de falha do Strava:** o `StravaDetailClient` é a única peça que fala com `www.strava.com`. Um erro ali só muda a seção de detalhe; nunca toca a `Session`, a lista nem as outras abas.
- **Domínio de falha do `runmid-api`:** um erro da lista só muda o estado do `ActivitiesRepository`; o detalhe aberto continua com o resumo.
- As telas não conhecem dio nem tokens; só `AsyncValue` e `ApiError`.
- A U11 navega pelo nome da rota (`settingsIntegrations`), sem importar telas da U6 (contrato 6, `AppRoutes`).

## Recursos compartilhados

- **`ApiClient` da U1:** compartilhado com as outras unidades; a U11 acrescenta só a regra do `providerNotConnected`, no mesmo commit com os testes da U1.
- **`IntegrationStatus` da U6:** só leitura (`isConnected`, `changes()`).
- **Nada em disco:** a U11 não usa `SecureStore` nem `Preferences`.
