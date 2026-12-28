# Desenho de confiabilidade — U3 u3-api-apple

Fontes: `construction/u3-api-apple/nfr-requirements/reliability-requirements.md` (reliability-requirements), `observability-requirements.md` (observability-requirements) e `reviews/review-01.md` (R-04); `construction/u3-api-apple/functional-design/functional-spec.md` (functional-spec) e `rules.md`, BR1.3 e BR2.4; `inception/contract-design/contract-summary.md` (contract-summary), contrato 1 (o app não repete sozinho); `project.md` (Forbidden: nenhum deploy de backend na janela de rollout); `performance-design.md` desta etapa. Código conferido no `runmid-api` em 27/dez/2026: `.github/workflows/ci.yml` faz deploy no Cloud Run a cada push em `main`.

## Falhas e respostas

| Falha | Detecção | Resposta | Requisito |
|---|---|---|---|
| Apple fora do ar, `kid` em memória | busca falha ou passa de 5 s | segue com a chave em memória, mesmo com mais de 24 h; `keys_fetch=failed` | NFR4.1 |
| Apple fora do ar, nenhuma chave serve | busca falha e o `kid` não está em memória | 503 `APPLE_UNAVAILABLE`; o app mostra L6 com [ Tentar de novo ] | NFR4.1 |
| Banco lento ou fora do ar | `context.WithTimeout` de até 5 s na resolução da conta; o `lib/pq` cancela a consulta ao estourar | 500, `error_kind=db_timeout` ou `db_error`, sem dado pessoal | NFR4.2 |
| Dois pedidos com o mesmo `sub` novo | `pq.Error` com `Code == "23505"` e `Constraint == "idx_users_apple_user_id"` | relê pelo `sub` e responde 200 com a conta achada | NFR4.3 |
| Mesmo pedido repetido | `sub` já ligado | BR2.1: mesma conta, nada gravado | NFR4.4 |
| Falha ao gerar tokens | erro do gerador | 500, `error_kind=token_gen_error` | NFR4.2 |

- **Sem conta pela metade:** cada gravação é um comando só (`UPDATE` ou `INSERT`), sem transação explícita. Um 500 depois da gravação deixa a conta certa; o próximo login entra nela pelo `sub`.
- **Sem repetição no servidor:** nem a busca de chaves nem o banco são repetidos dentro do pedido. Quem repete é o corredor, pelo [ Tentar de novo ] (contrato 1).
- **Sem circuit breaker:** a janela de 60 s depois de uma busca e a de 10 s depois de uma falha (performance-design.md) já impedem que a Apple fora do ar vire uma busca por pedido.

### Corrida de BR2.4 (NFR4.3)

```
pedido A e pedido B, mesmo sub novo
  A: SELECT por sub -> nada     B: SELECT por sub -> nada
  A: INSERT ok                  B: INSERT -> 23505 em idx_users_apple_user_id
                                B: SELECT por sub -> conta de A -> 200
```

A mesma lógica vale para a junção: se o `UPDATE` de A grava o `apple_user_id` numa conta e B tenta criar uma conta nova com o mesmo `sub`, B recebe 23505 e relê. Teste com 2 goroutines e o Postgres de teste: as duas respostas têm o mesmo `user.id` e há uma linha só com aquele `sub`.

## Quando sai e como volta (NFR7.1, NFR7.2)

- **Antes da janela:** a U3 vai para produção antes do primeiro degrau do rollout das lojas, e a data entra no plano de lançamento.
- **Congelamento do `runmid-api` na janela:** como o CI faz deploy a cada push em `main`, "não fazer deploy" quer dizer **não fazer push em `main` do `runmid-api`** durante a janela (do Internal até 100%). Trabalho novo fica num branch e entra depois da janela. Um defeito na rota durante a janela é contornado no app (atualização forçada 426) ou espera a janela fechar.
- **Volta atrás:** voltar para a revisão anterior no Cloud Run (`gcloud run services update-traffic runmid-api --to-revisions <anterior>=100`) não exige desfazer nada no banco. A coluna e os três índices ficam; o código antigo os ignora, e os índices de e-mail só ajudam a consulta antiga. A volta atrás também é deploy de backend e segue a mesma regra da janela.

## Disponibilidade (NFR7.3) — SLO e alerta coerentes (R-04)

- **SLO:** 99,5% das respostas da rota não são 5xx em 30 dias corridos, **sem contar o 503 `APPLE_UNAVAILABLE`** [assumption, a mesma meta do `runmid-api`, que não tem SLO escrito].
- **Mesma regra no alerta:** o alerta de 5xx usa exatamente a definição do SLO. Ele conta os 5xx da rota **menos** os 503 `APPLE_UNAVAILABLE`, que têm alerta próprio. Assim, uma queda da Apple dispara só o alerta da Apple, e o alerta de 5xx significa defeito nosso.
- A conta do SLO e os dois alertas estão em `observability-design.md`.
