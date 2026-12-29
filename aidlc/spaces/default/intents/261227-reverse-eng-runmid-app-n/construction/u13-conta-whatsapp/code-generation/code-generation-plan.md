# Plano de geração de código — U13 u13-conta-whatsapp

## Summary

- Builds: a aba Conta do app Flutter (W6: topo com iniciais, nome e provedor do login; tema e idioma na hora; Privacidade, Termos e Exclusão de dados no navegador do app; Sair; rodapé "Versão <versão> (<build>)"), a exclusão de conta (W7 → `DELETE /api/v1/users/me` com reautenticação uma vez e `appleAuthorizationCode` quando a conta é Apple, com novo Sign in with Apple se não houver código recente → L3 "Conta excluída") e o cartão do WhatsApp na aba Integrações (W8: CTA com `init-token` e `wa.me`, aparelho com só os 4 últimos dígitos, desvincular com reautenticação); em camadas `data/` / `domain/` / `presentation/`
- Touches: `../runmind-app-flutter` — cria `lib/features/account/`, `lib/features/whatsapp/`, `lib/core/account/account_data_wiper.dart`, `lib/core/session/session_login_provider.dart`, `test/features/{account,whatsapp}/`, `test/core/account/` e `test/integration/u13_account_whatsapp_test.dart`; ajusta no core `lib/core/network/api_client.dart` (`delete` com `data`), `lib/core/session/session.dart` (provedor do login; `end` com `finally`; `runmind_wipe_pending`), `lib/core/storage/secure_store.dart` (chave `runmind_login_provider`), `lib/core/storage/preferences.dart` (chave `runmind_wipe_pending`), `lib/core/routing/route_guard.dart` (L3 depois da exclusão), `lib/core/provider_returns/provider_returns.dart` e `lib/core/providers.dart`; em `lib/app/` `startup.dart`, `route_screens.dart`; `lib/main.dart` (número de build); nas features `login/` (passa o provedor ao `Session.save`), `subscription/` (`RejectedPurchases.clearAll`) e `integrations/` (espaço para o cartão do WhatsApp); `lib/core/l10n/arb/app_{pt,en}.arb`
- Tests: cerca de 133 testes novos — 95 de unidade da lógica (escritos antes, falhando primeiro), 32 de widget das telas (depois) e 6 de integração com o servidor simulado; mais os testes atuais de `test/core/{network,session,storage,routing,observability}`, `test/features/{login,subscription,integrations}` e `test/app/` rodando junto

Fontes: `functional-design/functional-spec.md` (endpoints, Fluxos 1 a 3, máquinas de estados, casos de borda) e `frontend-components.md` (hierarquia, componentes, chaves de teste, acessibilidade); `nfr-requirements/` (performance-requirements NFR9.8, NFR4.12 a NFR4.15; security-requirements NFR2.17 a NFR2.22, NFR8.4; tech-stack-decisions NFR1.4, NFR5.8, NFR5.9, NFR6.4, NFR10.6, NFR10.7); `nfr-design/` (logical-components, performance-design, security-design); `infrastructure-design/` (infrastructure-specification, monitoring-design, cicd-pipeline); `inception/contract-design/contract-summary.md` (contratos 6 e 7; "Erros, tempos limite e repetição"); `inception/units-generation/unit-of-work.md` (U13); `inception/requirements-analysis/requirements.md` (FR10.1 a FR10.4, FR11.1, FR11.2); `inception/user-stories/stories.md` (US10.1: AC10.1.2 a AC10.1.5; US11.1: AC11.1.1, AC11.1.2); decisão do usuário "Revogar com novo login" para conta Apple sem código recente.

Testing Contract: `custom` (`sha256:4630f7c7de302603a75b7e2a6fad7b109c312d533b897ab229e020b526a2bfe9`). Lógica (domínio, estado, serviços) com teste escrito antes, falhando, e depois passando; telas com testes de widget e de integração depois de prontas. Estratégia Standard: 5 a 8 testes por componente. O piso de 60% de linhas é medido pelo Build and Test na suíte inteira.

