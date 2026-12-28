# Decisões de tecnologia — U12 u12-assinatura-consumo

Fontes: `construction/u12-assinatura-consumo/functional-design/functional-spec.md` (functional-spec), "Peças" e fluxos 2 a 5; `construction/u12-assinatura-consumo/functional-design/frontend-components.md` (frontend-components); `inception/requirements-analysis/requirements.md` (requirements), NFR1, NFR5, NFR6, NFR10 e FR9; `inception/contract-design/contract-summary.md` (contract-summary), contrato 2; `construction/u1-esqueleto/nfr-requirements/tech-stack-decisions.md`, cujas escolhas valem para as unidades de tela; `runmind-app-flutter/pubspec.yaml`, conferido em 27/dez/2026; `team.md` (Deployment e Testing Posture).

A U12 usa a base da U1 (Riverpod, dio, freezed, `flutter_secure_storage`, `url_launcher`, `intl`). Esta tabela registra só o que é novo ou específico da unidade.

## Bibliotecas e peças

| Área | Escolha | Alternativas consideradas | Por quê |
|---|---|---|---|
| Compras na loja | `in_app_purchase` (plugin oficial do Flutter), com `in_app_purchase_storekit` (StoreKit 2) e `in_app_purchase_android` (Play Billing) | `purchases_flutter` (RevenueCat); `flutter_inapp_purchase` | O RevenueCat sai do plano (`team.md`). O plugin oficial cobre fluxo de compras, restauração, conclusão (`completePurchase`, que no Android também reconhece a compra) e a folha de resgate de códigos no iOS |
| Fronteira com a loja | Interface `StoreGateway` sobre o plugin | chamar o plugin direto nos controllers | Permite testar `PurchaseQueue`, `RestoreFlow` e `PlansController` com `mocktail`, sem loja (lógica com teste antes) |
| Resgate de código no iOS | `presentCodeRedemptionSheet()` de `InAppPurchaseStoreKitPlatformAddition` | abrir URL da App Store | É a folha nativa de códigos de oferta pedida no fluxo 5 |
| Resgate no Android e "Gerenciar assinatura" | `url_launcher` com `LaunchMode.externalApplication`, nas URLs fixas de NFR2.15; no iOS, `https://apps.apple.com/account/subscriptions` [assumption: o plugin oficial não tem chamada própria para a tela de assinaturas] | `showManageSubscriptions` por canal nativo próprio | Sem código nativo novo; abre o app da Play Store ou a tela de assinaturas da Apple |
| Lista de recusadas | `flutter_secure_storage` (NFR2.14) | `shared_preferences` | Identificador de compra não fica em armazenamento comum |
| Gráfico de 7 dias do Consumo | Barras feitas com widgets do DesignSystem | `fl_chart` | Mesma escolha da U11: barras simples com o valor em texto (NFR10.4) e sem dependência nova |
| Preço e moeda | O texto de preço que a loja devolve (`ProductDetails.price`), sem formatar de novo | formatar com `intl` a partir do valor | O preço da loja já vem na moeda e no formato local (fluxo 1) |
| Testes de compra em aparelho | Arquivo de configuração StoreKit (`.storekit`) no Xcode e testadores de licença no Play Console | só a loja real | Permite ver compra, pendente e restauração na rodada em aparelho sem cobrança real |

## Requisitos de plataforma e qualidade

| ID | Decisão | Como verificar |
|---|---|---|
| NFR1.3 | O `in_app_purchase` não sobe o mínimo da U1: StoreKit 2 pede iOS 15, igual ao mínimo do projeto; Play Billing roda no Android 9 (API 28). | `flutter build` dos dois sabores sem mudar `minSdk` nem o alvo iOS |
| NFR5.6 | Lógica com teste antes, começando falhando: `PurchaseQueue` (NFR4.5 a NFR4.9), `RestoreFlow` com os cinco resultados do fluxo 3, `PromoCodeController` com uma mensagem por `code` e o texto mantido, `ConsumptionController` com histórico falhando. Telas com teste de widget depois: esqueleto sem preço, "Seu plano", modal W4, campo de código com motivo, Consumo "62 de 100". | Commits com o teste falhando antes; `make check` verde com o piso de 60% de linhas |
| NFR5.7 | `flutter analyze` sem erros com `very_good_analysis` e `riverpod_lint`. | `make check` |
| NFR6.3 | Todos os textos da U12 nos ARB PT-BR e EN, incluindo uma mensagem por `code` de código promocional e os resultados da restauração. A palavra "mana" não aparece em nenhum ARB nem na tela; o rótulo é "RunPoints". Datas de renovação no idioma do app. | Teste de widget em EN sem texto em português; teste que procura "mana" (sem diferenciar maiúsculas) nos ARB e na árvore de widgets do Consumo |
| NFR10.4 | Cada `PlanCard` lê título, preço com período e "Seu plano" quando ativo; a barra de RunPoints tem o valor em texto; o gráfico de 7 dias tem o valor de cada dia em texto; estado nunca só por cor; alvos de 48 dp. | Teste de widget com `SemanticsTester` |
| NFR10.5 | Com fonte em 200%, os cartões crescem na altura e preço e botões continuam visíveis. | Teste de widget com `textScaler` 2.0 em Planos e Consumo, sem overflow |
