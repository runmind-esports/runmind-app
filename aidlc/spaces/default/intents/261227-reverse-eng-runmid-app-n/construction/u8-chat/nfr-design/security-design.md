# Desenho de segurança — U8 u8-chat

Fontes: `construction/u8-chat/nfr-requirements/security-requirements.md` (security-requirements), `performance-requirements.md` (performance-requirements) e `tech-stack-decisions.md` (tech-stack-decisions), mais o `reviews/review-01.md` (R-01 e R-02); `construction/u8-chat/functional-design/functional-spec.md` (functional-spec), Fluxos 2, 3, 5, 6 e 7; `construction/u8-chat/functional-design/frontend-components.md` (frontend-components); `inception/contract-design/contract-summary.md` (contract-summary), contratos 6, 8 e 9; código conferido em 27/dez/2026: `runmind-app-flutter/lib/core/observability/error_reporter.dart`, `lib/core/storage/preferences.dart`, `lib/core/network/api_client.dart`; `runmid-chat-agent/internal/adapters/incoming/http/dto/chat_dto.go` e `project_dto.go`; web: `src/features/chat/components/Sidebar/CreateProjectModal.tsx`, `hooks/useChat.ts`, `utils/imageValidation.ts`.

A U8 herda da U1 o `ApiClient` só HTTPS (NFR2.3), o armazenamento seguro (NFR2.1) e o filtro do Sentry (NFR8.1, NFR2.2). Abaixo, o que a U8 acrescenta.

## Camadas de defesa do conteúdo do coach

```
resposta JSON do chat-agent
  -> BlockParser: JSON -> List<Block> (freezed, união selada)
       tipo fora da lista ou campo faltando -> UnknownBlock(type, plainText?)
  -> BlockRenderer: switch exaustivo Block -> widget nativo
       UnknownBlock -> RestrictedFallback (só Text)
  -> SafeUrl: todo link e toda mídia passam aqui
       link: só http/https -> url_launcher externalApplication
       mídia: só https -> Image.network / VideoCard / InlineVideo
```

<!-- Text fallback: a resposta vira uma lista de blocos tipados; tipo desconhecido vira UnknownBlock, desenhado só como texto; todo link e mídia passam pelo SafeUrl, que aceita links http/https abertos fora do app e mídia só https. -->

## Renderizador fechado (NFR2.7)

- **União selada:** `Block` é uma classe `sealed` (freezed) com os 19 tipos da functional-spec e mais `UnknownBlock`. O `BlockRenderer` usa `switch` exaustivo; um tipo novo no Dart sem widget não compila.
- **Parser tolerante:** `BlockParser` nunca lança. Campo obrigatório faltando ou com tipo errado vira `UnknownBlock` com o texto puro que houver (`content`, `title`, `text`).
- **Só texto:** todo campo de texto vai para `Text`/`Text.rich` montado a partir dos campos do bloco. `<script>` aparece como texto literal. Não há `flutter_html`, `flutter_markdown`, `webview_flutter` nem `flutter_inappwebview` no `pubspec.yaml`; o `check_secrets.sh` não cobre isso, então o teste `pubspec_forbidden_test.dart` lê o `pubspec.yaml` e falha se algum aparecer.
- **Ênfase em parágrafo:** se o bloco `paragraph` trouxer `**negrito**`, o app só reconhece esse marcador e `*itálico*` com uma regex fechada; o resto fica literal [assumption: o plano de código confere o que o `chat-agent` manda hoje].

## Links e mídia (NFR2.8)

| Entrada | Regra do `SafeUrl` | Resultado |
|---|---|---|
| Link com `https` ou `http` | `Uri.tryParse`, esquema em minúsculas, host não vazio | `launchUrl(uri, mode: LaunchMode.externalApplication)` |
| Link com `javascript:`, `intent:`, `file:`, `runmind:`, `data:` ou sem esquema | recusado | o texto do link aparece sem ação |
| Imagem | só `https` | `Image.network` com `cacheWidth`; outra origem mostra o placeholder |
| Miniatura do `video` | só `https` em `ytimg.com`, como a web | outra mostra o card sem miniatura |
| Vídeo do YouTube | `https` em `youtube.com`/`youtu.be`, como `isSafeYoutubeUrl` da web | `VideoCard`, abre fora do app |
| Vídeo direto | só `https` | `InlineVideo` (ver performance-design) |

O link `runmind:` é recusado de propósito: só o `ProviderReturns` da U1 trata esse esquema.

## Anexos (NFR2.9, NFR9.7)

Resposta ao R-02 da revisão: **os limites são iguais aos da web; a checagem de tipo é mais rígida que a da web**, que confere só o `file.type` informado pelo navegador.

| Regra | Valor | Como |
|---|---|---|
| Formato | JPEG, PNG, GIF, WebP | lê os primeiros 12 bytes: `FF D8 FF`; `89 50 4E 47`; `GIF8`; `RIFF....WEBP` |
| Tamanho de cada | até 20 MB (20 × 1024 × 1024 bytes) | `File.length()` |
| Total | até 32 MB | soma; o `chat-agent` usa `ParseMultipartForm(32 << 20)` |
| Quantidade | até 5 | o seletor para no 5º; um 6º mostra "Limite de 5 imagens" |

