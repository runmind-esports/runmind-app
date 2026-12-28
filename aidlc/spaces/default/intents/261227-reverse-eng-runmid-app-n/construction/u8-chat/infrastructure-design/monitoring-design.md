# Monitoramento — U8 u8-chat

Fontes: `construction/u8-chat/nfr-design/security-design.md` (security-design), "Nada de conteúdo em log, Sentry ou disco"; `performance-design.md` (performance-design), "Medição"; `logical-components.md` (logical-components), `BlockBoundary`; `construction/u8-chat/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary); formato do evento em `construction/u9-plano-triagem/infrastructure-design/monitoring-design.md` (dono: U9).

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| `chat.send_failed` por versão (tag `failure.variant`) | Sentry, `environment` = prod | lido a cada versão | mensagem "Não enviada"; separa rede ruim (`timeout`, `noConnection`) de servidor (`server`) |
| `chat.list_failed`, `chat.open_failed` e `chat.<ação>_failed` de renomear, mover, excluir e projetos | Sentry, tag `failure.path` com `:id` | lido a cada versão | menu lateral sem efeito |
| `chat.unknown_block` (tag com o `type`, até 40 caracteres `[a-z_]`) | Sentry | qualquer `type` novo é lido | o `chat-agent` começou a mandar um bloco que o app não desenha; vira item de backlog |
| `chat.block_render_failed` (tag com o `type`) | Sentry | qualquer ocorrência é lida | bloco conhecido que quebrou ao montar |
| Rolagem da lista com 500 conversas | `integration_test/conversation_list_scroll_perf_test.dart`, `--profile`, Android de referência da U1 | p90 de build e raster ≤ 16 ms; ≤ 5% de quadros perdidos | NFR9.2; anotado no checkpoint da U8 |
| Sessões sem crash | Sentry, herdado da U1 | critério da U14 | estabilidade |

O 429 (saldo ou tier) **não** vai ao Sentry: é o caminho normal do produto para o cartão C8 [assumption: evita ruído; o consumo é visto no `chat-agent`]. Os nomes exatos de `chat.<ação>_failed` ficam com o plano de código, com o prefixo `chat.`.

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| — | sem alerta automático (Q2 da U1) | — | o mantenedor olha o painel a cada versão |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Sessões sem crash no `prod` | definido na U14 | cada degrau do rollout |
| Quadros da lista (p90) | ≤ 16 ms | uma medição por versão que mexe na U8 |

## Logs & Tracing

- Nunca vão ao Sentry nem ao console: texto de mensagem, resposta do coach, nome de arquivo, caminho de anexo, título de conversa ou de projeto.
- Breadcrumbs: só os da U1 (navegação e HTTP sem query); a U8 não acrescenta.
- Sem rastreamento de desempenho no Sentry; a medição de quadros é local.
- Painel: visão padrão filtrada por `environment`, versão e `failure.code`.
