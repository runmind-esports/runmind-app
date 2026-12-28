# Especificação de infraestrutura — U3 u3-api-apple

Fontes: `construction/u3-api-apple/nfr-design/performance-design.md` (performance-design), `security-design.md` (security-design), `scalability-design.md` (scalability-design), `reliability-design.md` (reliability-design), `observability-design.md` (observability-design), `logical-components.md` (logical-components) e `reviews/review-01.md` (R-01 a R-03); `construction/u3-api-apple/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary), contrato 1; `team.md` (Deployment); `project.md` (Forbidden: nada fora do Google Cloud; sem deploy de backend na janela). Código conferido em 27/dez/2026: `runmid-api/.github/workflows/ci.yml`, `Makefile`, `cmd/api/main.go` (todos os `InitSchema` rodam antes do `ListenAndServe`), `pkg/config/config.go`, `scripts/deploy.sh` do `runmid-app` (URL do `runmid-api`).

A U3 é uma rota nova dentro do `runmid-api` que já existe. Não há serviço, banco ou rede novos. O que muda na nuvem: uma variável de ambiente, uma coluna e três índices no Neon, duas métricas de log, três alertas, um canal de e-mail e um painel no Cloud Monitoring.

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Modelo de execução | Contêiner no Cloud Run, serviço `runmid-api`, `us-central1`, projeto `runmind-483617` (existente) | logical-components; nada novo (C-T1, C-T3) |
| Rede | Entrada HTTPS pública já existente (`https://runmid-api-620849332552.us-central1.run.app`), rota `POST /api/v1/auth/apple` no grupo público; saída HTTPS para `https://appleid.apple.com/auth/keys` | security-design; sem VPC nem conector |
| Armazenamento | Neon Postgres atual (`DATABASE_URL`, Secret Manager): coluna `users.apple_user_id` e índices `idx_users_apple_user_id`, `idx_users_lower_email`, `idx_users_lower_google_email` | performance-design, Migração |
| Ambientes | Só produção: os repositórios não têm serviço `runmid-api` de staging (o CI sobe só `runmid-api`). O sabor `staging` do app aceita o mesmo backend pelo `aud` `com.br.runmind.app.staging` | `ci.yml`; security-design, `aud` |
| Configuração | `APPLE_BUNDLE_IDS` como variável de ambiente do Cloud Run, posta uma vez antes do push do código; `JWT_SECRET` segue no Secret Manager | O CI troca só a imagem e mantém env e segredos da revisão anterior |
| IaC | Sem IaC hoje (o `Makefile` usa `gcloud`). A U3 entrega um script `gcloud` idempotente e arquivos de configuração versionados no `runmid-api` (`ops/monitoring/u3/`) [assumption: caminho fechado no Code Generation] | Mesmo padrão do repositório; recriável e removível por código |
| Tamanho | Sem mudança: 512 MiB, 1 CPU, `--min-instances 0`; concorrência e máximo de instâncias como estão na revisão atual | scalability-design; conferir com `gcloud run services describe runmid-api --region us-central1` antes do deploy |
| Custo | Desprezível: duas métricas de log de baixo volume e um painel [assumption: dentro da cota gratuita do Cloud Monitoring] | FinOps |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| Cloud Run `runmid-api` (existente) | computação | nova variável `APPLE_BUNDLE_IDS=com.br.runmind.app,com.br.runmind.app.staging`; posta com `--update-env-vars "^;^APPLE_BUNDLE_IDS=..."` (a vírgula faz parte do valor) | sem o valor, a revisão não sobe e a anterior segue no ar |
| Secret Manager | segredos | `JWT_SECRET` (existente, sem mudança). Nenhum segredo novo: a U3 não usa chave privada da Apple | security-design, NFR2.6 |
| Neon Postgres (existente) | banco | passo de migração próprio depois do `InitSchema` de `users` (abaixo) | ensaio numa branch do Neon antes do deploy |
| Apple JWKS (`appleid.apple.com`) | dependência externa | cliente de 5 s, cache de 24 h por instância | pública, sem credencial |
| Cloud Logging | logs | linha `event=auth_apple` do `zerolog` no stdout | já ingerido hoje |
| Cloud Monitoring | métricas, alertas, painel | 2 métricas de log, 3 políticas de alerta, 1 canal de e-mail, 1 painel | monitoring-design.md |

## Migração no arranque (decisões de R-01 e R-02)

Ordem dentro do arranque de cada instância, antes do `ListenAndServe` (por isso o Cloud Run não manda tráfego a uma instância que ainda não terminou):

| # | Passo | Decisão |
|---|---|---|
| 1 | `db.Conn` fixa; `SELECT pg_try_advisory_lock(1002)` | falso: vai ao passo 6 |
| 2 | `BEGIN; SET LOCAL lock_timeout = '1s'; ALTER TABLE users ADD COLUMN IF NOT EXISTS apple_user_id VARCHAR(255); COMMIT;` | **R-02:** `SET LOCAL` vale só nesta transação; nada fica na conexão quando ela volta ao pool. Até 3 tentativas, 2 s entre elas |
| 3 | `CREATE [UNIQUE] INDEX CONCURRENTLY IF NOT EXISTS ...` (3 índices), sem `lock_timeout` | fora de transação, como o `CONCURRENTLY` exige |
| 4 | confere `pg_index.indisvalid`; inválido → `DROP INDEX CONCURRENTLY` e cria de novo | performance-design |
| 5 | `SELECT pg_advisory_unlock(1002)`; devolve a conexão | — |
| 6 | **R-01:** a instância que não pegou a trava espera a coluna existir (`information_schema.columns`, a cada 1 s, até 60 s) antes de seguir para o `ListenAndServe`; passou de 60 s → o arranque falha | a coluna nunca falta numa instância que atende; só o índice único pode chegar segundos depois, como já registrado |

- **Conexão direta, não pooler:** a trava de sessão (1002) e o `CONCURRENTLY` precisam de uma sessão Postgres de verdade. Antes do Code Generation, conferir se o `DATABASE_URL` aponta para o endpoint `-pooler` do Neon (PgBouncer em modo transação), sem imprimir o valor. Se apontar, o passo usa um segundo segredo `DATABASE_URL_DIRECT` (endpoint direto), só para a migração [assumption: hoje o `InitSchema` funciona porque cada um roda num único `Exec`].
- **Ensaio:** branch do Neon, binário local apontando para ela, tempo de cada comando anotado. Passa com o `ALTER` abaixo de 1 s.
- **Volta atrás:** nada a desfazer no banco; coluna e índices ficam (reliability-design).

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| Tabela `users` e `UserRepository` | backend existente | U3 (rota Apple), logins Google, Strava e Garmin | migração só aditiva; consultas antigas não mudam |
| `JWKSCache` (pacote comum, ex-`AppleKeyCache`) | U3 | U4 (chaves do Google para o Pub/Sub) | pacote Go interno; um cache por URL e por instância |
| Canal de e-mail "mantenedor" no Cloud Monitoring | U3 (criado primeiro) | U4 | só alertas do `runmid-api` |
| `APPLE_BUNDLE_IDS` | U3 | U2 (o `aud` do token do app), U4 lê `APPSTORE_BUNDLE_IDS` à parte | os dois bundle IDs dos sabores |
