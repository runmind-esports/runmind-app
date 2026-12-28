# Entrega — U9 u9-plano-triagem

Fontes: `construction/u9-plano-triagem/nfr-design/security-design.md` (security-design) e `performance-design.md` (performance-design), mais o `reviews/review-01.md` (R-01 a R-03); `logical-components.md` (logical-components); `construction/u9-plano-triagem/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary); `construction/u1-esqueleto/infrastructure-design/cicd-pipeline.md` (caminho local); `team.md` (Testing Posture e Deployment); `runmind-app-flutter/Makefile` (conferido).

O app não tem CI. A U9 usa o caminho local da U1 sem mudança: não acrescenta dependência, chave de configuração nem arquivo de plataforma.

## Etapas e gates

| # | Etapa | Comando | Falha bloqueia |
|---|---|---|---|
| 1 | Geração de código | `make codegen` (freezed, json_serializable, ARB) | sim |
| 2 | Verificação da unidade | `make check` = `flutter analyze` + `flutter test --coverage` + `./scripts/check_coverage.sh 60` | sim |
| 3 | Segredos | `make secrets` | sim, no Build and Test |
| 4 | Número de build | `make version-gate` | sim, antes da tag |
| 5 | Tag, build e envio | como na U1; acontecem na U14 | — |

## Ordem dos commits

1. Mudanças na U1, cada uma `test(...) (RED)` → `feat(...) (GREEN)`: `reportFailure` e tags, `ApiClient` `sensitive`, `Preferences` da pausa (ver infrastructure-specification).
2. Lógica da U9 com teste antes: `WeekView.derive`, `PlanController`, `TriageController`, `PauseMarker`, `PlanApi.retest3km`, validadores.
3. Telas G3–G10 com testes de widget depois.

## Testes que guardam a privacidade

| Teste | O que prova |
|---|---|
| `error_reporter_filter_test.dart` com o marcador `dor-joelho-marcador-7731` | filtro real não deixa o texto sair |
| o mesmo arquivo, caso novo: `DioException` **original** com o marcador em `requestOptions.data`, passada direto ao `beforeSend` | a exceção crua, antes do `ApiError`, também sai limpa (resposta ao R-03) |
| `api_client_sensitive_test.dart` | corpo limpo no erro e na repetição após 401 |
| `triage_screen_test.dart`: `inactive`, `hidden` e `paused` mostram `PrivacyCurtain` | cortina nos três estados (R-01) |

## Verificação em aparelho (rodada única antes das lojas)

Itens da U9 que entram na lista da U14:

- abrir G8 com texto, ir ao seletor de apps no iOS e no Android: a miniatura mostra a cortina;
- enviar um relato em `staging` e conferir no Sentry de `staging` que nenhum evento traz o texto;
- reabrir o app depois de um relato `restrito`: o dia aparece pausado.

## Promoção e volta atrás

- Igual à U1: staging em aparelho; produção sai da tag; rollout da Operação.
- Volta atrás: pausar o rollout, forçar atualização pelo 426 e corrigir para frente. O backend não muda e fica congelado na janela (`project.md`).

## Segredos

Nenhum novo. A U9 não lê `env/*.json` além do que a U1 já lê.
