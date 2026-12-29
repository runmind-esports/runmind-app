# Plano de geração de código — U6 u6-integracoes

## Summary

- Builds: a aba Integrações das Configurações do app Flutter: cartões Strava e Garmin (nas duas plataformas) com status, Conectar pelo navegador do sistema reaproveitando as URLs, o `state` e o PKCE do login da U2 (fluxo `connect` no `ProviderReturns`), Desconectar só com confirmação, "Tentar de novo" da última ação, retorno com o app fechado, e o `IntegrationStatus` do contrato 8 para U7, U8 e U11; sem Saúde, Google Health nem HealthKit (ADR-007); em camadas `data/` / `domain/` / `presentation/`
- Touches: `../runmind-app-flutter` — cria `lib/features/integrations/`, `lib/core/integrations/integration_status.dart` e `test/features/integrations/`; ajusta `lib/core/provider_returns/provider_returns.dart` e `lib/core/storage/secure_store.dart` (um fluxo pendente por provedor, retornos órfãos por propósito), `lib/core/observability/error_reporter.dart` (`integration_failed`), `lib/app/route_screens.dart` (aba Integrações), `lib/app/app_shell.dart` (liga o `ConnectReturnHandler` com a sessão), `lib/core/l10n/arb/app_{pt,en}.arb`, e, no login, só `lib/features/login/presentation/{login_controller,reauthenticator_impl}.dart` (órfãos `login` e `cancel` do provedor) e os testes que olham a chave antiga do fluxo pendente
- Tests: cerca de 89 testes novos — 71 de unidade da lógica (escritos antes, falhando primeiro), 13 de widget das telas (depois) e 5 de integração com servidores e links simulados; mais os testes atuais do `ProviderReturns`, do `SecureStore` e do login que passam a usar a chave por provedor

Fontes: `functional-design/functional-spec.md` (endpoints conferidos, Fluxos 1 a 4, máquina de estados, casos de borda) e `frontend-components.md` (hierarquia, componentes, chaves de teste, acessibilidade); `nfr-requirements/` (performance, security, tech-stack-decisions); `nfr-design/` (logical-components, performance-design, security-design); `infrastructure-design/` (infrastructure-specification, monitoring-design, cicd-pipeline); `inception/contract-design/contract-summary.md` (contratos 4, 5, 6 e 8; "Erros, tempos limite e repetição"; "Regras de dono e de mudança"); `inception/units-generation/unit-of-work.md` e `unit-of-work-story-map.md` (U6: US8.1, AC8.1.1, AC8.1.4, AC8.1.5); `inception/requirements-analysis/requirements.md` (FR8.1, FR8.3, FR8.4, NFR3).

Código conferido em 28/dez/2026, só leitura (`runmind-app-flutter`, com U2, U10 e U12 ainda sem commit):
- `lib/core/provider_returns/provider_returns.dart`: um só `_flow`/`_expiry`/`_completer`; `register(provider, purpose, ...)` encerra qualquer fluxo anterior; `_handleHttps` só aceita fluxo `login` (linha 364); `orphanReturns` entrega o órfão guardado ao primeiro ouvinte, qualquer que seja o propósito; `cancel()` sem provedor; `pendingFlow` único.
- `lib/core/storage/secure_store.dart`: uma chave `runmind_pending_provider_flow` (`pendingFlowKey`), `readPendingFlow`/`writePendingFlow`/`deletePendingFlow`.
- `lib/features/login/presentation/login_controller.dart`: `_continueOrphan` não filtra o propósito (hoje só existe `login`); `login_controller.dart` e `reauthenticator_impl.dart` chamam `providerReturns.cancel()`.
- `lib/features/login/domain/{oauth_urls,oauth_secrets}.dart` e `login_providers.dart`: `stravaAuthorizeUrl`, `garminAuthorizeUrl`, `garminRedirectUri`, `newState`, `newVerifier`, `challengeFor`; providers `oauthUrlsProvider` e `oauthSecretsProvider`.
- `lib/core/observability/error_reporter.dart`: `reportFailure(code, tags)` com allowlist `failure.*` (já tem `failure.provider`).
- `lib/app/route_screens.dart`: `settingsContent` só tem `plans` e `consumption`; a aba `settingsIntegrations` abre "Em breve".
- `lib/core/design_system/confirm_dialog.dart` (`ConfirmDialog`) e `loading_skeleton.dart`.
- Não há pasta `assets/` no app.

