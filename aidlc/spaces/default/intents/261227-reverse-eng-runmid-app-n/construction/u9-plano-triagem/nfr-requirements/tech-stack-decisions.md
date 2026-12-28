# Decisões de tecnologia — U9 u9-plano-triagem

Fontes: `construction/u9-plano-triagem/functional-design/functional-spec.md` (functional-spec); `construction/u9-plano-triagem/functional-design/frontend-components.md` (frontend-components); `inception/requirements-analysis/requirements.md` (requirements), NFR1, NFR5, NFR6 e NFR10; `construction/u1-esqueleto/nfr-requirements/tech-stack-decisions.md` (pilha da U1); `runmind-app-flutter/pubspec.yaml`, conferido em 27/dez/2026.

## Bibliotecas

A U9 não acrescenta dependência.

| Área | Escolha | Alternativas consideradas | Por quê |
|---|---|---|---|
| Estado | Riverpod (`PlanController`, `TriageController`) | — | Pilha da U1 |
| Texto do relato | Estado em memória do `TriageController` | guardar rascunho no `SecureStore` | ADR-006 proíbe guardar o texto no aparelho, mesmo cifrado |
| Marca da pausa | `shared_preferences` pelas `Preferences` da U1 | `SecureStore` | `{semana, data}` não é segredo nem dado clínico; leitura rápida ao abrir o Plano |
| Modelos | freezed + json_serializable (`DiaTreinoResponse`, grupo, triagem) | classes à mão | Padrão da U1; JSON tolerante a campo novo |
| Datas e dias da semana | `intl` (já no `pubspec.yaml`) | formatação à mão | Nomes de dia e data no idioma do aparelho |

## Plataforma e qualidade

| ID | Decisão | Como verificar |
|---|---|---|
| NFR1.2 | Sem API de plataforma nova: vale o mínimo da U1 (NFR1.1). | `pubspec.yaml` sem dependência nova na revisão do plano de código |
| NFR5.4 | Teste antes (RED → GREEN) para a derivação do estado dos dias, a regra de pular só dia futuro, o `PauseMarker`, o `TriageController` (limpa no 201, mantém na falha, nunca passa o texto ao `ErrorReporter`) e o `retest3km`. Telas G6, G7 readaptado, G8, G10 e dia pausado ao reabrir com testes de widget depois. | Ordem dos commits `test(...) (RED)` → `feat(...) (GREEN)`; lista de testes de frontend-components presente |
| NFR5.5 | A unidade mantém a cobertura de linhas do app em 60% ou mais e `flutter analyze` sem erros. | `scripts/check_coverage.sh 60` no comando de verificação da unidade |
| NFR6.2 | Textos da U9 (estados dos dias, confirmação de pular, aviso clínico, resultados, "Treino pausado — o responsável técnico vai revisar", erros) em `app_pt.arb` e `app_en.arb`. Título e descrição do treino vêm do servidor como estão. | Teste de widget que abre G6, G7, G8 e G10 em EN e procura texto em português |
| NFR10.2 | O estado de cada dia é dito em texto ("concluído", "pulado", "readaptado", "pausado", "a fazer") e tem ícone, nunca só cor. O readaptado é lido como "planejado: …, ajustado para: …". Fonte em 200%: os dias crescem na altura e "Pular", "Senti dor / lesão" e "Enviar" continuam visíveis. Alvos de 48 dp e contraste 4,5:1. | Teste de widget com `textScaler` 2.0 e checagem de `Semantics` do dia readaptado e do pausado; `meetsGuideline(androidTapTargetGuideline)` e `textContrastGuideline` |
