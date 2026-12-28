# Desenho de desempenho — U3 u3-api-apple

Fontes: `construction/u3-api-apple/nfr-requirements/performance-requirements.md` (performance-requirements), `scalability-requirements.md` (scalability-requirements), `tech-stack-decisions.md` (tech-stack-decisions) e `reviews/review-01.md` (R-01, R-03, R-05); `construction/u3-api-apple/functional-design/functional-spec.md` (functional-spec), Fluxos 1 e 2, e `rules.md`, BR1.2, BR1.3 e BR2.1 a BR2.4; `inception/contract-design/contract-summary.md` (contract-summary), contrato 1. Código conferido no `runmid-api` em 27/dez/2026: `internal/shared/adapters/user_repository.go` (esquema de `users` em `InitSchema`, `FindByEmail` com `LOWER(email) = LOWER($1) OR LOWER(google_email) = LOWER($1)`, nenhum índice de e-mail), `internal/shared/database/postgres.go` (pool de 25 conexões) e `go.mod` (`golang.org/x/sync v0.19.0 // indirect`).

## Orçamento de tempo do pedido (NFR9.1, NFR9.4)

| Etapa | Caminho normal | Pior caso |
|---|---|---|
| Ler corpo (≤ 16 KB) e campos | < 1 ms | < 1 ms |
| Chave da Apple | memória, < 1 ms | busca na Apple: 5 s (limite) |
| Conferir RS256 e claims | ~1 ms | ~1 ms |
| Resolver a conta (até 3 consultas) | 10–60 ms no Neon [assumption] | 5 s (limite, NFR4.2) |
| Gerar tokens e responder | < 5 ms | < 5 ms |
| **Total** | **p95 ≤ 300 ms** | **< 6 s** (a busca de chaves e o banco lento não somam: ver abaixo) |

- **Prazo total do pedido:** o handler cria `context.WithTimeout(c.Request.Context(), 6*time.Second)`. A busca de chaves recebe no máximo 5 s desse prazo; a resolução da conta recebe `min(5 s, o que sobrou)`. Assim o pior caso fica abaixo de 6 s mesmo com Apple e banco lentos ao mesmo tempo (NFR9.4), bem dentro dos 30 s do app.
- **Medição:** o `duration_ms` da linha de log `event=auth_apple` (observability-design.md) é a fonte do p95. O log de requisição do Cloud Run (`httpRequest.latency`) serve de conferência. O Gin não registra requisições em produção hoje (`gin.Logger()` só em desenvolvimento), então não há "log de duração do Gin": a meta é lida dessas duas fontes.

## Cache das chaves da Apple (NFR9.2, NFR9.3, NFR9.7)

`AppleKeyCache`, um por processo, guarda o JWKS de `https://appleid.apple.com/auth/keys` como `map[kid]*rsa.PublicKey`, com `fetchedAt` e `lastAttemptAt`.

| Situação | O que faz |
|---|---|
| `kid` em memória e chaves com menos de 24 h | usa, sem rede (`keys_fetch=hit`) |
| Chaves com mais de 24 h | busca de novo; se a busca falha, usa as vencidas que tiverem o `kid` (BR1.3) |
| `kid` desconhecido e a última busca bem-sucedida tem mais de 60 s | busca de novo, uma vez |
| `kid` desconhecido e a última busca bem-sucedida tem menos de 60 s | não busca; responde 401 `INVALID_APPLE_TOKEN` |
| `kid` desconhecido e a última busca falhou há menos de 10 s | não busca; responde 503 `APPLE_UNAVAILABLE` |
| Busca falhou e nenhuma chave em memória tem o `kid` | 503 `APPLE_UNAVAILABLE` |

- **Busca única:** `singleflight.Group.DoChan("apple-jwks", ...)`. Os pedidos simultâneos esperam o mesmo resultado; cada um desiste no próprio prazo, sem cancelar a busca dos outros. A busca usa `context.WithTimeout(context.Background(), 5*time.Second)`, para que o fim de um pedido não interrompa a busca compartilhada.
- **Cliente HTTP:** `&http.Client{Timeout: 5 * time.Second}` próprio, no padrão dos outros clientes do repositório; corpo da resposta limitado a 64 KB com `io.LimitReader`.
- **Resposta inválida da Apple** (JSON quebrado, nenhuma chave RSA): conta como busca falhou e não apaga as chaves que já estão em memória.
- **Por instância:** não há cache compartilhado (NFR9.7). Com poucas instâncias, são poucas buscas por dia.

### `kid` desconhecido: resposta decidida (R-01)

BR1.2 ("no máximo uma busca por pedido") e NFR9.3 ("no máximo uma busca por minuto para `kid` desconhecido") valem juntas: a primeira limita cada pedido, a segunda limita o processo.

- **Dentro da janela de 60 s depois de uma busca bem-sucedida, um `kid` desconhecido dá 401.** As chaves que estão em memória são as que a Apple publicou há menos de um minuto. Se o `kid` não está ali, o token não é de uma chave em uso. A Apple publica uma chave nova no JWKS antes de assinar com ela [assumption], então uma rotação real é vista pela busca seguinte.
- **Por que não 503:** com 503, quem manda `kid` inventado faria o alerta de `APPLE_UNAVAILABLE` disparar e a conta do SLO ficaria errada.
- **Custo aceito:** se uma rotação acontecer dentro desses 60 s, o corredor vê L6 uma vez, e o [ Tentar de novo ] depois de 1 min funciona. A linha de log marca `keys_fetch=cooldown` para esse caso ser visível.
- **Leitura de BR1.2:** "no máximo uma busca por pedido" vale dentro do limite de uma busca por minuto para `kid` desconhecido (NFR9.3). Isso esclarece a regra e não muda nenhuma resposta do contrato 1; se o mantenedor quiser, o texto de `rules.md` ganha essa frase, sem nova revisão funcional.