Código conferido em 28/dez/2026, só leitura (`runmind-app-flutter`, com várias unidades ainda sem commit; `runmid-api` só lido):
- `lib/core/auth/reauthenticator.dart`: contrato 7 com `reauthenticate() -> Future<bool>` e `takeRecentAppleAuthorizationCode() -> String?` (o acréscimo pedido pelo security-design já existe). A implementação é `LoginReauthenticator` (`lib/features/login/presentation/reauthenticator_impl.dart`) sobre `RecentAppleAuthorizationCode` (`lib/features/login/domain/recent_apple_code.dart`): em memória, 5 min, a leitura apaga. `SignInWithApple` chama `remember(code)` em todo login com a Apple, inclusive o da reautenticação.
- `lib/core/session/session.dart`: `SessionEndReason {expired, signedOut, deleted}`; `end()` faz `await _store.clear()` e só depois publica `SessionEnded` (uma exceção no `clear()` deixa a sessão sem publicar, como o performance-design aponta). `save(tokens)` não recebe o provedor; a `Session` não sabe com qual provedor o corredor entrou.
- `lib/core/session/jwt_profile.dart`: `UserProfile {sub, username, email?, expiresAt}`; o JWT não tem foto nem provedor (`runmid-api/internal/shared/middleware/jwt.go` lê só `loginAt`).
- `Session.save` é chamado em três lugares: `lib/core/provider_returns/provider_returns.dart` (Google), `lib/features/login/presentation/login_controller.dart` e `lib/features/login/presentation/reauthenticator_impl.dart`.
- `lib/core/network/api_client.dart`: `delete` não aceita corpo (`data`); `sensitive: true` já tira o corpo do `requestOptions` em falha e esvazia a mensagem do `ApiError`; `REAUTH_REQUIRED` vira `ApiError.reauthRequired()` sem repetir; `ApiError.providerNotConnected` existe.
- `lib/core/routing/route_guard.dart`: sem sessão, só `login` é alcançável; a rota `accountDeleted` (já reservada em `app_routes.dart`, com título em `router.dart`) seria redirecionada ao L1.
- `lib/core/providers.dart`: `ThemeSetting` e `LanguageSetting` já gravam nas `Preferences` e o `app.dart` já observa os dois; `installedVersion` existe, o número de build não (`main.dart` lê `PackageInfo` e só passa `info.version`).
- `lib/core/storage/preferences.dart`: `keys = {theme, language, minVersion, triagePause}`. `lib/core/storage/secure_store.dart`: `clear()` apaga tokens e fluxos pendentes.
- `lib/features/subscription/data/secure_rejected_purchases.dart`: chave `runmind_rejected_purchases_<sub>`, sem método para apagar tudo de um `sub`.
- `lib/app/settings_shell.dart` monta a aba Conta com "Em breve" até alguém registrar o conteúdo em `settingsContent` (`lib/app/route_screens.dart`); `IntegrationsTab` (U6) é a aba Integrações; o Sair (`SignOutAction`, U2) é chamado hoje só por `lib/app/app_shell.dart`.
- `runmid-api`: `DELETE /api/v1/users/me` lê o corpo opcional `{appleAuthorizationCode}` (`internal/user/adapters/dto.go`, já com a U3) e responde 200 `{status: deleted}`, 401 `REAUTH_REQUIRED` ou 400 `INVALID_INPUT` com corpo malformado; `POST /api/v1/whatsapp/init-token` responde `{token, walink, expiresAt}`; `GET /api/v1/whatsapp/device` responde `{user_id, phone, tenant_slug, linked_at, unlinked_at?, init_token_consumed?}` ou 404 `DEVICE_NOT_FOUND`; `DELETE /api/v1/whatsapp/device` responde 200 `{status: unlinked}` ou 401 `REAUTH_REQUIRED`.
- `pubspec.yaml`: `url_launcher` e `package_info_plus` já estão; nenhum `webview_flutter`.

Repositório de destino: `/Users/douglas.mesquita/Documents/runmid/runmind-app-flutter`, em `main`, push direto (`team.md`). Commits no formato `tipo(u13-NN): descrição (IDs)`, só com `git add` de caminhos explícitos (há trabalho de outras unidades sem commit; nenhum `git add -A`). **Backend intocado** (C-T1): o app usa os quatro endpoints como estão; a revogação na Apple já está no servidor pela U3. **Não toca:** `ios/`, `android/`, as mudanças iOS não commitadas do usuário, nem `lib/features/{events,consumption,plan,triage,chat}/`. **Não depende da U11** (adiada). Nenhum pacote novo (NFR1.4); nenhum segredo; as URLs legais são constantes no código.

## Estrutura das features

`project.md`: toda feature do app em `data/` / `domain/` / `presentation/`, com interface de repository e usecases. Testes espelhados em `test/features/account/` e `test/features/whatsapp/`.

