# Entrega — U8 u8-chat

Fontes: `construction/u8-chat/nfr-design/security-design.md` (security-design) e `performance-design.md` (performance-design), mais o `reviews/review-01.md`; `logical-components.md` (logical-components); `construction/u8-chat/nfr-requirements/tech-stack-decisions.md`; `construction/u8-chat/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary); `construction/u1-esqueleto/infrastructure-design/cicd-pipeline.md` (caminho local); `team.md` (Testing Posture e Deployment); `runmind-app-flutter/Makefile` (conferido).

O app não tem CI. A U8 usa o caminho local da U1 e acrescenta duas dependências com parte nativa e dois arquivos de plataforma no iOS.

## Etapas e gates

| # | Etapa | Comando | Falha bloqueia |
|---|---|---|---|
| 1 | Dependências | `flutter pub add image_picker fl_chart`; `cd ios && pod install` | sim |
| 2 | Geração de código | `make codegen` (freezed dos blocos, ARB) | sim |
| 3 | Verificação da unidade | `make check` (analyze, testes com cobertura, 60%); inclui `pubspec_forbidden_test.dart` (sem `webview_flutter`, `flutter_inappwebview`, `flutter_html`) | sim |
| 4 | Medição de rolagem | `flutter drive --profile --flavor prod` com `conversation_list_scroll_perf_test.dart` no Android de referência | não bloqueia a tag; o resultado vai ao checkpoint da U8 |
| 5 | Segredos | `make secrets` | sim, no Build and Test |
| 6 | Número de build | `make version-gate` | sim, antes da tag |
| 7 | Tag, build e envio | como na U1; na U14 | — |

A etapa 4 precisa de aparelho, por isso fica fora do `make check` [assumption: o comando exato com `--target` e `--driver` é do plano de código].

## Ordem dos commits

1. `ApiClient` com `put`, `patch`, `delete` e `postMultipart(build)`, com teste antes (`api_client_multipart_test.dart`).
2. Plataforma, num commit próprio: chaves de uso no `Info.plist`, `InfoPlist.strings` em PT-BR e EN, `pt-BR` em `knownRegions`.
3. Lógica da U8 com teste antes: `BlockParser`/`BlockRenderer`, `AttachmentValidator`, `ChatController`, `ConversationsRepository`, `ProjectsRepository`, `IntegrationAlertController`.
4. Telas com os testes de widget depois.

Sem `video_player` e sem testes de vídeo inline (ver infrastructure-specification).

## Verificação em aparelho (rodada única antes das lojas)

Itens da U8 para a lista da U14:

- abrir galeria e câmera no iOS e no Android; o pedido de permissão do iOS aparece em PT-BR e, com o aparelho em inglês, em EN;
- no Android, a galeria abre sem pedir permissão de fotos;
- enviar 5 imagens; um PDF renomeado para `.jpg` é recusado antes da rede;
- tocar num vídeo do YouTube abre fora do app;
- saldo esgotado em `staging` mostra o C8 e leva a Planos.

## Promoção e volta atrás

- Igual à U1. Bloco novo do backend não quebra a versão no ar: vira `RestrictedFallback` e aparece em `chat.unknown_block`.
- Volta atrás do app: pausar o rollout, 426 e corrigir para frente; `chat-agent` congelado na janela (`project.md`).

## Segredos

Nenhum novo. As permissões de câmera e fotos não pedem chave.
