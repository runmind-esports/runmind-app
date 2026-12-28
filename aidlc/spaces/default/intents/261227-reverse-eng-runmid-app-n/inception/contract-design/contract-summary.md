# Resumo de contratos — app RunMind em Flutter

Fontes:
- `inception/units-generation/unit-of-work.md` (unit-of-work): as 14 unidades e o que cada uma entrega;
- `inception/units-generation/unit-of-work-dependency.md` (unit-of-work-dependency): as arestas e a tabela de pontos de integração, que dão a lista de fronteiras abaixo;
- `inception/domain-design/components.md` (components): as entidades `PendingProviderFlow`, `SessionTokens`, `PurchaseVerification`, `UserTier` e `RunPointsBalance`, que dão a forma dos dados;
- `inception/requirements-analysis/requirements.md` (requirements): FR2, FR8.5, FR9, NFR2, NFR4 e as restrições C-T1, C-T3 e C-O2;
- as respostas Q1–Q8 de `contract-design-questions.md`;
- o código atual do `runmid-api` e do `runmid-chat-agent`, conferido em 27/dez/2026.

Um contrato aqui é um acordo numa fronteira: o que passa, em que formato, por qual mecanismo e o que acontece na falha. O backend só muda nas duas exceções de C-T1 (contratos 1 a 3). Os demais endpoints do backend já existem e o app se adapta a eles; a seção "Endpoints existentes" registra o formato que o app usa.

## Tabela de contratos

| # | Provider Unit | Consumer | Mechanism | Owner |
|---|---|---|---|---|
| 1 | U3 u3-api-apple | U2 u2-login | REST síncrono, `POST /api/v1/auth/apple` | U3 |
| 2 | U4 u4-api-compras | U12 u12-assinatura-consumo | REST síncrono, `POST /api/v1/subscriptions/verify` e `GET /api/v1/subscriptions/user/me/tier` | U4 |
| 3 | U4 u4-api-compras | External: App Store e Google Play | Webhooks REST, `POST /api/v1/subscriptions/webhook/apple` e `/webhook/google` | U4 |
| 4 | U5 u5-web-associacao | U2 u2-login, U6 u6-integracoes | Arquivos de associação de domínio (AASA e `assetlinks.json`) | U5 |
| 5 | `runmid-api` (existente, congelado) | U1 u1-esqueleto | Deep link `runmind://oauth/callback` | U1 (lado do app) |
| 6 | U1 u1-esqueleto | U2, U6–U13 | Interfaces Dart dentro do app | U1 |
| 7 | U2 u2-login | U13 u13-conta-whatsapp | Interface Dart de reautenticação | U2 |
| 8 | U6 u6-integracoes | U7, U8, U11 | Interface Dart do estado das integrações | U6 |
| 9 | U12 u12-assinatura-consumo | U8 u8-chat | Rota nomeada `plans` | U1 (tabela de rotas) |
| 10 | U7 u7-onboarding | U1 u1-esqueleto (guarda de rotas) | Interface Dart "conta tem perfil" | U1 (interface), U7 (implementação) |

## Contrato 1 — `POST /api/v1/auth/apple` (U3 → U2)

Primeira exceção de backend (FR2.4, C-T1). Segue o formato dos logins de Strava e Garmin que já existem [Q2]. As credenciais da Apple (Team ID, Key ID e chave) ficam no Secret Manager do Google Cloud, nunca no código (C-T3).