```
lib/core/account/
  account_data_wiper.dart             # AccountDataWiper: limpezas por sub, cada uma no seu try
lib/core/session/
  session_login_provider.dart         # enum SessionLoginProvider {google, strava, garmin, apple}
lib/features/account/
  account_providers.dart              # providers Riverpod (accountApi, accountRepository, inAppBrowser)
  data/
    account_api.dart                  # deleteMe({appleAuthorizationCode?}) com sensitive: true
    account_dtos.dart                 # DeleteAccountRequest {appleAuthorizationCode?}; toString sem o código
    account_repository_impl.dart
    in_app_browser_impl.dart          # url_launcher, LaunchMode.inAppBrowserView
  domain/
    account_repository.dart           # interface
    delete_outcome.dart               # DeleteOutcome {deleted, cancelled, failed(ApiError)}
    legal_links.dart                  # três URLs fixas de https://runmind.com.br
    in_app_browser.dart               # interface
    usecases/
      delete_account.dart             # login novo da Apple, reautenticação uma vez, AccountDataWiper, Session.end(deleted)
      open_legal_page.dart
  presentation/
    account_controller.dart           # perfil, provedor, tema, idioma, versão e build
    account_tab.dart                  # W6 (conteúdo da aba Conta)
    delete_account_state.dart         # freezed: confirming | deleting | failed
    delete_account_controller.dart    # Notifier autoDispose; uma operação por vez
    delete_account_screen.dart        # W7, empurrada pela aba Conta
    account_deleted_screen.dart       # L3 (rota accountDeleted)
    widgets/{profile_header,theme_selector,language_selector,legal_links_list,version_footer}.dart
lib/features/whatsapp/
  whatsapp_providers.dart
  data/
    whatsapp_api.dart                 # initToken, device (máscara no parse; 404 = sem aparelho), unlinkDevice
    whatsapp_dtos.dart                # InitTokenDto {walink}; DeviceDto lido só em phone, linked_at, unlinked_at
    whatsapp_repository_impl.dart
    external_link_launcher_impl.dart  # url_launcher, LaunchMode.externalApplication
  domain/
    whatsapp_device.dart              # WhatsAppDevice {last4, linkedAt}
    walink_policy.dart                # só https + host wa.me
    whatsapp_repository.dart          # interface
    external_link_launcher.dart       # interface
    usecases/
      load_device.dart
      open_whatsapp.dart
      unlink_device.dart              # reautenticação uma vez
  presentation/
    whatsapp_card_state.dart          # freezed: loading | noDevice | linked | failed; flags opening/unlinking
    whatsapp_controller.dart
    whatsapp_card.dart                # W8
```

A aba Conta não importa `login/`: o Sair chega como `onSignOut` montado em `lib/app/route_screens.dart`, que já importa as telas das features. O cartão do WhatsApp entra na `IntegrationsTab` por um parâmetro `trailing` (widget) preenchido em `route_screens.dart`; a `IntegrationsTab` não importa `whatsapp/`. A exclusão só toca a `Session` por `end(SessionEndReason.deleted)`; a ida à L3 vem da guarda de rotas (logical-components, "Isolamento").

## Elementos de dados

| Elemento | Onde | Quem pede |
|---|---|---|
| `DeleteAccountRequest {appleAuthorizationCode?}` (corpo JSON do `DELETE /users/me`; sem o campo quando não há código; `toString()` sem o código) | `lib/features/account/data/account_dtos.dart` | functional-spec Fluxo 2 passo 4; security-design NFR2.18 |
| `DeleteOutcome {deleted, cancelled, failed(ApiError)}` | `lib/features/account/domain/delete_outcome.dart` | functional-spec "Máquinas de estados" (Exclusão); NFR4.12 |
| `DeleteAccountState {confirming, deleting, failed}` | `lib/features/account/presentation/delete_account_state.dart` | functional-spec "Máquinas de estados"; NFR4.13 |
| `LegalLinks`: `https://runmind.com.br/privacidade`, `/termos`, `/exclusao-de-dados` | `lib/features/account/domain/legal_links.dart` | functional-spec Fluxo 1 passo 3; security-design NFR2.22 |
| `InitTokenDto {walink}` (`token` e `expiresAt` não são lidos) | `lib/features/whatsapp/data/whatsapp_dtos.dart` | functional-spec Fluxo 3 passo 2; NFR2.20 |
| `DeviceDto` lido só em `phone`, `linked_at` e `unlinked_at` (`user_id`, `tenant_slug` e `init_token_consumed` ignorados), convertido na hora em `WhatsAppDevice {last4, linkedAt}`; `unlinked_at` preenchido conta como sem aparelho | `whatsapp_dtos.dart`, `lib/features/whatsapp/domain/whatsapp_device.dart` | security-design "DTO conferido (R-02)" e "Máscara no parse" (NFR2.21) |
| `WhatsAppCardState {loading, noDevice, linked(device), failed(error)}` com `opening` e `unlinking` | `lib/features/whatsapp/presentation/whatsapp_card_state.dart` | functional-spec "Máquinas de estados" (Cartão do WhatsApp) |
| `SessionLoginProvider {google, strava, garmin, apple}`, chave `runmind_login_provider` no armazenamento seguro (apagada pelo `clear()`), `Session.save(tokens, provider:)` e `Session.loginProvider` | `lib/core/session/session_login_provider.dart`, `session.dart`, `lib/core/storage/secure_store.dart` | functional-spec Fluxo 1 passo 1 ("o provedor do último login é lido da `Session`"); decisão "Revogar com novo login" (saber que a conta é Apple) |
| Chave `runmind_wipe_pending` em `Preferences.keys` (booleano), `markWipePending()`, `wipePending`, `clearWipePending()` | `lib/core/storage/preferences.dart` | performance-design "Encerrar a conta depois do 200"; logical-components "Recursos compartilhados" |
| `AccountDataWiper` (lista de limpezas `Future<void> Function(String sub)`) e `RejectedPurchases.clearAll(sub)` | `lib/core/account/account_data_wiper.dart`; `lib/features/subscription/{domain/rejected_purchases.dart,data/secure_rejected_purchases.dart}` | security-design "Limpeza local depois da exclusão" (NFR2.19); logical-components |
| `GuardInput.accountDeleted` e `RouteGuardState.leaveAccountDeleted()` | `lib/core/routing/route_guard.dart` | performance-design "o `RouteGuard` leva à rota `accountDeleted` (L3)"; functional-spec Fluxo 2 passo 6 |
| Provider `installedBuildNumber` (lido do `PackageInfo` no arranque) | `lib/core/providers.dart`, `lib/main.dart`, `lib/app/startup.dart` | AC10.1.3; performance-design "Rodapé" |
| Parâmetro `data` em `ApiClient.delete` | `lib/core/network/api_client.dart` | functional-spec Fluxo 2 passo 4 (corpo do `DELETE`) |
| Códigos de falha no Sentry: `account.delete_failed`, `account.wipe_failed`, `whatsapp.init_failed`, `whatsapp.device_failed`, `whatsapp.unlink_failed` (pelo `reportApiFailure` existente, sem tag nova) | features `account/` e `whatsapp/` | security-design "Sentry" (NFR8.4); monitoring-design |