Repositório de destino: `/Users/douglas.mesquita/Documents/runmid/runmind-app-flutter`, em `main`, push direto (`team.md`). Commits no formato `tipo(u6-NN): descrição (IDs)`, só com `git add` de caminhos explícitos (as U2, U10 e U12 estão no repo sem commit; nenhum `git add -A`). **Nenhuma mudança no backend** (C-T1): o app usa `GET /api/v1/{strava,garmin}/status`, `POST /api/v1/{strava,garmin}/token` e `DELETE /api/v1/{strava,garmin}/disconnect` como estão. **iOS e Android de plataforma:** nenhuma etapa toca `ios/` nem `android/`; os callbacks `https://<WEB_ORIGIN>/auth/{strava,garmin}/callback` da U2 servem login e conexão (infrastructure-specification "Links"). As mudanças não commitadas do usuário em `ios/` ficam como estão. **Saúde:** nenhum código, pacote ou permissão de Saúde, Health Connect, Google Health ou HealthKit (ADR-007, NFR3.1); a retirada do entitlement HealthKit é da U14.

## Estrutura da feature

`project.md`: toda feature do app em `data/` / `domain/` / `presentation/`, com interface de repository e usecases. Testes espelhados em `test/features/integrations/`.

```
lib/core/integrations/
  integration_status.dart            # contrato 8: interface IntegrationStatus (isConnected, anyConnected, changes)
lib/features/integrations/
  integrations_providers.dart        # providers Riverpod da feature, inclusive integrationStatusProvider (keepAlive)
  data/
    integration_status_dto.dart      # IntegrationStatusDto { bool connected } (json_serializable)
    integrations_api.dart            # 6 chamadas sobre o ApiClient do runmid-api
    integrations_repository_impl.dart
  domain/
    integration_action.dart          # IntegrationAction { status, connect, disconnect }
    integration_error_class.dart     # IntegrationErrorClass (variante de ApiError | cancelled | expired | rejected | statusMismatch)
    integrations_repository.dart     # interface
    connect_outcome.dart             # sealed: ConnectSucceeded | ConnectFailed(errorClass)
    session_integration_status.dart  # implementação do contrato 8, só em memória, por sessão
    usecases/
      connect_integration.dart       # monta a URL (U2), registra fluxo connect, abre, espera o retorno, troca
      exchange_connect_code.dart     # troca do code (usado pela conexão e pelo retorno órfão)
      disconnect_integration.dart
  presentation/
    integration_card_state.dart      # freezed: loading | connected | disconnected | busy(action) | failed(lastAction, errorClass)
    integration_controller.dart      # família por provedor
    connect_return_handler.dart      # keepAlive por sessão; órfãos connect
    integrations_tab.dart            # rota settingsIntegrations
    widgets/integration_card.dart
```

O `ProviderKind` do core (`strava`, `garmin`) é o tipo do provedor; a aba usa a lista fixa `[ProviderKind.strava, ProviderKind.garmin]`. A interface do contrato 8 fica em `lib/core/integrations/`, ao lado de `ProfileGate` e `Reauthenticator`, para que U7, U8 e U11 programem contra ela; a implementação e o provider ficam na feature.

## Elementos de dados

| Elemento | Onde | Quem pede |
|---|---|---|
| `IntegrationStatusDto.connected` (único campo; `athleteId`, `garminUserId`, `expiresAt`, `isExpired` não existem no modelo) | `data/integration_status_dto.dart` | security-design NFR2.4; functional-spec "Endpoints usados" |
| Corpos `StravaConnectDto {code}` e `GarminConnectDto {code, codeVerifier, redirectUri}` | `data/integrations_api.dart` | functional-spec "Endpoints usados"; security-design NFR2.4 |
| Chaves `runmind_pending_flow_google`, `runmind_pending_flow_strava`, `runmind_pending_flow_garmin` no armazenamento seguro, com migração e remoção da chave antiga `runmind_pending_provider_flow` | `lib/core/storage/secure_store.dart` | performance-design NFR4.4 ("uma chave por provedor", "Migração da chave"); infrastructure-specification "Armazenamento" |
| Mapa em memória `Map<ProviderKind, bool?>`, busca em curso e número da sessão da busca | `domain/session_integration_status.dart` | performance-design NFR9.2; security-design NFR2.5 |
| `IntegrationCardState` com `lastAction` e `errorClass` | `presentation/integration_card_state.dart` | frontend-components; performance-design NFR4.1/NFR4.2 |
| Tags `failure.action` e `failure.class` (com `failure.provider`, que já existe) | `lib/core/observability/error_reporter.dart` | security-design NFR8.1 |

