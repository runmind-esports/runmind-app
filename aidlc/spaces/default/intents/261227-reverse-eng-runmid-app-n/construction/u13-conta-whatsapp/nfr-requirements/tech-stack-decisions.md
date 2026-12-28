# Decisões de tecnologia — U13 u13-conta-whatsapp

Fontes: `construction/u13-conta-whatsapp/functional-design/functional-spec.md` (functional-spec); `construction/u13-conta-whatsapp/functional-design/frontend-components.md` (frontend-components); `inception/requirements-analysis/requirements.md` (requirements), NFR1, NFR5, NFR6 e NFR10; `inception/contract-design/contract-summary.md` (contract-summary), contratos 6 e 7; `construction/u1-esqueleto/nfr-requirements/tech-stack-decisions.md`, cujas escolhas valem para as unidades de tela; `runmind-app-flutter/pubspec.yaml`, conferido em 27/dez/2026.

A U13 não traz biblioteca nova. Usa `url_launcher`, `package_info_plus`, `flutter_secure_storage` e a `AppPreferences` da U1, e o `Reauthenticator` da U2.

## Peças

| Área | Escolha | Alternativas consideradas | Por quê |
|---|---|---|---|
| Páginas legais | `url_launcher` com `LaunchMode.inAppBrowserView` | `webview_flutter`; navegador externo | É o "navegador do app" de FR10.3, sem WebView própria (NFR2.22) |
| WhatsApp | `url_launcher` com `LaunchMode.externalApplication` | abrir dentro do app | O `wa.me` precisa abrir o WhatsApp ou o navegador |
| Versão e build | `package_info_plus` | ler do `pubspec` na build | Já está no projeto; é o valor instalado |
| `authorizationCode` da Apple | A U2 guarda em memória o `authorizationCode` do último login com a Apple, com a hora, e expõe uma leitura que devolve e apaga (`takeRecentAppleAuthorizationCode()`), só se tiver menos de 5 minutos | mudar `reauthenticate()` para devolver o código; guardar o código na `Session` | O contrato 7 (`reauthenticate() -> Future<bool>`) não leva o código. A leitura que apaga cobre o login inicial e a reautenticação, e garante o uso único de NFR2.18. É um acréscimo ao contrato 7, feito no mesmo commit com os testes da U2 e da U13 |

## Requisitos de plataforma e qualidade

| ID | Decisão | Como verificar |
|---|---|---|
| NFR1.4 | A U13 não sobe o mínimo de iOS 15 nem de Android 9 (API 28); ela não traz dependência nova. | Diff do `pubspec.yaml` sem dependência nova; `flutter build` dos dois sabores |
| NFR5.8 | Lógica com teste antes, começando falhando: exclusão (200 → L3; `REAUTH_REQUIRED` → reautentica e repete uma vez; `false` → nada; segundo `REAUTH_REQUIRED` → erro; código da Apple só quando recente), WhatsApp (token → `walink`; host inválido; falha → Tentar de novo; desvincular com reautenticação), troca de tema e idioma. Telas com teste de widget depois: W6 com versão e build, W7 com o aviso da loja, L3, cartão do WhatsApp com e sem aparelho. | Commits com o teste falhando antes; `make check` verde com o piso de 60% de linhas |
| NFR5.9 | `flutter analyze` sem erros com `very_good_analysis` e `riverpod_lint`. | `make check` |
| NFR6.4 | Todos os textos da U13 nos ARB PT-BR e EN, incluindo a lista do que a exclusão apaga, o aviso da loja, "Conta excluída" e o rodapé "Versão <versão> (<build>)". Os nomes das opções de idioma aparecem na própria língua ("Português", "English"). | Teste de widget da W6, W7, L3 e do cartão do WhatsApp em EN sem texto em português |
| NFR10.6 | Os seletores de tema e idioma leem o valor atual; a W7 lê a lista do que será apagado antes dos botões; o número mascarado é lido como "final 1234"; alvos de 48 dp. | Teste de widget com `SemanticsTester` na W6, W7 e no cartão do WhatsApp |
| NFR10.7 | Com fonte em 200%, as opções quebram em linhas e os botões da W7 e do cartão continuam visíveis. | Teste de widget com `textScaler` 2.0, sem overflow |
