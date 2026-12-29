# Plano de geração de código — U8 u8-chat

## Summary

- Builds: o chat completo do app Flutter sobre o envio mínimo da U1: primeiro a reorganização de `lib/features/chat/` em `data/` / `domain/` / `presentation/` sem perder comportamento nem testes; depois a lista paginada de conversas no menu lateral (500 itens sem travar), abrir/criar/renomear/excluir/mover (renomear e mover por `PATCH`), projetos com ícone (nome até 50 caracteres), os 19 tipos de bloco como widgets nativos com fallback restrito, vídeo do YouTube como cartão (sem `video_player`), anexos de imagem validados pelos bytes, "Não enviada" com [ Tentar de novo ], cartão de limite C8 e alerta W13
- Touches: `../runmind-app-flutter` — reorganiza e amplia `lib/features/chat/` e `test/features/chat/`; cria `test/integration/u8_chat_test.dart` e `integration_test/conversation_list_scroll_perf_test.dart`; ajusta no core `lib/core/network/api_client.dart` (`put`, `patch`, `postMultipart`), `lib/core/observability/error_reporter.dart` (tags `failure.path` e `failure.block_type`), `lib/core/storage/preferences.dart` (chave `runmind_integration_alert_dismissed`), `lib/core/links/safe_url.dart` (YouTube e miniatura `ytimg.com`), `lib/core/l10n/arb/app_{pt,en}.arb`, `lib/app/app_shell.dart` (seção de conversas no menu), `lib/app/route_screens.dart` (rota `chatConversation`) e `pubspec.yaml`/`pubspec.lock` (`image_picker`, `fl_chart`, `integration_test`)
- Tests: cerca de 149 testes novos — 108 de unidade da lógica (escritos antes, falhando primeiro), 34 de widget das telas (depois), 6 de integração com o servidor simulado e 1 de medição em aparelho; mais os 8 testes atuais do chat e o `u1_login_chat_test.dart`, movidos/adaptados e verdes ao fim de cada etapa

Fontes: `functional-design/functional-spec.md` (endpoints, Fluxos 1 a 7, máquina de estados, casos de borda) e `frontend-components.md` (hierarquia, componentes, chaves de teste, testes previstos); `nfr-requirements/` (performance-requirements, security-requirements, tech-stack-decisions); `nfr-design/` (logical-components, performance-design, security-design); `infrastructure-design/` (infrastructure-specification, monitoring-design, cicd-pipeline); `inception/contract-design/contract-summary.md` (contratos 6, 8 e 9); `inception/units-generation/unit-of-work.md` (U8); `inception/user-stories/stories.md` (US4.1, AC4.1.2 a AC4.1.8); `inception/requirements-analysis/requirements.md` (FR4.1 a FR4.8, NFR9). Onde o NFR Design corrige a functional-spec, vale o NFR Design: `PATCH` em renomear e mover, nome de projeto com 50 caracteres, sem `video_player`.

Testing Contract: `custom` (`sha256:4630f7c7de302603a75b7e2a6fad7b109c312d533b897ab229e020b526a2bfe9`). Lógica (domínio, estado, serviços) com teste escrito antes, falhando, e depois passando; telas com testes de widget e de integração depois de prontas. Estratégia Standard: 5 a 8 testes por componente (mais nos componentes de segurança). O piso de 60% de linhas é medido pelo Build and Test na suíte inteira.

