# Componentes lógicos — U8 u8-chat

Fontes: `construction/u8-chat/nfr-requirements/tech-stack-decisions.md` (tech-stack-decisions), `security-requirements.md` (security-requirements) e `performance-requirements.md` (performance-requirements); `construction/u8-chat/functional-design/functional-spec.md` (functional-spec) e `frontend-components.md` (frontend-components); `inception/contract-design/contract-summary.md` (contract-summary), contratos 6, 8 e 9; `performance-design.md` e `security-design.md` desta etapa.

A U8 é uma unidade `ui`: não tem servidor nem infraestrutura própria. Acrescenta `image_picker`, `fl_chart` e `video_player` ao `pubspec.yaml` (este último só se o `chat-agent` mandar mídia direta; ver performance-design). Os componentes ficam em `lib/features/chat/`, menos as mudanças em `lib/core/` marcadas.

| Componente | Responsabilidade NFR | Depende de | Se falhar | Alcance |
|---|---|---|---|---|
| `ChatApi` (amplia o da U1) | envio 120 s, conversa, ações, anexos multipart | `ApiClient` (chat-agent) | `ApiError` para quem chamou | a chamada |
| `ConversationsRepository` | páginas de 30, a 5 do fim, 1 pedido por vez, ações só após sucesso, cache em memória | `ChatApi`, `Session` | linha de erro; itens ficam | menu lateral |
| `ProjectsRepository` | 1 `GET` por sessão, validação de nome | `ChatApi`, `Session` | faixa de erro | menu lateral |
| `ChatController` (Riverpod `Notifier`, por conversa) | envio sem repetição, "Não enviada", 429 → C8, 404 → vazio | `ChatApi`, `ConversationsRepository`, `ErrorReporter` | estado da mensagem | a conversa |
| `BlockParser` + `BlockRenderer` | união selada, `switch` exaustivo, `RestrictedFallback` | `SafeUrl`, `fl_chart` | bloco vira texto puro | um bloco |
| `SafeUrl` (em `lib/core/links/`, compartilhado com a U10) | esquemas permitidos de link e mídia; só `launchUrl`, sem `canLaunchUrl` | `url_launcher` | link sem ação | um link |
| `VideoPlaybackCoordinator` | 1 vídeo ativo, sem início automático, `dispose()` ao sair | `video_player` | pôster fica; vídeo não toca | um bloco |
| `AttachmentValidator` | assinatura de bytes, 20/32 MB, 5 arquivos | `dart:io` | motivo na tela; nenhuma chamada | composer |
| `AttachmentPicker` | galeria e câmera, sem cópia própria | `image_picker` | permissão negada: aviso com caminho para Ajustes | composer |
| `IntegrationAlertController` | W13 por `sub` | `IntegrationStatus` (U6), `Preferences` | alerta não aparece | chat |
| `ApiClient` (U1, **mudança**) | `put`, `patch`, `delete`, `postMultipart` com `build()` | dio | igual à U1 | todo o app |
| `Preferences` (U1, **mudança**) | chave `runmind_integration_alert_dismissed` | `shared_preferences` | valor padrão: não dispensado | chat |

## Isolamento e domínios de falha

- **Um bloco não derruba a conversa:** cada bloco é montado dentro de um `BlockBoundary` que, se o widget lançar ao montar, mostra o `RestrictedFallback` e manda `chat.block_render_failed <type>` ao `ErrorReporter`.
- **Uma página não derruba a lista:** a falha fica no `pageError`; os itens carregados continuam.
- **Sem tela de outra unidade:** C8 navega por `AppRoute.plans` (contrato 9); W13 abre `settingsIntegrations` pelo nome; a U6 é lida só pela interface `IntegrationStatus` (contrato 8).
- **Conteúdo do corredor:** só o `ChatController` e os repositórios veem texto e anexos; o `ErrorReporter` recebe só códigos.

## Recursos compartilhados

- **Cliente do `chat-agent`:** o `ApiClient` da U1 (`chatAgentApiProvider`); a U8 só acrescenta métodos.
- **Cache de imagens:** o `imageCache` global do Flutter, em memória.
- **Sessão:** todos os providers da U8 escutam `session.changes` para limpar em `ended` ou troca de `sub`.

## Cobertura, i18n e acessibilidade

- **Testes:** os das listas de `performance-design.md` e `security-design.md`, mais os de widget de frontend-components; a unidade passa em `scripts/check_coverage.sh 60` (NFR5.5).
- **Textos:** todos em `app_pt.arb` e `app_en.arb`, inclusive os motivos de anexo, "Não enviada", C8 e W13; os de permissão também em `InfoPlist.strings` PT-BR e EN (NFR6.2).
- **Acessibilidade:** `Semantics(label: 'Você'/'Coach')` nas bolhas; "Não enviada" com ícone e texto; rótulos nos botões de enviar, anexar, remover anexo e tocar vídeo (NFR10.2).
