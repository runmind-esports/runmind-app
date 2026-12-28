# Requisitos de desempenho e confiabilidade — U12 u12-assinatura-consumo

Fontes: `construction/u12-assinatura-consumo/functional-design/functional-spec.md` (functional-spec), fluxos 1 a 6, máquinas de estados e casos de borda; `construction/u12-assinatura-consumo/functional-design/frontend-components.md` (frontend-components), `PurchaseQueue` e `PlansController`; `inception/requirements-analysis/requirements.md` (requirements), NFR4 e NFR9; `inception/contract-design/contract-summary.md` (contract-summary), contrato 2 ("Regras do lado do app") e "Erros, tempos limite e repetição".

Na U12, confiabilidade quer dizer: nenhuma compra paga se perde, e nenhuma compra é liberada sem o servidor.

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR4.5 | A compra só é concluída na loja (`completePurchase`) depois de 200 `active`, `expired` ou `revoked` do `/verify`, e no iOS também depois de 422. Sem resposta, a compra fica aberta e volta na próxima abertura do app ou ao abrir Planos. | Teste de unidade da `PurchaseQueue` com dublê da loja: para cada resposta, confere se `completePurchase` foi ou não chamado |
| NFR4.6 | A `PurchaseQueue` escuta o fluxo de compras da loja desde a abertura do app, antes de qualquer tela, para não perder uma compra entregue com o app fechado. | Teste de unidade: uma compra emitida pelo dublê logo no arranque chega ao `/verify` sem abrir Planos |
| NFR4.7 | Repetição automática do `/verify`: até 3 tentativas, com 1 s, 2 s e 4 s de espera, só em 503, tempo esgotado ou sem conexão. Em 422 não repete. Esgotadas as tentativas, aparece o erro com [ Tentar de novo ]. | Teste com `fake_async`: 503, 503, 503 → 3 chamadas e espera total de 7 s; 422 → 1 chamada |
| NFR4.8 | Compra pendente (Ask to Buy, pagamento pendente) não vai ao `/verify` e não é concluída na loja; vai quando a loja avisar a aprovação. | Teste de unidade da `PurchaseQueue` com uma compra `pending` |
| NFR4.9 | Um token Android recusado (422) entra na lista local de recusadas e a fila passa por ele em silêncio nas próximas aberturas, sem mostrar erro de novo. | Teste de unidade: segunda abertura com o mesmo `purchaseToken` não chama o `/verify` nem mostra mensagem |
| NFR4.10 | Só uma operação por vez na tela Planos (`purchasing`, `restoring` ou `validatingCode`); os botões de compra e de restaurar ficam desativados enquanto uma roda, e um segundo toque não faz nada. Sair da tela não cancela a validação: o resultado aparece numa faixa ao voltar. | Testes de unidade do `PlansController` e do `RestoreFlow`; teste de widget com dois toques seguidos |
| NFR4.11 | Toda chamada ao servidor tem tempo limite de 30 s (U1). Nenhum estado fica sem saída: planos indisponíveis, tier sem resposta, restauração com falha, código sem validar e saldo com falha mostram mensagem e [ Tentar de novo ]. Se só o histórico do Consumo falhar, o saldo continua na tela. | Testes de widget de cada estado de erro; teste do `ConsumptionController` com o histórico falhando |
| NFR9.6 | Planos abre com esqueleto no primeiro quadro, sem preço fixo, e pede produtos à loja e tier ao servidor em paralelo. | Teste de widget com dublês que não respondem: esqueleto visível e nenhum texto de preço; teste de unidade confere que os dois pedidos começam juntos |
| NFR9.7 | Depois de 200 `active`, o tier é relido de `/user/me/tier` antes de mostrar o modal W4, numa só leitura. Ao voltar de "Gerenciar assinatura", o tier é relido uma vez. | Teste de unidade que conta as chamadas ao tier |

## O que não se aplica à U12

- **Listas de 500 itens (NFR9):** a U12 tem três planos e um gráfico de 7 dias.
- **Carga no servidor:** o `/verify` é da U4. A U12 limita a carga com as 3 tentativas e sem repetição em 422.