Código conferido em 28/dez/2026, só leitura (`runmind-app-flutter`; `runmid-chat-agent` e a web só lidos):
- `lib/features/chat/` é plana: `chat_api.dart` (`ChatApi.send`, `messagePath`, `sendTimeout` 120 s, provider `chatApi`), `chat_models.dart` (freezed: `SendMessageRequest`, `SendMessageResponse`, `ChatMessage {id, author, text, failed}`, `ChatPhase`, `ChatState`, `ApiErrorKind`), `chat_controller.dart` (`ChatController` keepAlive, `send`/`retry`), `chat_screen.dart` (C2, chaves `chat.input`, `chat.send`, `chat.retry`, `chat.notSent`, `chat.typing`). Só `lib/app/route_screens.dart` importa a feature. Testes: `test/features/chat/chat_controller_test.dart` (5), `chat_screen_test.dart` (3) e `test/integration/u1_login_chat_test.dart` (1); `test/app/app_shell_test.dart` toca o menu.
- `lib/core/network/api_client.dart`: só `get`, `post`, `delete`, com `sensitive`, renovação única no 401, 426, 429 → `ApiError.rateLimited`; não há `put`, `patch` nem multipart.
- `lib/core/observability/error_reporter.dart`: `reportFailure(code, tags)` com allowlist `failure.*` e `reportApiFailure(code, ApiError)` (U9); não há `failure.path`.
- `lib/core/storage/preferences.dart`: `Preferences.keys` com tema, idioma, versão mínima, `runmind_triage_pause` e `runmind_wipe_pending`.
- `lib/core/links/safe_url.dart`: `SafeUrl.link` (`http`/`https`) e `SafeUrl.media` (`https`).
- `lib/core/integrations/integration_status.dart` (contrato 8) e `integrationStatusProvider` em `lib/features/integrations/integrations_providers.dart`.
- `lib/app/app_shell.dart`: `NavigationDrawer` com as cinco áreas e "Sair"; `lib/core/routing/app_routes.dart` já tem `chatConversation('/chat/:conversationId')`, `plans` e `settingsIntegrations`.
- `pubspec.yaml`: sem `image_picker`, `fl_chart`, `video_player`, WebView ou parser de HTML/Markdown; `url_launcher` já está. Não há pasta `integration_test/`.
- `runmid-chat-agent/cmd/api/init.go`: `GET /chat/conversations/list`, `GET`/`DELETE /chat/conversations/:id`, `PATCH /chat/conversations/:id/title`, `PATCH /chat/conversations/:id/move`, `POST /chat/message`, `POST /chat/conversations/:id/message`, `POST /chat/message/attachments`, `GET`/`POST /chat/projects`, `PUT`/`DELETE /chat/projects/:id`.
- `runmid-chat-agent/internal/adapters/incoming/http/dto/chat_dto.go` e `project_dto.go`: lista `{conversations[{id, title, projectId?, createdAt, updatedAt}], total, page, limit, totalPages}`; detalhe `{id, title, messages[{id, role, content, timestamp, attachments[{id, mimeType, imageUrl, ...}]}]}`; título `{title}` 1 a 100; mover `{projectId}` (nulo tira do projeto); projeto `{name, icon}` com `max=100`; mensagem `max=32000`.
- `runmid-chat-agent/internal/core/domain/content_blocks.go`: o `content` do coach pode ser JSON `{blocks: [...]}`; tipos `paragraph`, `heading`, `list`, `table`, `image`, `video`, `chart`, `card`, `code`, `quote`, `embed`, `grid`, `hero-card`, `skill-list`, `item-card` (com hífen); gráficos `line`, `bar`, `pie`, `radar`, `area`, `doughnut`. A web (`useChat.ts`) aceita texto puro quando não é JSON.
- Web `IconPicker.tsx`: 39 ícones (`Folder` ... `Medal`).
- `ios/Runner/Info.plist`: sem `NSCameraUsageDescription` nem `NSPhotoLibraryUsageDescription`.

Repositório de destino: `/Users/douglas.mesquita/Documents/runmid/runmind-app-flutter`, em `main`, push direto (`team.md`). Commits no formato `tipo(u8-NN): descrição (IDs)`, só com `git add` de caminhos explícitos (há trabalho de outras unidades sem commit; nenhum `git add -A`). **Backend intocado** (C-T1): o app usa as rotas acima do `chat-agent` como estão; `runmid-api` não é tocado. **Não toca:** `ios/` (nem `Info.plist`, `InfoPlist.strings`, `project.pbxproj`, `Podfile.lock`; nenhum `pod install` nesta unidade), `android/` (o seletor de fotos do sistema não pede permissão), nem `lib/features/{plan,triage,training,events,subscription,consumption,login,integrations,onboarding,account,whatsapp}/`. A U11 (Treino) foi adiada e nada aqui depende dela. Nenhum segredo e nenhuma chave nova em `env/*.json`.

## Estrutura da feature

`project.md`: toda feature do app em `data/` / `domain/` / `presentation/`, com interface de repository e usecases; o `chat/` é reorganizado nesta unidade. Testes espelhados em `test/features/chat/`.

```
lib/features/chat/
  chat_providers.dart                 # providers Riverpod; o único arquivo que lê integrationStatusProvider (U6), exposto como IntegrationStatus (contrato 8)
  data/
    chat_dtos.dart                    # SendMessageRequest/Response (movidos), ConversationPageDto, ConversationItemDto, ConversationDetailDto, MessageDto, AttachmentDto, ProjectDto
    chat_api.dart                     # movido; + list, open, rename, move, delete, projects CRUD, sendToConversation, sendWithAttachments
    chat_repository_impl.dart
    conversations_repository_impl.dart
    projects_repository_impl.dart
    attachment_picker_impl.dart       # sobre image_picker (galeria), sem cópia própria
  domain/
    chat_message.dart                 # ChatMessage, ChatAuthor, MessageStatus, PendingMessage (movido e ampliado)
    conversation.dart                 # ConversationSummary, Conversation
    project.dart                      # Project, ProjectIcon (39 ícones da web)
    attachment.dart                   # Attachment, AttachmentRejection
    blocks/
      block.dart                      # sealed Block (19 tipos) + UnknownBlock
      block_parser.dart               # content -> List<Block>; nunca lança
    chat_repository.dart              # interface
    conversations_repository.dart     # interface
    projects_repository.dart          # interface
    attachment_picker.dart            # interface
    attachment_validator.dart
    input_validators.dart             # mensagem, título, nome de projeto
    usecases/
      send_message.dart               # movido da lógica do controller
      open_conversation.dart
      manage_conversation.dart        # renomear, mover, excluir
      manage_project.dart             # criar, renomear, excluir
  presentation/
    chat_state.dart                   # movido (ChatState, ChatPhase, ApiErrorKind) + limite
    chat_controller.dart              # movido; family por conversationId
    conversation_list_controller.dart # páginas, ações, recarga após 5 min
    projects_controller.dart
    integration_alert_controller.dart
    chat_screen.dart                  # movido; C1/C2/C5
    widgets/
      message_list.dart, user_bubble.dart, coach_message.dart, limit_card.dart,
      integration_alert.dart, composer.dart, attachment_strip.dart
      blocks/{block_renderer,block_boundary,restricted_fallback,text_blocks,table_block,
              media_blocks,card_blocks,chart_block,skill_list_block}.dart
    drawer/
      conversation_drawer_section.dart  # "Nova conversa", projetos, lista lazy
      conversation_tile.dart, project_group.dart,
      conversation_actions_sheet.dart, project_form_sheet.dart, move_to_project_sheet.dart
```

