# Decisões de tecnologia — U11 u11-atividades

Fontes: `construction/u11-atividades/functional-design/functional-spec.md` (functional-spec); `construction/u11-atividades/functional-design/frontend-components.md` (frontend-components); `inception/requirements-analysis/requirements.md` (requirements), NFR1, NFR5, NFR6 e NFR10; `inception/contract-design/contract-summary.md` (contract-summary), contratos 6 e 8; `construction/u1-esqueleto/nfr-requirements/tech-stack-decisions.md`, cujas escolhas valem para as unidades de tela; `runmind-app-flutter/pubspec.yaml`, conferido em 27/dez/2026; `team.md` (Code Style e Testing Posture).

A U11 usa a base da U1 (Riverpod, go_router, dio, freezed, `intl`, `sentry_flutter`). Esta tabela registra só o que é novo ou específico da unidade.

## Bibliotecas e peças

| Área | Escolha | Alternativas consideradas | Por quê |
|---|---|---|---|
| HTTP da API v3 do Strava | Uma segunda instância de `dio`, sem os interceptadores do `ApiClient`, com URL base fixa e 30 s | Usar o `ApiClient` da U1; pacote `http` | É a exceção declarada ao contrato 6: outro servidor e outro token. Um cliente separado garante NFR2.8 e que um 401 do Strava nunca toca a sessão. `dio` já está no `pubspec.yaml` |
| Gráficos (km por semana, zonas de FC) | Barras feitas com widgets do DesignSystem, sem biblioteca nova | `fl_chart`; Syncfusion Charts | São barras simples; widgets próprios dão o valor em texto para o leitor de tela (NFR10.2) sem dependência nova. Syncfusion pede licença. O `pubspec.yaml` de hoje não tem biblioteca de gráficos; se outra unidade adotar uma antes da U11, a U11 usa a mesma em vez de criar a sua [assumption] |
| Lista do Histórico | `ListView.builder` (ou `SliverList`) com `RefreshIndicator` | `ListView` com todos os filhos; paginação por pacote de terceiros | Constrói só o visível (NFR9.1); a paginação é pouca lógica e fica no `ActivitiesRepository`, testável sem widget |
| Datas e semanas | `intl` (`DateFormat` no idioma do app), semana de segunda a domingo calculada no código | pacote de calendário | `intl` já está no projeto; a regra da semana é curta e coberta por teste |
| Relógio da regra de 15 minutos | Relógio injetado no `ActivitiesRepository`; `fake_async` nos testes | `DateTime.now()` direto | Permite testar NFR9.4 sem esperar. `fake_async` já está nas dependências de desenvolvimento |
| Persistência | Nenhuma | cache em disco | As atividades e o token curto ficam só em memória (NFR2.7, NFR8.2) |

## Requisitos de plataforma e qualidade

| ID | Decisão | Como verificar |
|---|---|---|
| NFR1.2 | A U11 não traz dependência que suba o mínimo de iOS 15 ou de Android 9 (API 28) da U1. | `flutter build` dos dois sabores sem mudar `minSdk` nem o alvo iOS; diff do `pubspec.yaml` revisado |
| NFR5.4 | Lógica com teste antes, começando falhando: `TrainingStats`, `ActivitiesRepository` (paginação, pedido repetido, tetos de 10 e 5, regra de 15 min), `StravaDetailClient` e a variante `providerNotConnected`. Telas com teste de widget depois: CTA sem Strava, Dashboard, Semana com descanso, Histórico com 500 itens e com erro de página, detalhe com e sem FC. | Histórico de commits com o teste falhando antes da implementação; `make check` verde com o piso de 60% de linhas |
| NFR5.5 | `flutter analyze` sem erros com `very_good_analysis` e `riverpod_lint`. | `make check` |
| NFR6.2 | Todos os textos da U11 nos ARB PT-BR e EN, incluindo "Conecte seu Strava", "Fim do histórico", "Detalhes indisponíveis agora", "Atividade não encontrada no Strava", "Semana ainda não carregada" e as unidades (km, min/km, bpm). Números e datas seguem o idioma do app (vírgula decimal em PT-BR). | Teste de widget que abre as abas e o detalhe em EN e não acha texto em português; teste de formatação de `24,3 km` em PT-BR e `24.3 km` em EN |
| NFR10.2 | Todo gráfico tem o valor em texto para o leitor de tela (por exemplo "Semana de 8 dez: 24,3 km"); o pace é lido "5 minutos e 12 segundos por km"; "sem dados" no gráfico aparece em texto, não só como barra vazia; alvos de 48 dp. | Teste de widget com `SemanticsTester` nos gráficos e no pace |
| NFR10.3 | Com fonte do sistema em 200%, os cartões crescem, os números do Dashboard quebram em duas linhas e nenhuma ação é cortada. | Teste de widget com `textScaler` 2.0 no Dashboard, na Semana e no detalhe, sem overflow |
