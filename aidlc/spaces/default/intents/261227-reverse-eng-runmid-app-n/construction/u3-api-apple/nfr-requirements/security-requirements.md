# Requisitos de segurança — U3 u3-api-apple

Fontes:
- `inception/requirements-analysis/requirements.md`: NFR2;
- `construction/u3-api-apple/functional-design/functional-spec.md` e `rules.md`: BR1.1 a BR3.4;
- o `runmid-api` atual: Go 1.25, Gin, `golang-jwt/jwt/v5`, `zerolog` e `lib/pq`, conforme o `go.mod`.

## Ameaças consideradas

| Ameaça | Onde | Controle |
|---|---|---|
| Token Apple forjado | `identityToken` | NFR2.1, NFR2.2 |
| Token de outro app usado aqui | `aud` | NFR2.2 |
| Token reaproveitado (replay) | `nonce` | NFR2.3 |
| Tomada de conta pelo e-mail | junção por e-mail | NFR2.4 |
| Vazamento por log | logs do Cloud Run | NFR2.5 |
| Segredo no código ou na imagem | configuração | NFR2.6 |
| Abuso da rota pública | `POST /auth/apple` | NFR2.7 |

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR2.1 | A assinatura do `identityToken` é conferida com a chave pública da Apple do `kid` informado. Só RS256 é aceito, e `none` e HS* são recusados antes de olhar a chave (BR1.2). | teste com token HS256 assinado com a chave pública → 401 |
| NFR2.2 | `iss` = `https://appleid.apple.com`; `aud` dentro da lista de bundle IDs configurada (`com.br.runmind.app` e `com.br.runmind.app.staging`); `exp` com no máximo 60 s de tolerância; `sub` não vazio (BR1.4). | um teste por claim |
| NFR2.3 | O `nonce` do token é comparado com o SHA-256 do `nonce` cru em tempo constante (`subtle.ConstantTimeCompare`) (BR1.5). | teste com nonce trocado → 401 |
| NFR2.4 | A junção por e-mail só acontece com `email_verified` verdadeiro, e-mail fora da retransmissão privada e conta sem outro `apple_user_id`. O `apple_user_id` nunca é trocado depois de gravado (BR2.2). | testes dos 4 casos de não junção |
| NFR2.5 | Os logs registram só o resultado e o código de erro. Nunca registram `identityToken`, `authorizationCode`, `nonce`, e-mail, nomes nem o `sub` inteiro; se for preciso correlacionar, vão os 8 primeiros caracteres do SHA-256 do `sub` (BR3.3). | teste que captura a saída do `zerolog` e procura os valores enviados |
| NFR2.6 | Os bundle IDs e o segredo de assinatura dos JWT vêm de variáveis de ambiente do Cloud Run alimentadas pelo Secret Manager, nunca do código (BR3.4). A U3 não precisa de chave privada da Apple: a revogação é da U13. | busca no diff e na imagem |
| NFR2.7 | A rota é pública, sem JWT, e o corpo é limitado a 16 KB. Pedido maior responde 413, e campo maior que 8 KB responde 400. | teste com corpo de 17 KB |
| NFR2.8 | Os tokens devolvidos seguem as mesmas regras dos outros logins: acesso de 24 h, refresh de 7 dias, mesmo segredo e mesmos claims (BR3.1). | teste que compara claims com o login Google |

## Dados pessoais (LGPD)

- **Guardado:** só o `sub` (`apple_user_id`), o e-mail verificado e os nomes, este último só ao criar a conta.
- **Descartado:** o `identityToken`, o `authorizationCode` e o `nonce`, ao fim do pedido (BR3.2).
- **Na exclusão da conta:** o `apple_user_id` sai junto com a conta (U13).