```yaml
openapi: 3.0.3
info:
  title: runmid-api — Sign in with Apple
  version: 1.0.0
paths:
  /api/v1/auth/apple:
    post:
      summary: Troca o identityToken da Apple pelos tokens do RunMind
      security: []            # rota pública, como /auth/strava e /auth/garmin
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [identityToken, authorizationCode, nonce]
              properties:
                identityToken: {type: string, description: JWT da Apple}
                authorizationCode: {type: string}
                nonce: {type: string, description: valor cru; o hash SHA-256 dele foi enviado à Apple}
                givenName: {type: string, nullable: true, description: só vem no primeiro login}
                familyName: {type: string, nullable: true}
      responses:
        '200':
          description: Conta achada ou criada
          content:
            application/json:
              schema: {$ref: '#/components/schemas/AuthResponse'}
        '400': {description: INVALID_INPUT, content: {application/json: {schema: {$ref: '#/components/schemas/ErrorResponse'}}}}
        '401': {description: INVALID_APPLE_TOKEN (assinatura, audiência, validade ou nonce não conferem), content: {application/json: {schema: {$ref: '#/components/schemas/ErrorResponse'}}}}
        '503': {description: APPLE_UNAVAILABLE (chaves públicas da Apple fora do ar), content: {application/json: {schema: {$ref: '#/components/schemas/ErrorResponse'}}}}
components:
  schemas:
    AuthResponse:
      type: object
      required: [accessToken, refreshToken, expiresIn, tokenType, user]
      properties:
        accessToken: {type: string}
        refreshToken: {type: string}
        expiresIn: {type: integer, format: int64}
        tokenType: {type: string, example: Bearer}
        user:
          type: object
          required: [id, username]
          properties:
            id: {type: string}
            username: {type: string}
            firstName: {type: string}
            lastName: {type: string}
            fullName: {type: string}
    ErrorResponse:
      type: object
      required: [error]
      properties:
        error: {type: string}
        code: {type: string, enum: [INVALID_INPUT, INVALID_APPLE_TOKEN, APPLE_UNAVAILABLE]}
```

**Lado do app (U2):**
- gera o `nonce` na hora e manda o hash à Apple;
- em 401, mostra a tela L6;
- em 503 ou tempo esgotado (30 s), mostra L6 com "Tentar de novo";
- não repete sozinho [Q7].

## Contrato 2 — `POST /api/v1/subscriptions/verify` e tier (U4 → U12)

Segunda exceção de backend (FR9.2, FR9.3). A mesma compra pode chegar mais de uma vez, e cada `transactionId` é tratada uma vez só [Q3]. O app não guarda direito de acesso; o tier vem sempre do servidor (`UserTier` em components).

```yaml
openapi: 3.0.3
info:
  title: runmid-api — validação de compras nativas
  version: 1.0.0
paths:
  /api/v1/subscriptions/verify:
    post:
      summary: Valida uma compra ou restauração junto à loja e atualiza o tier
      security: [{bearerAuth: []}]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [platform, kind, productId, transactionId]
              properties:
                platform: {type: string, enum: [ios, android]}
                kind: {type: string, enum: [purchase, restore]}
                productId: {type: string, description: os mesmos product IDs de hoje}
                transactionId: {type: string, description: iOS transactionId do StoreKit 2; Android orderId}
                purchaseToken: {type: string, description: obrigatório quando platform = android}
      responses:
        '200':
          description: Compra válida. A mesma transactionId repetida devolve o mesmo resultado, sem duplicar nada.
          content:
            application/json:
              schema: {$ref: '#/components/schemas/VerifyResponse'}
        '400': {description: INVALID_INPUT, content: {application/json: {schema: {$ref: '#/components/schemas/ErrorResponse'}}}}
        '401': {description: sessão inválida (o NetworkCore renova e repete uma vez)}
        '422': {description: INVALID_RECEIPT ou PRODUCT_UNKNOWN; o tier não muda, content: {application/json: {schema: {$ref: '#/components/schemas/ErrorResponse'}}}}
        '503': {description: STORE_UNAVAILABLE; o app pode repetir, content: {application/json: {schema: {$ref: '#/components/schemas/ErrorResponse'}}}}
  /api/v1/subscriptions/user/me/tier:
    get:
      summary: Já existe; o app lê o tier só daqui
      security: [{bearerAuth: []}]
      responses:
        '200':
          description: Formato atual de domain.TierFromSubscription, sem mudança
components:
  securitySchemes:
    bearerAuth: {type: http, scheme: bearer, bearerFormat: JWT}
  schemas:
    VerifyResponse:
      type: object
      required: [transactionId, tier, status]
      properties:
        transactionId: {type: string}
        tier: {type: string, description: mesmo vocabulário de /user/me/tier}
        status: {type: string, enum: [active, expired, revoked, pending]}
        expiresAt: {type: string, format: date-time, nullable: true}
    ErrorResponse:
      type: object
      required: [error]
      properties:
        error: {type: string}
        code: {type: string, enum: [INVALID_INPUT, INVALID_RECEIPT, PRODUCT_UNKNOWN, STORE_UNAVAILABLE]}
```

