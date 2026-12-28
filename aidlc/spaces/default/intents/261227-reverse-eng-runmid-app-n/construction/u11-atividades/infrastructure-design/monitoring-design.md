# Monitoramento — U11 u11-atividades

Fontes: `construction/u11-atividades/nfr-design/security-design.md` (security-design), "Sem log e sem migalha com o token" e "Dado pessoal das atividades"; `performance-design.md` (performance-design), "Histórico com 500 itens" e "Tempos limite"; `logical-components.md` (logical-components); `construction/u11-atividades/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary); o monitoramento da U1 (`construction/u1-esqueleto/infrastructure-design/monitoring-design.md`).

A U11 usa o mesmo projeto Sentry da U1. Não há alerta automático (decisão da U1); o mantenedor lê o painel a cada versão e a cada degrau do rollout.

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| Erros da lista (`GET /strava/activities`) por status | Sentry, endpoint sem query | lido a cada versão; erro novo é investigado | a lista alimenta as três abas |
| Erros do detalhe por status (401, 429, 5xx, tempo esgotado) | Sentry, host `www.strava.com`, caminho `/api/v3/activities/[id]` | 429 frequente = cota do Strava apertada | o detalhe gasta a cota da aplicação Strava compartilhada com o backend |
| Uso da cota do Strava | painel de API do Strava (aplicação do RunMind) | lido em cada degrau do rollout | a U11 soma pedidos à cota do backend |
| Quadros acima de 16 ms no Histórico com 500 itens | DevTools, modo profile, Android intermediário, no checkpoint da U11 | hipótese: no máximo 5%; o número medido fica registrado no checkpoint | NFR9.1 |

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| — | sem alerta automático (decisão da U1) | — | o mantenedor olha o Sentry e o painel do Strava a cada versão e a cada degrau |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Sessões sem crash no `prod` | o critério de rollout da U14 (NFR7.2) | cada degrau do rollout (7 dias) |
| Quadros lentos no Histórico | a meta confirmada no checkpoint da U11 | uma medição por versão que mexa na lista |

## Logs & Tracing

- **Sem log do token:** o `StravaDetailClient` não tem `LogInterceptor` em nenhum sabor; o app não usa `sentry_dio`.
- **Migalhas:** o `beforeBreadcrumb` descarta toda migalha de HTTP do host `www.strava.com`; o `beforeSend` reduz o caminho a `/api/v3/activities/[id]` e nunca leva corpo nem cabeçalho (NFR2.7, NFR8.2).
- **Sem rastreamento de desempenho** (como na U1).
- **Painel:** a visão padrão do Sentry, filtrada por `environment` e versão, com uma busca salva por `url:*www.strava.com*` para os erros do detalhe.
