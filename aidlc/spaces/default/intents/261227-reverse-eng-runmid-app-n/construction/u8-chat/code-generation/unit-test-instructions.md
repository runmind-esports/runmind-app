# Instruções de teste — U8 u8-chat

## Framework e configuração

- Ferramentas:
  - `flutter_test` para unidade e widget;
  - `mocktail` para dublês das interfaces de `domain/` (`ChatRepository`, `ConversationsRepository`, `ProjectsRepository`, `AttachmentPicker`), do `IntegrationStatus` (contrato 8) e da `Session`;
  - `http_mock_adapter` para o servidor dio simulado, pelo `test/helpers/mock_server.dart` da U1;
  - `fake_async` para os 120 s do envio, os 30 s das demais chamadas e os 5 minutos em segundo plano da recarga da lista.
- Pacotes novos: `image_picker` e `fl_chart` (produção) e `integration_test` (SDK do Flutter, só para a medição em aparelho). Nenhum pacote novo de teste além desse; sem `video_player`.
- Testes de integração: `test/integration/u8_chat_test.dart`, com o `AppHarness` da U1 (`test/helpers/app_harness.dart`), o `FakeSecureStore`, `Preferences` sobre backend em memória (`test/helpers/fake_preferences.dart`) e um transporte de Sentry simulado.
- Medição de rolagem: `integration_test/conversation_list_scroll_perf_test.dart`, só em aparelho (fora do comando da unidade).
- Testes da U8:
  - `test/features/chat/` (os testes atuais movidos para `presentation/` e os novos de `data/`, `domain/` e `presentation/`);
  - `test/core/network/` (o novo `api_client_methods_test.dart` e os testes atuais do `ApiClient`);
  - `test/core/observability/` (o novo `error_reporter_chat_test.dart` e os testes das outras unidades sobre o mesmo arquivo);
  - `test/core/storage/` (o novo `preferences_integration_alert_test.dart` e os atuais);
  - `test/core/links/` (o novo `safe_url_youtube_test.dart` e os atuais da U10);
  - `test/app/` (menu com a seção de conversas e a rota `chatConversation`);
  - `test/integration/u1_login_chat_test.dart` (o chat mínimo da U1 continua verde) e `test/integration/u8_chat_test.dart`.
- Antes de rodar, no `runmind-app-flutter`: `flutter pub get` e `make codegen` (gen-l10n, freezed, json_serializable e riverpod_generator, pelo Dart do Flutter):

```bash
cd ../runmind-app-flutter && flutter pub get && make codegen
```

## Como rodar só os testes da U8

Rode a partir da raiz do workspace (`runmid-app`), exatamente como está escrito.

**Prontidão do runner.** Etapa 1 do plano, antes do primeiro teste escrito antes:

```bash
cd ../runmind-app-flutter && flutter test test/core/runner_ready_test.dart
```

**Linha de base da reorganização.** Ao fim das Etapas 2 e 3, sem nenhuma asserção mudada:

```bash
cd ../runmind-app-flutter && flutter test test/features/chat test/integration/u1_login_chat_test.dart test/app
```

**Testes da U8.**

```bash
cd ../runmind-app-flutter && flutter test test/features/chat test/core/network test/core/observability test/core/storage test/core/links test/app test/integration/u1_login_chat_test.dart test/integration/u8_chat_test.dart
```

**Durante cada passo RED/GREEN.** O mesmo comando pode ser rodado só com o arquivo da etapa, por exemplo:

```bash
cd ../runmind-app-flutter && flutter test test/features/chat/domain/block_parser_test.dart
```

**Segurança do conteúdo isolada** (renderizador fechado, links, anexos e nada de texto em log ou Sentry):

```bash
cd ../runmind-app-flutter && flutter test test/features/chat/domain/block_parser_test.dart test/features/chat/domain/attachment_validator_test.dart test/core/links/safe_url_youtube_test.dart test/core/observability/error_reporter_chat_test.dart test/features/chat/chat_static_guards_test.dart test/features/chat/presentation/chat_controller_test.dart
```

