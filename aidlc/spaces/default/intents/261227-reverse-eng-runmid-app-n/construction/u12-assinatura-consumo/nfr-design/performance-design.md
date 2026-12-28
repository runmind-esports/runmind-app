# Desenho de desempenho e de confiabilidade das compras — U12 u12-assinatura-consumo

Fontes: `construction/u12-assinatura-consumo/nfr-requirements/performance-requirements.md` (performance-requirements), `security-requirements.md` (security-requirements) e `tech-stack-decisions.md` (tech-stack-decisions), com a revisão `reviews/review-01.md` (R-01 e R-03 resolvidos aqui); `construction/u12-assinatura-consumo/functional-design/functional-spec.md` (functional-spec), fluxos 1 a 6 e máquinas de estados; `frontend-components.md` (frontend-components); `inception/contract-design/contract-summary.md` (contract-summary), contrato 2 ("Regras do lado do app") e "Erros, tempos limite e repetição"; o código do `runmind-app-flutter` (`pubspec.yaml`, `android/app/build.gradle.kts` com `minSdk = 28`, `ios/Runner.xcodeproj` com iOS 15.0) e os pacotes `in_app_purchase*` no cache local do pub, conferidos em 27/dez/2026.

Na U12, confiabilidade é: nenhuma compra paga se perde, e nada é liberado sem o servidor.

## Fila de compras desde a abertura (NFR4.6)

```
startup (U1)
  PurchaseQueue.start()        # assina o purchaseStream da loja, antes do runApp
  ... primeira tela ...
  Session authenticated?  sim -> processa a fila
                          não -> guarda as compras em memória; nada é concluído
```

- A `PurchaseQueue` é um serviço do app, não da tela Planos. Ela assina o fluxo de compras do `StoreGateway` em `startup.dart`, antes da primeira tela, e não depende de a tela Planos estar aberta.
- **Sem sessão:** a compra fica em memória e sem concluir na loja. Quando a `Session` fica `authenticated`, a fila manda as compras guardadas ao `/verify`. Se o app fecha antes, a loja entrega a compra de novo na próxima abertura.
- **Fim da sessão:** as chamadas em curso são canceladas pelo `CancelToken` da U1; as compras sem resposta continuam sem concluir e voltam depois.
- **Ordem:** uma compra por vez, em ordem de chegada; uma compra já em validação (mesmo `purchaseID`) não entra de novo.

## Quando concluir na loja (NFR4.5, NFR4.8, NFR4.9; R-01)

| Resposta do `/verify` | iOS | Android |
|---|---|---|
| 200 `active` | `completePurchase`, relê o tier, modal W4 | `completePurchase` (reconhece a compra), relê o tier, modal W4 |
| 200 `expired` ou `revoked` | `completePurchase`; mensagem; tier relido | `completePurchase`; mensagem; tier relido |
| 200 `pending` | não conclui; "Compra aguardando aprovação" | igual |
| 422 | `completePurchase` (encerra a transação, para ela não voltar); motivo uma vez | **não conclui nem reconhece**; o token entra na lista de recusadas; motivo uma vez |
| 503, tempo esgotado, sem rede (depois das repetições) | não conclui; erro com [ Tentar de novo ] | igual |
| compra `pending` na loja (Ask to Buy, pagamento pendente) | não vai ao `/verify`; não conclui | igual |

**Android 422 e a janela de 3 dias.** O Google Play reembolsa e cancela sozinho uma compra que não é reconhecida em 3 dias. Por isso, no Android, o 422 deixa a compra sem `completePurchase` de propósito: o corredor recebe o dinheiro de volta e nada é liberado. A lista de recusadas guarda o token por 7 dias, mais que os 3 dias da janela, para a fila passar por ele em silêncio até a loja deixar de entregá-lo [assumption: depois do reembolso o Play para de devolver a compra no fluxo].

**[ Tentar de novo ] depois de um 422** manda a mesma compra de novo, uma vez, e tira o token da lista de recusadas só se o novo `/verify` der 200.

## Repetição do `/verify` (NFR4.7)