**Regras do lado do app (U12):**
- **Fila de compras:** a compra só é concluída na loja (`completePurchase`) depois de um 200. Assim, uma compra sem resposta volta na próxima abertura e é enviada de novo.
- **Repetição automática:** até 3 tentativas com espera crescente (1 s, 2 s, 4 s), só em 503, tempo esgotado ou sem conexão. Em 422 não repete: mostra o motivo, com "Tentar de novo" [Q7].
- **Restaurar compras:** cada transação restaurada vai com `kind: restore`. O resultado é sucesso, "nenhuma assinatura" (nenhum 200 com `status: active`) ou falha (FR9.4).

## Contrato 3 — notificações das lojas (lojas → U4)

Renovação, cancelamento, reembolso e expiração chegam por dois endpoints públicos [Q4]. O Pub/Sub é do Google Cloud (C-T3).

```yaml
openapi: 3.0.3
info:
  title: runmid-api — notificações das lojas
  version: 1.0.0
paths:
  /api/v1/subscriptions/webhook/apple:
    post:
      summary: App Store Server Notifications V2
      security: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [signedPayload]
              properties:
                signedPayload: {type: string, description: JWS assinado pela Apple; a cadeia de certificados é conferida antes de ler}
      responses:
        '200': {description: notificação registrada (ou já registrada antes, pelo notificationUUID)}
        '400': {description: assinatura inválida; nada muda}
  /api/v1/subscriptions/webhook/google:
    post:
      summary: Real-time Developer Notifications por push do Pub/Sub
      security: []
      description: O token OIDC do push do Pub/Sub é conferido (audiência e conta de serviço).
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [message, subscription]
              properties:
                message:
                  type: object
                  required: [data, messageId]
                  properties:
                    data: {type: string, description: base64 da DeveloperNotification}
                    messageId: {type: string}
                subscription: {type: string}
      responses:
        '200': {description: notificação registrada (ou já registrada antes, pelo messageId)}
        '401': {description: token do Pub/Sub inválido}
```

**Regras:**
- **Uma vez só:** cada notificação é processada uma vez, pelo `notificationUUID` (Apple) ou pelo `messageId` (Google). Uma notificação repetida devolve 200 sem efeito.
- **Consulta à loja:** antes de mudar o tier, o backend consulta a loja (App Store Server API ou Google Play Developer API). A notificação só diz que algo mudou.
- **Falha de processamento:** devolve 5xx, e a loja reenvia.

## Contrato 4 — arquivos de associação de domínio (U5 → U2, U6)

Liberam o retorno de Strava e Garmin por Universal Link e App Link nos mesmos caminhos da web (FR8.5, ADR-003).

```yaml
shared-schema: associacao-de-dominio
hosts:
  prod: runmind.com.br
  staging: staging.runmind.com.br
files:
  - path: /.well-known/apple-app-site-association
    content_type: application/json   # sem redirecionamento, servido por HTTPS
    body:
      applinks:
        details:
          - appIDs: ["<TEAM_ID>.com.br.runmind.app"]          # staging: <TEAM_ID>.com.br.runmind.app.staging
            components:
              - {"/": "/auth/strava/callback*"}
              - {"/": "/auth/garmin/callback*"}
  - path: /.well-known/assetlinks.json
    content_type: application/json
    body:
      - relation: ["delegate_permission/common.handle_all_urls"]
        target:
          namespace: android_app
          package_name: com.br.runmind.app                    # staging: com.br.runmind.app.staging
          sha256_cert_fingerprints: ["<SHA256 da chave de assinatura do Play>"]
app_side:
  ios: Associated Domains "applinks:runmind.com.br" (staging no sabor staging)
  android: intent-filter autoVerify=true para https://runmind.com.br/auth/strava/callback e /auth/garmin/callback
query_params_entregues: [code, state, scope, error]
```

