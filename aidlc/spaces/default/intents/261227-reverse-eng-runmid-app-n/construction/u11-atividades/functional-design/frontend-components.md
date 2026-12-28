# Componentes de tela — U11 u11-atividades

Fontes:
- `functional-spec.md` desta etapa;
- `inception/refined-mockups/mockups.md`: W9 a W12;
- contratos 6 e 8 de `inception/contract-design/contract-summary.md`;
- ADR-004.

## Hierarquia

```
TrainingScreen                      (rota training)
  TabBar: Dashboard | Semana | Histórico
  StravaConnectCta                  (quando não há Strava; abre settingsIntegrations)
  DashboardTab (W9)
    MetricCard x3                   (Km no mês, Corridas, Pace médio)
    LastActivityCard
    WeeklyKmChart                   (8 semanas)
  WeekTab (W10)
    WeekSelector
    DayCard x7
    WeekSummary
  HistoryTab (W11)
    ActivityList (lazy, 30 por página)
      ActivityRow
      LoadMoreErrorRow / EndOfHistoryRow
ActivityDetailScreen (W12)          (rota trainingActivity/:id)
  ActivitySummary                   (métricas da lista)
  SplitsTable
  LapsList
  HeartRateZonesChart
  DetailUnavailable + [ Tentar de novo ]
```

## Componentes

| Componente | Entradas | O que faz |
|---|---|---|
| `ActivitiesRepository` | `ActivitiesApi`, `IntegrationStatus` | lista em memória por sessão; `loadFirst`, `loadMore` (ignora pedido repetido), `ensureCoverage(desde)` com até 5 páginas; limpa ao fim da sessão; recarrega em `changes()` |
| `ActivitiesApi` | `ApiClient` | `list(page, perPage)` → `Activity[]`; `shortToken()` |
| `StravaDetailClient` | `ActivitiesApi.shortToken`, HTTP próprio para a API v3 | `detail(id)` e `zones(id)`; token só em memória; pede o token de novo em 401; limite de 30 s |
| `TrainingStats` | lista | km do mês, corridas, pace médio, km por semana, agrupamento por dia; só `isRun` nos totais |
| Ajuste no `NetworkCore` e no `ApiError` (U1, contrato 6) | — | resposta com `code` `STRAVA_NOT_CONNECTED` ou `STRAVA_TOKEN_EXPIRED` (401 ou 404) → `ApiError.providerNotConnected`, sem renovar nem encerrar a sessão |

## Chaves de teste (`Key`)

`training_tab_dashboard`, `training_tab_week`, `training_tab_history`, `strava_connect_cta`, `metric_km_month`, `metric_runs`, `metric_pace`, `week_prev`, `week_next`, `history_list`, `history_retry`, `activity_<id>`, `detail_retry`.

## Acessibilidade

- Os gráficos têm o valor em texto (por exemplo "Semana de 8 dez: 24,3 km").
- O pace é lido "5 minutos e 12 segundos por km". Os alvos têm 48 dp.

## Testes previstos (Testing Posture do time)

- **Lógica, com teste antes:**
  - `TrainingStats`: totais só com corrida, pace médio, semanas de segunda a domingo;
  - `ActivitiesRepository`: paginação até `count < perPage`, pedido repetido ignorado, `ensureCoverage` com limite de 5;
  - `providerNotConnected` (lista e token curto) não encerra a sessão;
  - `ensureCoverage` com teto de 10 e "sem dados" no gráfico;
  - `StravaDetailClient`: um só novo pedido em 401, zonas 402/403 somem, 404 com mensagem própria;
  - `StravaDetailClient`: token só em memória, novo pedido em 401, falha → indisponível.
- **Telas, com teste depois:**
  - CTA sem Strava;
  - Dashboard;
  - Semana com descanso;
  - Histórico com 500 itens sem travar e com erro de página;
  - detalhe com e sem FC.