| Tentativa | Espera antes | Repete se |
|---|---|---|
| 1ª chamada | — | 503, tempo esgotado, sem conexão |
| 1ª repetição | 1 s | igual |
| 2ª repetição | 2 s | igual |
| 3ª repetição | 4 s | não repete mais: erro com [ Tentar de novo ] |

- 422, 200 e qualquer outro erro não repetem.
- O contrato 2 lista três esperas (1 s, 2 s, 4 s), e o teste de NFR4.7 soma 7 s; o desenho segue as três esperas, o que dá 1 chamada mais 3 repetições. O teste conta essas 4 chamadas e os 7 s de espera com `fake_async` [assumption: "3 tentativas" no requisito é lido como 3 repetições].
- A espera usa um relógio injetado; nada de `Future.delayed` direto, para o teste não esperar de verdade.

## Tela Planos (NFR9.6, NFR4.10)

- **Primeiro quadro:** o `PlansController` começa em `loading` e a tela mostra os três `PlanCard` em esqueleto, sem preço.
- **Em paralelo:** `StoreGateway.products(...)` e `SubscriptionApi.tier()` começam juntos no `build` do controller; cada um preenche a sua parte quando chega.
- **Uma operação por vez:** o controller tem um campo `operation` (`none`, `purchasing`, `restoring`, `validatingCode`). Enquanto não é `none`, os botões de compra e de restaurar ficam desativados, e um segundo toque retorna sem efeito.
- **Sair da tela:** a validação roda na `PurchaseQueue`, fora da tela. O resultado vai para um `Stream` de resultados; ao voltar, a tela mostra a faixa com o último resultado que ainda não foi visto.

## Leituras do tier (NFR9.7)

- O tier é um provider em memória, ligado à `Session`.
- Depois de 200 `active`: uma leitura de `/user/me/tier`, e só então o modal W4.
- "Gerenciar assinatura": ao abrir a loja, o app marca que saiu para lá; no primeiro `resumed` do `AppLifecycleListener`, relê o tier uma vez e desmarca.

## Estados sem beco (NFR4.11)

| Situação | Saída |
|---|---|
| Loja sem produtos ou fora do ar | "Planos indisponíveis agora" + [ Tentar de novo ] |
| Tier sem resposta | cartões aparecem + faixa de erro + [ Tentar de novo ] |
| Restauração com falha | "Não foi possível restaurar agora" + [ Tentar de novo ] |
| Código sem validar | "Não foi possível validar o código agora", texto mantido |
| Saldo falhou | `ErrorState` + [ Tentar de novo ] |
| Só o histórico falhou | saldo fica; só o gráfico mostra erro + [ Tentar de novo ] |

Toda chamada ao servidor usa os 30 s da U1. O `ConsumptionController` tem dois `AsyncValue` separados (saldo e histórico), pedidos em paralelo.

## Versões dos pacotes de compra (NFR1.3; R-03)

A primeira tarefa de código acrescenta `in_app_purchase`, `in_app_purchase_storekit` e `in_app_purchase_android` com versão exata (sem `^`) no `pubspec.yaml` e confere, antes de qualquer outra tarefa:

| Conferência | Limite |
|---|---|
| `deployment_target` do podspec do `in_app_purchase_storekit` | ≤ iOS 15.0 |
| `minSdk` do `in_app_purchase_android` | ≤ 28 |
| versão da Google Play Billing Library que o `in_app_purchase_android` traz | a exigida pelo Google Play na data do envio [assumption: hoje a 7 ou mais nova] |
| restrição `flutter:` dos três pacotes | atendida pelo Flutter do projeto (`>=3.35.0`) |

No cache local estão `in_app_purchase` 3.2.0, `in_app_purchase_storekit` 0.3.22+1 (iOS 12.0) e `in_app_purchase_android` 0.3.6+13 (`minSdk` 19, Billing 6.2.0). Essa versão do Android traz a Billing 6, abaixo do piso suposto acima; a tarefa escolhe uma versão mais nova do pacote e registra as três versões e os limites conferidos no commit.
