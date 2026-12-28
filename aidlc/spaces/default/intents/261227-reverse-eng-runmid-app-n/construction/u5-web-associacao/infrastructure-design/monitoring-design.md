# Monitoramento — U5 u5-web-associacao

Fontes: `construction/u5-web-associacao/nfr-design/security-design.md` (security-design), UAT e "Sem mudança durante o rollout", e `reviews/review-01.md` (R-03); `construction/u5-web-associacao/nfr-requirements/security-requirements.md`; `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary), contrato 4. Sem Functional Design nesta unidade.

Dois arquivos estáticos por host não justificam alerta. O monitoramento é a UAT no deploy e uma leitura do log de requisições.

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| Respostas de `/.well-known/*` por status | log de requisição do Cloud Run do `runmind-app` (`httpRequest.requestUrl`, `httpRequest.status`) | só 200 em `runmind.com.br`; 404 nos outros hosts | a Apple e o Google buscam os arquivos; um 404 no host certo quebra o retorno ao app |
| AASA no CDN da Apple | `curl -s https://app-site-association.cdn-apple.com/a/v1/runmind.com.br` | igual ao servido | é o que o iPhone lê |
| Ligação no Google | Statement List API para `com.br.runmind.app` | ligação devolvida | é o que o Android verifica |

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| — | sem alerta automático | — | o mantenedor roda a UAT em cada deploy da web e antes de cada degrau do rollout |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Pedidos a `/.well-known/*` em `runmind.com.br` com 200 | 100% | cada deploy da web e cada degrau do rollout |

## Logs & Tracing

- Logs de requisição do Cloud Run que já existem; nada novo no código.
- Sem tracing.
- **R-03:** os itens 3 e 4 da UAT (host `*.run.app` e `Host` inventado → 404) rodam logo depois do **primeiro** deploy, antes de qualquer envio às lojas. Se o `Host` chegar trocado, a correção é rever a frente do serviço (mapeamento de domínio ou balanceador), nunca confiar em `X-Forwarded-Host`.