**Cobertura dos testes da U8.** Comando à parte, sem aplicar o piso:

```bash
cd ../runmind-app-flutter && flutter test --coverage test/features/chat test/core/network test/core/observability test/core/storage test/core/links test/app test/integration/u1_login_chat_test.dart test/integration/u8_chat_test.dart
```

**Medição de rolagem (só em aparelho, Etapa 26).** Não roda no Build and Test; vai à rodada em aparelho (Ponto 2 do plano):

```bash
cd ../runmind-app-flutter && flutter drive --profile --flavor prod --driver=test_driver/integration_test.dart --target=integration_test/conversation_list_scroll_perf_test.dart
```

## Metas de cobertura

- Piso do time: 60% das linhas (`team.md`, NFR5.5). É medido pelo Build and Test na suíte inteira do app montado, com `scripts/check_coverage.sh 60`; uma rodada só com os testes da U8 não julga esse piso. Se um comando desta unidade sair diferente de zero só por esse limite com todos os testes passando, isso é registrado com os resultados, não como teste falhando.
- Meta própria da unidade: `BlockParser`, `AttachmentValidator`, `SafeUrl` e `ChatController` com caminhos de sucesso e de falha exercitados (security-design "Testes de segurança"); medição de rolagem com p90 de build e de raster ≤ 16 ms e ≤ 5% de quadros perdidos (NFR9.2), anotada na rodada em aparelho.
- Nenhum limite é baixado para um passo passar.

## Dublês e simulações

- **Texto-marcador:** os testes de privacidade usam `"texto-marcador-123"` na mensagem, no título e no nome do anexo, e conferem que ele não aparece no `ErrorReporter`, em eventos ou breadcrumbs do Sentry, no `toString()` de `ChatMessage`, `PendingMessage`, `Block`, `Attachment` e do estado, nem nas `Preferences` ou no `FakeSecureStore`.
- **Dublês gravadores:** um `ErrorReporter` com transporte em memória e o backend de `Preferences` em memória gravam tudo que recebem; o teste procura o marcador no que foi gravado.
- **Seletor de imagens:** `FakeAttachmentPicker` devolve caminhos de arquivos temporários criados pelo teste (`Directory.systemTemp.createTempSync`), com os bytes iniciais de JPEG, PNG, GIF, WebP e de um PDF, e arquivos esparsos de 20 MB, 20 MB + 1 byte e 33 MB sem carregar o conteúdo na memória. Nada de `image_picker` real em teste.
- **Abridor de links:** dublê do `launchUrl` que grava a URI e o `LaunchMode`.
- **`IntegrationStatus`:** dublê com `anyConnected()` controlado e um `StreamController` para `changes()`.
- **Ciclo de vida:** `tester.binding.handleAppLifecycleStateChanged` para `paused`/`resumed` com o relógio do `fake_async` (recarga depois de 5 minutos).
- **Servidor simulado:** lista com páginas de 30 (e uma de 500 itens no total para a lista longa), `projectId` presente e ausente; detalhe com mensagens `user`/`assistant`, `content` em texto puro e em JSON `{blocks: [...]}` com os 19 tipos, tipo desconhecido e `<script>`; `PATCH .../title`, `PATCH .../move`, `DELETE`; projetos `GET`/`POST`/`PUT`/`DELETE`; envio com 200 (com e sem `title`), 429, 503, sem conexão e tempo esgotado; 404 ao abrir; 401 seguido de renovação no multipart.
- **Sessão:** `Session.changes` controlado pelo teste para emitir `Authenticated(sub)`, troca de `sub` e `SessionEnded`.

## Dados de teste

- Fixtures JSON em `test/features/chat/fixtures/` (página de conversas, conversa com blocos de cada tipo, conversa com tabela de 200 linhas, bloco desconhecido, lista de projetos, corpo de 429 de saldo). Nenhum dado real de corredor; nenhum segredo; URLs de imagem e vídeo de exemplo com `https://i.ytimg.com/...` e `https://www.youtube.com/watch?v=...` (o servidor simulado não baixa imagens: o teste de widget usa um `HttpOverrides` que responde 1 pixel).
