# Decisões de tecnologia — U8 u8-chat

Fontes: `construction/u8-chat/functional-design/functional-spec.md` (functional-spec), Fluxos 3 e 6; `construction/u8-chat/functional-design/frontend-components.md` (frontend-components); `inception/requirements-analysis/requirements.md` (requirements), NFR1, NFR5, NFR6 e NFR10; `construction/u1-esqueleto/nfr-requirements/tech-stack-decisions.md` (pilha da U1); `runmind-app-flutter/pubspec.yaml`, conferido em 27/dez/2026 (o comentário do arquivo já prevê "charts in U8").

## Bibliotecas novas

| Área | Escolha | Alternativas consideradas | Por quê |
|---|---|---|---|
| Escolher imagens | `image_picker` (galeria e câmera) | `file_picker`; `photo_manager` | Cobre galeria e câmera com o seletor do sistema; `file_picker` não abre a câmera; `photo_manager` pede acesso à galeria inteira |
| Bloco `chart` | `fl_chart` | `CustomPainter` próprio; `syncfusion_flutter_charts` | Gráficos de linha e barra prontos e sem licença comercial; `CustomPainter` é muito código para os tipos do backend; Syncfusion tem licença comunitária com limites |
| Bloco `video` | `video_player`, só com URL `https` | abrir todo vídeo no navegador externo | Reproduz dentro da conversa sem WebView. `video_card` e `embed` viram cartão que abre no navegador externo [assumption: o plano de código confere no renderizador da web e do app antigo] |

## Sem biblioteca nova

| Área | Escolha | Alternativas consideradas | Por quê |
|---|---|---|---|
| Imagens dos blocos | `Image.network` com `cacheWidth`, cache só em memória | `cached_network_image` | Não grava imagens do chat em disco (NFR2.11) e não acrescenta dependência |
| Tipo do anexo | Checagem própria dos primeiros bytes dos 4 formatos | pacote `mime` | São só 4 assinaturas; evita dependência para NFR2.9 |
| Blocos de texto | Widgets de texto do Flutter (`Text`/`RichText`) a partir dos campos do bloco | `flutter_markdown`; `flutter_html` | Renderizador fechado (NFR2.7); nenhum parser de HTML |
| Links | `url_launcher` (já na U1) em modo externo | WebView | NFR2.8 |

## Plataforma e qualidade

| ID | Decisão | Como verificar |
|---|---|---|
| NFR1.2 | As bibliotecas novas suportam iOS 15 e Android 9 (NFR1.1). Câmera e galeria pedem permissão com texto em PT-BR e EN (`NSCameraUsageDescription`, `NSPhotoLibraryUsageDescription`); no Android, a galeria usa o seletor de fotos do sistema, sem `READ_MEDIA_IMAGES` [assumption: confirmar o comportamento da versão do `image_picker` escolhida]. | Revisão do plano de código e do `AndroidManifest.xml`/`Info.plist`; abrir galeria e câmera nos dois sistemas na rodada em aparelho |
| NFR5.4 | Teste antes (RED → GREEN) para `BlockRenderer`, `AttachmentValidator`, `ChatController` (120 s, 429, Tentar de novo), `ConversationsRepository` (paginação, ações, projetos) e `IntegrationAlertController`. Telas (lista de 500, bloco desconhecido, C8, W13, anexo inválido) com testes de widget depois. | Ordem dos commits `test(...) (RED)` → `feat(...) (GREEN)`; lista de testes de frontend-components presente |
| NFR5.5 | A unidade mantém a cobertura de linhas do app em 60% ou mais e `flutter analyze` sem erros. | `scripts/check_coverage.sh 60` no comando de verificação da unidade |
| NFR6.2 | Textos da U8 (menu, ações, "Não enviada", C8, W13, motivos de anexo inválido, "Conteúdo indisponível nesta versão", textos de permissão) em `app_pt.arb` e `app_en.arb`; os de permissão também nos `InfoPlist.strings` PT-BR e EN. O conteúdo das respostas vem do servidor como está. | Teste de widget que abre as telas da U8 em EN e procura texto em português |
| NFR10.2 | Bolhas leem quem falou ("Você", "Coach") e o texto; "Não enviada" tem ícone e texto, nunca só cor; botões enviar, anexar, remover anexo e ações têm rótulo; imagens dos blocos usam o texto alternativo do bloco ou um rótulo genérico. Fonte em 200%: bolhas crescem e tabelas rolam na horizontal sem cortar ações. Alvos de 48 dp e contraste 4,5:1. | Teste de widget com `textScaler` 2.0 e checagem de `Semantics`; `meetsGuideline(androidTapTargetGuideline)` e `textContrastGuideline` |