Nada fica em `shared_preferences`. Nenhum elemento novo além dos pedidos acima.

## Etapas

### Prontidão

- [x] **Etapa 1 — Prontidão dos testes.** No `runmind-app-flutter`, rodar `make codegen` e o comando de prontidão de `unit-test-instructions.md` (`flutter test test/core/runner_ready_test.dart`); depois o comando da U6 antes de qualquer mudança, para registrar a linha de base dos testes do `ProviderReturns`, do `SecureStore`, do `ErrorReporter` e do login (brownfield, test baseline). Nenhum pacote novo (logical-components "Qualidade"): `fake_async`, `mocktail`, `http_mock_adapter`, `freezed`, `json_serializable` e `riverpod_generator` já estão.

### Fatia mínima de ponta a ponta — conectar Strava (walking skeleton da capacidade)

- [x] **Etapa 2 — Tocar em "Conectar" no cartão Strava, voltar pelo link `https` e ver "Conectado"** (`project.md` e `team.md`: walking skeleton em cada capacidade do app; AC8.1.1). A menor fatia que liga a aba → `IntegrationController(strava)` → `ConnectIntegration` → `ProviderReturns.register(strava, connect)` → `open` (navegador do sistema) → retorno `https://<WEB_ORIGIN>/auth/strava/callback` → `POST /api/v1/strava/token` → `GET /api/v1/strava/status` → "Conectado". Primeiro o teste de integração falhando (`test/integration/u6_integrations_test.dart`, "conectar Strava de ponta a ponta", com o `AppHarness`, o `FakeWebAuth`/`FakeAppLinks` e o servidor simulado), depois o mínimo para passar em cada camada: o `_handleHttps` aceita fluxo `connect`, o `IntegrationsApi` com status e token do Strava, o controlador com `loading → disconnected → busy(connect) → connected`, o cartão só com nome, estado em texto e botão, e a entrada `AppRoute.settingsIntegrations` em `settingsContent` (`lib/app/route_screens.dart`). Commit `feat(u6-02): connect Strava end to end (AC8.1.1)`. As etapas seguintes completam cada parte com o teste escrito antes.

### Lógica das integrações, com teste escrito antes (falha primeiro, passa depois)

Cada etapa: commit `test(u6-NN): add failing tests ... (RED)` com os testes falhando, depois `feat(u6-NN): ... (GREEN)`.