Nada mais é guardado. O `appleAuthorizationCode` fica só em memória na U2; o número completo do telefone, o `walink` e o token `runmid-init-...` não chegam ao estado, a disco, a log nem ao Sentry.

## Etapas

### Prontidão

- [x] **Etapa 1 — Prontidão dos testes.** No `runmind-app-flutter`, rodar `make codegen` e o comando de prontidão de `unit-test-instructions.md` (`flutter test test/core/runner_ready_test.dart`); depois os testes atuais de `test/core/network`, `test/core/session`, `test/core/storage`, `test/core/routing`, `test/features/login`, `test/features/subscription`, `test/features/integrations` e `test/app` para registrar a linha de base (brownfield). Nenhum pacote novo: `mocktail`, `http_mock_adapter`, `fake_async`, `freezed`, `json_serializable` e `riverpod_generator` já estão.

### Fatias mínimas de ponta a ponta (walking skeleton de cada capacidade)

- [x] **Etapa 2 — Excluir a conta de ponta a ponta** (`project.md`/`team.md`: walking skeleton por capacidade; AC10.1.5, FR10.4). Primeiro o teste de integração falhando (`test/integration/u13_account_whatsapp_test.dart`, "excluir a conta termina na L3 e volta ao L1", com o `AppHarness` e o servidor simulado da U1), depois o mínimo em cada camada: aba Conta com só o botão "Excluir conta" (registrada em `settingsContent`) → `DeleteAccountScreen` com [ Excluir minha conta ] → `DeleteAccountController` → `DeleteAccount` → `AccountRepository` → `AccountApi.deleteMe` (sem corpo ainda) → `Session.end(SessionEndReason.deleted)`; `GuardInput.accountDeleted` deixa só `accountDeleted` alcançável; `AccountDeletedScreen` registrada em `appScreens` com [ Voltar ao início ] → `leaveAccountDeleted()` → L1. Commit `feat(u13-02): delete account end to end (AC10.1.5)`.
- [x] **Etapa 3 — Abrir o WhatsApp de ponta a ponta** (walking skeleton; AC11.1.1, FR11.1). Teste de integração falhando ("o CTA do WhatsApp abre o walink"), depois o mínimo: `IntegrationsTab(trailing: WhatsAppCard())` em `route_screens.dart` → CTA → `WhatsAppController` → `OpenWhatsApp` → `WhatsAppRepository` → `WhatsAppApi.initToken` → `ExternalLinkLauncher` (dublê no teste). Commit `feat(u13-03): open WhatsApp end to end (AC11.1.1)`.

### Lógica, com teste escrito antes (falha primeiro, passa depois)

Cada etapa: commit `test(u13-NN): add failing tests ... (RED)` com os testes falhando, depois `feat(u13-NN): ... (GREEN)`.

