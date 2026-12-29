# Resumo da geração de código — U9 u9-plano-triagem

**Situação:** as 22 etapas do plano estão concluídas, em três despachos. A aba Plano (G3/G4, G6, G7) e o relato de dor (G8, G10) funcionam de ponta a ponta contra o servidor simulado, em camadas `data/` / `domain/` / `presentation/`. O texto do relato fica só na memória do `TriageController` (ADR-006). Nada foi commitado (instrução do orquestrador). U2, U6, U10 e U12, que estão no repo sem commit, foram preservadas e seguem verdes.

## Etapas concluídas

| Etapa | O que mudou | Testes |
|---|---|---|
| 1 | Linha de base: `make codegen`; `runner_ready_test` + `test/core/{network,observability,storage}` + `test/app` → 59 verdes | — |
| 2 | Walking skeleton "abrir o Plano": `PlanApi.currentWeek` → `PlanRepository` → `LoadCurrentWeek` → `PlanController` → `PlanScreen`; `AppRoute.plan` em `lib/app/route_screens.dart` | `test/integration/u9_plan_triage_test.dart` (1) |
| 3 | Walking skeleton "relatar dor": `DaySheet` → `PainReportSheet` → `TriageController` → `ReportPain` → `TriageApi.report` → `PainReportResult` | `u9_plan_triage_test.dart` (1) |
| 4 | `ApiClient` com `sensitive` (`extra['runmind.sensitive']`; em falha, `requestOptions.data = null` e `ApiError.invalid` com mensagem vazia; a marca passa à repetição depois do 401) | `api_client_sensitive_test.dart` (6) |
| 5 | `ErrorReporter.reportApiFailure(code, ApiError)` sobre o `reportFailure` existente (decisão 1 do usuário) | `error_reporter_triage_test.dart` (3), `error_reporter_filter_test.dart` (4) |
| 6 | `Preferences`: `runmind_triage_pause` na allowlist; `readTriagePause`/`writeTriagePause`/`clearTriagePause` | `preferences_triage_pause_test.dart` (4) |
| 7 | `plan/data/plan_dtos.dart`, `plan_api.dart` (`currentWeek`, `group`, `skip`, `retest3km`) | `plan_api_test.dart` (8) |
| 8 | `triage/data/triage_api.dart` (`sensitive: true`), `triage_request.dart` (`toString` sem o texto) | `triage_api_test.dart` (6) |
| 9 | `PlanRepository`/`ApiPlanRepository`; `TriageRepository`/`ApiTriageRepository` | 3 + 2 |
| 10 | `TriageValidator` (1–2000 após aparar), `RetestValidator` (6:00–40:00, `mm:ss`) | 5 + 6 |
| 11 | `day_state.dart` (`DayStatus`, `TrainingDay`, `DayView`), `week_view.dart` (`PlanWeek`, `WeekView.derive`) | `week_view_test.dart` (8) |
| 12 | `pause_marker.dart` (`PauseMark {sub, semana, data}`), `pause_marker_impl.dart` | `pause_marker_test.dart` (8) |
| 13 | `LoadCurrentWeek`, `SkipDay`, `Retest3km`, `ReportPain` | `usecases_test.dart` (6), `report_pain_test.dart` (2) |
| 14 | `plan_providers.dart` (`planApi`, `planRepository`, `pauseMarker` keepAlive, `clock`, usecases, `currentSub`); `PlanState` (freezed: loading, loaded+banner, notClassified, failed); `PlanController` (1 leitura ao abrir; pular otimista + 1 releitura; falha devolve o dia e mostra `PlanBanner.skipFailed`; toque duplo → 1 `skip`; reteste relê `GET /corredor/grupo`; `SessionEnded` descarta a semana) | `plan_controller_test.dart` (9) |
| 15 | `triage_providers.dart`; `TriageState` (freezed: editing, sending, failed(variant), sent(result)); `TriageController` autoDispose, dono único do texto (fora do estado; limpo no 201 e no descarte); `restrito` invalida o `PlanController`; falha → `reportApiFailure('triage.report_failed', …)` | `triage_controller_test.dart` (9) |
| 16 | Prova estática do ADR-006 sobre `lib/features/triage/` (continua verde com as telas) | `adr006_no_persistence_test.dart` (4) |
| 17 | `PlanScreen` + `GroupHeader`, `WeekViewList`, `DayRow` (estado em texto e ícone), `NotClassifiedView`, `Retest3kmSheet`, `ConfirmDialog` antes de pular, `StatusBanner` com Tentar de novo, `ErrorState` | `plan_screen_test.dart` (8) |
| 18 | `DaySheet` (readaptado riscado, `Semantics` "planejado: …, ajustado para: …"), `PainReportSheet` (`maxLength: 2000`, `enableIMEPersonalizedLearning: false`, sem `restorationId`, `PrivacyCurtain` fora do primeiro plano), `PainReportResult`, `ClinicalNotice`, `PrivacyCurtain` | `day_sheet_test.dart` (2), `pain_report_test.dart` (6), `clinical_notice_test.dart` (2) |
| 19 | Textos de estados, pular, reteste, G3/G4, `triageClinicalNotice`, resultados e pausa em `app_pt.arb` (com `@` e placeholders) e `app_en.arb`; `make codegen` | coberto pelas Etapas 17 e 18 |
| 20 | `AppRoute.plan` monta `PlanScreen` | `test/app/plan_route_test.dart` (1); `app_shell_test.dart` ajustado |
| 21 | Integração completa | `u9_plan_triage_test.dart` (5 no total) |
| 22 | Verificação (abaixo) | — |

