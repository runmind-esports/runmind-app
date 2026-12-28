# Contract Design — perguntas

Contexto conferido no código (27/dez/2026):
- `runmid-api/internal/shared/http/google_callback.go`: o login do Google (fluxo sem `state`) responde uma página HTML que abre `runmind://oauth/callback?accessToken=…&refreshToken=…&userId=…&username=…` e, depois de 1,5 s, cai na web em `/auth/google/callback` com os mesmos parâmetros.
- `POST /api/v1/auth/strava` recebe `{code}`; `POST /api/v1/auth/garmin` recebe `{code, codeVerifier, redirectUri}`. Os dois devolvem `{accessToken, refreshToken, expiresIn, tokenType, user}`, e os erros vêm como `{error, code}`.
- `GET /api/v1/mana/status` (chat-agent) devolve `currentMana, maxMana, periodType, periodStart, nextResetAt, tier`. O gráfico de 7 dias vem de `GET /api/v1/mana/history?days=7`, que já existe.
- `/api/v1/auth/apple` e `/api/v1/subscriptions/verify` ainda não existem: são as duas exceções de backend (C-T1).

## Q1. [Arquitetura] Retorno do login do Google sem `state`

O backend devolve o login do Google por `runmind://oauth/callback`, sem `state` e com os tokens na URL (R-01 do Domain Design). O backend não pode mudar. Como o app deve aceitar esse retorno?

A. Aceitar só quando há um fluxo do Google pendente, aberto há menos de 5 minutos por este app; gravar os tokens na Session; descartar qualquer outro retorno; nunca levar a URL para log nem Sentry; e fechar o navegador logo depois
B. Aceitar qualquer retorno `runmind://oauth/callback` que traga tokens válidos, sem exigir fluxo pendente
C. Ignorar o `runmind://` e capturar a página de queda da web (`/auth/google/callback`) por Universal Link/App Link
X. Other (please specify)

[Answer]: A

## Q2. [Arquitetura] Formato de `POST /api/v1/auth/apple`

É o contrato mínimo da primeira exceção de backend (R-02). O app envia o que a Apple entrega no iOS.

A. Igual aos logins de Strava e Garmin: pedido `{identityToken, authorizationCode, nonce, givenName?, familyName?}`; resposta `{accessToken, refreshToken, expiresIn, tokenType, user}`; erros `{error, code}` com `INVALID_INPUT` (400), `INVALID_APPLE_TOKEN` (401) e `APPLE_UNAVAILABLE` (503)
B. Só `{identityToken}` no pedido e só os tokens na resposta, sem `user`
C. Pedido igual ao A, mas a resposta segue o formato do retorno do Google (`userId`, `username` soltos)
X. Other (please specify)

[Answer]: A

## Q3. [Arquitetura] Formato e repetição de `POST /api/v1/subscriptions/verify`

É a segunda exceção de backend (R-02). O app manda cada compra e cada restauração, e pode mandar a mesma compra mais de uma vez (rede caiu, app fechou).

A. Pedido `{platform: ios|android, kind: purchase|restore, productId, transactionId, purchaseToken?}` (Android manda `purchaseToken`); resposta `{tier, status, expiresAt, transactionId}`; a mesma `transactionId` repetida devolve 200 com o mesmo resultado, sem duplicar nada; recibo inválido dá 422 com `{error, code}` e não muda o tier
B. Igual ao A, mas a repetição da mesma `transactionId` devolve 409
C. O app manda só o recibo bruto da loja e o backend descobre o resto
X. Other (please specify)

[Answer]: A

## Q4. [Arquitetura] Notificações das lojas (renovação, cancelamento, reembolso)

O `runmid-api` também recebe as notificações da App Store e do Google Play (FR9.2). Como elas chegam?

A. Dois endpoints públicos: `POST /api/v1/subscriptions/webhook/apple` (App Store Server Notifications V2, assinatura JWS conferida) e `POST /api/v1/subscriptions/webhook/google` (Real-time Developer Notifications por push do Pub/Sub, no Google Cloud); cada notificação é processada uma vez só, pelo ID dela, e a resposta é 200 depois de registrada
B. Um único endpoint para as duas lojas, que descobre a origem pelo corpo
C. Sem notificações: o backend consulta as lojas de tempos em tempos
X. Other (please specify)

[Answer]: A

## Q5. [Arquitetura] Contratos internos do app entre a U1 e as unidades de tela

As unidades de tela usam código da U1 (Session, NetworkCore, ProviderReturns, roteador) e duas usam outras unidades (U13 usa a reautenticação da U2; U8 navega para os planos da U12). A revisão de Units Generation pediu duas coisas aqui: o que a guarda de perfil faz antes da U7 existir (R-01) e reservar a rota dos planos (R-04).

