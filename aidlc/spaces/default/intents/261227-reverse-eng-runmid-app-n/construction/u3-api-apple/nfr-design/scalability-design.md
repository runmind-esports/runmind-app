# Desenho de escala — U3 u3-api-apple

Fontes: `construction/u3-api-apple/nfr-requirements/scalability-requirements.md` (scalability-requirements) e `performance-requirements.md` (performance-requirements); `construction/u3-api-apple/functional-design/functional-spec.md` (functional-spec) e `entities.md`; `performance-design.md` desta etapa. Código conferido no `runmid-api` em 27/dez/2026: `Makefile` (512 MiB, 1 CPU, `--max-instances 10` no alvo `deploy` e `1` no `deploy-with-secrets`), `.github/workflows/ci.yml` (o deploy troca só a imagem e mantém a configuração da revisão anterior), `internal/shared/database/postgres.go` (25 conexões por instância).

## Modelo

- **Sem estado entre pedidos, a não ser o cache de chaves.** Qualquer instância atende qualquer pedido. O cache de chaves é por instância (NFR9.7) e se monta com uma busca na primeira vez que a instância precisa dele.
- **Sem configuração nova no Cloud Run.** A U3 não muda memória, CPU, concorrência nem número de instâncias. A configuração real do serviço não está no repositório: o CI mantém a da revisão anterior. Ela é conferida com `gcloud run services describe runmid-api` no Infrastructure Design [assumption: concorrência padrão de 80 pedidos por instância].

## Capacidade (NFR9.6)

| Recurso | Uso por login | Com 20 logins/s numa instância |
|---|---|---|
| CPU | 1 verificação RSA-2048 (~0,1 ms) + JSON | < 5% de 1 CPU |
| Conexões de banco | 1 por vez, por 10–60 ms | ~1–2 conexões em uso, de 25 |
| Memória | < 50 KB por pedido; cache de chaves < 10 KB | desprezível perto de 512 MiB |
| Rede para a Apple | 0 (cache cheio) | 0 |

- **Teste de carga local:** `hey` ou `vegeta` [assumption: a ferramenta é escolhida no Code Generation] contra o binário local, com o servidor de chaves falso (`httptest`) e um Postgres local, 20 pedidos/s por 60 s. Passa se o p95 ficar ≤ 300 ms. O resultado é anotado no checkpoint da U3.
- **Margem:** 20/s é cerca de 50 vezes o pico esperado (algumas dezenas por minuto). Não há auto escala a desenhar para esta rota.

## Dados (NFR9.8, NFR9.9)

| Mudança | Efeito no tamanho | Trava |
|---|---|---|
| `users.apple_user_id VARCHAR(255)` sem valor padrão | só catálogo; linhas existentes ficam com `NULL` | `ACCESS EXCLUSIVE` por milissegundos, com `lock_timeout = '1s'` |
| `idx_users_apple_user_id` único e parcial (`WHERE apple_user_id IS NOT NULL`) | só as contas Apple entram no índice | `CONCURRENTLY`: não bloqueia leitura nem escrita |
| `idx_users_lower_email`, `idx_users_lower_google_email` | um item por conta | `CONCURRENTLY` |

- O índice único também resolve a corrida de BR2.4 (reliability-design.md), sem trava de tabela.
- O DDL completo e a ordem dos comandos estão em `performance-design.md`, seção "Migração".
- **Ensaio:** a migração roda numa cópia do banco (branch do Neon) antes do deploy, medindo o tempo de cada comando. Passa se o `ALTER` ficar abaixo de 1 s.