Sem o app instalado, as páginas de callback da web continuam funcionando como hoje.

## Contrato 5 — retorno do login do Google por `runmind://` (backend existente → U1)

O `runmid-api` (`google_callback.go`) responde uma página que abre `runmind://oauth/callback?accessToken=…&refreshToken=…&userId=…&username=…` e, depois de 1,5 s, cai na web. Não há `state`, e o backend não muda. Este contrato fecha o R-01 do Domain Design [Q1].

```yaml
shared-schema: retorno-google
uri: runmind://oauth/callback
query:
  accessToken: {type: string, required: true}
  refreshToken: {type: string, required: true}
  userId: {type: string, required: true}
  username: {type: string, required: true}
aceitacao:
  - existe um PendingProviderFlow com provider=google e purpose=login, aberto por este app
  - o fluxo tem menos de 5 minutos (expiresAt = startedAt + 5 min)
  - accessToken é um JWT legível com exp no futuro
efeito_quando_aceito:
  - grava os tokens na Session (Keychain/Keystore) e encerra o fluxo pendente
  - fecha o navegador do sistema (custom tab ou ASWebAuthenticationSession)
efeito_quando_recusado:
  - descarta o link sem gravar nada; se o fluxo pendente expira, o Login mostra L6
proibido:
  - levar a URL ou qualquer parâmetro para log, Sentry ou analytics (NFR2)
```

O "Sem `state`" continua como risco aceito: outro app que registre `runmind://` no aparelho pode receber os tokens. O limite de 5 minutos e o fluxo pendente reduzem o risco, mas não o eliminam. A correção definitiva (mandar `state` no login do Google) depende de mudar o backend, o que não é permitido hoje (C-T1).

## Contratos 6 a 10 — interfaces dentro do app

O U1 cria estas interfaces, e as unidades de tela programam contra elas [Q5]. Os nomes seguem as entidades de components.

```yaml
shared-schema: interfaces-internas-do-app
package: runmind-app-flutter/lib/core
interfaces:
  SessionState:                # dono: U1 (Session)
    estados: [unauthenticated, authenticated(UserProfile), ended(reason: expired|signedOut|deleted)]
    metodos: [current(), changes() -> Stream, save(SessionTokens), signOut()]
  ApiError:                    # dono: U1 (NetworkCore); toda chamada devolve Result<T, ApiError>
    variantes: [noConnection, timeout, server(status), rateLimited(retryAfter?), reauthRequired, upgradeRequired(minVersion), unauthorized, invalid(code, message)]
  ProviderReturns:             # dono: U1
    metodos:
      - register(provider: google|strava|garmin, purpose: login|connect, state?, pkceVerifier?) -> PendingProviderFlow
      - await(flow) -> Future<ProviderReturn>   # termina com sucesso, cancelado ou expirado (5 min)
  AppRoutes:                   # dono: U1; todas reservadas desde a U1, cada unidade preenche a sua
    rotas: [login, onboarding, chat, chatConversation, plan, training, trainingActivity, events, settings, settingsIntegrations, plans, consumption, account, accountDeleted, forceUpdate]
    regra: uma unidade navega pelo nome da rota, nunca importando a tela de outra unidade
  ProfileGate:                 # contrato 10; interface no U1, implementação na U7
    metodo: hasTrainingProfile() -> Future<bool>
    u1_provisorio: sempre true (a guarda leva ao chat) até a U7 registrar a implementação real
  Reauthenticator:             # contrato 7; dono: U2
    metodo: reauthenticate() -> Future<bool>   # false quando o corredor cancela; a ação não acontece
    uso: U13 chama em ApiError.reauthRequired e, com true, refaz a ação uma vez
  IntegrationStatus:           # contrato 8; dono: U6
    metodos: [isConnected(provider), anyConnected(), changes() -> Stream]
    uso: U7 (passo Conectar apps), U8 (alerta W13), U11 ("Conecte seu Strava")
```

O contrato 9 é a rota `plans` da tabela acima. O cartão C8 da U8 navega para ela, e a U12 registra a tela. Isso resolve o R-04 de Units Generation. O `ProfileGate` provisório resolve o R-01: antes da U7, a guarda deixa entrar no chat.

