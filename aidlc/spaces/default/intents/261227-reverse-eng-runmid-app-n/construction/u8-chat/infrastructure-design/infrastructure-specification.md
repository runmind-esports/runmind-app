# Especificação de infraestrutura — U8 u8-chat

Fontes: `construction/u8-chat/nfr-design/performance-design.md` (performance-design), `security-design.md` (security-design) e `logical-components.md` (logical-components), mais o `reviews/review-01.md` (R-01 a R-03); `construction/u8-chat/nfr-requirements/tech-stack-decisions.md` e demais requisitos (NFR1, NFR5, NFR6, NFR10); `construction/u8-chat/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary), contratos 6, 8 e 9; `inception/delivery-planning/bolt-plan.md` (U10 = B9, U8 = B11); `team.md` e `project.md`. Código conferido em 27/dez/2026: `runmid-chat-agent/internal/core/domain/content_blocks.go`, `internal/adapters/outgoing/youtube/executor.go`, `internal/adapters/outgoing/openai/content_schema.go`, `cmd/api/init.go`; web `src/features/chat/hooks/useChat.ts`; `runmind-app-flutter/ios/Runner/Info.plist`, `Info-staging.plist`, `ios/Runner.xcodeproj/project.pbxproj`, `android/app/src/main/AndroidManifest.xml`, `android/app/build.gradle*`, `pubspec.yaml`.

A U8 não cria recurso de nuvem. Usa as rotas do `chat-agent` que já existem (C-T1).

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Modelo de execução | App Flutter no aparelho, `lib/features/chat/` | Unidade `ui` |
| Rede | Saída HTTPS para o `chat-agent`; imagens dos blocos por HTTPS; miniaturas só de `ytimg.com`; links e vídeos do YouTube abrem no navegador do sistema | security-design, `SafeUrl` |
| Armazenamento | Conversas, lista e projetos só em memória; anexos ficam no arquivo temporário do `image_picker`; `shared_preferences` só com `runmind_integration_alert_dismissed` | NFR2.11, NFR2.13 |
| Ambientes | Sabores `staging` e `prod`, URL do `chat-agent` por sabor (`CHAT_AGENT_URL`) | `team.md`; `env/*.example.json` |
| Configuração | Nenhuma chave nova em `env/*.json` | — |
| Dependências novas | `image_picker`, `fl_chart`; **sem `video_player`** (decisão abaixo) | tech-stack-decisions |
| Plataforma iOS | `NSCameraUsageDescription` e `NSPhotoLibraryUsageDescription` no `Info.plist` (hoje ausentes); `ios/Runner/pt-BR.lproj/InfoPlist.strings` e `ios/Runner/en.lproj/InfoPlist.strings`; `pt-BR` em `knownRegions` do projeto (hoje só `en` e `Base`) | um só `Info.plist` serve os dois sabores (`INFOPLIST_FILE = Runner/Info.plist`; o `Info-staging.plist` é só nota) |
| Plataforma Android | Nenhuma permissão nova: sem `CAMERA` nem `READ_MEDIA_IMAGES`; galeria pelo seletor do sistema; reaproveita o `<queries>` `https` da U10 | `minSdk 28`, `targetSdk 34` (conferido) |
| IaC | Nenhuma | serviços existentes no Google Cloud |
| Memória | `imageCache` padrão do Flutter (100 MB), sem cache em disco | performance-design |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| `chat-agent` (Cloud Run, existente) | conversa e projetos | 120 s no envio (texto e anexos); 30 s no resto; sem repetição | `GET /api/v1/chat/conversations/list?page=&limit=30`, `GET`/`DELETE /chat/conversations/{id}`, `POST /chat/message`, `POST /chat/conversations/{id}/message`, `POST /chat/message/attachments` (multipart, até 32 MB), `PATCH .../title`, `PATCH .../move`, `GET`/`POST /chat/projects`, `PUT`/`DELETE /chat/projects/{id}` (conferido em `init.go`); não muda |
| `chat-agent`, limite de uso | saldo e tier | 429 vira cartão C8 com a rota `plans` (contrato 9) | `GET /api/v1/mana/status` é da U12 |
| YouTube (externo) | vídeos e miniaturas | só `https`; `youtube.com`/`youtu.be` abrem fora; miniatura só de `ytimg.com` | igual à web |
| Sentry (projeto do app, U1) | relatórios de erro | eventos `chat.*` só com código, variante, status e caminho com `:id` | ver monitoring-design |

## Decisão: sem `video_player` (resposta ao R-02 da revisão)

| Conferido | Resultado |
|---|---|
| Quem emite bloco `video` no `chat-agent` | só a ferramenta `youtube_search`, que monta `https://www.youtube.com/watch?v=<id>` (`executor.go`, linha 191) e pede ao modelo "um bloco 'video' com url, thumbnail e content" |
| Campos do bloco | `url`, `thumbnail`, `duration` (`content_blocks.go`); nenhum tipo de mídia direta |
| Web | só desenha `video` quando a URL é do YouTube (`isSafeYoutubeUrl`) |

Por isso: `video_player`, `InlineVideo`, `VideoPlaybackCoordinator` e `video_playback_coordinator_test.dart` **saem** do plano. Bloco `video` do YouTube vira `VideoCard` (miniatura + título, abre no navegador); qualquer outra URL vira `RestrictedFallback`. Se um dia o backend mandar mídia direta, a volta do `video_player` é uma mudança nova.

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| `ApiClient` com `put`, `patch`, `delete`, `postMultipart(build)` | U1 (arquivo); **construído na U8** | todo o app | mesmo `_send` (token, renovação única, 426, 429, prazo) |
| `SafeUrl` e `<queries>` `https` | U10 (B9, antes da U8) | U8 reaproveita; acrescenta a regra de miniatura `ytimg.com` | função pura |
| `ErrorReporter.reportFailure` e tags `failure.*` | U1 (arquivo); construído na U9 | U8 reaproveita e usa a tag `failure.path` | ver U9 |
| `Preferences`, chave `runmind_integration_alert_dismissed` | U1 (arquivo); chave da U8 | só `IntegrationAlertController` | entra em `Preferences.keys` |
| `IntegrationStatus` | U6 | U8 (W13) | só a interface (contrato 8) |

R-01 (projeto com 50 caracteres) e R-03 (recarga após 5 minutos em segundo plano) são do plano de código: vale o NFR Design sobre a functional-spec, e o plano de código acrescenta o teste da recarga.