`lib/app/app_shell.dart` só monta `ConversationDrawerSection` dentro do `NavigationDrawer` existente; `lib/app/route_screens.dart` liga `AppRoute.chat` e `AppRoute.chatConversation` à `ChatScreen`. O C8 navega por `AppRoute.plans` (contrato 9) e o W13 por `AppRoute.settingsIntegrations`, sem importar a U12 nem telas da U6.

## Elementos de dados

| Elemento | Onde | Quem pede |
|---|---|---|
| `SendMessageRequest {message, conversationId?}` e `SendMessageResponse {response, conversationId, timestamp?, title?}` (movidos, sem mudança; `imageResults` ignorado) | `lib/features/chat/data/chat_dtos.dart` | U1; functional-spec Fluxo 2; FR4.3 |
| `ConversationPageDto {conversations, total, page, limit, totalPages}` e `ConversationItemDto {id, title, projectId?, createdAt, updatedAt}` (chaves a mais ignoradas) | `data/chat_dtos.dart` | functional-spec Fluxo 1; AC4.1.2; NFR9.4 |
| `ConversationDetailDto {id, title, messages}`, `MessageDto {id, role, content, timestamp}` e `AttachmentDto {id, mimeType, imageUrl}` (`fileName`, `fileSize` e `visionAnalysis` não são lidos) | `data/chat_dtos.dart` | functional-spec Fluxos 2 e 6; AC4.1.3, AC4.1.7; NFR2.10 |
| `ProjectDto {id, name, icon, createdAt, updatedAt}` | `data/chat_dtos.dart` | functional-spec Fluxo 5; AC4.1.6 |
| Corpos `{title}` (renomear, `PATCH`), `{projectId}` com nulo para tirar do projeto (mover, `PATCH`), `{name, icon}` (criar/renomear projeto) | `data/chat_api.dart` | performance-design "Rotas do `chat-agent` conferidas"; security-design NFR2.12 |
| Multipart `message`, `image_0` a `image_4`, `conversationId` | `data/chat_api.dart` | performance-design "Rotas" e "Multipart"; AC4.1.7 |
| `ConversationSummary {id, title, projectId?, updatedAt}` e `Conversation {id, title, messages}` | `domain/conversation.dart` | frontend-components `ConversationsRepository`; Fluxos 1 e 2 |
| `Project {id, name, icon}` e `enum ProjectIcon` (39 valores do `IconPicker.tsx` da web; valor desconhecido lido como `folder`) | `domain/project.dart` | security-design NFR2.12 ("ícone só entre os da web"); AC4.1.6 |
| `ChatMessage {id, author, blocks, attachments, status}`, `enum MessageStatus {sending, sent, notSent, limited}` e `PendingMessage {text, attachmentPaths, conversationId?}`; `toString()` sem texto nem caminho | `domain/chat_message.dart` | functional-spec "Máquina de estados"; performance-design "[ Tentar de novo ]"; security-design NFR2.10 |
| `Attachment {path, sizeBytes, format}`, `enum AttachmentFormat {jpeg, png, gif, webp}` e `enum AttachmentRejection {format, tooLarge, totalTooLarge, tooMany}` | `domain/attachment.dart` | functional-spec Fluxo 6; security-design NFR2.9; NFR9.7 |
| `sealed class Block` com `ParagraphBlock`, `HeadingBlock {level}`, `ListBlock {ordered, items}`, `QuoteBlock {author}`, `CodeBlock {language}`, `TableBlock {headers, rows}`, `ImageBlock {url, alt, caption}`, `VideoBlock {url, thumbnail, content, duration}`, `VideoCardBlock`, `EmbedBlock {provider, url}`, `CardBlock {title, content, image, metadata}`, `ItemCardBlock {title, description, image}`, `HeroCardBlock {name, image, content}`, `GridBlock {columns, gridItems}`, `ChartBlock {chartType, title, labels, datasets}`, `AchievementBlock`, `SkillListBlock {skills}`, `WeekSummaryBlock`, `WorkoutCardBlock`, e `UnknownBlock {type, plainText?}`; nomes com hífen (`hero-card`) e sublinhado (`hero_card`) aceitos | `domain/blocks/block.dart` | functional-spec Fluxo 3; security-design "Renderizador fechado"; `content_blocks.go` |
| `ConversationListState {items, nextPage, hasMore, loading, pageError}` | `presentation/conversation_list_controller.dart` | performance-design "Lista de conversas" |
| `ChatState` ganha `limitReached` e passa a ter uma instância por `conversationId` (nulo = conversa nova) | `presentation/chat_state.dart` | functional-spec Fluxo 4; logical-components (`ChatController` por conversa) |
| Chave `runmind_integration_alert_dismissed` em `Preferences.keys`, valor lista JSON de `sub`; `isIntegrationAlertDismissed(sub)` e `dismissIntegrationAlert(sub)` | `lib/core/storage/preferences.dart` | security-design "Dispensa do alerta W13"; NFR2.13; AC4.1.8 |
| Tags `failure.path` (caminho com `{id}` trocado por `:id`, sem query) e `failure.block_type` (até 40 caracteres `[a-z_]`) na allowlist; `reportApiFailure` ganha `path` opcional | `lib/core/observability/error_reporter.dart` | monitoring-design "Metrics"; security-design NFR8.2 |

