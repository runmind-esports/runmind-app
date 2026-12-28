# Desenho de desempenho e de resiliência — U8 u8-chat

Fontes: `construction/u8-chat/nfr-requirements/performance-requirements.md` (performance-requirements), `security-requirements.md` (security-requirements) e `tech-stack-decisions.md` (tech-stack-decisions), mais o `reviews/review-01.md` (R-01 a R-03); `construction/u8-chat/functional-design/functional-spec.md` (functional-spec), Fluxos 1 a 7 e casos de borda; `construction/u8-chat/functional-design/frontend-components.md` (frontend-components); `inception/contract-design/contract-summary.md` (contract-summary), contratos 6, 8 e 9 e "Erros, tempos limite e repetição"; código conferido em 27/dez/2026: `runmind-app-flutter/lib/core/network/api_client.dart`, `lib/features/chat/`; `runmid-chat-agent/cmd/api/init.go` (rotas), `internal/adapters/incoming/http/handlers/handler_helpers.go` (429 de saldo); web: `src/features/chat/services/chatApi.ts`, `hooks/useChat.ts`.

## Rotas do `chat-agent` conferidas

O código do `chat-agent` manda sobre a functional-spec onde os dois divergem:

| Ação | Método e caminho (conferido em `init.go`) | Nota |
|---|---|---|
| Renomear conversa | `PATCH /api/v1/chat/conversations/{id}/title` | a functional-spec diz `PUT`; vale `PATCH`, como a web |
| Mover para projeto | `PATCH /api/v1/chat/conversations/{id}/move` | a functional-spec diz `POST`; vale `PATCH`, como a web |
| Projetos | `GET`/`POST /chat/projects`, `PUT`/`DELETE /chat/projects/{id}` | igual |
| Excluir conversa | `DELETE /chat/conversations/{id}` | igual |
| Anexos | `POST /chat/message/attachments`, multipart com `message`, `image_0..4`, `conversationId` | o servidor faz `ParseMultipartForm(32 << 20)` |

**Mudança na U1:** o `ApiClient` hoje só tem `get` e `post`. A U8 acrescenta `put`, `patch`, `delete` e `postMultipart`, todos pelo mesmo `_send` (token, renovação única, 426, 429 e tempo limite iguais).

## Arranque (NFR9.1)

A U8 não acrescenta nada ao arranque da U1: o chat vazio (C1) desenha sem rede. A primeira página da lista e os projetos são pedidos ao abrir o menu lateral pela primeira vez na sessão, e o alerta W13 lê o `IntegrationStatus` e as `Preferences`, que já estão carregados.

## Tempos limite e repetição (NFR4.5, NFR4.4)

| Chamada | Tempo limite | Repetição automática |
|---|---|---|
| Envio de texto (`/chat/message`, `/conversations/{id}/message`) | 120 s (`ChatApi.sendTimeout`, já existe) | nenhuma; "Não enviada" + [ Tentar de novo ] |
| Envio com anexos (`/message/attachments`) | 120 s | nenhuma |
| Lista, conversa, ações, projetos | 30 s (padrão da U1) | nenhuma |

- **Multipart e a renovação única:** um `FormData` do dio não pode ser enviado duas vezes. Por isso `postMultipart` recebe uma função que monta o `FormData` (`FormData Function() build`) e a chama de novo na repetição depois do 401. Os arquivos vão por `MultipartFile.fromFile(path)`, em fluxo, sem carregar os 32 MB na memória.
- **Toque duplo:** o `ChatController` guarda um `sendInFlight`; enquanto ele existe, enviar e [ Tentar de novo ] ficam desligados.
- **[ Tentar de novo ]:** reenvia o mesmo `PendingMessage` (texto, caminhos dos anexos e `conversationId`). Se a conversa era nova e o primeiro envio não voltou, reenvia como nova.

## Limite de uso (NFR4.6)

- O `chat-agent` responde saldo esgotado e limite de plano com **429** (`handler_helpers.go`, `ManaLimitResponse` e `TierLimitResponse`). O `ApiClient` já transforma 429 em `ApiError.rateLimited`. Um só caminho: `rateLimited` → mensagem "Não enviada" + cartão C8.
- [ Fazer upgrade ] faz `context.goNamed(AppRoute.plans.name)` (contrato 9); a U8 não importa a U12. Não há repetição.

## Lista de conversas (NFR9.2, NFR9.3, NFR9.4, NFR4.7)

```
ConversationsRepository (Notifier, keepAlive enquanto a sessão existe)
  items: List<ConversationSummary>, nextPage, hasMore, pageError
  loadNextPage():
    se loading ou !hasMore ou pageError -> nada
    loading = true; GET list?page=nextPage&limit=30
      Ok  -> items += página (sem repetir id); nextPage++; hasMore = página.length == 30
      Err -> pageError = erro (items ficam)
```

- **Desenho sob demanda:** `ListView.builder` com `itemExtent` fixo (altura da linha do C9 a 100% de fonte; com fonte maior, `prototypeItem` em vez de `itemExtent`) e `addAutomaticKeepAlives: false`. Só as linhas visíveis mais o `cacheExtent` padrão existem.
- **Gatilho da próxima página:** o `itemBuilder` chama `loadNextPage()` quando monta o índice `items.length - 5`. A guarda `loading` garante no máximo 1 pedido em curso e o `nextPage` garante que nenhuma página é pedida duas vezes.
- **Linha de erro:** com `pageError`, o último item é uma linha "Não deu para carregar" com [ Tentar de novo ], que limpa o erro e chama `loadNextPage()`.
- **Linha leve:** `ConversationTile` é `const` onde dá, sem sombra nem `Opacity` (usa cor com alfa), título em uma linha com `overflow: ellipsis`.
- **Ações só depois do sucesso:** renomear, mover, excluir e as ações de projeto chamam a API e só então trocam a lista em memória (sem atualização otimista). Na falha, `StatusBanner` com [ Tentar de novo ].
- **Projetos:** `GET /chat/projects` uma vez por sessão, guardado no `ProjectsRepository`; atualizado em memória depois de criar, renomear ou excluir.
- **Invalidação:** a lista recarrega da página 1 ao voltar ao app depois de mais de 5 minutos em segundo plano (`AppLifecycleState.resumed`) [assumption: prazo escolhido aqui] e depois de um envio que cria conversa (o item novo entra no topo sem recarregar).

