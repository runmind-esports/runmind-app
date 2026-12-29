# Instruções de teste — U9 u9-plano-triagem

## Framework e configuração

- Ferramentas:
  - `flutter_test` para unidade e widget;
  - `mocktail` para dublês das interfaces de `domain/` (`PlanRepository`, `TriageRepository`, `PauseMarker`) e da `Session`;
  - `http_mock_adapter` para o servidor dio simulado, pelo `test/helpers/mock_server.dart` da U1;
  - `fake_async` para os 30 s de tempo limite e o atraso de 2 s do esqueleto.
- Nenhum pacote novo, de produção ou de teste.
- Testes de integração: `test/integration/u9_plan_triage_test.dart`, com o `AppHarness` da U1 (`test/helpers/app_harness.dart`), o `FakeSecureStore`, `Preferences` sobre backend em memória e um transporte de Sentry simulado. O pacote `integration_test` (aparelho) não é usado nesta unidade.
- Testes da U9:
  - `test/features/plan/` e `test/features/triage/`;
  - `test/core/network/` (o novo `api_client_sensitive_test.dart` e os testes atuais do `ApiClient`);
  - `test/core/observability/` (os novos `error_reporter_triage_test.dart` e `error_reporter_filter_test.dart` e os testes das outras unidades sobre o mesmo arquivo);
  - `test/core/storage/` (o novo `preferences_triage_pause_test.dart` e os atuais);
  - `test/app/` (a rota `plan` deixa de abrir "Em breve");
  - `test/integration/u9_plan_triage_test.dart`.
- Antes de rodar, no `runmind-app-flutter`: `flutter pub get` e `make codegen` (gen-l10n, freezed, json_serializable e riverpod_generator, pelo Dart do Flutter):

```bash
cd ../runmind-app-flutter && flutter pub get && make codegen
```

## Como rodar só os testes da U9

Rode a partir da raiz do workspace (`runmid-app`), exatamente como está escrito.

**Prontidão do runner.** Etapa 1 do plano, antes do primeiro teste escrito antes:

```bash
cd ../runmind-app-flutter && flutter test test/core/runner_ready_test.dart
```

**Testes da U9.**

```bash
cd ../runmind-app-flutter && flutter test test/features/plan test/features/triage test/core/network test/core/observability test/core/storage test/app test/integration/u9_plan_triage_test.dart
```

**Durante cada passo RED/GREEN.** O mesmo comando pode ser rodado só com o arquivo da etapa, por exemplo:

```bash
cd ../runmind-app-flutter && flutter test test/features/triage/presentation/triage_controller_test.dart
```

**Prova do ADR-006 isolada** (texto do relato fora de log, Sentry e aparelho):

```bash
cd ../runmind-app-flutter && flutter test test/features/triage/presentation/triage_controller_test.dart test/features/triage/adr006_no_persistence_test.dart test/core/network/api_client_sensitive_test.dart test/core/observability/error_reporter_filter_test.dart
```

**Cobertura dos testes da U9.** Comando à parte, sem aplicar o piso:

```bash
cd ../runmind-app-flutter && flutter test --coverage test/features/plan test/features/triage test/core/network test/core/observability test/core/storage test/app test/integration/u9_plan_triage_test.dart
```

## Metas de cobertura

- Piso do time: 60% das linhas (`team.md`, NFR5.5). É medido pelo Build and Test na suíte inteira do app montado, com `scripts/check_coverage.sh 60`; uma rodada só com os testes da U9 não julga esse piso. Se um comando desta unidade sair diferente de zero só por esse limite com todos os testes passando, isso é registrado com os resultados, não como teste falhando.
- Meta própria da unidade: todo arquivo de `lib/features/triage/` e `PauseMarker`/`WeekView` com caminhos de sucesso e de falha exercitados (security-design "Testes de segurança").
- Nenhum limite é baixado para um passo passar.

## Dublês e simulações

- **Marcador do relato:** todos os testes de privacidade usam `"dor-joelho-marcador-7731"` e conferem que ele não aparece em `Preferences`, `SecureStore`, `ErrorReporter`, eventos ou breadcrumbs do Sentry, `toString()` de estado, de pedido ou de erro.
- **Dublês gravadores:** `RecordingPreferencesBackend`, `FakeSecureStore` e um `ErrorReporter` com transporte em memória gravam tudo que recebem; o teste procura o marcador no que foi gravado.
- **Relógio:** o `clockProvider` é sobrescrito com uma data fixa para `WeekView.derive`, pular só em dia futuro e a data da pausa.
- **Servidor simulado:** respostas de `semana-atual` com `planoDias: [{numero, dias[7]}]`, `km` como string, dias concluídos, pulados e com `ajustadoMotivo`; 404 `{code: NOT_CLASSIFIED}`; 204 do `skip`; 201 do `triage` com `status: restrito` e com outro status; 500, 422, sem conexão e timeout.
- **Sessão:** `Session.changes` controlado pelo teste para emitir `Authenticated(sub)` e `SessionEnded`.

## Dados de teste

- Fixtures JSON em `test/features/plan/fixtures/` (semana normal, semana readaptada, semana vazia, perfil de treino) e `test/features/triage/fixtures/` (201 restrito, 201 registrado). Nenhum dado real de corredor; nenhum segredo.