Nada vai para disco além da chave da dispensa: conversas, projetos, mensagens e anexos ficam só em memória (NFR2.11).

## Etapas

### Prontidão

- [x] **Etapa 1 — Prontidão dos testes.** No `runmind-app-flutter`, rodar `make codegen` e o comando de prontidão de `unit-test-instructions.md` (`flutter test test/core/runner_ready_test.dart`); depois os testes atuais do chat (`test/features/chat`), `test/integration/u1_login_chat_test.dart`, `test/app`, `test/core/network`, `test/core/observability`, `test/core/storage` e `test/core/links` para registrar a linha de base (brownfield). `mocktail`, `http_mock_adapter`, `fake_async`, `freezed`, `json_serializable` e `riverpod_generator` já estão.

### Reorganização em camadas (sem mudar comportamento; suíte verde ao fim de cada etapa)

- [x] **Etapa 2 — Mover os arquivos para `data/` e `presentation/`** (`project.md`, regra de camadas). `git mv` de `chat_api.dart` → `data/chat_api.dart`; `SendMessageRequest`/`SendMessageResponse` de `chat_models.dart` → `data/chat_dtos.dart`; `ChatMessage`/`ChatAuthor` → `domain/chat_message.dart`; `ChatPhase`/`ChatState`/`ApiErrorKind` → `presentation/chat_state.dart`; `chat_controller.dart` e `chat_screen.dart` → `presentation/`; `chat_providers.dart` reexporta o `chatApiProvider`. Ajustar imports em `lib/app/route_screens.dart`. Testes movidos com `git mv`: `test/features/chat/chat_controller_test.dart` → `test/features/chat/presentation/chat_controller_test.dart` e `chat_screen_test.dart` → `test/features/chat/presentation/chat_screen_test.dart`, só com imports trocados. `make codegen`. Os 8 testes do chat, o `u1_login_chat_test.dart` e `test/app` passam sem mudar nenhuma asserção. Commit `refactor(u8-02): move chat into data/domain/presentation layers`.
- [x] **Etapa 3 — Interface de repository e usecase do envio** (`domain/chat_repository.dart`, `data/chat_repository_impl.dart`, `domain/usecases/send_message.dart`). O `ChatController` passa a chamar `SendMessage` → `ChatRepository`, não mais o `ChatApi`. Testes antes (5), em `test/features/chat/data/chat_repository_impl_test.dart` (2) e `test/features/chat/domain/send_message_test.dart` (3): o repositório monta `SendMessageRequest` com `conversationId` e devolve a resposta; erro do `ApiClient` passa como está; o usecase recusa texto vazio sem chamar o repositório, apara o texto, e repassa o `conversationId`. Os 5 testes do `ChatController` trocam o dublê do `ChatApi` pelo do `ChatRepository`, com as mesmas asserções. Commits `test(u8-03): ... (RED)` → `refactor(u8-03): ... (GREEN)`.

### Fatias mínimas de ponta a ponta (walking skeleton de cada capacidade)

- [x] **Etapa 4 — Lista de conversas e abrir uma** (`project.md`/`team.md`: walking skeleton por capacidade; AC4.1.2, FR4.2). Primeiro o teste de integração falhando (`test/integration/u8_chat_test.dart`, "abrir o menu mostra as conversas e tocar numa abre as mensagens", com o `AppHarness` e o servidor simulado da U1), depois o mínimo em cada camada: `ChatApi.listConversations`/`openConversation` → `ConversationsRepository` → `ConversationListController` → `ConversationDrawerSection` no `NavigationDrawer` de `lib/app/app_shell.dart` (só título, sem paginação) → `AppRoute.chatConversation` em `route_screens.dart` → `ChatScreen(conversationId)` com as mensagens em texto. Commit `feat(u8-04): open a conversation from the menu end to end (AC4.1.2)`.
- [x] **Etapa 5 — Resposta em blocos** (walking skeleton; AC4.1.4, FR4.4). Teste de integração falhando ("resposta com `paragraph` e um tipo desconhecido mostra o parágrafo e o fallback"), depois o mínimo: `BlockParser` só com `paragraph` e `UnknownBlock` → `BlockRenderer` → `CoachMessage`; texto que não é JSON vira um `paragraph` (como a web). Commit `feat(u8-05): render coach blocks end to end (AC4.1.4)`.
- [x] **Etapa 6 — Enviar uma imagem** (walking skeleton; AC4.1.7, FR4.6). Teste de integração falhando ("escolher uma imagem PNG e enviar vai por `/message/attachments` e mostra a miniatura"), com `AttachmentPicker` falso. Depois o mínimo: `ApiClient.postMultipart(build)` sem a repetição no 401 (vem na Etapa 7) → `ChatApi.sendWithAttachments` → `SendMessage` com anexos → botão anexar no `Composer` → miniatura na `UserBubble`. Commit `feat(u8-06): send an image attachment end to end (AC4.1.7)`.

