# Instruções de teste — U1 u1-esqueleto

## Framework e configuração

- `flutter_test` (unidade e widget), `mocktail` para dublês, `http_mock_adapter` para o servidor dio simulado, `fake_async` para os temporizadores (5 min do fluxo pendente, 30 s e 120 s).
- Testes da U1 ficam em `test/core/`, `test/features/login/`, `test/features/chat/`, `test/features/force_update/`, `test/app/` e `test/integration/u1_*`.
- Antes de rodar: `make codegen` no `runmind-app-flutter` (freezed, json_serializable, riverpod_generator e gen-l10n).

## Como rodar só os testes da U1

Rodar a partir da raiz do workspace (`runmid-app`), como está escrito:

```bash
cd ../runmind-app-flutter && flutter test test/core test/features/login test/features/chat test/features/force_update test/app test/integration/u1_login_chat_test.dart test/integration/u1_session_refresh_test.dart
```

Antes do primeiro teste da lógica (Etapa 5 do plano), o mesmo comando roda com só `test/core/runner_ready_test.dart` e precisa passar.

Cobertura da U1, num comando separado (não falha por si):

```bash
cd ../runmind-app-flutter && flutter test --coverage test/core test/features/login test/features/chat test/features/force_update test/app test/integration/u1_login_chat_test.dart test/integration/u1_session_refresh_test.dart
```

## Metas de cobertura

- Piso do time: 60% de linhas no app Flutter (`team.md`), checado por `./scripts/check_coverage.sh 60`. O piso vale para a suíte inteira do projeto montado e é medido pelo Build and Test; uma rodada só dos testes da U1 não o julga.
- Na U1, o comando de verificação da intent (`cd ../runmind-app-flutter && flutter analyze && flutter test --coverage && ./scripts/check_coverage.sh 60`) roda a suíte inteira, que nessa hora é só a U1.

## Dublês

- `FakeSecureStore` e `FakePreferences` em memória, com a opção de falhar a leitura (Etapa 7).
- Servidor dio simulado por serviço (`runmid-api`, `cara-cracha`, `chat-agent`), com contagem de chamadas ao refresh.
- `FakeWebAuth` no lugar do `flutter_web_auth_2` (retorno, cancelamento, erro) e `FakeAppLinks` para o link no arranque a frio.
- Sentry com transporte em memória para inspecionar os eventos depois do `beforeSend`.

## Dados de teste

- JWTs de teste gerados nos helpers, com `sub`, `username`, `email` e `exp` controlados; nunca tokens reais.
- Nenhum teste chama serviço real nem precisa de rede.