## RED registrado (antes da implementação)

- Etapas 4–13: ver os despachos anteriores (falhas de compilação por membros e arquivos inexistentes).
- Etapa 14: `flutter test test/features/plan/presentation/plan_controller_test.dart` → não compilou: `Error when reading 'lib/features/plan/plan_providers.dart': No such file or directory` (e `plan_controller.dart`, `plan_state.dart`).
- Etapa 15: `flutter test test/features/triage/presentation/triage_controller_test.dart` → não compilou: `Error when reading 'lib/features/triage/presentation/triage_controller.dart'` (e `triage_state.dart`, `triage_providers.dart`; `Undefined name 'reportPainProvider'`).
- Etapas 2 e 3: `flutter test test/integration/u9_plan_triage_test.dart` → os 2 testes falharam (`Found 0 widgets with key [<'plan_week'>]`; a aba ainda abria "Em breve").
- Primeiro GREEN da Etapa 15: 7 de 9; os 2 que olham o Sentry precisavam de `pumpEventQueue()` (o envio é `unawaited`, como em `events_controller_test.dart`). Ajustado só o teste; a implementação não mudou.

## Verificação (28/dez/2026)

- `make codegen` → ok.
- `flutter analyze` → **No issues found!**
- Comando da U9 (`unit-test-instructions.md`): `cd ../runmind-app-flutter && flutter test test/features/plan test/features/triage test/core/network test/core/observability test/core/storage test/app test/integration/u9_plan_triage_test.dart` → **175 verdes**.
- Suíte inteira `flutter test --coverage` → **619 verdes**.
- `./scripts/check_coverage.sh 60` → **90,23%** (4028 de 4464 linhas), piso atendido.
- Cobertura só de `lib/features/{plan,triage}/` (sem gerados), lida do `lcov.info`: **90,90%** (599 de 659).

## Desvios

- Sem commits (`test(u9-NN) … (RED)` / `feat(u9-NN) … (GREEN)` não feitos), por restrição do orquestrador.
- Ordem: a lógica (4–13, 16) veio antes dos walking skeletons (2–3), e as Etapas 2 e 3 foram fechadas já com as telas no formato das Etapas 17 e 18, em vez de uma versão mínima reescrita depois. Os testes de integração das Etapas 2 e 3 foram escritos antes e falharam primeiro.
- `app_shell_test.dart`: o teste de R5 ("área ainda não construída abre Em breve") passou a usar a área Treino (`menu.training`, ainda "Em breve" até a U11), em vez de esperar a `PlanScreen` nesse mesmo teste; a `PlanScreen` na aba Plano é provada em `test/app/plan_route_test.dart`. Assim R5 continua coberto.
- Etapa 14: `currentSub` (provider de composição que lê o `sub` da `Session`) e `PlanBanner` (enum da faixa de erro) não estão nomeados no plano; não são dados guardados nem enviados, só composição e estado de tela.
- `PlanController.retrySkip()` existe para o Tentar de novo da faixa de pular; reusa o mesmo `skip`.
- `TriageController.text` é getter público (com `ignore: avoid_public_notifier_properties`), para o teste de descarte e a releitura; o texto continua fora do `TriageState`.
- O `pauseMarker` é `keepAlive`: assim que é lido, apaga a marca no `SessionEnded` mesmo com o Plano fechado. Se o Plano nunca foi aberto na execução, a marca de outra conta é ignorada e apagada pelo `activeFor` (`sub` diferente), como já previsto na Etapa 12.
- Uma edição em `plan_controller.dart` foi feita com `sed -i` (troca de uma constante por `Retest3km.invalidCode` e um import), fora da regra de editar só com ferramentas de arquivo; o resultado foi conferido pelo analyzer e pelos testes.
- Etapa 7: o timeout é provado com erro de transporte `receiveTimeout` do servidor simulado, não com `fake_async` contando 30 s.
- Etapa 16: 4 testes em vez de 3 (um confere que a pasta existe).