- [x] **Etapa 3 — `SecureStore` com uma chave por provedor** (`lib/core/storage/secure_store.dart`; performance-design NFR4.4; infrastructure-specification "Armazenamento"). `pendingFlowKeyFor(ProviderKind)` → `runmind_pending_flow_<provider>`; `readPendingFlow(provider)`, `writePendingFlow(flow)` (na chave de `flow.provider`), `deletePendingFlow(provider)`, `readAllPendingFlows()`; `readLegacyPendingFlow()`/`deleteLegacyPendingFlow()` para a chave antiga; a limpeza geral (`clear`, linha 79) apaga as três e a antiga. Testes antes (5), em `test/core/storage/secure_store_pending_flows_test.dart`: grava na chave do provedor; um provedor não apaga o outro; `readAllPendingFlows` devolve os dois; valor corrompido numa chave é apagado sem afetar a outra; `clear` apaga as três e a antiga. O `test/core/storage/storage_test.dart` passa a usar as funções por provedor.
- [x] **Etapa 4 — `ProviderReturns` com um fluxo por provedor** (`lib/core/provider_returns/provider_returns.dart`; performance-design NFR4.4 e NFR4.5; security-design NFR2.2; logical-components "Isolamento"). `Map<ProviderKind, _Slot>` com fluxo, temporizador e `Completer`; `register(p, purpose)` encerra só o fluxo anterior do mesmo provedor; `cancel({ProviderKind? provider})` (sem provedor, cancela todos, que é o comportamento de hoje para o login); `pendingFlowFor(p)` no lugar de `pendingFlow`; `init()` restaura cada chave e migra a chave antiga para a do provedor, apagando a antiga; `_handleHttps` aceita `login` e `connect` e continua exigindo host, caminho, fluxo do mesmo provedor, 5 min, `error`, `state` em tempo constante e `code`; o retorno `runmind://oauth/callback` continua só `google` + `login`; `orphanReturnsFor(FlowPurpose)` entrega cada órfão só a quem ouve aquele propósito e guarda um órfão não reclamado por propósito (o `orphanReturns` de hoje deixa de existir). Testes antes (10), em `test/core/provider_returns/provider_returns_per_provider_test.dart`: Strava e Garmin pendentes ao mesmo tempo; novo `register(strava)` não toca o Garmin; `cancel(provider: strava)` só cancela o Strava; expirar o Strava não toca o Garmin; retorno do Garmin conclui só o Garmin; migração da chave antiga (fluxo válido vai para a chave do provedor; expirado é apagado); retorno `connect` aceito e entregue a quem espera; órfão `connect` não chega a quem ouve `login` e vice-versa (os quatro casos da tabela de security-design NFR2.2); retorno de outro provedor ou sem fluxo → `noFlow`; `state` diferente e expirado recusados. Os testes atuais de `test/core/provider_returns/` passam a usar `pendingFlowFor`, `pendingFlowKeyFor` e `orphanReturnsFor(FlowPurpose.login)`, sem mudar o que conferem.
- [x] **Etapa 5 — Login só com órfãos `login`** (integração necessária com a U2; security-design NFR2.2 "nunca faz login com um retorno de conexão"). `LoginController.build` passa a ouvir `orphanReturnsFor(FlowPurpose.login)`; `login_controller.dart` e `reauthenticator_impl.dart` chamam `cancel(provider: <provedor do fluxo>)`, para não cancelar uma conexão pendente. Testes antes (2), em `test/features/login/presentation/login_controller_test.dart`: um órfão `connect` do Strava não inicia login; cancelar o login do Garmin não cancela um fluxo `connect` do Strava. Os testes do login que olham `SecureStore.pendingFlowKey` ou `returns.pendingFlow` (`login_controller_test.dart`, `reauthenticator_test.dart`, `sign_in_with_{google,strava,garmin}_test.dart`, `test/integration/u1_login_chat_test.dart`, `test/integration/u2_login_test.dart`) passam a usar a chave e o fluxo do provedor, sem mudar o que conferem.
- [x] **Etapa 6 — `ErrorReporter.integrationFailed`** (`lib/core/observability/error_reporter.dart`; security-design NFR2.6 e NFR8.1; monitoring-design). `integrationFailed(ProviderKind provider, IntegrationAction action, IntegrationErrorClass errorClass)` chama `reportFailure('integration_failed', tags: {failure.provider, failure.action, failure.class})`; `failure.action` e `failure.class` entram na allowlist. Testes antes (5), em `test/core/observability/error_reporter_integrations_test.dart`: mensagem fixa e as três tags; tag fora da allowlist some no `beforeSend`; URL de callback com `code` e `state` vira `[removido]`; nenhum valor de teste de `code`, `state` ou `verifier` aparece no evento; sem DSN não faz nada e não lança.
- [x] **Etapa 7 — `IntegrationStatusDto` e `IntegrationsApi`** (`data/`; functional-spec "Endpoints usados"; security-design NFR2.4; performance-design "Nada repete sozinho"). `status(p)` → `GET /api/v1/{strava,garmin}/status`; `connectStrava(code)` → `POST /api/v1/strava/token` `{code}`; `connectGarmin(code, codeVerifier, redirectUri)` → `POST /api/v1/garmin/token`; `disconnect(p)` → `DELETE /api/v1/{strava,garmin}/disconnect`; tudo `Result<T, ApiError>` com o limite de 30 s e o `CancelToken` do `ApiClient`; corpo de `/token` fora do log de depuração. Testes antes (7), em `test/features/integrations/data/integrations_api_test.dart`: status lê só `connected` e aceita chaves a mais; corpo exato do Strava; corpo exato do Garmin com `redirectUri`; `DELETE` nos dois caminhos; 500 → `ApiError.server` sem repetir (1 chamada no servidor simulado); sem conexão → `noConnection`; o log de depuração não contém o `code` nem o `codeVerifier`.
- [x] **Etapa 8 — `IntegrationsRepository` e `ApiIntegrationsRepository`** (`domain/integrations_repository.dart`, `data/integrations_repository_impl.dart`; frontend-components `IntegrationsApi`). A interface: `status(p)`, `exchange(p, code, {verifier})`, `disconnect(p)`; a implementação escolhe a chamada por provedor e usa `OAuthUrls.garminRedirectUri` no Garmin. Testes antes (5), em `test/features/integrations/data/integrations_repository_impl_test.dart`: Strava troca sem `verifier`; Garmin troca com `verifier` e o `redirectUri` do login; status por provedor; desconexão por provedor; erro do `ApiClient` passa como está.
- [x] **Etapa 9 — `ConnectIntegration` e `ExchangeConnectCode`** (`domain/usecases/`; Fluxo 2; security-design NFR2.1–NFR2.3; performance-design NFR4.1/NFR4.2). Reaproveita `OAuthSecrets` e `OAuthUrls` da U2 (pelos providers `oauthSecretsProvider` e `oauthUrlsProvider` de `lib/features/login/login_providers.dart`; nada é duplicado nem mudado no login): Strava com `state`; Garmin com `state`, `verifier` e `challenge` S256; `register(p, FlowPurpose.connect, state:, pkceVerifier:)`; `ProviderReturns.open` (navegador do sistema); `ReturnCode` → `ExchangeConnectCode` (troca em até 30 s contados do retorno aceito); `ReturnCancelled` → `cancelled`; `ReturnExpired` → `expired`; `ReturnFailed` → `rejected`; erro da troca → a variante de `ApiError`. Devolve `ConnectOutcome`. Testes antes (8), em `test/features/integrations/domain/connect_integration_test.dart`: URL do Strava só com `client_id`, `redirect_uri`, `response_type`, `scope`, `state` (nenhum `client_secret`); URL do Garmin com `code_challenge` S256 pelos vetores da RFC 7636 da U2; fluxo registrado com `connect`; abertura pelo `FakeWebAuth`, nunca WebView; cancelado → `cancelled`; 5 min → `expired`; `error` do provedor → `rejected`; troca com erro → `ConnectFailed(server)` e o fluxo apagado do armazenamento.
- [x] **Etapa 10 — `DisconnectIntegration`** (`domain/usecases/`; Fluxo 3; NFR4.1). `DELETE` uma vez, sem repetir. Testes antes (5), em `test/features/integrations/domain/disconnect_integration_test.dart`: 2xx → sucesso; 500 → `server`; 30 s → `timeout`; 401 com `REAUTH_REQUIRED` → `reauthRequired` sem repetir; uma chamada por execução.
- [x] **Etapa 11 — `IntegrationStatus` (contrato 8) e `SessionIntegrationStatus`** (`lib/core/integrations/integration_status.dart`, `domain/session_integration_status.dart`, provider `keepAlive` em `integrations_providers.dart`; Fluxo 4; performance-design NFR9.2; security-design NFR2.5). Interface: `isConnected(p)`, `anyConnected()`, `changes()`; a implementação também tem `refresh(p)` (usado pela feature). Busca os dois status com `Future.wait`, cada um com o próprio `Result`; chamadas simultâneas esperam a mesma busca; `changes()` é `broadcast` e só emite quando um valor confirmado muda; em `Session.changes() == ended` limpa o mapa, descarta a busca em curso e incrementa a sessão da busca. Testes antes (8), em `test/features/integrations/domain/session_integration_status_test.dart`: 5 chamadas simultâneas → 1 chamada por provedor; `anyConnected` com um conectado; `changes()` emite só na mudança; `refresh(strava)` não pede o Garmin; falha de um provedor não bloqueia o outro e a próxima chamada tenta de novo; resposta que chega depois de `ended` é descartada; conta A conectada, `ended`, conta B → busca de novo; nada gravado em `shared_preferences` nem no armazenamento seguro.
- [x] **Etapa 12 — `IntegrationController` completo** (`presentation/integration_card_state.dart`, `presentation/integration_controller.dart`; máquina de estados; Fluxos 1 a 3; performance-design NFR9.3, NFR4.1–NFR4.3; security-design NFR8.1). Família por `ProviderKind`; `connect()` e `disconnect()` mudam para `busy(...)` antes do primeiro `await`, e um toque em `busy` não faz nada; depois do 200 da troca ou do 2xx do `DELETE` chama `refresh(p)` e só vai a `connected`/`disconnected` se o valor confirmar; senão `failed(lastAction, statusMismatch)`; `retry()` repete a última ação (`connect` com `state` e `verifier` novos; `disconnect` repete o `DELETE`; `status` chama `refresh(p)`); cada `failed` chama `ErrorReporter.integrationFailed` uma vez. Testes antes (10), em `test/features/integrations/presentation/integration_controller_test.dart`: conectar → `connected` só com status `true`; troca 200 e status `false` → `failed(connect, statusMismatch)`; 30 s na troca → `failed(connect, timeout)` (`fake_async`); cancelado → `failed(connect, cancelled)`; desconectar confirmado → `disconnected`; "Tentar de novo" depois de falha no status, na conexão e na desconexão repete cada ação (1 chamada por toque no servidor simulado); dois toques seguidos → uma ação; Strava em `failed` e Garmin em `busy` ao mesmo tempo, sem um mudar o outro; um evento `integration_failed` por falha, com as três tags; status com erro → `failed(status, <variante>)`.
- [x] **Etapa 13 — `ConnectReturnHandler`** (`presentation/connect_return_handler.dart`; performance-design NFR4.5; logical-components). Provider `keepAlive` ligado à sessão: ouve `orphanReturnsFor(FlowPurpose.connect)`, troca o código por `ExchangeConnectCode` e chama `refresh(p)`; falha vira `integrationFailed(p, connect, ...)`; é descartado em `ended`. Ligado em `lib/app/app_shell.dart` com um `ref.watch(connectReturnHandlerProvider)` enquanto há sessão. Testes antes (6), em `test/features/integrations/presentation/connect_return_handler_test.dart`: órfão `connect` do Garmin trocado com o `verifier` guardado e status relido; órfão guardado antes de alguém ouvir (arranque a frio) é tratado uma vez; órfão `login` é ignorado; troca com erro → um evento e status sem mudança; depois de `ended` não troca mais nada; troca 200 com status `false` → evento `statusMismatch`.

