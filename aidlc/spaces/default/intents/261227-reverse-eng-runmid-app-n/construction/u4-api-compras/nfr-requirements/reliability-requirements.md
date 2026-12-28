# Requisitos de confiabilidade — U4 u4-api-compras

Fontes: `inception/requirements-analysis/requirements.md` (requirements), NFR4, NFR7, FR9.2 a FR9.4 e FR12.4; `construction/u4-api-compras/functional-design/functional-spec.md` (functional-spec) e `rules.md` (rules), BR1.3, BR2.3, BR2.4, BR3.2, BR4.1, BR5.2 a BR5.5; `inception/contract-design/contract-summary.md` (contract-summary), contratos 2 e 3; `project.md` (Forbidden: sem deploy de backend na janela de rollout); o `runmid-api` atual (`GetActiveByUserID` em `postgres_repo.go`), conferido em 27/dez/2026.

| ID | Requisito | Como verificar |
|---|---|---|
| NFR4.1 | **Loja fora do ar no `/verify`.** Nada é gravado e a resposta é 503 `STORE_UNAVAILABLE`, que o app repete até 3 vezes (contrato 2). Se já existe uma linha guardada da mesma conta, a resposta é 200 com o resultado guardado (BR1.3, BR2.4). | teste com o servidor falso fora do ar, com e sem linha guardada |
| NFR4.2 | **Sem gravação pela metade.** A `StoreTransaction` e a `Subscription` da loja são gravadas numa transação só do banco. Uma falha desfaz as duas e responde 500, sem dado pessoal. | teste com falha forçada entre as duas gravações |
| NFR4.3 | **Acknowledge antes do banco.** No Android, o acknowledge acontece antes da gravação (BR2.3). Se o banco falha depois, a compra fica reconhecida mas sem 200; o app não conclui a compra e manda de novo, e o novo pedido pula o acknowledge e grava. | teste com o banco falhando depois do acknowledge e um segundo pedido |
| NFR4.4 | **Pedidos simultâneos.** Dois pedidos da mesma compra geram uma linha só, e os dois respondem 200 com o mesmo resultado (BR3.2). | teste com 2 goroutines e o banco real |
| NFR4.5 | **Banco lento.** Cada consulta tem limite de 5 s. Estourou, responde 500 no `/verify` e 5xx nos webhooks, para a loja reenviar (BR5.5). | teste com o banco travado |
| NFR4.6 | **Notificação uma vez só.** Uma notificação já processada devolve 200 sem efeito; uma que falhou no meio (sem `processed_at`) é processada de novo (BR5.2). O `processed_at` só é marcado no fim. | teste com a mesma notificação 3 vezes e com falha no meio |
| NFR4.7 | **Ordem não importa.** Como o servidor sempre consulta a loja antes de mudar o tier (BR5.3), notificações fora de ordem dão o mesmo resultado final. | teste com renovação e vencimento chegando invertidos |
| NFR4.8 | **Reenvio das lojas.** Qualquer falha nos webhooks responde 5xx, e a loja reenvia. No Pub/Sub, a mensagem fica guardada pelo prazo de retenção da assinatura (7 dias por padrão). | teste do código de resposta; configuração da assinatura revisada |
| NFR4.9 | **Notificação perdida de vez.** Se uma renovação nunca chega, o tier cai em `expires_at` mesmo com o corredor pagando. O caminho de volta é "Restaurar compras" na U12, que consulta a loja de novo. Risco aceito na v1. | caso descrito no plano de testes da U12 |
| NFR7.1 | **Quando sai.** A U4 vai para produção antes da janela de rollout das lojas e não muda durante a janela (`project.md`, Forbidden). Isso inclui a URL de notificação na App Store Connect, o tópico e a assinatura push do Pub/Sub e as notificações em tempo real no Play Console, que ficam prontas antes da janela. | data do deploy e da configuração anotadas no plano de lançamento |
| NFR7.2 | **Volta atrás.** A U4 só acrescenta tabelas e índices. Voltar à imagem anterior do Cloud Run não exige desfazer o esquema: o código antigo ignora as tabelas novas, e a consulta antiga do tier já conta como pagas as linhas `active` e `canceled` não vencidas de qualquer fonte. | revisão de `GetActiveByUserID`; teste de arranque da imagem anterior sobre o esquema novo |
| NFR7.3 | **Stripe intacto.** O checkout, o portal e o webhook do Stripe não mudam. Os testes atuais de `internal/subscription` continuam passando. | `go test ./internal/subscription/...` |
| NFR7.4 | **Disponibilidade.** A meta é a mesma do `runmid-api`, cujo SLO não está escrito hoje [assumption]: 99,5% de respostas não 5xx em 30 dias, sem contar 503 `STORE_UNAVAILABLE`, que é falha da loja. | NFR8.3 |

## Fora da U4

- **Checagem antes de desligar o RevenueCat (FR12.4):** é uma consulta feita na fase de Operação sobre as tabelas da U4; a U4 não ganha endpoint para isso.
