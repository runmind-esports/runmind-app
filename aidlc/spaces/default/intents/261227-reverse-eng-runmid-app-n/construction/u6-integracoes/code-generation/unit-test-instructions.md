# Instruções de teste — U6 u6-integracoes

## Framework e configuração

- Ferramentas:
  - `flutter_test` para unidade e widget;
  - `mocktail` para dublês das interfaces de `domain/` (`IntegrationsRepository`, `IntegrationStatus`) e da `Session` nos testes de controller;
  - `http_mock_adapter` para o servidor dio simulado, pelo `test/helpers/mock_server.dart` da U1;
  - `fake_async` para os 5 min do fluxo pendente e os 30 s da troca, da releitura do status e do `DELETE`.
- Nenhum pacote novo, de produção ou de teste.
- Testes de integração: ficam em `test/integration/u6_integrations_test.dart` e usam o `AppHarness` da U1 (`test/helpers/app_harness.dart`), com o `FakeWebAuth`, o `FakeAppLinks` e o `FakeBrowserLauncher` (`test/helpers/fake_links.dart`) e o `FakeSecureStore`. O pacote `integration_test` (aparelho) não é usado nesta unidade; a meta de ≤ 2 s em 4G (NFR9.1) fica para a rodada em aparelho.
- Testes da U6:
  - `test/features/integrations/data/`, `test/features/integrations/domain/`, `test/features/integrations/presentation/`;
  - `test/core/provider_returns/` (os arquivos atuais e o novo `provider_returns_per_provider_test.dart`);
  - `test/core/storage/` (o `storage_test.dart` atual e o novo `secure_store_pending_flows_test.dart`);
  - `test/core/observability/` (o novo `error_reporter_integrations_test.dart` e os testes da U1, U2, U10 e U12 sobre o mesmo arquivo);
  - `test/features/login/`, porque o `LoginController`, o `Reauthenticator` e os usecases de login usam o `ProviderReturns` alterado;
  - `test/integration/u6_integrations_test.dart`, mais `u2_login_test.dart` e `u1_login_chat_test.dart`, que olham o fluxo pendente;
  - `test/app/`, porque a aba Integrações deixa de abrir "Em breve" e a casca liga o `ConnectReturnHandler`.
- Antes de rodar, no `runmind-app-flutter`: `flutter pub get` e `make codegen` (gen-l10n, freezed, json_serializable e riverpod_generator, pelo Dart do Flutter; o `dart` do PATH é de outro SDK):

```bash
cd ../runmind-app-flutter && flutter pub get && make codegen
```

## Como rodar só os testes da U6

Rode a partir da raiz do workspace (`runmid-app`), exatamente como está escrito.

**Prontidão do runner.** Etapa 1 do plano, antes do primeiro teste escrito antes:

```bash
cd ../runmind-app-flutter && flutter test test/core/runner_ready_test.dart
```

**Testes da U6.** As pastas `test/core/provider_returns`, `test/core/storage`, `test/core/observability` e `test/features/login` entram inteiras para que os testes da U1, U2, U10 e U12 sobre os arquivos alterados rodem junto:

```bash
cd ../runmind-app-flutter && flutter test test/features/integrations test/core/provider_returns test/core/storage test/core/observability test/features/login test/integration/u6_integrations_test.dart test/integration/u2_login_test.dart test/integration/u1_login_chat_test.dart test/app
```

**Durante cada passo RED/GREEN.** O mesmo comando pode ser rodado só com o arquivo da etapa, por exemplo:

```bash
cd ../runmind-app-flutter && flutter test test/features/integrations/presentation/integration_controller_test.dart
```

**Cobertura dos testes da U6.** Fica num comando separado e não aplica o piso:

```bash
cd ../runmind-app-flutter && flutter test --coverage test/features/integrations test/core/provider_returns test/core/storage test/core/observability test/features/login test/integration/u6_integrations_test.dart test/integration/u2_login_test.dart test/integration/u1_login_chat_test.dart test/app
```

**Checagem de segredos.** Também é um comando à parte; ele não roda teste e confere que nenhum `client_secret` entrou no app (R-01, NFR2.4):

```bash
cd ../runmind-app-flutter && make secrets
```

## Metas de cobertura

