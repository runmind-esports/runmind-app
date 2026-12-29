# Resumo do código — U6 u6-integracoes

Repositório: `runmind-app-flutter` (`main`), sobre a U2, a U10 e a U12, que continuam sem commit. **Nenhum commit, push, deploy ou envio às lojas foi feito** (pedido da orquestração); os commits `test(u6-NN) … (RED)` / `feat(u6-NN) … (GREEN)` do plano ficam para o mantenedor. Nada em `ios/`, `android/` ou no backend.

## O que foi construído

- **Aba Integrações** (`AppRoute.settingsIntegrations` em `lib/app/route_screens.dart`): cartões Strava e Garmin com esqueleto no primeiro quadro, estado em texto, um botão por estado (Conectar, Desconectar, Tentar de novo), 48 dp, botão abaixo do texto para crescer só na altura com fonte 200%. Desconectar só chama o `DELETE` no botão de confirmação do `ConfirmDialog` (chave `integration_confirm`). Sem Saúde, Google Health nem HealthKit.
- **Camadas** `lib/features/integrations/{data,domain,presentation}` e `integrations_providers.dart`:
  - `data/`: `IntegrationStatusDto` (só `connected`), `IntegrationsApi` (status, token Strava `{code}`, token Garmin `{code, codeVerifier, redirectUri}`, `DELETE` disconnect), `ApiIntegrationsRepository`.
  - `domain/`: `IntegrationAction`, `IntegrationErrorClass` (variantes de `ApiError` + `cancelled`/`expired`/`rejected`/`statusMismatch`), `ConnectOutcome`, `IntegrationsRepository`, `SessionIntegrationStatus` (contrato 8, em memória por sessão, uma busca por provedor, descarta respostas após `ended`) e os usecases `ConnectIntegration`, `ExchangeConnectCode`, `DisconnectIntegration`.
  - `presentation/`: `IntegrationCardState` (freezed), `IntegrationController` (família por provedor), `ConnectReturnHandler` (órfãos `connect`, arranque a frio), `IntegrationsTab`, `widgets/IntegrationCard`.
- **Contrato 8**: interface `IntegrationStatus` em `lib/core/integrations/integration_status.dart` (`isConnected` → `bool?`, `null` quando o servidor não respondeu; `anyConnected`; `changes()` com `(provider, connected)`).
- **Core**:
  - `SecureStore`: uma chave por provedor (`runmind_pending_flow_<provider>`), `readAllPendingFlows`, chave antiga como `legacyPendingFlowKey`; `clear()` apaga as três e a antiga.
  - `ProviderReturns`: um slot por provedor (fluxo, temporizador, `Completer`); `register` encerra só o fluxo do mesmo provedor; `cancel({provider})`; `pendingFlowFor`; `orphanReturnsFor(FlowPurpose)` com um órfão guardado por propósito; `_handleHttps` aceita `login` e `connect`; `init()` migra a chave antiga (válida vai para a chave do provedor, expirada é apagada; a antiga sempre some).
  - `ErrorReporter.integrationFailed` com `failure.action` e `failure.class` na allowlist.
  - `ApiClient.delete` (ver desvios).
- **Login (U2)**: `LoginController` ouve só `orphanReturnsFor(FlowPurpose.login)`; `LoginController.cancel` e o `ReauthenticatorImpl` cancelam só o fluxo do provedor da tentativa.
- **Casca**: `AppShell` faz `ref.watch(connectReturnHandlerProvider)`; o handler para e cancela fluxos `connect` pendentes quando a sessão termina.

## Decisões

- Marca do provedor desenhada em código (cor oficial e inicial), sem `assets/` (resposta padrão do ponto 1).
- `OAuthUrls`/`OAuthSecrets` importados de `lib/features/login/login_providers.dart`, sem duplicar (ponto 2).
- Conexão abre pelo `ProviderReturns.openExternal` (navegador do sistema via `BrowserLauncher`, como o login Strava/Garmin da U2); o retorno `https` não passa pelo `flutter_web_auth_2`.
- Quando a sessão termina, os fluxos `connect` pendentes são cancelados pelo `ConnectReturnHandler`, para que um retorno da conta anterior não troque código para a próxima (NFR2.5).
- `Card(semanticContainer: false)` para o botão manter o próprio rótulo de leitor de tela "<ação> <provedor>".

