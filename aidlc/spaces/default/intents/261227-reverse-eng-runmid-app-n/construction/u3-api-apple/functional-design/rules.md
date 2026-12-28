# Regras de negócio — U3 u3-api-apple

Fontes: contrato 1 de `inception/contract-design/contract-summary.md`; seção U3 de `inception/units-generation/unit-of-work.md`; FR2.4, C-T1, C-T3 e C-O2 de `inception/requirements-analysis/requirements.md`; respostas Q1–Q3 de `functional-design-questions.md`.

```yaml
rules:
  - id: BR1.1
    statement: O pedido precisa trazer identityToken, authorizationCode e nonce não vazios.
    category: validation
    applies_to: AppleSignInRequest
    trigger: POST /api/v1/auth/apple
    logic: SE faltar um dos três campos ou um deles estiver vazio ENTÃO recusa antes de qualquer chamada à Apple.
    violation: 400 INVALID_INPUT
    source: FR2.4 (contrato 1)

  - id: BR1.2
    statement: A assinatura do identityToken é conferida com a chave pública da Apple indicada pelo kid do cabeçalho.
    category: validation
    applies_to: AppleIdentityClaims
    trigger: depois de BR1.1
    logic: >
      SE o kid estiver nas chaves em memória e elas tiverem menos de 24 h ENTÃO usa essas chaves.
      SE NÃO busca de novo em https://appleid.apple.com/auth/keys, com no máximo uma busca por pedido.
      SE o kid continuar desconhecido ou a assinatura não conferir ENTÃO recusa. Só aceita o algoritmo RS256.
    violation: 401 INVALID_APPLE_TOKEN
    source: FR2.4 (contrato 1)

  - id: BR1.3
    statement: As chaves públicas da Apple fora do ar não viram recusa do corredor.
    category: policy
    applies_to: ApplePublicKeySet
    trigger: busca das chaves em BR1.2
    logic: >
      SE a busca falhar ou passar de 5 s E não houver chaves em memória que sirvam ENTÃO responde 503.
      SE houver chaves em memória com o kid pedido ENTÃO segue com elas, mesmo vencidas.
    violation: 503 APPLE_UNAVAILABLE
    source: FR2.4 (contrato 1)

  - id: BR1.4
    statement: O token precisa ser da Apple, para este app, e estar dentro da validade.
    category: validation
    applies_to: AppleIdentityClaims
    trigger: depois de BR1.2
    logic: >
      SE iss for diferente de https://appleid.apple.com, OU aud não estiver na lista de bundle IDs
      configurada (com.br.runmind.app e com.br.runmind.app.staging), OU exp já tiver passado
      (com 60 s de tolerância de relógio), OU sub estiver vazio ENTÃO recusa.
    violation: 401 INVALID_APPLE_TOKEN
    source: FR2.4 (contrato 1)

  - id: BR1.5
    statement: O nonce do token precisa ser o SHA-256 do nonce cru que o app mandou.
    category: validation
    applies_to: AppleIdentityClaims
    trigger: depois de BR1.4
    logic: SE o claim nonce for diferente do SHA-256 em hexadecimal do nonce do pedido (comparação em tempo constante) ENTÃO recusa.
    violation: 401 INVALID_APPLE_TOKEN
    source: FR2.4 (contrato 1)

  - id: BR2.1
    statement: Um sub da Apple já ligado a uma conta sempre entra nessa conta.
    category: policy
    applies_to: User.apple_user_id
    trigger: token conferido (BR1.1–BR1.5)
    logic: SE existe User com apple_user_id = sub ENTÃO usa essa conta e ignora e-mail e nomes do pedido.
    violation: —
    source: Q1 (A)

  - id: BR2.2
    statement: Um sub novo com e-mail verificado e não privado junta na conta que já tem esse e-mail.
    category: policy
    applies_to: User
    trigger: BR2.1 não achou conta
    logic: >
      SE email_verified for verdadeiro, E is_private_email não for verdadeiro, E o e-mail não terminar
      em @privaterelay.appleid.com, E existir User com esse e-mail (sem diferença de maiúsculas)
      ENTÃO grava apple_user_id = sub nessa conta e entra nela.
      SE essa conta já tiver outro apple_user_id ENTÃO não junta e segue para BR2.3.
    violation: —
    source: Q2 (A)

  - id: BR2.3
    statement: Sem conta achada, cria uma conta nova ligada ao sub.
    category: policy
    applies_to: User
    trigger: BR2.1 e BR2.2 não acharam conta
    logic: >
      ENTÃO cria User com apple_user_id = sub, username = apple_ + 8 primeiros caracteres
      alfanuméricos do sub (com sufixo numérico se já existir), email = e-mail do token só se
      verificado, first_name = givenName e last_name = familyName quando vierem.
    violation: —
    source: Q1 (A), Q2 (A); padrão do login Garmin
  - id: BR2.4
    statement: Dois pedidos ao mesmo tempo com o mesmo sub novo geram uma conta só.
    category: constraint
    applies_to: User.apple_user_id
    trigger: BR2.2 ou BR2.3
    logic: >
      apple_user_id é único no banco. SE a gravação falhar por esse sub já existir ENTÃO relê a
      conta pelo sub e entra nela (volta a BR2.1).
    violation: —
    source: Q1 (A)

  - id: BR3.1
    statement: A resposta de sucesso é a mesma dos outros logins.
    category: policy
    applies_to: AuthResponse
    trigger: conta resolvida (BR2.1–BR2.4)
    logic: ENTÃO gera access token de 24 h e refresh token de 7 dias com o mesmo gerador dos logins de Strava e Garmin e responde 200 com {accessToken, refreshToken, expiresIn 86400, tokenType Bearer, user}.
    violation: 500 se a geração falhar
    source: FR2.4 (contrato 1)

  - id: BR3.2
    statement: Nada da Apple além do sub é guardado.
    category: constraint
    applies_to: AppleSignInRequest, AppleIdentityClaims
    trigger: todo pedido
    logic: identityToken, authorizationCode e nonce não vão para o banco. A revogação na exclusão da conta usa o authorizationCode de um login novo, feito na reautenticação da U13.
    violation: —
    source: Q3 (A)

  - id: BR3.3
    statement: Os logs não levam o token nem dados pessoais.
    category: constraint
    applies_to: logs do runmid-api
    trigger: todo pedido
    logic: Os logs registram só o resultado, o código de erro e o id interno da conta; nunca identityToken, authorizationCode, nonce, e-mail, nomes ou o sub inteiro.
    violation: —
    source: NFR2.2

  - id: BR3.4
    statement: A rota é pública e configurada fora do código.
    category: authorization
    applies_to: POST /api/v1/auth/apple
    trigger: configuração do serviço
    logic: >
      A rota não pede JWT, como /auth/strava e /auth/garmin. A lista de bundle IDs aceitos vem de
      configuração. Credenciais da Apple, se um dia forem usadas, ficam no Secret Manager do Google
      Cloud, nunca no código.
    violation: —
    source: C-T3, contrato 1
```