- [x] **Etapa 4 — `ApiClient.delete` com corpo** (`lib/core/network/api_client.dart`; Fluxo 2 passo 4; NFR2.18, NFR8.4). `delete` ganha `Object? data`, passado ao `_send`. Testes antes (3), em `test/core/network/api_client_delete_body_test.dart`: o corpo chega ao servidor simulado; com `sensitive: true` e 500, `requestOptions.data` fica nulo e o `ApiError` não contém o código de teste `"apple-code-marcador-5521"`; `delete` sem `data` segue igual (os testes da U6 continuam verdes).
- [x] **Etapa 5 — `Session` com o provedor do login e saída garantida** (`session.dart`, `session_login_provider.dart`, `secure_store.dart`, `preferences.dart`; Fluxo 1 passo 1; performance-design "Encerrar a conta depois do 200"; NFR2.6, NFR2.19, NFR4.15). `save(tokens, {SessionLoginProvider? provider})` grava `runmind_login_provider`; `restore()` lê; a renovação mantém; `loginProvider` exposto. `end()` publica `SessionEnded` num `finally`; se o `clear()` lançar, grava `runmind_wipe_pending`; `restore()` com a marca apaga o armazenamento seguro antes de ler, tira a marca e publica `Unauthenticated`. A `Session` recebe as `Preferences` como parâmetro opcional. Testes antes (10): em `test/core/session/session_login_provider_test.dart` (4) — `save` com `apple` → `loginProvider == apple`; `restore` devolve o provedor gravado; renovação mantém o provedor; sessão antiga sem a chave → `null`; em `test/core/session/session_end_test.dart` (4) — `clear()` lança → `SessionEnded(deleted)` publicado mesmo assim e marca gravada; `clear()` normal → sem marca; `restore()` com a marca → `clear()` antes de ler, marca tirada, `Unauthenticated`; `clear()` apaga também `runmind_login_provider`; em `test/core/storage/preferences_wipe_pending_test.dart` (2) — a chave está na allowlist; grava, lê e tira.
- [x] **Etapa 6 — Quem chama `Session.save` passa o provedor** (`lib/core/provider_returns/provider_returns.dart`, `lib/features/login/presentation/login_controller.dart`, `reauthenticator_impl.dart`). Google, Strava, Garmin e Apple gravam o seu `SessionLoginProvider`; a reautenticação com o mesmo `sub` também regrava. Testes antes (3), somados aos atuais de `test/features/login/` e `test/core/provider_returns/`: login com a Apple grava `apple`; retorno do Google grava `google`; reautenticação com a Apple troca `strava` por `apple`.
- [x] **Etapa 7 — Guarda de rotas depois da exclusão** (`lib/core/routing/route_guard.dart`; Fluxo 2 passo 6; NFR4.15). `GuardInput.accountDeleted`; `RouteGuardState` liga a marca quando a `Session` publica `SessionEnded(deleted)` e a desliga em `leaveAccountDeleted()` ou num novo `Authenticated`. Testes antes (4), em `test/core/routing/route_guard_account_deleted_test.dart`: `SessionEnded(deleted)` → só `accountDeleted` alcançável; `leaveAccountDeleted()` → `login`; `SessionEnded(signedOut)` → `login` como hoje; aviso de versão mínima continua vencendo.
- [x] **Etapa 8 — `AccountDataWiper` e limpeza da U12** (`lib/core/account/account_data_wiper.dart`; `RejectedPurchases.clearAll(sub)` em `subscription/`; registro em `lib/app/startup.dart`; NFR2.19). Testes antes (6): em `test/core/account/account_data_wiper_test.dart` (4) — chama todas as limpezas com o `sub`; uma que lança não impede as outras; erro vai ao `ErrorReporter` só com `account.wipe_failed` e o tipo; sem limpezas registradas não faz nada; em `test/features/subscription/data/secure_rejected_purchases_clear_test.dart` (2) — `clearAll(sub)` apaga só a chave daquele `sub`; sem chave não lança.
- [x] **Etapa 9 — `AccountApi` e DTO** (`lib/features/account/data/`; Fluxo 2; NFR2.18, NFR4.14). Testes antes (6), em `test/features/account/data/account_api_test.dart`: com código → corpo exato `{"appleAuthorizationCode": "..."}`; sem código → sem corpo; pedido sai com `extra['runmind.sensitive']`; 200 → `Ok`; 401 `REAUTH_REQUIRED` → `ApiError.reauthRequired`; timeout de 30 s → `timeout`; `DeleteAccountRequest.toString()` sem o código.
- [x] **Etapa 10 — `WhatsAppApi`, DTOs e máscara** (`lib/features/whatsapp/data/`; Fluxo 3; NFR2.20, NFR2.21). Testes antes (8), em `test/features/whatsapp/data/whatsapp_api_test.dart`: `initToken` lê `walink` e ignora `token`/`expiresAt`; `device` com `phone: "+5511987651234"` → `WhatsAppDevice(last4: "1234")` e nenhum campo com o número inteiro; 404 `DEVICE_NOT_FOUND` → `Ok(null)`; `unlinked_at` preenchido → `Ok(null)`; telefone com menos de 4 dígitos → `invalid`; `unlinkDevice` 200 → `Ok`; 401 `REAUTH_REQUIRED` → `reauthRequired`; 500 no `device` → `server` com 1 chamada.
- [x] **Etapa 11 — Interfaces e implementações dos repositories** (`account/domain/account_repository.dart`, `account/data/account_repository_impl.dart`, `whatsapp/domain/whatsapp_repository.dart`, `whatsapp/data/whatsapp_repository_impl.dart`). Testes antes (5), em `test/features/account/data/account_repository_impl_test.dart` (2) e `test/features/whatsapp/data/whatsapp_repository_impl_test.dart` (3): exclusão passa o código e devolve o resultado; erro passa como está; aparelho do domínio; sem aparelho → `null`; erro do `ApiClient` passa como está.
- [x] **Etapa 12 — `WalinkPolicy`, `LegalLinks` e abridores de link** (`walink_policy.dart`, `legal_links.dart`, `in_app_browser_impl.dart`, `external_link_launcher_impl.dart`; NFR2.20, NFR2.22). Testes antes (9): `test/features/whatsapp/domain/walink_policy_test.dart` (5) — `https://wa.me/55...?text=runmid-init-x` aceito; `http://wa.me/...` recusado; `https://evil.com/...` e `https://wa.me.evil.com/...` recusados; espaço ou caractere de controle recusado; vazio recusado; `test/features/account/data/in_app_browser_test.dart` (2) — as três URLs abrem com `LaunchMode.inAppBrowserView`; `launch` devolvendo `false` → `false`; `test/features/whatsapp/data/external_link_launcher_test.dart` (2) — abre com `LaunchMode.externalApplication`; exceção do `launchUrl` → `false`.
- [x] **Etapa 13 — Usecase `DeleteAccount`** (`account/domain/usecases/delete_account.dart`; Fluxo 2; decisão "Revogar com novo login"; NFR2.17, NFR2.18, NFR2.19, NFR4.12, NFR4.15). Algoritmo: `code = take()`; se `Session.loginProvider == apple` e `code == null` → `reauthenticate()` antes do `DELETE` (novo Sign in with Apple; `false` → `cancelled`, nada enviado) e `code = take()`; `deleteMe(code)`; em `reauthRequired` → `reauthenticate()` (`false` → `cancelled`), `deleteMe(take())` uma vez; segundo `reauthRequired` → `failed`; 200 → `AccountDataWiper.wipe(sub)` e `Session.end(deleted)` → `deleted`. Testes antes (11), em `test/features/account/domain/delete_account_test.dart`, com dublês de `AccountRepository`, `Reauthenticator`, `Session` e `AccountDataWiper`: 200 sem Apple → 1 `DELETE` sem código, limpeza e `end(deleted)`; conta Apple com código recente → 1 `DELETE` com o código, sem login novo; conta Apple sem código → `reauthenticate()` antes e `DELETE` com o código novo; conta Apple, login novo cancelado → `cancelled` e 0 `DELETE`; `REAUTH_REQUIRED` → reautentica e repete 1 vez (2 `DELETE`); `false` na reautenticação → `cancelled` e 1 `DELETE`; segundo `REAUTH_REQUIRED` → `failed`; 500 → `failed`, sem limpeza nem `end`; limpeza que lança → `end(deleted)` mesmo assim; o código não aparece em `toString()` do resultado; código usado uma vez (repetição depois de falha de rede chama `take()` de novo).
- [x] **Etapa 14 — Usecases do WhatsApp** (`whatsapp/domain/usecases/`; Fluxo 3; NFR2.17, NFR2.20, NFR4.12). Testes antes (7), em `test/features/whatsapp/domain/usecases_test.dart`: `OpenWhatsApp` com `walink` válido chama o abridor 1 vez; `walink` de outro host → erro sem abrir; falha do `init-token` → erro; `LoadDevice` devolve o aparelho ou `null`; `UnlinkDevice` 200 → ok; `REAUTH_REQUIRED` → reautentica e repete 1 vez; `false` → `cancelled` sem novo `DELETE`.
- [x] **Etapa 15 — `DeleteAccountController`** (`account/presentation/delete_account_controller.dart`, `delete_account_state.dart`; NFR4.13, NFR4.14). Testes antes (7), em `test/features/account/presentation/delete_account_controller_test.dart`: começa em `confirming`; `confirm()` → `deleting` → (sucesso) nada mais a fazer na tela; `cancelled` → `confirming` sem erro; `failed` → `failed` com [ Tentar de novo ] e `reportApiFailure('account.delete_failed', …)`; toque duplo → 1 execução; `retry()` a partir de `failed` executa de novo; `toString()` do estado sem o código.
- [x] **Etapa 16 — `WhatsAppController`** (`whatsapp/presentation/`; Fluxo 3; NFR4.13, NFR4.14). Testes antes (8), em `test/features/whatsapp/presentation/whatsapp_controller_test.dart`: abre → `loading` → `noDevice` / `linked` / `failed`; CTA marca `opening` e, com falha, expõe erro com `reportApiFailure('whatsapp.init_failed', …)`; toque duplo no CTA → 1 `init-token`; `unlink()` → `unlinking` → `noDevice`; falha no desvincular mantém `linked` com erro; toque duplo em desvincular → 1 `DELETE`; `SessionEnded` → estado descartado; `retry()` relê o aparelho.
- [x] **Etapa 17 — `AccountController`** (`account/presentation/account_controller.dart`; Fluxo 1; NFR9.8). Lê `UserProfile` da sessão, `Session.loginProvider`, `installedVersion` e `installedBuildNumber`; tema e idioma delegam a `ThemeSetting`/`LanguageSetting`. Testes antes (5), em `test/features/account/presentation/account_controller_test.dart`: nome e iniciais do `username`; provedor lido da sessão (e `null` sem provedor); versão e build; trocar idioma chama `LanguageSetting.select` sem nenhuma chamada de rede; trocar tema chama `ThemeSetting.select`.
- [x] **Etapa 18 — Prova do filtro do Sentry** (NFR8.4; security-design "Teste do filtro"). Testes antes (3), em `test/core/observability/error_reporter_account_test.dart`, pelo `beforeSend` e `beforeBreadcrumb` reais: evento de `DioException` do `DELETE /users/me` com `appleAuthorizationCode` no corpo; breadcrumb `http` do `GET /whatsapp/device` com o telefone completo no corpo da resposta; breadcrumb com o `walink` e o token `runmid-init-...`; nenhuma saída contém o código, o telefone, o `walink` nem o token.