### Lógica, com teste escrito antes (falha primeiro, passa depois)

Cada etapa: commit `test(u8-NN): add failing tests ... (RED)` com os testes falhando, depois `feat(u8-NN): ... (GREEN)`.

- [x] **Etapa 7 — `ApiClient` com `put`, `patch` e `postMultipart(build)`** (`lib/core/network/api_client.dart`; performance-design "Multipart e a renovação única"; NFR4.5). Todos pelo mesmo `_send` (token, renovação única, 426, 429, prazo). `postMultipart(path, {required FormData Function() build, ...})` chama `build()` de novo na repetição depois do 401; arquivos por `MultipartFile.fromFile`. Testes antes (6), em `test/core/network/api_client_methods_test.dart`: `PUT` e `PATCH` levam método, corpo e token; `postMultipart` com 401 → `build()` chamado 2 vezes e 1 renovação; segundo 401 encerra a sessão; 429 → `rateLimited`; prazo de 120 s respeitado (`fake_async`).
- [x] **Etapa 8 — `ErrorReporter` com caminho e tipo de bloco** (`lib/core/observability/error_reporter.dart`; NFR8.2, NFR2.10; monitoring-design). `failure.path` e `failure.block_type` entram na allowlist; `reportApiFailure(code, error, {String? path})` troca ids por `:id` e tira a query; `reportUnknownBlock(String type)` com `chat.unknown_block` e o tipo cortado em 40 caracteres e reduzido a `[a-z_]` (hífen vira `_`). Testes antes (5), em `test/core/observability/error_reporter_chat_test.dart`: caminho `/api/v1/chat/conversations/abc123/title?x=1` vira `/api/v1/chat/conversations/:id/title`; tipo com `<script>` e 60 caracteres vira `[a-z_]{≤40}`; evento leva só code, variante, status e caminho; tags fora da allowlist continuam descartadas; sem DSN não lança.
- [x] **Etapa 9 — `Preferences` com a dispensa do W13** (`lib/core/storage/preferences.dart`; NFR2.13). Testes antes (4), em `test/core/storage/preferences_integration_alert_test.dart`: dispensa da conta A não vale para B; dispensar duas vezes não duplica o `sub`; chave na allowlist; valor corrompido lido como não dispensado.
- [x] **Etapa 10 — DTOs e `ChatApi` ampliado** (`data/chat_dtos.dart`, `data/chat_api.dart`; performance-design "Rotas"; NFR4.5, NFR4.7, NFR4.8). Testes antes (12), em `test/features/chat/data/chat_api_test.dart`: lista pede `page` e `limit=30` e lê `projectId` opcional; chaves a mais ignoradas; detalhe lê `role`, `content` e `attachments[].imageUrl`; 404 ao abrir → `invalid(code: http_404)`; renomear usa `PATCH .../title` com `{title}`; mover usa `PATCH .../move` com `{projectId}` e com `null`; excluir usa `DELETE`; projetos `GET`/`POST`/`PUT`/`DELETE` com `{name, icon}`; mensagem em conversa existente vai para `/conversations/{id}/message`; anexos com campos `message`, `image_0..n` e `conversationId`; envio com 120 s e o resto com 30 s; 500 → `server` sem repetir.
- [x] **Etapa 11 — `Block` e `BlockParser`** (`domain/blocks/`; Fluxo 3; NFR2.7). União selada com os 19 tipos e `UnknownBlock`; parser tolerante que nunca lança. Testes antes (13), em `test/features/chat/domain/block_parser_test.dart`: texto puro → 1 `paragraph`; JSON sem `blocks` com `message`/`text` → `paragraph`; cada família de tipo lida (texto, `list` ordenada, `table`, `image`, `video`, `chart` com `labels`/`datasets`, `card`/`item-card`/`hero-card`, `grid` com filhos, `skill-list`); `hero-card` e `hero_card` dão o mesmo bloco; tipo desconhecido → `UnknownBlock` com o texto puro; campo obrigatório faltando → `UnknownBlock`; `rows` com tipo errado → `UnknownBlock`; `<script>alert(1)</script>` mantido como texto; `grid` aninhado além de 2 níveis → `UnknownBlock`; `toString()` sem o texto.
- [x] **Etapa 12 — `SafeUrl` para YouTube e miniatura** (`lib/core/links/safe_url.dart`; NFR2.8; security-design "Links e mídia"). `SafeUrl.youtubeVideo` (só `https` em `youtube.com`/`www.youtube.com`/`youtu.be`) e `SafeUrl.youtubeThumbnail` (só `https` em `ytimg.com` e subdomínios). Testes antes (6), em `test/core/links/safe_url_youtube_test.dart`: YouTube `https` aceito; `http` recusado; `youtube.com.evil.com` recusado; miniatura `i.ytimg.com` aceita; miniatura de outro host recusada; `javascript:`, `intent:`, `file:`, `runmind:` e `data:` continuam recusados por `link`.
- [x] **Etapa 13 — `AttachmentValidator`** (`domain/attachment_validator.dart`, `domain/attachment.dart`; Fluxo 6; NFR2.9, NFR9.7). Lê os 12 primeiros bytes. Testes antes (9), em `test/features/chat/domain/attachment_validator_test.dart`, com arquivos temporários: JPEG, PNG, GIF e WebP aceitos (1 teste com os 4); PDF renomeado `.jpg` → `format`; 20 MB aceito; 20 MB + 1 byte → `tooLarge`; soma acima de 32 MB → `totalTooLarge`; 6 arquivos → `tooMany`; arquivo vazio → `format`; arquivo que some antes de ler → `format` sem lançar; `toString()` sem o caminho.
- [x] **Etapa 14 — Validadores de entrada e `ProjectIcon`** (`domain/input_validators.dart`, `domain/project.dart`; NFR2.12). Testes antes (8), em `test/features/chat/domain/input_validators_test.dart`: nome de projeto com 50 aceito, 51 recusado, só espaços recusado, aparado; título 1 a 100; mensagem aparada não vazia e até 32.000; ícone fora da lista lido como `folder`; os 39 nomes da web mapeados.
- [x] **Etapa 15 — `ConversationsRepository`** (interface e `data/conversations_repository_impl.dart`, `domain/usecases/manage_conversation.dart`, `presentation/conversation_list_controller.dart`; Fluxo 1; NFR9.4, NFR4.7, NFR2.11; R-03 da recarga). Testes antes (12), em `test/features/chat/data/conversations_repository_test.dart` (5) e `test/features/chat/presentation/conversation_list_controller_test.dart` (7): pede a página 2 quando monta o índice `items.length - 5`; no máximo 1 pedido em curso; nenhuma página pedida duas vezes; `hasMore` falso com página menor que 30; falha na página 3 mantém os itens e expõe `pageError`, e [ Tentar de novo ] pede a mesma página; renomear, mover e excluir só mudam a lista depois do `Ok`; falha numa ação deixa a lista igual e expõe o erro; conversa nova entra no topo sem recarregar; volta ao app depois de mais de 5 min em segundo plano recarrega da página 1, e com menos não; `SessionEnded` e troca de `sub` limpam a lista; falha chama `reportApiFailure('chat.list_failed', …, path: …)`.
- [x] **Etapa 16 — `ProjectsRepository`** (interface e `data/projects_repository_impl.dart`, `domain/usecases/manage_project.dart`, `presentation/projects_controller.dart`; Fluxo 5; AC4.1.6). Testes antes (7), em `test/features/chat/data/projects_repository_test.dart` (3) e `test/features/chat/presentation/projects_controller_test.dart` (4): 1 `GET /chat/projects` por sessão; criar com nome inválido não chama a API; criar, renomear e excluir atualizam a memória só depois do `Ok`; excluir projeto devolve as conversas dele à lista geral (`projectId` nulo na memória); falha → erro exposto e lista igual; `SessionEnded` limpa; agrupamento das conversas por `projectId`.
- [x] **Etapa 17 — `ChatController` completo** (`presentation/chat_controller.dart`, `chat_state.dart`, `domain/usecases/open_conversation.dart`; Fluxos 2 e 4; máquina de estados; NFR4.5, NFR4.6, NFR4.8, NFR2.10). `family` por `conversationId`; `sendInFlight`; `PendingMessage` para [ Tentar de novo ]. Testes antes (12), em `test/features/chat/presentation/chat_controller_test.dart` (além dos 5 atuais): abrir carrega as mensagens com blocos; 404 ao abrir → estado vazio e item removido da lista; `timeout`, `noConnection` e `server(503)` → `notSent` (3); toque duplo → 1 chamada; [ Tentar de novo ] reenvia o mesmo texto e anexos na mesma conversa; conversa nova cujo primeiro envio falhou reenvia como nova; 429 → `limited` + `limitReached`, sem repetir e sem `ErrorReporter`; primeira resposta com `title` entra no topo da lista; anexo inválido → nenhuma chamada; depois de falha, o `ErrorReporter` gravador e o log não contêm `"texto-marcador-123"`.
- [x] **Etapa 18 — `IntegrationAlertController`** (`presentation/integration_alert_controller.dart`; Fluxo 7; AC4.1.8; NFR2.13). Lê `IntegrationStatus` (contrato 8) pelo `chat_providers.dart`. Testes antes (6), em `test/features/chat/presentation/integration_alert_controller_test.dart`: mostra com `anyConnected() == false`; não mostra com uma conectada; some quando `changes()` emite uma conexão; [ Agora não ] grava a dispensa e esconde; dispensa da conta A não vale para B; sem `sub` não mostra.
- [x] **Etapa 19 — Proteções estáticas** (NFR2.7, NFR2.10). Testes antes (3), em `test/features/chat/chat_static_guards_test.dart`, que leem arquivos: o `pubspec.yaml` não tem `webview_flutter`, `flutter_inappwebview`, `flutter_html`, `flutter_markdown` nem `video_player`; nenhum arquivo de `lib/features/chat/` importa `secure_store.dart`, `path_provider` nem `cached_network_image`; nenhum chama `print`, `debugPrint` nem `log(`.

