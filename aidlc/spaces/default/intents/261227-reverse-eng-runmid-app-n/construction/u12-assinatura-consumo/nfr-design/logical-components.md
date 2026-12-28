# Componentes lógicos — U12 u12-assinatura-consumo

Fontes: `construction/u12-assinatura-consumo/nfr-requirements/tech-stack-decisions.md` (tech-stack-decisions), `security-requirements.md` (security-requirements) e `performance-requirements.md` (performance-requirements); `construction/u12-assinatura-consumo/functional-design/functional-spec.md` (functional-spec) e `frontend-components.md`; `inception/contract-design/contract-summary.md` (contract-summary), contratos 2 e 6; `security-design.md` e `performance-design.md` desta etapa.

A U12 é uma unidade `ui`. O servidor das compras é a U4; o saldo de RunPoints é do `chat-agent`, que não muda.

| Componente | Responsabilidade NFR | Depende de | Se falhar | Alcance |
|---|---|---|---|---|
| `StoreGateway` | única fronteira com o plugin `in_app_purchase`; testável com `mocktail` | `in_app_purchase`, `_storekit`, `_android` | loja fora do ar: "Planos indisponíveis agora" | compras |
| `PurchaseQueue` | fila desde o arranque; regra de conclusão por resposta e plataforma; 1 + 3 repetições (1, 2, 4 s) | `StoreGateway`, `SubscriptionApi`, `RejectedPurchasesStore`, `Session`, relógio | compra fica sem concluir e volta na próxima abertura | toda compra do app |
| `RejectedPurchasesStore` | hash dos tokens Android recusados, por `sub`, 7 dias | `SecureKeyValue` (U1) | leitura falha: trata a lista como vazia e manda ao `/verify` de novo (o servidor responde 422 outra vez) | Android |
| `SubscriptionApi` | `verify`, `tier`, `validatePromo` | `ApiClient` (U1) | `ApiError` tipado | a chamada |
| Provider do tier | único estado do plano, em memória | `SubscriptionApi`, `Session` | faixa de erro com [ Tentar de novo ] | Planos, Configurações |
| `PlansController` | uma operação por vez; esqueleto; produtos e tier em paralelo | os acima | estados de erro com saída | tela Planos |
| `RestoreFlow` | junta os resultados da restauração | `StoreGateway`, `PurchaseQueue` | "Não foi possível restaurar agora" | restauração |
| `PromoCodeController` | `trim` e lista de caracteres antes de enviar; mensagem por `code` | `SubscriptionApi` | texto mantido + mensagem | campo de código |
| `ManageSubscriptionLauncher` | URLs fixas por plataforma e pacote instalado | `url_launcher`, `PackageInfo` | não abriu: faixa de erro | gerenciar e resgatar |
| `ConsumptionApi` / `ConsumptionController` | saldo e histórico com estados separados | `ApiClient` (U1) | só o gráfico mostra erro, ou `ErrorState` | tela Consumo |

## Isolamento

- **Domínio de falha da loja:** só o `StoreGateway` conhece o plugin. Uma falha da loja não toca o tier nem o Consumo.
- **Domínio de falha do servidor:** uma falha do `/verify` deixa a compra aberta na loja; nada se perde e nada é liberado.
- **Fila fora da tela:** a `PurchaseQueue` vive no nível do app; fechar a tela Planos não cancela a validação.
- **Consumo separado:** o `chat-agent` fora do ar afeta só a tela Consumo.
- As telas não veem `PurchaseDetails`, só estados e `PurchaseResult`.

## Recursos compartilhados

- **Armazenamento seguro da U1:** chave própria `runmind_rejected_purchases_<sub>`; só o `RejectedPurchasesStore` escreve nela. Não há dado da U12 em `shared_preferences` (substitui o `Preferences` do frontend-components).
- **`ApiClient` da U1:** os 30 s e o `CancelToken` da sessão valem para o `/verify`, o tier, o código e o Consumo.
- **`startup.dart` da U1:** ganha uma linha para iniciar a `PurchaseQueue` antes da primeira tela.