A. Escrever as interfaces Dart desses pontos: estado da Session, erros tipados do NetworkCore, registro de fluxo no ProviderReturns, tabela de rotas nomeadas com todas as rotas reservadas desde a U1 (inclusive a dos planos), interface de reautenticação e a interface "conta tem perfil", que na U1 tem uma implementação provisória que sempre diz "tem perfil" até a U7 trocar
B. Só a tabela de nomes de rotas; o resto fica para o Functional Design de cada unidade
C. Igual ao A, mas a implementação provisória de "conta tem perfil" pergunta ao `GET /api/v1/training/profile` desde a U1
X. Other (please specify)

[Answer]: A

## Q6. [Entrega] Versões e mudanças que quebram

O backend fica congelado durante a janela de rollout (C-O2), e o app já força atualização com HTTP 426.

A. Nos dois endpoints novos, só mudanças que acrescentam campos; o app ignora campo que não conhece; uma mudança que quebra ganha caminho novo (`/v2/...`), só fora da janela de rollout, e o caminho antigo fica até o 426 tirar os apps velhos
B. Versão no cabeçalho (`Accept-Version`) em vez de no caminho
C. Sem regra: o backend e o app mudam juntos, sempre com 426
X. Other (please specify)

[Answer]: A

## Q7. [Arquitetura] Tempo limite e repetição automática

Os tempos limite já estão decididos (30 s; 120 s no envio do chat). Falta dizer o que o app repete sozinho.

A. O app repete sozinho só em dois casos: uma vez depois de renovar o token (401), e o envio a `/subscriptions/verify` até 3 vezes com espera crescente, porque ele é seguro de repetir; todo o resto mostra o erro com "Tentar de novo" para o corredor decidir
B. Repetir sozinho toda chamada de leitura (GET) até 3 vezes, além dos dois casos do A
C. Nenhuma repetição automática além da renovação do token
X. Other (please specify)

[Answer]: A

## Q8. [Arquitetura] Endpoints da aba Consumo

`/api/v1/mana/status` não traz os 7 dias; o histórico vem de `/api/v1/mana/history?days=7`, que já existe no chat-agent (fecha o R-05 do Domain Design).

A. A aba Consumo usa os dois: `/mana/status` para saldo, máximo e renovação, e `/mana/history?days=7` para o gráfico; se o histórico falhar, o saldo aparece e o gráfico mostra o erro com "Tentar de novo"
B. Só `/mana/status`, sem gráfico na v1
C. Os dois, mas a aba inteira mostra erro se qualquer um falhar
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Q1: o retorno do Google por `runmind://` só é aceito com um fluxo do Google pendente, aberto pelo app há menos de 5 minutos; o resto é descartado, a URL nunca vai para log e o navegador fecha logo depois.
- Q2: `POST /api/v1/auth/apple` segue os logins de Strava e Garmin: pedido `{identityToken, authorizationCode, nonce, givenName?, familyName?}`, resposta `{accessToken, refreshToken, expiresIn, tokenType, user}`, erros `{error, code}` com 400, 401 e 503.
- Q3: `POST /api/v1/subscriptions/verify` recebe `{platform, kind, productId, transactionId, purchaseToken?}` e devolve `{tier, status, expiresAt, transactionId}`; a mesma `transactionId` repetida devolve 200 com o mesmo resultado; recibo inválido dá 422 e não muda o tier.
- Q4: dois webhooks públicos, Apple (JWS conferido) e Google (push do Pub/Sub no Google Cloud); cada notificação é processada uma vez pelo ID e recebe 200 depois de registrada.
- Q5: interfaces Dart para os pontos internos (Session, erros do NetworkCore, ProviderReturns, rotas nomeadas todas reservadas na U1, reautenticação e "conta tem perfil"); na U1, "conta tem perfil" tem um stub que sempre diz "tem perfil" até a U7 trocar.
- Q6: nos endpoints novos, só mudanças que acrescentam campos; o app ignora campo desconhecido; uma mudança que quebra ganha `/v2`, fora da janela de rollout, e o caminho antigo fica até o 426 tirar os apps velhos.
- Q7: o app repete sozinho só uma vez depois de renovar o token e o verify até 3 vezes com espera crescente; o resto mostra "Tentar de novo".
- Q8: a aba Consumo usa `/mana/status` e `/mana/history?days=7`; se o histórico falhar, só o gráfico mostra o erro.

- Looks correct
- Request changes

[Answer]: Looks correct
