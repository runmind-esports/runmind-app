# Decisões de tecnologia — U10 u10-eventos

Fontes: `construction/u10-eventos/functional-design/functional-spec.md` (functional-spec); `construction/u10-eventos/functional-design/frontend-components.md` (frontend-components); `inception/requirements-analysis/requirements.md` (requirements), NFR1, NFR5, NFR6 e NFR10; `construction/u1-esqueleto/nfr-requirements/tech-stack-decisions.md` (pilha da U1); `runmind-app-flutter/pubspec.yaml`, conferido em 27/dez/2026.

## Bibliotecas

A U10 não acrescenta dependência.

| Área | Escolha | Alternativas consideradas | Por quê |
|---|---|---|---|
| Estado | Riverpod (`EventsController`) | — | Pilha da U1 |
| HTTP | `ApiClient` da U1 (dio), com `CancelToken` ao sair | — | NFR4.8 |
| Modelo | freezed + json_serializable (`Event`) | classe à mão | Padrão da U1; ignora `active`, `createdBy`, `createdAt` e campos novos |
| Capa | `Image.network` com `cacheWidth` e placeholder | `cached_network_image` | Lista curta e pública; sem dependência nova |
| Data no idioma do aparelho | `intl` `DateFormat` (já no `pubspec.yaml`) | formatação à mão | "sáb., 14 de mar." em PT-BR e o equivalente em EN, no fuso do aparelho |
| Abrir inscrição | `url_launcher` (já na U1) em modo externo | navegador dentro do app | FR5.3 pede o navegador externo |
| Puxar para atualizar | `RefreshIndicator` do Flutter | pacote de pull-to-refresh | Já vem no Flutter |

## Plataforma e qualidade

| ID | Decisão | Como verificar |
|---|---|---|
| NFR1.2 | Sem API de plataforma nova: vale o mínimo da U1 (NFR1.1). Abrir `https` no navegador externo pede a declaração de consulta de esquemas no Android 11+ (`<queries>` com `https` no `AndroidManifest.xml`) [assumption: se a U1 já declarou para a M1, só se confere]. | Revisão do `AndroidManifest.xml`; abrir uma inscrição na rodada em aparelho |
| NFR5.4 | Teste antes (RED → GREEN) para `EventsApi.list()` (conversão, item com data ilegível), `EventsController` (estados, refresh com falha, toque repetido, cancelamento) e `RegistrationLauncher` (esquemas). Telas com os 6 testes de widget de frontend-components depois. | Ordem dos commits `test(...) (RED)` → `feat(...) (GREEN)`; lista de testes de frontend-components presente |
| NFR5.5 | A unidade mantém a cobertura de linhas do app em 60% ou mais e `flutter analyze` sem erros. | `scripts/check_coverage.sh 60` no comando de verificação da unidade |
| NFR6.2 | Textos da tela ("Nenhum evento no momento. Volte em breve!", "Tentar novamente", "Inscreva-se", "Inscreva-se em <título>", "Desconto RunMind", "Não foi possível abrir a inscrição") em `app_pt.arb` e `app_en.arb`; dados do evento vêm do servidor como estão. | Teste de widget que abre Lista, Vazio e Erro em EN e procura texto em português |
| NFR10.2 | O card lê como um bloco (título, data, local, desconto); "Inscreva-se" tem rótulo "Inscreva-se em <título>" e alvo de 48 dp; o selo de desconto tem texto, nunca só cor. Fonte em 200%: o card cresce na altura sem cortar o botão. Contraste 4,5:1. | Teste de widget com `textScaler` 2.0 e checagem de `Semantics` do card; `meetsGuideline(androidTapTargetGuideline)` e `textContrastGuideline` |