## Conversa aberta (NFR9.5, NFR9.6, NFR4.8)

- **Lista da conversa:** `ListView.builder(reverse: true)`, da mensagem mais nova para a mais antiga, com `addAutomaticKeepAlives: false`. Cada bolha monta seus blocos com `Column` (uma resposta tem poucos blocos).
- **Bloco grande:** `table` fica num `SizedBox(height: 320)` com rolagem vertical própria e `SingleChildScrollView` horizontal; as linhas da tabela são montadas com `ListView.builder` dentro do bloco. `code` rola na horizontal.
- **Imagens:** `Image.network(url, cacheWidth: (larguraNaTela * devicePixelRatio).round())`. Miniaturas de anexo: `Image.file(file, cacheWidth: 192)`. O cache de imagens fica só em memória, com o tamanho padrão do `PaintingBinding.imageCache` (100 MB) [assumption: o plano de código pode reduzir se a medição mostrar pressão de memória].
- **Gráfico (`chart`):** `fl_chart` dentro de `RepaintBoundary`, sem animação de entrada, para não repintar a conversa ao rolar.
- **Conversa excluída:** `GET /conversations/{id}` com `invalid(code: http_404)` ou corpo de "não encontrada" → `ChatController` volta ao estado vazio (C1) e remove o item da lista em memória.

## Vídeo: ciclo de vida do `video_player` (resposta ao R-03)

O `useChat.ts` da web mostra o bloco `video` como link do YouTube com miniatura de `ytimg.com`. O `video_player` não toca páginas do YouTube. Por isso:

| URL do bloco `video` | Widget |
|---|---|
| `https` em `youtube.com` ou `youtu.be` | `VideoCard`: miniatura (só de `ytimg.com`, `https`) + título; o toque abre no navegador externo |
| `https` com arquivo de mídia direto (`.mp4`, `.m3u8`, `.mov`) | `InlineVideo` com `video_player` |
| qualquer outra | `RestrictedFallback` |

Regras do `InlineVideo`:

- **Sem início automático:** começa como pôster com botão de tocar. O `VideoPlayerController` só é criado no toque.
- **Um vídeo por vez:** um `VideoPlaybackCoordinator` (Riverpod) guarda o controlador ativo; tocar outro vídeo dá `dispose()` no anterior.
- **Liberado ao sair:** `dispose()` do controlador no `dispose()` do widget (o `ListView.builder` desmonta o que sai da tela), ao trocar de rota e em `AppLifecycleState.paused`.
- **Se o backend só mandar YouTube:** o plano de código confere no `chat-agent` se existe bloco `video` com mídia direta. Se não existir, o `video_player` sai do `pubspec.yaml` e o `InlineVideo` não é feito [assumption: hoje o único emissor conhecido é a ferramenta `youtube_search`].

## Anexos antes da rede (NFR9.7)

`AttachmentValidator` roda ao escolher as imagens e de novo antes do envio. Qualquer reprovação mostra o motivo e não chama o `ApiClient`. Os limites e a checagem de tipo estão em `security-design.md`.

## Medição (NFR9.2)

- `integration_test/conversation_list_scroll_perf_test.dart`: 500 conversas simuladas, `binding.traceAction` com rolagem de ida e volta, resumo de `FrameTiming`; metas p90 de build e de raster ≤ 16 ms e ≤ 5% de quadros perdidos. Rodado no sabor `prod`, `--profile`, no Android de referência da U1, e anotado no checkpoint da U8.
- O mesmo teste abre uma conversa de 100 mensagens com uma tabela de 200 linhas (NFR9.5).

## Testes (lógica escrita antes, NFR5.4)

| Teste | O que prova |
|---|---|
| `conversations_repository_test.dart`: `pede página a 5 do fim`, `1 pedido em curso`, `sem página repetida`, `falha na página 3 mantém itens` | NFR9.4, NFR4.7 |
| `conversations_repository_test.dart`: `renomear/mover/excluir só mudam após Ok` | NFR4.7 |
| `chat_controller_test.dart`: `timeout/noConnection/server(503) → Não enviada`, `toque duplo → 1 chamada`, `tentar de novo reenvia o mesmo conteúdo` | NFR4.5 |
| `chat_controller_test.dart`: `429 → C8 sem repetir` | NFR4.6 |
| `chat_controller_test.dart`: `404 ao abrir → chat vazio` | NFR4.8 |
| `api_client_multipart_test.dart`: `401 → build() chamado 2 vezes, 1 refresh` | NFR4.5 |
| `video_playback_coordinator_test.dart`: `tocar o segundo libera o primeiro`, `paused libera` | R-03 |
| `conversation_list_lazy_test.dart` (widget): `500 itens → menos de 50 ConversationTile montados` | NFR9.3 |
| `block_image_test.dart` (widget): `ImageProvider é ResizeImage` | NFR9.6 |