### Telas, com testes de widget depois

- [x] **Etapa 20 — Widgets dos blocos** (`presentation/widgets/blocks/`; Fluxo 3; NFR2.7, NFR2.8, NFR9.5, NFR9.6; acrescenta `fl_chart` com `flutter pub add fl_chart`, versão fixada no `pubspec.lock`). `BlockRenderer` com `switch` exaustivo; `BlockBoundary` que, se um bloco lançar ao montar, mostra o `RestrictedFallback` e chama `reportFailure('chat.block_render_failed', failure.block_type)`; `UnknownBlock` chama `reportUnknownBlock`; `paragraph` reconhece só `**negrito**` e `*itálico*` por regex fechada; `table` em `SizedBox(height: 320)` com rolagem própria e horizontal; `code` com rolagem horizontal; imagens com `cacheWidth` e só `https`; `video` do YouTube vira `VideoCard` (miniatura `ytimg.com` + título, abre no navegador externo), outra URL vira fallback; `embed` vira cartão que abre fora; `chart` com `fl_chart` em `RepaintBoundary`, sem animação (`line`, `area`, `bar`, `pie`, `doughnut`, `radar`); links por `launchUrl(..., mode: LaunchMode.externalApplication)`. Testes depois (11), em `test/features/chat/presentation/blocks_test.dart`: cada família desenha (4 testes agrupados: texto, mídia, cartões, gráfico/skill); `<script>alert(1)</script>` aparece literal; tipo desconhecido → "Conteúdo indisponível nesta versão" ou o texto puro; bloco que lança → fallback e o resto da conversa aparece; tabela de 200 linhas rola dentro do bloco; imagem `http` → placeholder; `ImageProvider` é `ResizeImage`; link `javascript:` sem ação e `https` chama o abridor em modo externo.
- [x] **Etapa 21 — Tela da conversa** (`presentation/chat_screen.dart` e `widgets/`; C1/C2/C5, C8, W13; Fluxos 2, 4, 6, 7; acrescenta `image_picker` com `flutter pub add image_picker`, versão fixada no `pubspec.lock`; `AttachmentPicker` só com a galeria, ver Ponto 1). `MessageList` com `ListView.builder(reverse: true)`; `UserBubble` com miniaturas (`Image.file(cacheWidth: 192)`), "Não enviada" com ícone e texto e [ Tentar de novo ]; `CoachMessage`; `LimitCard` (C8) com [ Fazer upgrade ] para `AppRoute.plans`; `IntegrationAlert` (W13) com [ Conectar ] para `AppRoute.settingsIntegrations` e [ Agora não ]; `Composer` com anexar, faixa de anexos com remover e motivo de recusa. Chaves `chat_attach`, `chat_send`, `chat_retry_<msgId>`, `limit_upgrade`, `integration_alert_connect`, `integration_alert_dismiss` (as chaves atuais `chat.input`, `chat.send`, `chat.retry`, `chat.notSent`, `chat.typing` continuam, para os testes da U1). Testes depois (10), em `test/features/chat/presentation/chat_screen_test.dart` (além dos 3 atuais, adaptados só se a chave mudar): 429 mostra C8 e [ Fazer upgrade ] vai a `plans`; W13 aparece sem integração, [ Agora não ] esconde e ao reabrir não volta; [ Conectar ] vai a Integrações; anexo inválido mostra o motivo e não chama a rede; 6º anexo mostra "Limite de 5 imagens"; remover anexo da faixa; miniatura na bolha depois do envio; conversa excluída volta ao C1; "Não enviada" com ícone e texto, nunca só cor; envio desligado com texto vazio e sem anexo.
- [x] **Etapa 22 — Menu lateral de conversas e projetos** (`presentation/drawer/`; `lib/app/app_shell.dart`; C9 a C12; Fluxos 1 e 5; NFR9.3, NFR4.7). "Nova conversa" (`chat_new`), grupos de projeto com ícone (`project_<id>`), `ConversationList` com `ListView.builder`, `itemExtent` (ou `prototypeItem` com fonte maior), `addAutomaticKeepAlives: false`, linha de erro com [ Tentar de novo ]; pressionar e segurar abre `ConversationActionsSheet` (renomear, mover, excluir com `ConfirmDialog`); `ProjectFormSheet` com `TextField(maxLength: 50)` e grade dos 39 ícones; `MoveToProjectSheet`; `StatusBanner` na falha de ação. Chaves `chat_list`, `chat_new`, `chat_item_<id>`, `chat_actions_<id>`, `project_<id>`. Testes depois (9), em `test/features/chat/presentation/conversation_drawer_test.dart` (8) e `test/app/app_shell_test.dart` (1 novo, os atuais sem mudança de asserção): 500 itens → menos de 50 `ConversationTile` montados; rolar até o fim pede a próxima página; falha de página mostra a linha com [ Tentar de novo ]; tocar abre `chatConversation`; "Nova conversa" abre C1; excluir pede confirmação; renomear com sucesso troca o título; projeto com 51 caracteres desliga Salvar; o menu mostra as cinco áreas, "Sair" e a seção de conversas.
- [x] **Etapa 23 — Textos** (`lib/core/l10n/arb/app_pt.arb`, `app_en.arb`; NFR6.2). Menu, ações, confirmações, "Não enviada", C8, W13, motivos de anexo inválido, "Conteúdo indisponível nesta versão", projetos, "Não deu para carregar". `make codegen` regenera `lib/core/l10n/generated/`. Teste depois (1), em `test/features/chat/presentation/chat_l10n_test.dart`: as telas da U8 em EN não têm texto em português.
- [x] **Etapa 24 — Acessibilidade** (NFR10.2). Teste depois (3), em `test/features/chat/presentation/chat_a11y_test.dart`: bolhas leem "Você"/"Coach" e o texto, botões enviar, anexar, remover anexo e ações com rótulo; `textScaler` 2.0 sem estouro e tabela rolando na horizontal; `androidTapTargetGuideline` e `textContrastGuideline`.