### Telas, com testes de widget depois

- [x] **Etapa 19 — Aba Conta** (`account_tab.dart` e `widgets/`; W6; AC10.1.2 a AC10.1.4; NFR9.8, NFR10.6, NFR10.7). `ProfileHeader` com iniciais (o JWT não traz foto), nome, e-mail quando existe e provedor; `ThemeSelector` (Sistema, Claro, Escuro); `LanguageSelector` ("Português", "English", na própria língua); `LegalLinksList`; botão Sair (`onSignOut`); "Excluir conta"; `VersionFooter`. Chaves `account_theme_<v>`, `account_lang_<v>`, `account_privacy`, `account_terms`, `account_data_deletion`, `account_version`, `account_delete`. Testes depois (9), em `test/features/account/presentation/account_tab_test.dart`: rodapé "Versão 1.2.3 (45)"; trocar idioma para EN muda os textos no quadro seguinte, sem chamada de rede; trocar tema muda o `ThemeMode`; cada link abre a sua URL no navegador do app (3, com dublê); Sair chama `onSignOut`; `SemanticsTester` lê o valor atual dos seletores; `textScaler` 2.0 sem overflow.
- [x] **Etapa 20 — W7 e L3** (`delete_account_screen.dart`, `account_deleted_screen.dart`; AC10.1.5; NFR2.17, NFR4.13, NFR4.14, NFR6.4, NFR10.6, NFR10.7). Chaves `delete_confirm`, `delete_cancel`, `delete_retry`, `account_deleted_home`. Testes depois (10), em `test/features/account/presentation/delete_account_screen_test.dart` (8) e `account_deleted_screen_test.dart` (2): lista do que será apagado e o aviso da loja; [ Cancelar ] volta à Conta sem `DELETE`; dois toques seguidos em [ Excluir minha conta ] → 1 `DELETE` e botão desativado durante a chamada; `timeout`, `noConnection` e `server(500)` mostram "Não foi possível excluir agora" e [ Tentar de novo ] (3); `SemanticsTester` lê a lista antes dos botões; idioma trocado com a W7 aberta muda os textos; L3 com [ Voltar ao início ] leva ao L1; L3 em EN sem texto em português.
- [x] **Etapa 21 — Cartão do WhatsApp** (`whatsapp_card.dart`; W8; AC11.1.1, AC11.1.2; NFR2.21, NFR4.13, NFR4.14, NFR10.6, NFR10.7). Chaves `whatsapp_cta`, `whatsapp_unlink`, `whatsapp_retry`. Testes depois (9), em `test/features/whatsapp/presentation/whatsapp_card_test.dart`: sem aparelho mostra o CTA; com aparelho mostra "final 1234" e a data, e o número inteiro da resposta não aparece em nenhum `Text`; `Semantics` lê "final 1234"; desvincular pede `ConfirmDialog` e só depois manda o `DELETE`; cancelar o diálogo → 0 `DELETE`; falha no `init-token`, no `GET` e no `DELETE` mostra erro com [ Tentar de novo ] (3); `textScaler` 2.0 sem overflow.
- [x] **Etapa 22 — Textos** (`lib/core/l10n/arb/app_pt.arb`, `app_en.arb`; NFR6.4). Aba Conta, seletores, links, rodapé "Versão {version} ({build})", W7 (lista do que será apagado, aviso da loja, botões, erro), L3, cartão do WhatsApp (CTA, "final {last4}", data, desvincular, confirmação, erros). `make codegen` regenera `lib/core/l10n/generated/`. Coberto pelos testes de widget das Etapas 19 a 21.
- [x] **Etapa 23 — Rotas, casca e arranque** (`lib/app/route_screens.dart`, `lib/app/startup.dart`, `lib/main.dart`, `lib/features/integrations/presentation/integrations_tab.dart`). `settingsContent[AppRoute.account]` monta `AccountTab(onSignOut: …)` com o `SignOutAction` da U2; `appScreens[AppRoute.accountDeleted]` monta a L3; `IntegrationsTab(trailing:)`; `startApp(installedBuildNumber:)` e `main.dart` passam `info.buildNumber`; o `AccountDataWiper` com a limpeza da U12 é registrado no arranque. Testes depois (4): em `test/app/account_route_test.dart` (3) — a aba Conta abre a `AccountTab` em vez de "Em breve"; a rota `accountDeleted` abre a L3; a aba Integrações mostra o cartão do WhatsApp abaixo dos cartões da U6; em `test/features/integrations/presentation/integrations_tab_trailing_test.dart` (1) — sem `trailing`, a aba fica como antes. Os testes atuais de `test/app/` que esperam "Em breve" na Conta passam a esperar a aba, sem mudar o resto.