### Telas, com teste de widget depois

- [x] **Etapa 14 — Textos em ARB.** Chaves novas em `lib/core/l10n/arb/app_pt.arb` e `app_en.arb`, com descrição; o nome do provedor entra como parâmetro e não é traduzido: `integrationConnected` ("Conectado"), `integrationDisconnected` ("Desconectado"), `integrationConnecting` ("Conectando…"), `integrationDisconnecting` ("Desconectando…"), `integrationFailed` ("Falhou"), `integrationConnect` ("Conectar"), `integrationDisconnect` ("Desconectar"), `integrationRetry` ("Tentar de novo"), `integrationDisconnectTitle` ("Desconectar {provider}?"), `integrationDisconnectBody` ("O coach deixa de ver seus treinos de lá."), `integrationCancel` ("Cancelar"), `integrationActionLabel` ("{action} {provider}", para leitor de tela). `make codegen` regera `lib/core/l10n/generated/`.
- [x] **Etapa 15 — `IntegrationsTab` e `IntegrationCard`** (`presentation/`; frontend-components; mockups W1 e W2 sobre S1 e S2 do design "Runmind Android: fluxo de telas", `project.md`). A aba desenha os dois cartões com esqueleto (`LoadingSkeleton`) no primeiro quadro (NFR9.1); cada cartão: marca do provedor, nome, estado em texto além da cor, um botão por estado (Conectar, Desconectar, Tentar de novo), alvo de 48 dp, cresce na altura com fonte 200%; Desconectar abre o `ConfirmDialog` e o `DELETE` só é chamado no callback de [ Desconectar ] (NFR2.7). Chaves: `integration_card_strava`, `integration_card_garmin`, `integration_connect_<p>`, `integration_disconnect_<p>`, `integration_retry_<p>`, `integration_confirm`. Sem pasta `assets/` no app: a marca do provedor é desenhada em código com a cor e a inicial do provedor (ver "Pontos para o usuário decidir").
- [x] **Etapa 16 — Testes de widget (13)**, em `test/features/integrations/presentation/integrations_tab_test.dart` e `widgets/integration_card_test.dart`, commit `test(u6-16): widget tests for integrations tab and cards (AC8.1.1, AC8.1.5, NFR2.7, NFR3.1)`: esqueleto no primeiro quadro; cada cartão em `connected`, `disconnected`, `busy(connect)`, `busy(disconnect)` e `failed` (texto e botão certos); [ Cancelar ] e fechar o diálogo não chamam o `DELETE`; [ Desconectar ] chama uma vez; dois toques e um `pump()` → uma ação; só dois cartões, nenhum de Saúde ou Google Health; fonte 200% sem estouro e botão visível; rótulo de leitor de tela "<ação> <provedor>"; alvo de 48 dp. Os testes que esperavam "Em breve" na aba Integrações (se houver em `test/app/`) passam a esperar a aba.
- [x] **Etapa 17 — Testes de integração completos** com o `AppHarness`, os links e servidores simulados (4, somados ao da Etapa 2), em `test/integration/u6_integrations_test.dart`: Garmin conectado com o app fechado (fluxo restaurado, retorno como link inicial, `ConnectReturnHandler` troca com o `verifier` e a aba abre "Conectado"); desconectar Strava com confirmação; status do Garmin com erro e "Tentar de novo"; conexão Strava pendente e login do Garmin não convivem (sessão encerrada descarta o handler e o status). Commit `test(u6-17): integration tests for connect, disconnect and cold-start return (AC8.1.1, AC8.1.4, AC8.1.5)`.

