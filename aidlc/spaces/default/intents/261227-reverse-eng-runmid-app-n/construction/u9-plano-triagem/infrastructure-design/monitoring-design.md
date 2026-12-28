# Monitoramento — U9 u9-plano-triagem

Fontes: `construction/u9-plano-triagem/nfr-design/security-design.md` (security-design), "Relatos de erro"; `performance-design.md` (performance-design); `logical-components.md` (logical-components); `construction/u9-plano-triagem/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary); `construction/u1-esqueleto/infrastructure-design/monitoring-design.md` (sem alerta automático, Q2 da U1).

## Formato do evento `reportFailure`

| Campo do evento Sentry | Valor |
|---|---|
| `message` | o `code` (ex.: `triage.report_failed`) |
| `level` | `warning` |
| `fingerprint` | `[code]`, para agrupar por código e não por texto |
| tag `failure.code` | o `code` |
| tag `failure.variant` | `noConnection`, `timeout`, `server`, `rateLimited`, `invalid`, ... |
| tag `failure.status` | status HTTP quando houver |
| tag `failure.path` | caminho do endpoint com ids trocados por `:id` (opcional) |
| nada mais | nunca corpo, texto do relato, URL com query ou resposta do servidor |

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| `triage.report_failed` por versão | Sentry, `environment` = prod | qualquer ocorrência é lida a cada versão | um relato de dor que não chegou ao servidor é o caso mais sensível da unidade |
| `plan.load_failed` | Sentry | lido a cada versão | Plano sem abrir |
| `plan.skip_failed`, `plan.retest_failed` | Sentry | lido a cada versão | ações do corredor sem efeito |
| Sessões sem crash | Sentry (Release Health), herdado da U1 | critério da U14 | estabilidade |

Os nomes `plan.*` são os desta unidade [assumption: o plano de código pode ajustar, mantendo o prefixo e o formato].

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| — | sem alerta automático (Q2 da U1) | — | o mantenedor olha o painel a cada versão e a cada degrau do rollout |

Se um dia o time ligar alertas, `triage.report_failed` em `prod` é o primeiro candidato [assumption].

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Sessões sem crash no `prod` | definido na U14 | cada degrau do rollout (7 dias) |
| Abertura do Plano | sem meta numérica; esqueleto no primeiro quadro (teste de widget) | cada versão |

## Logs & Tracing

- Sem log remoto além do Sentry; sem rastreamento de desempenho (`tracesSampleRate = null`, conferido).
- Sem `LogInterceptor` no app hoje (conferido); se entrar, pula corpo de pedido marcado `sensitive`.
- Breadcrumbs: só os da U1 (navegação e HTTP sem query); a U9 não acrescenta.
- Painel: a visão padrão do projeto, filtrada por `environment`, versão e tag `failure.code`.