### Integração

- [x] **Etapa 24 — Testes de integração completos** (`test/integration/u13_account_whatsapp_test.dart`; AC10.1.5, AC11.1.2; NFR2.18, NFR2.19, NFR4.12, NFR4.15). Além dos 2 das Etapas 2 e 3, 4 testes: conta Apple sem código recente → folha de reautenticação → login com a Apple (dublê do `sign_in_with_apple`) → `DELETE` com `appleAuthorizationCode` → L3; `REAUTH_REQUIRED` → reautenticação → repetição → L3, e depois da exclusão o `FakeSecureStore` e as `Preferences` simuladas só guardam tema e idioma (nenhum token, nem `runmind_login_provider`, nem `runmind_rejected_purchases_<sub>`); `FakeSecureStore.clear()` lançando → L3 mesmo assim, e um novo `AppHarness` com os mesmos armazenamentos apaga e cai no L1; aparelho vinculado → desvincular → `REAUTH_REQUIRED` → reautenticação → CTA de volta.

### Verificação

- [x] **Etapa 25 — Análise e cobertura da unidade.** `make codegen`, `flutter analyze` sem avisos novos (`very_good_analysis`, `riverpod_lint`; NFR5.9), diff do `pubspec.yaml` sem pacote novo (NFR1.4), o comando de testes da U13 e, em comando à parte, a cobertura dos testes da U13 (o piso de 60% é checado pelo Build and Test na suíte inteira, com `scripts/check_coverage.sh 60`; NFR5.8). Registrar o resultado em `code-summary.md`.
- [x] **Etapa 26 — Manifesto da unidade.** Escrever `source-manifest.json` em `construction/u13-conta-whatsapp/code-generation/` listando, um por um, cada arquivo do `runmind-app-flutter` criado, alterado ou apagado nesta unidade e que o git não ignora (inclui os gerados versionados de `lib/core/l10n/generated/`, `*.g.dart` e `*.freezed.dart` que o projeto já versiona; nenhum diretório, nenhum arquivo de outra unidade).

