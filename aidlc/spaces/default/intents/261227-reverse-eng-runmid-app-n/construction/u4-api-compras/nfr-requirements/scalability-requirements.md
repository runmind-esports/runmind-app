# Requisitos de escala — U4 u4-api-compras

Fontes: `inception/requirements-analysis/requirements.md` (requirements), NFR9 e FR9; `construction/u4-api-compras/functional-design/functional-spec.md` (functional-spec) e `entities.md`; `rules.md` (rules), BR3.2 e BR5.3; o `runmid-api` atual: `Makefile` (Cloud Run com 512 MiB e 1 CPU; `--max-instances 10` no alvo `deploy` e `--max-instances 1` no alvo `deploy-with-secrets`) e `postgres_repo.go` (esquema criado em `InitSchema`, `status` como `VARCHAR(50)` sem `CHECK`), conferidos em 27/dez/2026.

## Carga esperada [assumption]

- **Validações:** só acontecem quando alguém compra ou restaura no app. No pico do lançamento (04/01/2027), algumas por minuto.
- **Pico possível:** muitos corredores tocando em "Restaurar compras" depois de reinstalar o app. Cada transação restaurada é um pedido (contrato 2).
- **Notificações:** cerca de uma por assinante a cada renovação, mais as de cancelamento e reembolso.

| ID | Requisito | Como verificar |
|---|---|---|
| NFR9.9 | O `/verify` aguenta 10 pedidos por segundo numa instância do Cloud Run, com a loja falsa respondendo em 1 s, sem passar o p95 de NFR9.1. Isso é bem acima do pico esperado. | teste de carga local com servidor de loja falso |
| NFR9.10 | Os webhooks aguentam 20 notificações por segundo numa instância, para absorver uma rajada de reenvios das lojas depois de uma queda. | teste de carga local |
| NFR9.11 | A U4 não muda a configuração do Cloud Run (memória, CPU, instâncias). O alvo de deploy usado define o limite de instâncias; com 1 instância, NFR9.9 e NFR9.10 ainda cabem. | revisão do comando de deploy usado |
| NFR9.12 | Os caches em memória (JWT da App Store, token do Google, chaves do Google) são por instância. Cada instância monta os seus; não há armazenamento compartilhado. | revisão |
| NFR9.13 | **Concorrência.** O índice único `(platform, store_transaction_id)` decide a corrida de BR3.2. O perdedor relê a linha, sem trava de tabela. | teste com 2 goroutines e o banco real |
| NFR9.14 | **Crescimento dos dados.** `StoreTransaction` cresce com compras e restaurações, porque as renovações atualizam a linha existente (BR5.3). `StoreNotification` cresce com uma linha por notificação. Na v1 não há limpeza; as duas tabelas ficam pequenas perto de `users` [assumption]. | contagem das linhas um mês depois do lançamento |
| NFR9.15 | **Esquema.** As duas tabelas novas e os índices entram em `InitSchema`, com `CREATE TABLE IF NOT EXISTS` e `CREATE INDEX IF NOT EXISTS`, no padrão do repositório. Nenhum `ALTER` trava `subscriptions` ou `users`: as fontes novas e o status `revoked` cabem nas colunas `VARCHAR` atuais. | rodar o arranque numa cópia do banco |
| NFR9.16 | **Cota das lojas.** A cota diária da Play Developer API do projeto é conferida no Google Play Console antes do lançamento e fica acima de 10 vezes as chamadas esperadas por dia. | conferência anotada no plano de lançamento |
