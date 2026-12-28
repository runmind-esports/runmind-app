# Desenho de segurança — U12 u12-assinatura-consumo

Fontes: `construction/u12-assinatura-consumo/nfr-requirements/security-requirements.md` (security-requirements), `performance-requirements.md` (performance-requirements) e `tech-stack-decisions.md` (tech-stack-decisions), com a revisão `reviews/review-01.md` (R-02 resolvido aqui); `construction/u12-assinatura-consumo/functional-design/functional-spec.md` (functional-spec), "Peças" e fluxos 2 a 5; `frontend-components.md` (frontend-components); `inception/contract-design/contract-summary.md` (contract-summary), contrato 2; o código do `runmind-app-flutter`: `lib/core/storage/secure_store.dart`, `lib/core/observability/error_reporter.dart`, `scripts/check_secrets.sh` e `pubspec.yaml`, conferidos em 27/dez/2026; `team.md` (Deployment: RevenueCat sai).

## Quem decide o acesso (NFR2.11, NFR2.12)

```
loja (aparelho) --compra--> PurchaseQueue --/verify--> runmid-api (U4) --valida na loja-->
                                                        |
tela <---- tier provider (memória) <---- GET /user/me/tier
```
<!-- Text fallback: a loja entrega a compra à PurchaseQueue, que a manda ao /verify do runmid-api; o servidor valida com a loja. A tela só mostra o plano lido de /user/me/tier, guardado em memória. -->

- **Sem validação no aparelho:** o app não lê o recibo, não confere assinatura JWS do StoreKit nem o `purchaseToken`. O `PurchaseDetails` só é repassado ao `/verify`.
- **Sem direito local:** nenhum `isPro` em disco. O único estado do plano é o provider do tier, em memória, que volta a `loading` quando a `Session` publica `ended`.
- **A tela não muda o plano sozinha:** nem 200 `active` muda o tier na tela; ele muda só depois da releitura de `/user/me/tier`.

## Lista de recusadas no armazenamento seguro (NFR2.14; R-02)

| Item | Decisão |
|---|---|
| Onde | `flutter_secure_storage`, pela interface `SecureKeyValue` da U1, com a mesma proteção dos tokens (Keychain "só neste aparelho", Keystore) |
| Chave | `runmind_rejected_purchases_<sub>`, uma por corredor |
| Valor | lista JSON de `{tokenHash, rejectedAt}`; `tokenHash` é o SHA-256 do `purchaseToken`, então nem o identificador da compra fica no aparelho |
| Validade | item com mais de 7 dias sai a cada leitura (relógio injetado) |
| Dono | só a `PurchaseQueue` escreve, por um `RejectedPurchasesStore` |
| Exclusão da conta | a U13 apaga a chave do corredor (NFR2.19 da U13) |

**Correção do desenho funcional:** o `frontend-components.md` ainda diz que a `PurchaseQueue` depende de `Preferences (U1)`. Este desenho substitui essa dependência por `RejectedPurchasesStore` sobre o `SecureKeyValue`; o plano de código da U12 parte daqui, e `shared_preferences` não recebe nenhum dado de compra.

**SHA-256:** o `crypto` entra no `pubspec.yaml` pela U2 (comentário do `pubspec.yaml`: "sign_in_with_apple / crypto in U2"); se a U12 for construída antes, ela acrescenta o mesmo pacote [assumption].

## Nenhuma credencial de loja no app (NFR2.13)

- Sem shared secret da App Store, sem conta de serviço do Play, sem chave do RevenueCat: os segredos das lojas ficam no Google Cloud, com a U4.
- `purchases_flutter` não entra no `pubspec.yaml`.
- **Checagem no código:** o `scripts/check_secrets.sh` ganha dois padrões: chaves públicas do RevenueCat (`appl_` e `goog_` seguidos de 20 ou mais caracteres) e a palavra `purchases_flutter` no `pubspec.yaml` e no `pubspec.lock`. A busca no binário fica na U14.

## Links da loja e código promocional (NFR2.15, NFR2.16)

| Ação | Como é montada |
|---|---|
| Gerenciar no Android | `Uri.https('play.google.com', '/store/account/subscriptions', {'package': packageName})`, com `packageName` lido do `PackageInfo` (assim o sabor `staging` usa `.staging`) |
| Gerenciar no iOS | URL fixa `https://apps.apple.com/account/subscriptions` |
| Resgatar no Android | `Uri.https('play.google.com', '/redeem', {'code': code})`; o `Uri` codifica o código |
| Resgatar no iOS | `presentCodeRedemptionSheet()`, sem URL |

- **Código promocional:** `trim`, depois `^[A-Za-z0-9_-]{1,64}$` [assumption: limite de 64]. Fora disso, o app mostra o motivo embaixo do campo e não chama o servidor nem monta URL.
- Todos os links abrem com `LaunchMode.externalApplication`; o app nunca monta URL concatenando texto.
- **Stripe:** nenhuma string, rota ou URL do Stripe nas telas. Com tier pago e `customerId` preenchido, "Gerenciar assinatura" mostra só "Assinatura feita no site", sem ação. O preço é sempre o `ProductDetails.price` da loja.

## Sentry sem identificadores de compra (NFR8.3)

- Os erros da U12 viram um tipo próprio, `PurchaseFailure`, com só `productId`, plataforma, status HTTP e `code`. O `ErrorReporter` recebe esse objeto, nunca o `PurchaseDetails`.
- **Por que não basta o filtro da U1:** o `scrub` troca sequências longas, o que pega o `purchaseToken`, mas o `transactionId` do iOS (só dígitos, cerca de 16) e o código promocional são curtos e passariam. Por isso eles nunca entram na mensagem, nas tags, nos `extra` nem nas migalhas.
- O corpo do `/verify` e do `/promo-codes/validate` nunca vai ao Sentry (regra da U1 para `DioException`).
- O saldo de RunPoints não entra em evento nenhum.
- **Teste do filtro:** um erro de `/verify` com `transactionId` e `purchaseToken` de teste e um de `/promo-codes/validate` com um código de teste; o evento entregue ao transporte falso não contém nenhum dos três.

## Herança da U1 (NFR2.1, NFR2.6, NFR8.1)

| Requisito | Na U12 |
|---|---|
| NFR2.1 | a lista de recusadas usa o mesmo `flutter_secure_storage` da U1, com "só neste aparelho" e o backup do Android desligado |
| NFR2.6 | em `ended`, o tier volta a `loading`, a `PurchaseQueue` para de processar e cancela as chamadas em curso |
| NFR8.1 | eventos da U12 pelo mesmo `beforeSend`, com só o `sub` como `user.id` |

## Ameaças e controles

| Ameaça | Controle | Requisito |
|---|---|---|
| Pro liberado com recibo falso | só o `/verify` decide; tier só do servidor | NFR2.11, NFR2.12 |
| Credencial de loja no binário | sem `purchases_flutter`; `check_secrets.sh` com padrões do RevenueCat; busca no binário (U14) | NFR2.13 |
| `purchaseToken` em disco comum | só o hash, no armazenamento seguro, por 7 dias | NFR2.14 |
| URL da loja montada com entrada do corredor | `Uri.https` com parâmetros; código com lista de caracteres e tamanho | NFR2.15 |
| Checkout do Stripe no app | sem link; preço só da loja | NFR2.16 |
| `transactionId` ou código no Sentry | `PurchaseFailure` com lista do que pode ir | NFR8.3 |
