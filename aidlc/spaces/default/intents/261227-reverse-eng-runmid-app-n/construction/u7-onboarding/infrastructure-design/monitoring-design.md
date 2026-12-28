# Monitoramento — U7 u7-onboarding

Fontes: `construction/u7-onboarding/nfr-design/security-design.md` (security-design), "Nada de dado do corredor em log ou Sentry"; `performance-design.md` (performance-design), guarda do perfil e rascunho; `logical-components.md` (logical-components); `construction/u7-onboarding/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary); formato do evento em `construction/u9-plano-triagem/infrastructure-design/monitoring-design.md` (dono: U9).

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| `onboarding.save_failed` por versão | Sentry, `environment` = prod | lido a cada versão | corredor que respondeu tudo e não conseguiu salvar o perfil |
| `onboarding.draft_failed` (só `runtimeType` da exceção) | Sentry | lido a cada versão | Keychain/Keystore falhando; perde-se só a retomada [assumption: nome do código escolhido aqui] |
| Sessões sem crash | Sentry, herdado da U1 | critério da U14 | estabilidade |

A falha aberta do `TrainingProfileGate` (erro ou 5 s esgotados levam ao chat) não gera evento: é o comportamento esperado e igual à web.

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| — | sem alerta automático (Q2 da U1) | — | o mantenedor olha o painel a cada versão |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Sessões sem crash no `prod` | definido na U14 | cada degrau do rollout |
| Tempo até a primeira tela | o da U1 (NFR9.1); a U7 só acrescenta o teto de 5 s do gate depois dela | checkpoint da U1 |

## Logs & Tracing

- Nunca vão ao Sentry nem ao console: respostas, lesão (`injuryDetails`), rascunho ou corpo do `POST`.
- Breadcrumbs: só os da U1; a U7 não acrescenta.
- Painel: visão padrão filtrada por `environment`, versão e `failure.code`.