### Integração

- [x] **Etapa 25 — Testes de integração completos** (`test/integration/u8_chat_test.dart`; AC4.1.3, AC4.1.5, AC4.1.6, AC4.1.8). Além dos 3 das Etapas 4 a 6, 3 testes: enviar com 503 → "Não enviada" → [ Tentar de novo ] com 200 na mesma conversa; envio com 429 → C8 → Planos; criar projeto, mover uma conversa e vê-la agrupada, e excluir o projeto a devolve à lista. Depois do fluxo, `FakeSecureStore`, as `Preferences` simuladas (exceto a dispensa) e o transporte de Sentry simulado não contêm o texto-marcador.
- [x] **Etapa 26 — Medição de rolagem em aparelho** (NFR9.2, NFR9.5; cicd-pipeline etapa 4; ver Ponto 2). Acrescenta `integration_test: sdk: flutter` aos `dev_dependencies` e cria `test_driver/integration_test.dart` (driver padrão que grava o resumo da linha do tempo) e `integration_test/conversation_list_scroll_perf_test.dart` (1 teste): 500 conversas simuladas, `binding.traceAction` com rolagem de ida e volta e resumo de `FrameTiming` (p90 de build e de raster ≤ 16 ms, ≤ 5% de quadros perdidos), mais uma conversa de 100 mensagens com tabela de 200 linhas. Não entra no comando da unidade (precisa de aparelho); o comando fica em `unit-test-instructions.md`.