- **Piso do time:** 60% de linhas no app Flutter (`team.md`; substitui os 80% do escopo `mvp`), checado por `./scripts/check_coverage.sh 60`.
  - O piso vale para a suíte inteira do projeto montado. Quem mede é o Build and Test, com o comando de verificação da intent: `cd ../runmind-app-flutter && flutter analyze && flutter test --coverage && ./scripts/check_coverage.sh 60`.
  - Uma rodada só dos testes da U6 não julga o piso. Se o comando de cobertura da U6 sair com erro só por limite, com todos os testes passando, isso é registrado e não é teste falho.
- **Meta própria:** a U6 não tem. Nenhum limite de cobertura é alterado.

## Volume (Standard: 5 a 8 por componente)

| Componente | Arquivo de teste | Testes | Ordem |
|---|---|---|---|
| fatia mínima Strava | `test/integration/u6_integrations_test.dart` | 1 | antes (Etapa 2) |
| `SecureStore` por provedor | `test/core/storage/secure_store_pending_flows_test.dart` | 5 | antes |
| `ProviderReturns` por provedor | `test/core/provider_returns/provider_returns_per_provider_test.dart` | 10 | antes |
| login só com órfãos `login` | `test/features/login/presentation/login_controller_test.dart` | 2 | antes |
| `ErrorReporter.integrationFailed` | `test/core/observability/error_reporter_integrations_test.dart` | 5 | antes |
| `IntegrationsApi` | `test/features/integrations/data/integrations_api_test.dart` | 7 | antes |
| `ApiIntegrationsRepository` | `test/features/integrations/data/integrations_repository_impl_test.dart` | 5 | antes |
| `ConnectIntegration` / `ExchangeConnectCode` | `test/features/integrations/domain/connect_integration_test.dart` | 8 | antes |
| `DisconnectIntegration` | `test/features/integrations/domain/disconnect_integration_test.dart` | 5 | antes |
| `SessionIntegrationStatus` (contrato 8) | `test/features/integrations/domain/session_integration_status_test.dart` | 8 | antes |
| `IntegrationController` | `test/features/integrations/presentation/integration_controller_test.dart` | 10 | antes |
| `ConnectReturnHandler` | `test/features/integrations/presentation/connect_return_handler_test.dart` | 6 | antes |
| aba e cartões | `test/features/integrations/presentation/integrations_tab_test.dart`, `widgets/integration_card_test.dart` | 13 | depois |
| integração completa | `test/integration/u6_integrations_test.dart` | 4 | depois |

## Dublês

- **Navegador e links:** `FakeWebAuth` e `FakeAppLinks` da U1 (`test/helpers/fake_links.dart`) entregam os links `https://<WEB_ORIGIN>/auth/{strava,garmin}/callback`, inclusive como link inicial no arranque a frio; o teste confere o modo passado ao lançador (navegador do sistema, nunca WebView).
- **Servidor:** `mock_server.dart` com `GET /api/v1/{strava,garmin}/status`, `POST /api/v1/{strava,garmin}/token` e `DELETE /api/v1/{strava,garmin}/disconnect`; conta chamadas para provar "1 chamada por toque" e "nenhuma repetição".
- **Armazenamento:** `FakeSecureStore` (`test/helpers/fake_secure_store.dart`), para conferir as chaves `runmind_pending_flow_<provider>` e a migração da chave antiga.
- **Sessão:** `Session` real sobre os dublês da U1, com `ended` disparado pelo teste; ou `mocktail` nos testes de unidade do `SessionIntegrationStatus`.
- **Relatórios:** os testes do `ErrorReporter` chamam `beforeSend` direto com eventos montados; os do controller e do handler recebem um relator falso e conferem um evento por falha.
- **Segredos:** `OAuthSecrets` com `Random` semeado nos testes de unidade; vetores da RFC 7636 da U2 para o `challenge`.

## Dados de teste

- Valores conhecidos e falsos de `code`, `state` e `verifier` (por exemplo `test-code-6f1a`, `test-state-…`), procurados nos eventos e no log de depuração para provar que nada sensível sai (NFR2.6).
- Respostas de status com chaves a mais (`athleteId`, `garminUserId`, `expiresAt`, `isExpired`) para provar que só `connected` é lido.
- Duas contas (`test/helpers/test_jwt.dart`) para o teste de troca de conta do contrato 8.
- Nada de rede real, de chave real nem de conta real de Strava ou Garmin.
