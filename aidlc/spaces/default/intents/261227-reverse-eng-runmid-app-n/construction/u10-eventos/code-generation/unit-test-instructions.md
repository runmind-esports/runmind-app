# Instruções de teste — U10 u10-eventos

## Framework e configuração

- `flutter_test` (unidade e widget), `mocktail` para dublês, `http_mock_adapter` para o servidor dio simulado (via `test/helpers/mock_server.dart` da U1), `fake_async` para o atraso de 2 s do skeleton e para a busca em curso. Nada novo no `pubspec.yaml`.
- Os testes de integração ficam em `test/integration/` e usam o `AppHarness` da U1 com servidor simulado, como os da U1; o pacote `integration_test` (aparelho) não é usado nesta unidade.
- Testes da U10:
  - `test/core/links/safe_url_test.dart`;
  - `test/core/network/api_client_cancel_test.dart` (mais o `api_client_test.dart` da U1, que precisa continuar verde);
  - `test/core/observability/error_reporter_failure_test.dart`, só se a Etapa 4 criar o `reportFailure` (mais o `error_reporter_test.dart` da U1);
  - `test/features/events/data/`, `test/features/events/domain/`, `test/features/events/presentation/`;
  - `test/integration/u10_events_test.dart`;
  - `test/app/app_shell_test.dart`, ajustado na Etapa 6 porque a rota `events` deixa de ser "Em breve".
- Antes de rodar: `make codegen` no `runmind-app-flutter` (gen-l10n, freezed, json_serializable e riverpod_generator):

```bash
cd ../runmind-app-flutter && make codegen
```

## Como rodar só os testes da U10

Rodar a partir da raiz do workspace (`runmid-app`), como está escrito.

Prontidão do runner (Etapa 1 do plano, antes do primeiro teste escrito antes):

```bash
cd ../runmind-app-flutter && flutter test test/core/runner_ready_test.dart
```

Testes da U10 (as pastas `test/core/network` e `test/core/observability` entram inteiras para que os testes da U1 nos arquivos alterados rodem junto, e para que o comando sirva com ou sem o arquivo da Etapa 4):

```bash
cd ../runmind-app-flutter && flutter test test/core/links test/core/network test/core/observability test/features/events test/integration/u10_events_test.dart test/app/app_shell_test.dart
```

Durante cada passo RED/GREEN, o mesmo comando pode ser rodado só com o arquivo da etapa, por exemplo:

```bash
cd ../runmind-app-flutter && flutter test test/features/events/presentation/events_controller_test.dart
```

Cobertura dos testes da U10, num comando separado (não aplica o piso):

```bash
cd ../runmind-app-flutter && flutter test --coverage test/core/links test/core/network test/core/observability test/features/events test/integration/u10_events_test.dart test/app/app_shell_test.dart
```

## Metas de cobertura

- Piso do time: 60% de linhas no app Flutter (`team.md`; substitui os 80% do escopo `mvp`), checado por `./scripts/check_coverage.sh 60`. O piso vale para a suíte inteira do projeto montado e é medido pelo Build and Test com o comando de verificação da intent (`cd ../runmind-app-flutter && flutter analyze && flutter test --coverage && ./scripts/check_coverage.sh 60`); uma rodada só dos testes da U10 não o julga.
- A U10 não tem meta de cobertura própria. Nenhum limite de cobertura é alterado.

## Dublês

- `RegistrationOpener` dublê (`mocktail`) nos testes do `OpenRegistration`, do controller e das telas; no `AppHarness`, entra pelo parâmetro novo `overrides`.
- Função dublê de `launchUrl` (e uma de `canLaunchUrl` com contador) no `registration_launcher_test.dart`; nada chama o `url_launcher` de verdade.
- `EventsRepository` e usecases dublês (`mocktail`) nos testes de domínio e do controller; o `ApiEventsRepository` e o `EventsApi` usam o `MockService` do `runmid-api` simulado (`https://runmid.test`), com contagem de chamadas a `/api/v1/events`.
- `ErrorReporter`: os testes leem os eventos depois do `beforeSend`, como no `error_reporter_test.dart` da U1, para conferir que nenhuma URL de teste aparece.
- `CancelToken` real do dio, para provar o cancelamento pelo chamador e pela sessão.

## Dados de teste

- Eventos de teste montados nos próprios testes, no formato do `EventResponse` do `runmid-api` (`id`, `title`, `description`, `coverImageUrl`, `eventDate` ISO-8601, `location`, `distances`, `registrationUrl`, `discountEnabled`, `discountLabel`, mais `active`, `createdBy` e `createdAt` para provar que são ignorados).
- URLs de teste com marcador fácil de procurar (por exemplo `https://inscricao.test/evento?token=SEGREDO-TESTE`) para conferir que não chegam aos relatos.
- Um item com `eventDate` inválido, um com `distances: null`, um com `coverImageUrl` `http` e um com `<b>x</b>` no título.
- JWTs de teste dos helpers da U1; nunca tokens reais. Nenhum teste chama serviço real nem precisa de rede.