## Endpoints existentes que o app usa (sem mudança no backend)

| Endpoint | Serviço | Unidade | Formato que o app usa |
|---|---|---|---|
| `GET /api/v1/auth/google` | runmid-api | U1 | devolve a URL de autorização; o retorno é o contrato 5 |
| `POST /api/v1/auth/strava` | runmid-api | U2 | pedido `{code}`; resposta `AuthResponse` (+ `athlete`) |
| `POST /api/v1/auth/garmin` | runmid-api | U2 | pedido `{code, codeVerifier, redirectUri}`; resposta `AuthResponse`. O backend já aceita PKCE com `redirectUri` vindo do cliente (fecha a dúvida do Domain Design) |
| `POST /api/auth/refresh` | cara-cracha | U1 | uma chamada por vez (10 × 401 → 1 refresh, NFR4) |
| `GET /api/v1/mana/status` | chat-agent | U12 | `currentMana, maxMana, periodType, periodStart, nextResetAt, tier`; vira `RunPointsBalance` (current, max, resetAt) |
| `GET /api/v1/mana/history?days=7` | chat-agent | U12 | gráfico de 7 dias. Se falhar, o saldo aparece e só o gráfico mostra erro [Q8]. Fecha o R-05 do Domain Design |

Os demais endpoints (chat, eventos, grupo, triagem, Strava, WhatsApp, exclusão de conta) ficam como estão. O formato de cada um é conferido no Functional Design da unidade que o usa.

## Erros, tempos limite e repetição

- **Tempos limite:** 30 s em todas as chamadas e 120 s no envio de mensagem do chat (components, NetworkCore).
- **401 comum:** a Session renova uma vez, e o NetworkCore repete a chamada uma vez. Se a renovação falha, a sessão encerra.
- **401 com `REAUTH_REQUIRED`:** o NetworkCore não repete. Devolve `ApiError.reauthRequired`, e quem chamou usa o `Reauthenticator`.
- **426:** devolve `ApiError.upgradeRequired`, e o AppShell mostra M1.
- **Repetição automática:** só o verify, até 3 vezes [Q7]. Todo outro erro aparece com mensagem e "Tentar de novo" (NFR4).

## Regras de dono e de mudança

- **Dono de cada contrato:** quem implementa o lado que serve. É a U3 no contrato 1, a U4 nos 2 e 3, a U5 no 4, a U1 nos 5, 6 e 10 (interface), a U2 no 7 e a U6 no 8.
- **Mudanças que acrescentam:** nos contratos 1 a 3, só se acrescentam campos. O app ignora campo que não conhece, e o JSON do Dart é lido sem falhar em chave extra [Q6].
- **Mudanças que quebram:** ganham um caminho novo (`/api/v2/...`) e só sobem fora da janela de rollout (C-O2). O caminho antigo fica no ar até o 426 tirar de uso os apps que o chamam.
- **Contratos do backend existente:** o app se adapta a eles; não se pede mudança (C-T1).
- **Interfaces internas (6 a 10):** mudam com o código do app, no mesmo commit, com os testes das unidades que as usam.

## Open questions

| Contract | Question | Blocks |
|---|---|---|
| 4 | Team ID da Apple e SHA-256 da chave de assinatura do Play (prod e staging), para os arquivos de associação | U5 |
| 4 | O Garmin aceita `https://runmind.com.br/auth/garmin/callback` como `redirect_uri` registrado para o app? O backend aceita PKCE, mas o registro é no portal do Garmin | U2, U6 |
| 2 | Lista dos product IDs de hoje por plataforma e o tier de cada um | U4, U12 |
| 2, 3 | Conta de serviço e permissões da Google Play Developer API, e o tópico do Pub/Sub, no projeto do Google Cloud | U4 |
| 10 | Como a U7 sabe que a conta tem perfil: 404 de `GET /api/v1/training/profile` ou um campo da resposta | U7 |
| 4 | O client ID do Strava de produção diverge entre `cloudbuild.yaml` (263776) e `scripts/deploy.sh` (165299); o app precisa do certo | U2, U6 |
