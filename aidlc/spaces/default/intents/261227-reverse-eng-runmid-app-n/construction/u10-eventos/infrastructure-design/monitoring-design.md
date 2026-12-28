# Monitoramento — U10 u10-eventos

Fontes: `construction/u10-eventos/nfr-design/security-design.md` (security-design), "Relatos de erro"; `performance-design.md` (performance-design); `logical-components.md` (logical-components); `construction/u10-eventos/functional-design/functional-spec.md` (functional-spec), casos de borda; `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary); formato do evento `reportFailure` em `construction/u9-plano-triagem/infrastructure-design/monitoring-design.md` (dono: U9).

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| `events.list_failed` por versão | Sentry, `environment` = prod | lido a cada versão | tela de Eventos sem abrir |
| `events.invalid_item` (tag com `id`) | Sentry | qualquer ocorrência é lida | um evento com `eventDate` ruim gravado no portal; corrigir o dado, não o app |
| `events.open_registration_failed` | Sentry | lido a cada versão | link de inscrição que o aparelho não abre |
| Sessões sem crash | Sentry, herdado da U1 | critério da U14 | estabilidade |

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| — | sem alerta automático (Q2 da U1) | — | o mantenedor olha o painel a cada versão |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Sessões sem crash no `prod` | definido na U14 | cada degrau do rollout |
| Abertura da lista | sem meta numérica; esqueleto no primeiro quadro (teste de widget) | cada versão |

## Logs & Tracing

- Sem log remoto além do Sentry; sem rastreamento de desempenho.
- Nunca vão ao Sentry `registrationUrl`, `coverImageUrl` nem texto do evento; o `id` vai cortado em 64 caracteres.
- Breadcrumbs: só os da U1; a U10 não acrescenta.
- Painel: visão padrão filtrada por `environment`, versão e `failure.code`.