- **Sem cópia própria:** o app usa o arquivo temporário que o `image_picker` devolve e não copia para pasta do app. Depois do envio com sucesso, a referência some da memória.
- **Câmera e galeria:** `NSCameraUsageDescription` e `NSPhotoLibraryUsageDescription` no `Info.plist` (hoje ausentes, conferido), com texto em PT-BR e EN. No Android, o seletor de fotos do sistema, sem `READ_MEDIA_IMAGES`.

## Validação das entradas (NFR2.12)

Resposta ao R-01 da revisão: o nome de projeto fica em **1 a 50 caracteres**, igual ao `CreateProjectModal.tsx` (`maxLength={50}`). O `chat-agent` aceita até 100 (`project_dto.go`, `max=100`), então 50 cabe com folga. Os 60 da functional-spec ficam corrigidos para 50.

| Entrada | Regra no app | Limite do servidor (conferido) |
|---|---|---|
| Mensagem | aparada, não vazia; até 32.000 caracteres | `chat_dto.go`: `max=32000` |
| Nome de projeto | aparado, 1 a 50 caracteres, `TextField(maxLength: 50)` | `max=100` |
| Ícone de projeto | só os da lista da web (enum Dart) | — |
| Título da conversa | aparado, 1 a 100 caracteres | `chat_dto.go`: `max=100` |

## Nada de conteúdo em log, Sentry ou disco (NFR2.10, NFR2.11, NFR8.2, NFR2.2, NFR8.1)

- **Relatos de erro:** o `ChatController` e os repositórios chamam `ErrorReporter.reportFailure('chat.<ação>_failed', erro)` (API nova da U1, sem parâmetro de texto livre, a mesma da U7 e da U9), que leva a variante do `ApiError`, o status e o caminho do endpoint com o `{id}` trocado por `:id`. Bloco desconhecido vai só como `chat.unknown_block <type>`, com o `type` cortado em 40 caracteres e só `[a-z_]`.
- **`toString()`:** `Message`, `PendingMessage`, `Block` e `Attachment` sobrescrevem `toString()` sem os campos de texto, nome de arquivo ou caminho.
- **Filtro da U1:** o `beforeSend` já troca mensagens de exceção pelo tipo e descreve `DioException` sem corpo. A U8 não acrescenta breadcrumb.
- **Só memória:** `ConversationsRepository`, `ProjectsRepository` e as conversas abertas são providers Riverpod que escutam `session.changes`; em `ended` ou troca de `sub`, chamam `ref.invalidateSelf()`. Nenhum usa `SecureStore`, `Preferences`, arquivo ou `cached_network_image`.

## Dispensa do alerta W13 (NFR2.13)

- `Preferences` ganha a chave `runmind_integration_alert_dismissed`, com uma lista JSON dos `sub` que dispensaram, e os métodos `isIntegrationAlertDismissed(sub)` e `dismissIntegrationAlert(sub)`. A chave entra em `Preferences.keys`.
- Só guarda o fato; o `sub` não é segredo. Fica fora do `SecureStore` de propósito.

## Ameaças e controles

| Ameaça | Controle | Requisito |
|---|---|---|
| HTML ou script na resposta | união selada, `switch` exaustivo, só `Text`; sem WebView | NFR2.7 |
| Link perigoso ou mídia por `http` | `SafeUrl` | NFR2.8 |
| Arquivo disfarçado de imagem | assinatura dos primeiros bytes | NFR2.9 |
| Conversa em log ou Sentry | `ErrorReporter` só com variante, status e caminho; `toString()` sem campos | NFR2.10, NFR8.2, NFR2.2, NFR8.1 |
| Conversa no disco | providers em memória, invalidados no fim da sessão | NFR2.11 |
| Entrada fora do limite | validação igual à web e abaixo do `chat-agent` | NFR2.12 |
| Dispensa vale para outra conta | lista por `sub` | NFR2.13 |
| Token em trânsito | `ApiClient` da U1, só HTTPS | NFR2.3, NFR2.1 |

## Testes de segurança (escritos antes, NFR5.4)

| Teste | O que prova |
|---|---|
| `block_parser_test.dart`: `tipo desconhecido → UnknownBlock`, `campo faltando → UnknownBlock`, `nunca lança` | NFR2.7 |
| `block_renderer_test.dart` (widget): `<script>alert(1)</script> aparece literal` | NFR2.7 |
| `pubspec_forbidden_test.dart`: `sem webview_flutter, flutter_inappwebview, flutter_html` | NFR2.7 |
| `safe_url_test.dart`: `https, http aceitos; javascript:, intent:, file:, runmind:, data: recusados; imagem http recusada` | NFR2.8 |
| `attachment_validator_test.dart`: `PDF renomeado .jpg recusado`, `20 MB ok, 20 MB + 1 recusado`, `32 MB total`, `6 arquivos` | NFR2.9, NFR9.7 |
| `project_form_test.dart`: `50 ok, 51 recusado, só espaços recusado` | NFR2.12 |
| `chat_controller_test.dart`: `falha do envio → ErrorReporter e log sem "texto-marcador-123"` | NFR2.10, NFR8.2 |
| `conversations_repository_test.dart`: `signOut e troca de sub limpam o cache` | NFR2.11 |
| `integration_alert_controller_test.dart`: `dispensa da conta A não vale para B` | NFR2.13 |
