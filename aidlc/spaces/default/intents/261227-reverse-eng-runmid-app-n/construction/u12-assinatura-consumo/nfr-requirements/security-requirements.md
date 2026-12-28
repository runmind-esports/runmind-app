# Requisitos de segurança — U12 u12-assinatura-consumo

Fontes: `construction/u12-assinatura-consumo/functional-design/functional-spec.md` (functional-spec), "Peças" e fluxos 2 a 5; `construction/u12-assinatura-consumo/functional-design/frontend-components.md` (frontend-components); `inception/requirements-analysis/requirements.md` (requirements), NFR2, NFR8, FR9.2, FR9.3, FR9.5, C-T1 e C-R2; `inception/contract-design/contract-summary.md` (contract-summary), contrato 2; `construction/u1-esqueleto/nfr-requirements/security-requirements.md`, que a U12 herda (NFR2.1 a NFR2.6 e NFR8.1 da U1); `team.md` (Deployment: RevenueCat sai).

## Modelo de ameaças da U12

| Ativo | Ameaça | Requisito |
|---|---|---|
| Direito de acesso pago | Liberar Pro com recibo falso ou manipulado no aparelho | NFR2.11, NFR2.12 |
| Credenciais das lojas | Shared secret da App Store, conta de serviço do Play ou chave do RevenueCat no binário | NFR2.13 |
| `transactionId`, `purchaseToken`, código promocional | Vazamento por log, Sentry ou disco comum | NFR2.14, NFR8.3 |
| Links da loja | Abrir URL montada com entrada do corredor sem controle | NFR2.15 |

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR2.11 | O recibo é validado só no servidor (`POST /api/v1/subscriptions/verify`, U4). O app não confere recibo nem assinatura da loja localmente e nunca libera Pro por conta própria. | Teste de unidade: compra `purchased` com `/verify` 422 ou sem resposta deixa o tier como estava e a tela sem "Seu plano" |
| NFR2.12 | O tier vem só de `GET /api/v1/subscriptions/user/me/tier`. O app não grava direito de acesso em disco; o que fica em memória é a última resposta do tier, apagada ao fim da sessão. | Revisão do plano de código; teste de unidade: ao encerrar a sessão, o provider do tier volta a `loading` |
| NFR2.13 | Nenhuma credencial de loja no app: sem shared secret da App Store, sem chave de conta de serviço do Google Play, sem chave do RevenueCat. `purchases_flutter` não entra no `pubspec.yaml`. Os segredos das lojas ficam só no Google Cloud, com a U4. | `make secrets`; busca de segredo no APK/IPA na U14; checagem do `pubspec.yaml` sem `purchases_flutter` |
| NFR2.14 | A lista local de `purchaseToken` Android recusados fica no armazenamento seguro (Keychain/Keystore), por `sub` do corredor, e cada item sai depois de 7 dias [assumption: o reembolso do Google acontece em 3 dias]. Isso muda o `Preferences` previsto no frontend-components: um identificador de compra não fica em `shared_preferences`. | Teste de unidade da `PurchaseQueue` contra um dublê do armazenamento seguro; teste da expiração com relógio falso |
| NFR2.15 | Links da loja montados no app usam só URLs fixas: `https://play.google.com/store/account/subscriptions?package=<pacote instalado>`, `https://play.google.com/redeem?code=<código codificado para URL>` e a tela de assinaturas da Apple. O código promocional passa por `trim`, só letras, números, `-` e `_`, até 64 caracteres [assumption], antes de ir ao servidor ou a uma URL. | Teste de unidade do `PromoCodeController` com código com espaço, `&`, `/` e 65 caracteres; teste do `ManageSubscriptionLauncher` no sabor `staging` (pacote `.staging`) |
| NFR2.16 | O app não mostra checkout, preço nem link do Stripe (FR9.5). Preço só como a loja devolve. Para tier pago pelo site, o app só diz "Assinatura feita no site", sem link. | Teste de widget com tier do Stripe: nenhum botão abre URL; revisão das strings dos ARB |
| NFR8.3 | Erros da U12 vão ao Sentry com `productId`, plataforma, status HTTP e `code` de erro. Nunca com `transactionId`, `purchaseToken`, recibo, código promocional ou saldo de RunPoints. | Teste do filtro de eventos com um erro de `/verify` e um de `/promo-codes/validate` |

## Restrições herdadas

- **Backend:** o `/verify` e as notificações das lojas são a segunda exceção de C-T1, implementadas pela U4. A U12 não pede outra mudança.
- **Lojas (C-R2):** compra de conteúdo digital no app só pela loja; "Restaurar compras" visível na tela de planos.

## Fora da U12

- **NFR3 (dados de Saúde):** não se aplica. Saúde saiu da v1 (ADR-007).
- **Validação contra a loja e repetição pelo `transactionId`:** é da U4.