## Testes e resultados

RED (antes da implementação, 28/dez/2026): todos os arquivos novos de lógica falharam na compilação, por exemplo `Member not found: 'SecureStore.pendingFlowKeyFor'`, `The method 'pendingFlowFor' isn't defined for the type 'ProviderReturns'`, `Error when reading 'lib/features/integrations/data/integrations_api.dart'`, `Error when reading 'lib/features/integrations/domain/integration_action.dart'`.

GREEN e verificação:

| Comando | Resultado |
|---|---|
| `make codegen` | ok (gen-l10n + build_runner) |
| `flutter test test/core/runner_ready_test.dart` | 1 passou |
| Linha de base antes das mudanças (U6 sem `test/features/integrations`) | 160 passaram |
| Comando da U6 (`unit-test-instructions.md`) | **249 passaram** |
| `flutter test --coverage` (suíte inteira) | **502 passaram** |
| `./scripts/check_coverage.sh 60` (suíte inteira) | **90,23%** (3397/3765), piso ok |
| Comando de cobertura da U6 (registro) | 249 passaram; 55,78% só com o subconjunto, abaixo do piso por ser subconjunto (não julga) |
| `flutter analyze` | sem problemas |
| `make secrets` | ok, nenhum segredo |

Testes novos: 5 `SecureStore`, 10 `ProviderReturns`, 2 login, 5 `ErrorReporter`, 7 `IntegrationsApi`, 5 repository, 8 connect, 5 disconnect, 8 status, 10 controller, 6 handler, 13 widget (9 cartão + 4 aba), 5 integração. Ajustados para a chave/fluxo por provedor, sem mudar o que conferem: `provider_returns_{test,flow_test,https_test}`, `storage_test`, `login_controller_test`, `reauthenticator_test`, `sign_in_with_{google,strava,garmin}_test`, `u1_login_chat_test`, `u2_login_test`; `app_shell_test` passou a esperar a aba.

## Não executado

- `flutter build`, `pod install` e qualquer build iOS/Android (fora do escopo; restrição da orquestração).
- `integration_test` em aparelho e a meta de ≤ 2 s em 4G (NFR9.1): ficam para a rodada única em aparelho.
- Commits RED/GREEN por etapa: não feitos (restrição da orquestração).

## Desvios do plano

1. **`ApiClient.delete`** (`lib/core/network/api_client.dart`) e **`MockService.onDelete`** (`test/helpers/mock_server.dart`): o `ApiClient` e o servidor simulado não tinham `DELETE`; o plano não listava esses arquivos. Sem elemento de dados novo.
2. **`openExternal` em vez de `open`/`FakeWebAuth`**: o plano cita `ProviderReturns.open` e o `FakeWebAuth`; o `open` usa o esquema `runmind://` e não recebe o retorno `https`. Usei `openExternal` (mesmo caminho do login U2) e os testes conferem o `FakeBrowserLauncher`.
3. **Teste da U2 `provider_returns_https_test` "discards a return for a connect flow (only login here)"** contradizia a U6 por definição; virou "accepts the return of a connect flow (U6)".
4. **`app_shell_test` "Settings has the four tabs"**: passava por acaso (o toque em "Conta" saía da tela e o "Em breve" achado era o da aba Integrações). Ganhou `ensureVisible` antes do toque e confere a aba Integrações.
5. **Etapa 12, "30 s na troca"**: o prazo é do `ApiClient`; o teste do controller confere o mapeamento `ConnectFailed(timeout)` → `failed(connect, timeout)` sem `fake_async`.
6. **Ordem dos testes de integração**: os 4 testes da Etapa 17 foram escritos no mesmo arquivo do teste da Etapa 2, antes das telas, e só rodaram verdes depois delas. A ordem do contrato pede telas antes; o conteúdo não mudou.
7. **`source-manifest.json` sem gerados**: `*.g.dart`, `*.freezed.dart` e `lib/core/l10n/generated/` são ignorados pelo git no `runmind-app-flutter`; por isso ficam fora do manifest, como pede a orquestração (o plano pedia incluí-los).
8. **`ErrorReporter` (core) importa `IntegrationAction` e `IntegrationErrorClass` da feature**, como a assinatura do plano pede; é uma dependência do core para a feature.