### Verificação e registro

- [x] **Etapa 18 — Verificação local.** No `runmind-app-flutter`: `make codegen`; `flutter analyze` sem erro (`very_good_analysis` estrito e `riverpod_lint`); o comando da U6 de `unit-test-instructions.md` verde; o comando de cobertura da U6 à parte (registro, não julga o piso); `make secrets` verde (nenhum `client_secret`, R-01). O piso de 60% da suíte inteira é medido no Build and Test.
- [x] **Etapa 19 — Registro.** `code-summary.md` (o que foi construído, a migração da chave do fluxo pendente, os testes da U1 e da U2 ajustados para a chave por provedor, a decisão sobre a marca do provedor) e `source-manifest.json` com todo caminho criado, alterado ou gerado pela U6 (inclusive `*.g.dart`, `*.freezed.dart` e `lib/core/l10n/generated/`).

## Rastreio história → etapas

| ID | Etapas |
|---|---|
| US8.1 / AC8.1.1 (conectar, reconectar e desconectar com o estado do servidor) | 2, 7, 8, 9, 10, 11, 12, 15, 16, 17 |
| AC8.1.4 (Garmin nas duas plataformas) | 8, 9, 13, 17 |
| AC8.1.5 (falha com "Tentar de novo") | 9, 10, 12, 16, 17 |
| FR8.1, FR8.3, FR8.4 | 2, 7–13, 15 |
| NFR3 / NFR3.1 (navegador do sistema; Saúde fora da v1) | 9, 15, 16 |
| NFR2.1–NFR2.3 (`state`, PKCE, propósito, navegador) | 4, 5, 9 |
| NFR2.4 (tokens só no servidor) | 7, 8, 18 |
| NFR2.5 (estado por sessão) | 11, 13, 17 |
| NFR2.6, NFR8.1 (nada sensível; `integration_failed`) | 6, 7, 12, 13 |
| NFR2.7 (desconectar só com confirmação) | 15, 16 |
| NFR4.1–NFR4.6 (fim garantido, servidor decide, cartões independentes, app fechado, U5 fora do ar) | 3, 4, 9, 10, 12, 13, 17 |
| NFR9.1–NFR9.3 (abrir a aba, uma busca por sessão, resposta ao toque) | 11, 12, 15, 16 |
| Contrato 8 (`IntegrationStatus`) | 11 |
| Contrato 5/6 (`ProviderReturns`, `ApiClient`, rota `settingsIntegrations`) | 2, 4, 7 |
| AC8.1.2, AC8.1.3 (Saúde) | fora do escopo (ADR-007) |
| AC8.1.6 (arquivos de associação) | U5 |