### Verificação e manifesto

- [x] **Etapa 27 — Análise e cobertura da unidade.** `make codegen`, `flutter analyze` sem avisos novos (`very_good_analysis`, `riverpod_lint`), o comando de testes da U8 e, em comando à parte, a cobertura dos testes da U8 (o piso de 60% é checado pelo Build and Test na suíte inteira, com `scripts/check_coverage.sh 60`; NFR5.5). Registrar o resultado em `code-summary.md`.
- [x] **Etapa 28 — Manifesto.** Escrever `source-manifest.json` com cada arquivo criado, mudado, movido (origem e destino) ou apagado no `runmind-app-flutter`, um a um, inclusive `pubspec.yaml`, `pubspec.lock`, os gerados `*.g.dart`/`*.freezed.dart` e os de `lib/core/l10n/generated/`; só arquivos que o git não ignora (conferidos com `git check-ignore`), sem pastas.

## Rastreio história → etapas

| ID | Etapas |
|---|---|
| Regra de camadas (`project.md`) | 2, 3 |
| AC4.1.2 / FR4.2 | 4, 10, 15, 22, 25 |
| AC4.1.3 / FR4.3 | 3, 7, 10, 17, 21, 25 |
| AC4.1.4 / FR4.4 | 5, 11, 12, 20 |
| AC4.1.5 / FR4.7 | 17, 21, 25 |
| AC4.1.6 / FR4.5 | 10, 14, 16, 22, 25 |
| AC4.1.7 / FR4.6 | 6, 7, 10, 13, 17, 21 |
| AC4.1.8 / FR4.8 | 9, 18, 21 |
| NFR2.7, NFR2.8 | 11, 12, 19, 20 |
| NFR2.9, NFR9.7 | 13, 17, 21 |
| NFR2.10, NFR2.11, NFR8.2 | 8, 11, 13, 15, 16, 17, 19, 25 |
| NFR2.12, NFR2.13 | 9, 14, 16, 18, 22 |
| NFR4.5–NFR4.8 | 7, 10, 15, 17, 21 |
| NFR9.2–NFR9.6 | 15, 20, 22, 26 |
| NFR6.2, NFR10.2 | 23, 24 |
| NFR5.4, NFR5.5 | todas as etapas RED/GREEN, 27 |

## Pontos para o usuário decidir

1. **Câmera sem mexer em `ios/`.** A câmera no iOS exige `NSCameraUsageDescription` no `Info.plist` (hoje ausente), e sem a chave o app fecha ao abri-la; a galeria usa o seletor do sistema e não pede permissão. Como esta unidade não toca `ios/`, o padrão recomendado é **só a galeria nesta unidade**: o botão de câmera não aparece, e a câmera entra num passo à parte, junto com as chaves de uso e os `InfoPlist.strings` em PT-BR e EN, quando você liberar a mudança em `ios/` (ou na U14, antes das lojas). Alternativa: liberar agora a mudança no `Info.plist`, nos `InfoPlist.strings` e no `knownRegions`, como a infrastructure-specification descreve, e entregar galeria e câmera. Em qualquer caso, o `image_picker` muda o `Podfile.lock` no próximo build iOS, que é seu.
2. **Quando medir a rolagem (NFR9.2).** O monitoring-design pede a medição no checkpoint da U8; o `team.md` diz que o app só é verificado em aparelho numa rodada única antes das lojas. Padrão recomendado: **escrever o teste de medição agora (Etapa 26) e rodá-lo na rodada única em aparelho**, com o resultado anotado lá. Alternativa: rodar no checkpoint da U8, num Android de referência.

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
