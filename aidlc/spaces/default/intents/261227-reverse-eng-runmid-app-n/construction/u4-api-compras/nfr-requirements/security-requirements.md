# Requisitos de segurança — U4 u4-api-compras

Fontes:
- `inception/requirements-analysis/requirements.md` (requirements): NFR2 e as restrições C-T1 e C-T3;
- `construction/u4-api-compras/functional-design/functional-spec.md` (functional-spec), `rules.md` (rules) e `entities.md`: BR1.1 a BR6.2;
- `inception/contract-design/contract-summary.md` (contract-summary): contratos 2 e 3;
- o `runmid-api` atual: Go 1.25, Gin, `golang-jwt/jwt/v5`, `zerolog` e `lib/pq` (`go.mod`); segredos no Cloud Run por `--set-secrets` (`Makefile`, alvo `deploy-with-secrets`); `DeleteAccountUseCase` (`internal/user/usecases/delete_account.go`), conferidos em 27/dez/2026.

## Ameaças consideradas

| Ameaça | Onde | Controle |
|---|---|---|
| Recibo inventado ou transação de outro app | `/verify` | NFR2.2, NFR2.3 |
| Conta usando a assinatura paga de outra conta | `/verify` | NFR2.1, NFR2.4 |
| Notificação forjada que sobe ou derruba um tier | webhooks | NFR2.5, NFR2.6 |
| Notificação velha ou fora de ordem rebaixando o tier | webhooks | NFR2.7 |
| Vazamento de token de compra ou de payload assinado | logs do Cloud Run | NFR2.9 |
| Chave da App Store ou conta de serviço do Play no código ou na imagem | configuração | NFR2.8 |
| Abuso das rotas públicas | webhooks | NFR2.10 |
| Servidor levado a chamar outro host | consulta à loja | NFR2.11 |

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR2.1 | O `/verify` exige o JWT da sessão, pelo middleware que já existe. A conta dona é sempre o `sub` do JWT e nunca vem do corpo (BR1.1, BR3.2). | teste sem JWT → 401; teste com `userId` no corpo → ignorado |
| NFR2.2 | **iOS.** A resposta da App Store Server API (`signedTransactionInfo`) só é lida depois de conferir a assinatura JWS: só ES256, cadeia `x5c` até o certificado raiz Apple Root CA - G3, guardado no código (é público), com as datas dos certificados válidas. Depois, `bundleId` dentro da lista configurada e `productId` igual ao do pedido (BR2.1). | teste com JWS assinado por uma chave própria → 422; teste com `bundleId` de outro app → 422 |
| NFR2.3 | **Android.** A compra só vale com `packageName` = `com.br.runmind.app`, produto igual ao do pedido e `transactionId` igual a um `orderId` daquele `purchaseToken` (BR2.2). A identidade gravada é a que a loja devolve, nunca só a do app (BR1.3). | um teste por condição |
| NFR2.4 | **Um dono por assinatura.** Uma `ownership_key` em vigor pertence a uma conta só. Outra conta recebe 422 `PURCHASE_OWNED_BY_OTHER_ACCOUNT`, em compra e em restauração, e nada muda (BR3.1, BR3.3). O 422 não diz qual é a outra conta. | teste com duas contas e a mesma assinatura; conferência do corpo do 422 |
| NFR2.5 | **Webhook Apple.** O `signedPayload` só é lido depois de conferir a assinatura e a cadeia, como em NFR2.2, e o `bundleId`. A transação dentro dele também é conferida. Falhou, responde 400 e nada muda (BR5.1). | teste com payload assinado por chave própria → 400 |
| NFR2.6 | **Webhook Google.** O cabeçalho `Authorization` traz o token OIDC do push do Pub/Sub. Ele é conferido com as chaves públicas do Google: só RS256, `iss` = `https://accounts.google.com`, `aud` igual ao configurado, `email` igual à conta de serviço do push e `email_verified` verdadeiro. Depois, `packageName` = `com.br.runmind.app`. Falhou, responde 401 e nada muda (BR5.1). | um teste por claim → 401 |
| NFR2.7 | **A notificação não decide o estado.** O tier só muda pelo estado que a própria loja devolve na consulta (BR5.3). Uma notificação velha, repetida ou fora de ordem não rebaixa nada (BR4.1, BR5.2). | teste com uma notificação de vencimento antiga e a loja dizendo `active` → continua `active` |
| NFR2.8 | **Segredos.** A chave `.p8` da App Store Server API, o Key ID, o Issuer ID, o JSON da conta de serviço do Play e a audiência do Pub/Sub vêm do Secret Manager pelo `--set-secrets` do Cloud Run, como os segredos do Stripe hoje. Nenhum deles fica no código, no repositório ou na imagem (BR6.1, C-T3). | busca no diff e na imagem; `gcloud run services describe` lista os segredos novos |
| NFR2.9 | **Logs.** Os logs registram resultado, código, plataforma, `productId` e o id interno da conta. Nunca registram `purchaseToken`, `signedPayload`, JWS, o token OIDC, o JWT da sessão nem a chave da loja (BR6.2). | teste que captura a saída do `zerolog` e procura os valores enviados |
| NFR2.10 | **Rotas públicas.** Os dois webhooks não usam JWT da sessão (contrato 3). O corpo é limitado a 64 KB [assumption: o `signedPayload` da Apple tem poucos KB]; o do `/verify`, a 16 KB. Pedido maior responde 413, sem ler o resto. | teste com corpo de 65 KB → 413 |
| NFR2.11 | **Hosts fixos.** O servidor só chama `api.storekit.itunes.apple.com`, `api.storekit-sandbox.itunes.apple.com` e `androidpublisher.googleapis.com`, por HTTPS e com o limite de NFR9.2. Nada do pedido entra no host; os ids entram no caminho com escape. | revisão do código; teste com `transactionId` contendo `/` e `?` → 422 sem chamada a outro caminho |
| NFR2.12 | **Ambiente.** Cada transação grava `environment` (`sandbox` ou `production`). O serviço de produção aceita compras de sandbox, porque a revisão da Apple compra em sandbox contra o servidor de produção [assumption]. | teste com transação de sandbox → 200 e `environment = sandbox` |

## Dados pessoais (LGPD)

- **Guardado:** ids de transação, `ownership_key` (no Android é o `purchaseToken`), produto, estado e datas, ligados ao id interno da conta. Nenhum dado de pagamento passa pelo RunMind.
- **Descartado:** o `signedPayload`, a resposta da loja e o token OIDC, ao fim do pedido.
- **Na exclusão da conta:** o `DeleteAccountUseCase` atual apaga as linhas de `subscriptions` da conta. As tabelas novas não entram nele hoje, e BR3.3 trata a conta dona excluída como posse acabada. Fica em aberto se `StoreTransaction` e `StoreNotification` de uma conta excluída são apagadas ou mantidas só com o id interno. A decisão é da U13 e não muda a U4.

## Riscos aceitos

| Risco | Por que aceito | Revisão |
|---|---|---|
| Compra de sandbox dá `pro` em produção | a revisão da Apple precisa disso; as assinaturas de sandbox vencem em minutos | se aparecer abuso nos logs (`environment = sandbox` com conta comum) |
| Compra de testador de licença do Play dá `pro` em produção | mesmo motivo do sandbox; os testadores são escolhidos no console | idem |
| Um segredo das lojas faltando impede o `runmid-api` de subir (BR6.1) | falha cedo e visível, no deploy, em vez de compras recusadas em silêncio | no Infrastructure Design, se o risco de derrubar o serviço inteiro pesar mais |