## Resumo das regras

| ID | Regra | Falha |
|---|---|---|
| BR1.1 | Pedido com identityToken, authorizationCode e nonce | 400 INVALID_INPUT |
| BR1.2 | Assinatura conferida com a chave da Apple (RS256, kid) | 401 INVALID_APPLE_TOKEN |
| BR1.3 | Chaves da Apple fora do ar e nenhuma em memória | 503 APPLE_UNAVAILABLE |
| BR1.4 | iss da Apple, aud do app, dentro da validade, sub presente | 401 INVALID_APPLE_TOKEN |
| BR1.5 | nonce do token = SHA-256 do nonce cru | 401 INVALID_APPLE_TOKEN |
| BR2.1 | sub conhecido entra na conta dele | — |
| BR2.2 | sub novo com e-mail verificado e não privado junta na conta desse e-mail | — |
| BR2.3 | senão, cria conta nova `apple_…` | — |
| BR2.4 | pedidos simultâneos com o mesmo sub geram uma conta só | — |
| BR3.1 | resposta igual à dos outros logins (24 h / 7 dias) | 500 |
| BR3.2 | só o sub é guardado | — |
| BR3.3 | nada de token nem dado pessoal nos logs | — |
| BR3.4 | rota pública; bundle IDs por configuração; segredos no Secret Manager | — |