## Rastreio história → etapas

| ID | Etapas |
|---|---|
| AC10.1.2 / FR10.1 | 17, 19, 22 |
| AC10.1.3 / FR10.2 | 17, 19, 23 |
| AC10.1.4 / FR10.3 | 12, 19 |
| AC10.1.5 / FR10.4 | 2, 4, 5, 6, 7, 8, 9, 11, 13, 15, 20, 23, 24 |
| AC11.1.1 / FR11.1 | 3, 10, 12, 14, 16, 21 |
| AC11.1.2 / FR11.2 | 10, 11, 14, 16, 21, 24 |
| Decisão "Revogar com novo login" | 5, 6, 13, 24 |
| NFR2.17, NFR2.18 | 4, 9, 13, 14, 20, 21, 24 |
| NFR2.19, NFR4.15 | 5, 7, 8, 13, 24 |
| NFR2.20, NFR2.21, NFR2.22 | 10, 12, 14, 19, 21 |
| NFR4.12–NFR4.14 | 13, 14, 15, 16, 20, 21 |
| NFR8.4 | 15, 16, 18 |
| NFR9.8, NFR6.4, NFR10.6, NFR10.7 | 17, 19, 20, 21, 22 |
| NFR1.4, NFR5.8, NFR5.9 | 1, todas as etapas RED/GREEN, 25 |

## Pontos para o usuário decidir

1. **Como o app sabe que a conta é Apple.** O JWT não diz o provedor, e a `Session` não o guarda. Padrão recomendado: gravar o provedor do último login no armazenamento seguro junto com a sessão (`runmind_login_provider`, apagado no `clear()`), passado pelas três chamadas de `Session.save` (Etapas 5 e 6); serve também para o topo da W6. Uma sessão aberta antes desta mudança, sem a chave, conta como "não Apple": a exclusão segue sem login novo, e o campo só vai se houver código recente. Alternativa: no iOS, pedir sempre um login novo antes de excluir quando não há código recente, seja qual for o provedor (mais atrito para quem não usa Apple).
2. **Login novo sem código da Apple.** A folha de reautenticação da U2 oferece todos os provedores. Se o corredor de uma conta Apple entrar de novo com outro provedor da mesma conta, não há código. Padrão recomendado: seguir com a exclusão sem o campo (a conta é apagada; a revogação na Apple não acontece). Alternativa: recusar e pedir que entre com a Apple (exige mudar a folha da U2 para aceitar um provedor fixo).
3. **Onde fica a W7.** Padrão recomendado: tela empurrada pela aba Conta dentro da própria feature, sem rota nova; o contrato 6 (`AppRoutes`) fica como está. Alternativa: acrescentar uma rota `deleteAccount` ao contrato 6 (permite link direto, mas muda a interface da U1 e os testes dela).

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
