# Desenho de escala — U4 u4-api-compras

Fontes: `construction/u4-api-compras/nfr-requirements/scalability-requirements.md` (scalability-requirements) e `performance-requirements.md` (performance-requirements); `construction/u4-api-compras/functional-design/entities.md` e `rules.md`, BR3.2 e BR5.3; `performance-design.md` e `security-design.md` desta etapa. Código conferido no `runmid-api` em 27/dez/2026: `Makefile` (512 MiB, 1 CPU; `--max-instances 10` no alvo `deploy` e `1` no `deploy-with-secrets`), `.github/workflows/ci.yml` (deploy só troca a imagem), `internal/shared/database/postgres.go` (25 conexões por instância).

## Modelo

- **Sem estado entre pedidos, a não ser caches de credencial.** Qualquer instância atende qualquer pedido.
- **Sem mudança no Cloud Run (NFR9.11).** Nem memória, nem CPU, nem instâncias. Com 1 instância, a capacidade abaixo cabe. A configuração real do serviço é conferida no Infrastructure Design com `gcloud run services describe runmid-api`.
- **Caches por instância (NFR9.12):** JWT da App Store (1 por instância, 60 min), token OAuth do Google (1 por instância, ~60 min), chaves do Google (24 h). Com até 10 instâncias, são no máximo 10 assinaturas de JWT e 10 buscas de token por hora.

## Capacidade

| Cenário | O que limita | Desenho |
|---|---|---|
| `/verify` 10/s com a loja em 1 s (NFR9.9) | pedidos em espera, não CPU | cada pedido espera a loja numa goroutine; ~10–20 pedidos em curso por instância, abaixo da concorrência do Cloud Run [assumption: padrão 80]; ~10 conexões HTTP vivas por loja |
| Webhooks 20/s numa rajada (NFR9.10) | conferência de assinatura + consulta à loja | ~1–3 ms de CPU por JWS; a consulta à loja domina; 20–40 em curso por instância |
| Banco | conexões | a conexão só é usada na transação (ms), nunca durante a chamada à loja; 25 por instância sobram |

- **Teste de carga local:** contra o binário local, com as lojas falsas respondendo em 1 s, um Postgres local e o Pub/Sub falso: 10/s no `/verify` e 20/s nos webhooks por 60 s. Passa se a parte do servidor (`duration_ms − store_ms`) ficar com p95 ≤ 300 ms e não houver 5xx. Ferramenta escolhida no Code Generation [assumption: `vegeta`].

## Concorrência (NFR9.13)

- **Mesma transação repetida:** o índice único `idx_store_tx_platform_txid` decide; o `ON CONFLICT DO UPDATE` transforma a repetição em atualização da mesma linha.
- **Mesma chave, transações diferentes (contas diferentes):** a trava `pg_advisory_xact_lock` por `ownership_key` (security-design.md). Ela serializa só pedidos da mesma chave; chaves diferentes não esperam umas pelas outras.
- **Sem trava de tabela** em nenhum caminho.

## Crescimento dos dados (NFR9.14)

| Tabela | Cresce com | Estimativa no primeiro ano [assumption] |
|---|---|---|
| `store_transactions` | compras e restaurações (renovação atualiza a linha) | ~1–3 linhas por assinante |
| `store_notifications` | uma por notificação | ~12–15 por assinante por ano |

Sem limpeza na v1. A contagem das duas tabelas entra no checklist de um mês depois do lançamento; acima de 1 milhão de linhas em `store_notifications`, a revisão é apagar linhas processadas com mais de 1 ano.

## Esquema (NFR9.15)

- Tabelas e índices novos no `InitSchema` de `internal/subscription`, com `IF NOT EXISTS` (DDL em `performance-design.md`).
- Nenhum `ALTER` em `subscriptions` nem em `users`: `app_store`, `google_play` e `revoked` cabem nas colunas `VARCHAR(50)` atuais.
- Ensaio: o arranque roda numa branch do Neon antes do deploy.

## Cota das lojas (NFR9.16)

- Chamadas por dia esperadas: (validações × 2) + (notificações × 1). No lançamento, centenas por dia [assumption].
- A cota da Play Developer API do projeto é conferida no Google Play Console antes da janela e anotada no plano de lançamento; precisa passar de 10 vezes o esperado.
- A App Store Server API não publica cota fixa; um 429 da Apple vira 503 `STORE_UNAVAILABLE` (reliability-design.md).