## Pontos para o usuário decidir

1. **Marca do provedor no cartão.** O app não tem pasta `assets/` nem logos do Strava e do Garmin. O plano desenha a marca em código (cor oficial e inicial do provedor), sem arquivo novo. A alternativa é você fornecer os logos oficiais (SVG/PNG, conforme as regras de marca de cada provedor) e a Etapa 15 acrescenta `assets/integrations/` e o `flutter: assets:` no `pubspec.yaml`. Recomendado: marca em código agora, logos depois.
2. **URLs e segredos do OAuth vindos da feature de login.** A conexão usa `OAuthUrls` e `OAuthSecrets` pelos providers de `lib/features/login/login_providers.dart`, sem duplicar nem mexer no login (o desenho pede "o mesmo código de URL do login"). A alternativa é mover os dois para `lib/core/auth/`, o que toca a U2 (imports e testes). Recomendado: importar da feature de login.
3. **Arquivos fora da U6 que o plano toca, por necessidade:** no login só `login_controller.dart` e `reauthenticator_impl.dart` (órfãos `login` e `cancel` por provedor) e os testes do login, da U1 e da U2 que olham a chave antiga do fluxo pendente; `lib/app/route_screens.dart` (U12, sem commit) ganha a entrada da aba; `lib/app/app_shell.dart` liga o `ConnectReturnHandler`. Nada em `events/`, `subscription/` ou `consumption/`.
4. **Nenhum arquivo de plataforma.** Nada em `ios/` nem em `android/`: os callbacks `https` e os App Links/Universal Links da U2 servem a conexão. Se a rodada em aparelho mostrar que o `redirect_uri` do Garmin não está registrado no portal (open item do contrato 4), é configuração do portal, não código.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "custom",
  "source": "team",
  "ordering": "no app Flutter, a lógica (domínio, estado e serviços) tem o teste escrito antes da implementação, primeiro falhando e depois passando, e as telas recebem testes de widget/integração depois de prontas; no app web não há suíte automatizada e cada fase é verificada manualmente, com os itens registrados como UAT ao final da fase.",
  "scope": "mvp",
  "test_strategy": "standard",
  "project_type": "brownfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "- **Methodology**: custom\n- **Ordering**: no app Flutter, a lógica (domínio, estado e serviços) tem o teste escrito antes da implementação, primeiro falhando e depois passando, e as telas recebem testes de widget/integração depois de prontas; no app web não há suíte automatizada e cada fase é verificada manualmente, com os itens registrados como UAT ao final da fase.\n- **Methodology evidence**: `custom` porque as duas bases seguem cadências\n  diferentes. Web: zero arquivos `*.test.*`/`*.spec.*`, nenhum framework de\n  teste, nenhum script `test` no `package.json` (confirmado em\n  `aidlc/spaces/default/codekb/runmid-app/technology-stack.md` e\n  `aidlc/spaces/default/codekb/runmid-app/code-quality-assessment.md`).\n  Flutter: 62 arquivos `*_test.dart` (unit, widget, golden, integração) e\n  cerca de 373 testes verdes; pares de commit\n  `test(...): add failing tests ... (RED)` → `feat(...): ... (GREEN)` na\n  maioria dos planos de domínio/estado (ex.: `b98903f` → `05c7d44`);\n  `mocktail` + `http_mock_adapter`.\n- **Web:** nenhuma suíte automatizada nova; a revisão manual e o UAT por\n  fase seguem como gate principal.\n- **Flutter — cobertura:** mínimo de 60% das linhas. Este é o piso do time\n  para o app e substitui o padrão de 80% do escopo `mvp`.\n- **Flutter — onde a cobertura é checada:** um script local roda os testes\n  e checa os 60% antes de criar a tag de versão e buildar. Não há CI para o\n  app; a tag só é criada com o script verde.\n- **Flutter — verificação em aparelho:** uma rodada única em aparelho de\n  verdade antes do envio às lojas. Isso é diferente, de propósito, do UAT\n  por fase da web: no app, as fases avançam com a suíte automatizada verde,\n  e a verificação humana em aparelho acontece uma vez, antes da publicação."
    }
  ],
  "obligations": {
    "strategy": "standard",
    "strategy_volume": [
      "Five to eight tests per component.",
      "Unit tests plus integration tests for key boundaries.",
      "Add E2E, performance, or security tests when requirements demand them."
    ],
    "scope_floor": [
      "Meet an 80% line-coverage floor.",
      "Run the selected tests in CI before merge."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "custom",
    "runner_step": "Verify the existing test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Verify the existing test runner/configuration and record the exact unit-scoped command.",
      "Custom ordering - no app Flutter, a lógica (domínio, estado e serviços) tem o teste escrito antes da implementação, primeiro falhando e depois passando, e as telas recebem testes de widget/integração depois de prontas; no app web não há suíte automatizada e cada fase é verificada manualmente, com os itens registrados como UAT ao final da fase.",
      "Implementation and tests - preserve that exact ordering; do not convert it to layer-local TDD.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:e8203f9dda86681a82af22b1f97e836b8c42f9e9ba62691d9294c8e6844df441",
  "contract_sha256": "sha256:4630f7c7de302603a75b7e2a6fad7b109c312d533b897ab229e020b526a2bfe9"
}
```
