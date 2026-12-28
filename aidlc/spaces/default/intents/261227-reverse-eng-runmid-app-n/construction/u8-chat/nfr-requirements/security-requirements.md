# Requisitos de segurança — U8 u8-chat

Fontes: `construction/u8-chat/functional-design/functional-spec.md` (functional-spec), Fluxos 2, 3, 5, 6 e 7; `construction/u8-chat/functional-design/frontend-components.md` (frontend-components), `BlockRenderer` e `AttachmentValidator`; `inception/requirements-analysis/requirements.md` (requirements), NFR2 e NFR8; `inception/contract-design/contract-summary.md` (contract-summary), contratos 6, 8 e 9; `construction/u1-esqueleto/nfr-requirements/security-requirements.md` (NFR2.1–NFR2.3, NFR8.1, que a U8 herda).

O conteúdo da resposta do coach vem de um modelo de IA e de URLs que o app não controla. Por isso o renderizador é fechado: só desenha o que conhece.

## Modelo de ameaças da U8

| Ativo | Ameaça | Requisito |
|---|---|---|
| Tela do chat | Bloco com HTML, script ou Markdown malicioso executado ou interpretado | NFR2.7 |
| Links e mídia dos blocos | Esquema perigoso (`javascript:`, `intent:`, `file:`, `runmind:`) ou mídia por `http` | NFR2.8 |
| Anexos | Arquivo de outro tipo com extensão de imagem; arquivo grande demais | NFR2.9 |
| Mensagens, respostas e anexos | Vazamento por log, Sentry ou disco do aparelho | NFR2.10, NFR2.11, NFR8.2 |
| Nomes de projeto e títulos | Entrada fora do limite chega ao backend | NFR2.12 |

## Requisitos

| ID | Requisito | Como verificar |
|---|---|---|
| NFR2.7 | O `BlockRenderer` é um mapa fechado de tipo para widget nativo (os 19 tipos da functional-spec, Fluxo 3). Tipo desconhecido ou bloco com campo faltando cai no `RestrictedFallback`, que mostra só texto puro ou "Conteúdo indisponível nesta versão". Nenhum texto é interpretado como HTML ou Markdown executável, e o app não tem WebView. | Testes de unidade do `BlockRenderer` por tipo, tipo desconhecido e bloco com `<script>alert(1)</script>` mostrado como texto literal; `pubspec.yaml` sem `webview_flutter`, `flutter_inappwebview` nem `flutter_html` |
| NFR2.8 | Links dos blocos abrem só no navegador externo (`LaunchMode.externalApplication`) e só com `http` ou `https`; qualquer outro esquema é ignorado. Imagens e vídeos só carregam de `https`; outra origem mostra o placeholder. | Teste de unidade do abridor de links com `https`, `http`, `javascript:`, `intent:`, `file:` e `runmind:`; teste de widget de imagem com URL `http` |
| NFR2.9 | O tipo do anexo é conferido pelos primeiros bytes do arquivo (JPEG, PNG, GIF, WebP), não só pela extensão; limites de 20 MB cada, 32 MB no total e 5 arquivos, iguais a `imageValidation.ts` da web. | Teste de unidade do `AttachmentValidator` com um PDF renomeado para `.jpg` e com os limites de NFR9.7 |
| NFR2.10 | Texto das mensagens, respostas do coach, nomes de anexos e bytes de imagem nunca vão para log, `ErrorReporter`/Sentry nem breadcrumbs (amplia NFR2.2 da U1). | Teste que captura eventos do `ErrorReporter` e o log num envio com falha e num bloco desconhecido: nenhum contém o texto de teste |
| NFR2.11 | Conversas, projetos e mensagens ficam em cache só em memória, por sessão; nada vai para disco. O cache é limpo quando a sessão termina ou o `sub` muda. O app não copia anexos para armazenamento próprio. | Teste de unidade do `ConversationsRepository` com `signOut` e troca de `sub`; revisão do plano de código (sem escrita em arquivo) |
| NFR2.12 | Entradas validadas antes de enviar: mensagem não vazia depois de aparar; nome de projeto com 1 a 60 caracteres; ícone só entre os da web; título com o mesmo limite da web [assumption: o plano de código confere no `chat-agent`]. | Testes de unidade da validação do composer e do formulário de projeto |
| NFR2.13 | A dispensa do alerta W13 fica nas `Preferences` da U1 ligada ao `sub`; não é segredo e não carrega dado do corredor além do fato. | Teste de unidade do `IntegrationAlertController` com duas contas |
| NFR8.2 | Erros da U8 vão ao `ErrorReporter` com a variante do `ApiError`, o status e o caminho do endpoint sem query, sem corpo. Bloco desconhecido é reportado só com o nome do tipo. | Mesmo teste de NFR2.10, conferindo os campos presentes |

## Riscos aceitos

| Risco | Por que aceito | Revisão |
|---|---|---|
| O navegador externo abre qualquer site `https` que a resposta do coach trouxer | O link sai do app e o navegador do sistema isola o site; filtrar domínios quebraria links legítimos | Se aparecer link malicioso nas respostas |