## Resolução da conta (NFR9.5, NFR9.8)

| Passo | Consulta | Índice usado |
|---|---|---|
| 1. Pelo `sub` | `SELECT ... FROM users WHERE apple_user_id = $1` | `idx_users_apple_user_id` (único, parcial) |
| 2. Pelo e-mail (só nas condições de BR2.2) | `FindByEmail` existente: `LOWER(email) = LOWER($1) OR LOWER(google_email) = LOWER($1)` | `idx_users_lower_email` e `idx_users_lower_google_email` (novos), combinados por `BitmapOr` |
| 3a. Juntar | `UPDATE users SET apple_user_id = $1, updated_at = NOW() WHERE id = $2 AND apple_user_id IS NULL` | chave primária |
| 3b. Criar | `INSERT ... VALUES (..., <username calculado no próprio INSERT>, ...)` | — |

- **Índice de e-mail (R-05):** hoje `users` não tem índice nenhum em `email` nem em `google_email`, e `FindByEmail` faz varredura da tabela. A U3 acrescenta dois índices de expressão (DDL abaixo). Eles aceleram também o uso que o login Google já faz de `FindByEmail`, sem mudar a consulta.
- **Reuso de `FindByEmail`:** o passo 2 usa a consulta existente, que também casa com `google_email`. É a "conta que já tem esse e-mail" de BR2.2 [assumption: casar com o e-mail Google da conta é o desejado; a alternativa seria uma consulta só em `email`].
- **Junção sem trocar `apple_user_id`:** o `WHERE apple_user_id IS NULL` do 3a garante BR2.2 e NFR2.4 sem trava. Com 0 linhas afetadas, a conta já tem outro `apple_user_id` e o fluxo segue para criar (3b).
- **`username` sem consulta a mais:** `users.username` não tem índice único no esquema atual. O sufixo de BR2.3 é calculado dentro do `INSERT`, numa subconsulta (`apple_<8>` se livre, senão `apple_<8>_<n>`). Assim a criação continua com 3 idas ao banco. Uma corrida entre dois `sub` com os mesmos 8 caracteres pode dar dois `username` iguais; isso não quebra nada, porque nenhum login procura por `username` [assumption, conferir no Code Generation].
- **Pool:** usa o `*sql.DB` atual (25 conexões abertas, 5 ociosas). Cada pedido usa uma conexão por vez, e nenhuma transação explícita é aberta.

## Migração (NFR9.8, NFR9.9)

O repositório cria o esquema no arranque (`InitSchema`, com `pg_advisory_lock(1001)` num único `Exec` de vários comandos). `CREATE INDEX CONCURRENTLY` não roda dentro desse bloco, porque um texto com vários comandos é uma transação implícita. Por isso a U3 tem um passo próprio, depois do `InitSchema` de `users`:

```sql
-- conexão fixa (db.Conn), comandos separados
SELECT pg_try_advisory_lock(1002);              -- falso: outra instância já faz; pula o passo
SET lock_timeout = '1s';
ALTER TABLE users ADD COLUMN IF NOT EXISTS apple_user_id VARCHAR(255);
CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS idx_users_apple_user_id
  ON users (apple_user_id) WHERE apple_user_id IS NOT NULL;
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_lower_email ON users (LOWER(email));
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_lower_google_email ON users (LOWER(google_email));
SELECT pg_advisory_unlock(1002);
```

- **Trava não bloqueante:** `pg_try_advisory_lock` em vez de `pg_advisory_lock`. Uma instância esperando a trava mantém uma transação aberta, e o `CONCURRENTLY` da outra esperaria por ela para sempre.
- **Sem travar `users` por mais de 1 s:** o `ADD COLUMN` sem valor padrão só mexe no catálogo; o `lock_timeout = '1s'` faz ele desistir em vez de enfileirar atrás de uma transação longa. Ao desistir, tenta de novo até 3 vezes, com 2 s de espera. Se ainda falhar, o arranque falha, o Cloud Run não passa tráfego para a revisão nova e a anterior segue no ar.
- **Índice inválido:** um `CONCURRENTLY` interrompido deixa o índice marcado como inválido, e o `IF NOT EXISTS` não o refaria. O passo confere `pg_index.indisvalid` dos três índices e, se algum estiver inválido, faz `DROP INDEX CONCURRENTLY` e cria de novo.
- **A instância que pulou o passo** segue para servir. Até o índice único existir, a corrida de BR2.4 não tem a garantia do banco; isso dura só os segundos do primeiro arranque da revisão nova [assumption: `users` tem poucos milhares de linhas].

## Dependência

- `golang.org/x/sync` passa de `// indirect` para dependência direta ao importar `singleflight` (`go mod tidy`). A versão continua a `v0.19.0`, que já está no `go.sum` (R-03).
