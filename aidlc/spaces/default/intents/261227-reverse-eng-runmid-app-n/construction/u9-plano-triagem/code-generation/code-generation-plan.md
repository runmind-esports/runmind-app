# Plano de geração de código — U9 u9-plano-triagem

## Summary

- Builds: a aba Plano do app Flutter (semana atual com 7 dias e estados a fazer, concluído, pulado, readaptado e pausado; pular dia futuro com confirmação; refazer o teste de 3 km; G3/G4 sem classificação; G7 com o readaptado riscado) e o relato de dor (G8/G10) com o texto só em memória, nunca em log, Sentry, cache, `Preferences` nem `SecureStore` (ADR-006), mais a marca de pausa `{sub, semana, data}` da resposta Q1 "A. Guardar só o fato"; em camadas `data/` / `domain/` / `presentation/`
- Touches: `../runmind-app-flutter` — cria `lib/features/plan/`, `lib/features/triage/`, `test/features/{plan,triage}/` e `test/integration/u9_plan_triage_test.dart`; ajusta no core `lib/core/network/api_client.dart` (parâmetro `sensitive`), `lib/core/network/api_error.dart` (mensagem vazia em pedido sensível), `lib/core/observability/error_reporter.dart` (`reportApiFailure` com `code` validado), `lib/core/storage/preferences.dart` (chave `runmind_triage_pause`), `lib/core/l10n/arb/app_{pt,en}.arb` e `lib/app/route_screens.dart` (rota `plan`)
- Tests: cerca de 116 testes novos — 92 de unidade da lógica (escritos antes, falhando primeiro), 19 de widget das telas (depois) e 5 de integração com o servidor simulado; mais os testes atuais do `ApiClient`, do `ErrorReporter`, das `Preferences` e de `test/app/` rodando junto

Fontes: `functional-design/functional-spec.md` (endpoints conferidos, Fluxos 1 a 6, máquina de estados, casos de borda), `frontend-components.md` (hierarquia, componentes, chaves de teste, acessibilidade) e `functional-design-questions.md` (Q1: "A"); `nfr-requirements/` (security, performance, tech-stack-decisions); `nfr-design/` (logical-components, performance-design, security-design); `infrastructure-design/` (infrastructure-specification, monitoring-design, cicd-pipeline); `inception/contract-design/contract-summary.md` (contrato 6 e "Erros, tempos limite e repetição"); `inception/units-generation/unit-of-work.md` e `unit-of-work-story-map.md` (U9: US6.1, AC6.1.1 a AC6.1.5); `inception/requirements-analysis/requirements.md` (FR6.1 a FR6.5); `inception/domain-design/decisions.md` (ADR-006).

Testing Contract: `custom` (`sha256:4630f7c7de302603a75b7e2a6fad7b109c312d533b897ab229e020b526a2bfe9`). Lógica (domínio, estado, serviços) com teste escrito antes, falhando, e depois passando; telas com testes de widget e de integração depois de prontas. Estratégia Standard: 5 a 8 testes por componente. O piso de 60% de linhas é medido pelo Build and Test na suíte inteira.

Código conferido em 28/dez/2026, só leitura (`runmind-app-flutter`, com U2, U6, U10 e U12 ainda sem commit; `runmid-api` só lido):
- `lib/core/network/api_client.dart`: `get`/`post`/`delete` com `CancelToken`, `authenticated`, `defaultTimeout` de 30 s; `_send` grava em `extra` só a marca anônima e o token; não há marca de pedido sensível nem `LogInterceptor`.
- `lib/core/observability/error_reporter.dart`: `reportFailure(code, tags)` com allowlist `failure.*` (já tem `failure.code`, `failure.variant`, `failure.status`); `beforeSend` e `beforeBreadcrumb` públicos e estáticos.
- `lib/core/storage/preferences.dart`: `Preferences.keys = {themeKey, languageKey, minVersionKey}` (allowlist do `shared_preferences`); `getString`/`setString`/`remove` no backend.
- `lib/core/session/session.dart`: `changes` (`Stream<SessionState>`), `SessionEnded`, `Authenticated`.
- `lib/core/routing/app_routes.dart`: `AppRoute.plan('/plan')` e `AppRoute.onboarding` já existem; `lib/app/route_screens.dart` ainda não monta tela para `plan` (abre "Em breve").
- `lib/core/design_system/`: `ConfirmDialog`, `LoadingSkeleton`, `ErrorState`, `StatusBanner`.
- `runmid-api/internal/groupmanagement/adapters/dto.go`: `planoDias` é `[]SemanaTreinoResponse{numero, dias[]}`; `DiaTreinoResponse` tem `tipo`, `titulo`, `descricao`, `km` (string), `data`, `concluido`, `pulado`, `ajustadoMotivo`, `planejadoTipo`, `planejadoTitulo`, `planejadoDescricao`, `planejadoKm`.

Repositório de destino: `/Users/douglas.mesquita/Documents/runmid/runmind-app-flutter`, em `main`, push direto (`team.md`). Commits no formato `tipo(u9-NN): descrição (IDs)`, só com `git add` de caminhos explícitos (U2, U6, U10 e U12 estão no repo sem commit; nenhum `git add -A`). **Backend intocado** (C-T1): o app usa `GET /api/v1/corredor/grupo`, `GET /api/v1/corredor/grupo/semana-atual`, `POST /api/v1/corredor/grupo/dias/skip`, `POST /api/v1/corredor/triage` e `GET`/`POST /api/v1/training/profile` como estão. **Não toca:** `ios/`, `android/`, `ios/Flutter/ephemeral/`, as mudanças iOS não commitadas do usuário, nem `lib/features/{events,subscription,consumption,login,integrations}/`. O fim da pausa ao sair da conta usa só `Session.changes`, sem mexer no login. Nenhum pacote novo; nenhum segredo (só `BuildConfig` existente).

## Estrutura das features

`project.md`: toda feature do app em `data/` / `domain/` / `presentation/`, com interface de repository e usecases. Testes espelhados em `test/features/plan/` e `test/features/triage/`.

```
lib/features/plan/
  plan_providers.dart                 # providers Riverpod (planApi, planRepository, pauseMarker, clock)
  data/
    plan_dtos.dart                    # GrupoDto, SemanaDto, DiaTreinoDto, MeuGrupoDto (json_serializable)
    plan_api.dart                     # currentWeek, group, skip, readProfile, writeProfile
    plan_repository_impl.dart
    pause_marker_impl.dart            # sobre Preferences + Session.changes
  domain/
    day_state.dart                    # enum DayStatus + DayView {status, canSkip, canReport}
    week_view.dart                    # WeekView.derive (função pura)
    plan_repository.dart              # interface
    pause_marker.dart                 # interface + PauseMark {sub, semana, data}
    retest_validator.dart
    usecases/
      load_current_week.dart
      skip_day.dart
      retest_3km.dart
  presentation/
    plan_state.dart                   # freezed: loading | loaded | notClassified | failed
    plan_controller.dart              # AsyncNotifier
    plan_screen.dart                  # rota plan
    widgets/{group_header,week_view_list,day_row,not_classified_view,retest_3km_sheet,day_sheet}.dart
lib/features/triage/
  triage_providers.dart
  data/
    triage_api.dart                   # report(sinal) com sensitive: true
    triage_request.dart               # TriageRequest {sinal}; toString sem o sinal
    triage_repository_impl.dart
  domain/
    triage_result.dart                # TriageResult {bool restricted}
    triage_repository.dart            # interface
    triage_validator.dart
    usecases/report_pain.dart
  presentation/
    triage_state.dart                 # freezed: editing | sending | failed(variant) | sent(result)
    triage_controller.dart            # Notifier autoDispose; dono único do texto
    pain_report_sheet.dart            # G8
    pain_report_result.dart           # G10 e "Registrado"
    widgets/{clinical_notice,privacy_curtain}.dart
```

`G7` (`DaySheet`) fica no Plano e abre `PainReportSheet` da triagem; a triagem não importa nada de `plan/` além do `PauseMarker` (interface) e da invalidação do `PlanController` pelo provider.

## Elementos de dados

| Elemento | Onde | Quem pede |
|---|---|---|
| `MeuGrupoDto {grupo, origem, classificadoEm}`; `GrupoDto {id, nivel, distancia, status, planoBase, planoDias}`; `SemanaDto {numero, dias}`; `DiaTreinoDto {tipo, titulo, descricao, km, data, concluido, pulado, ajustadoMotivo, planejadoTipo, planejadoTitulo, planejadoDescricao, planejadoKm}` (`km` como `String`, chaves a mais ignoradas) | `lib/features/plan/data/plan_dtos.dart` | functional-spec "Endpoints usados"; AC6.1.1, AC6.1.3 |
| Corpo de pular `{semana, diaIndex}` | `plan_api.dart` | functional-spec Fluxo 2; FR6.2 |
| Perfil reenviado com `teste3kmSegundos` (o mapa lido do `GET` é reenviado inteiro, só com esse campo trocado) | `plan_api.dart` | functional-spec Fluxo 3; performance-design NFR4.8 |
| `TriageRequest {sinal}` e `TriageResult {restricted}` (lido de `status == 'restrito'`; `id` e `criadoEm` não são guardados) | `lib/features/triage/{data,domain}/` | functional-spec Fluxo 5; security-design NFR3.1 |
| `DayStatus {aFazer, concluido, pulado, readaptado, pausado}` e `DayView {status, canSkip, canReport}` | `lib/features/plan/domain/day_state.dart` | functional-spec "Máquina de estados"; performance-design NFR9.2 |
| Chave `runmind_triage_pause` em `Preferences.keys`, valor JSON `{sub, semana, data}`, `clearTriagePause()` | `lib/core/storage/preferences.dart`; `PauseMark` em `domain/pause_marker.dart` | security-design "A marca da pausa" (NFR3.3); functional-spec Fluxo 6; Q1 "A" |
| `extra['runmind.sensitive']` nas `Options` do dio | `lib/core/network/api_client.dart` | security-design NFR3.2 |

Nada mais é guardado. O texto do relato não tem campo em nenhum objeto persistente.

## Etapas

### Prontidão

- [x] **Etapa 1 — Prontidão dos testes.** No `runmind-app-flutter`, rodar `make codegen` e o comando de prontidão de `unit-test-instructions.md` (`flutter test test/core/runner_ready_test.dart`); depois os testes atuais de `test/core/network`, `test/core/observability`, `test/core/storage` e `test/app` para registrar a linha de base (brownfield). Nenhum pacote novo: `mocktail`, `http_mock_adapter`, `fake_async`, `freezed`, `json_serializable` e `riverpod_generator` já estão.

### Fatias mínimas de ponta a ponta (walking skeleton de cada capacidade)

- [x] **Etapa 2 — Abrir o Plano e ver a semana** (`project.md`/`team.md`: walking skeleton por capacidade; AC6.1.1, FR6.1). Primeiro o teste de integração falhando (`test/integration/u9_plan_triage_test.dart`, "abrir o plano mostra os 7 dias da semana atual", com o `AppHarness` e o servidor simulado da U1), depois o mínimo em cada camada: `PlanApi.currentWeek` → `PlanRepository` → `LoadCurrentWeek` → `PlanController` → `PlanScreen` com `GroupHeader` e 7 `DayRow` só com título e estado em texto; a entrada `AppRoute.plan` em `lib/app/route_screens.dart`. Commit `feat(u9-02): open plan week end to end (AC6.1.1)`.
- [x] **Etapa 3 — Relatar dor e ver o resultado** (walking skeleton; AC6.1.4, FR6.4, ADR-006). Teste de integração falhando ("relato enviado mostra o resultado e limpa o campo"), depois o mínimo: `DaySheet` com "Senti dor / lesão" → `PainReportSheet` → `TriageController` → `ReportPain` → `TriageApi.report` (`POST /corredor/triage`, já com `sensitive: true` como parâmetro aceito e ignorado até a Etapa 4) → `PainReportResult`. Commit `feat(u9-03): report pain end to end (AC6.1.4)`.

### Lógica, com teste escrito antes (falha primeiro, passa depois)

Cada etapa: commit `test(u9-NN): add failing tests ... (RED)` com os testes falhando, depois `feat(u9-NN): ... (GREEN)`.

- [x] **Etapa 4 — `ApiClient` com pedido sensível** (`lib/core/network/api_client.dart`, `api_error.dart`; security-design NFR3.2). `sensitive: bool = false` em `get`/`post`/`delete`; `extra['runmind.sensitive'] = true`; num `DioException` de pedido sensível, `requestOptions.data = null` antes de criar o `ApiError`; `ApiError.invalid` de pedido sensível com mensagem vazia; a marca sobrevive à repetição depois do 401. Testes antes (6), em `test/core/network/api_client_sensitive_test.dart`, com o marcador `"dor-joelho-marcador-7731"`: timeout, 500 e 422 → `requestOptions.data` nulo e `ApiError` sem o marcador (3); repetição depois do 401 mantém a marca; pedido não sensível segue igual; o token e a renovação não mudam.
- [x] **Etapa 5 — `ErrorReporter.reportApiFailure` e prova do filtro real** (`lib/core/observability/error_reporter.dart`; security-design NFR8.1, NFR8.2). `reportApiFailure(String code, ApiError error)` chama o `reportFailure` existente só com `failure.code`, `failure.variant` e `failure.status`; `code` só `[a-z0-9_.]` (asserção). Nenhuma tag nova. Testes antes (7): em `test/core/observability/error_reporter_triage_test.dart` (3) — `code` com espaço recusado; evento leva só code, variante e status; sem DSN não lança; em `test/core/observability/error_reporter_filter_test.dart` (4) — pelo `beforeBreadcrumb` real, um `http` com o marcador na query e em `data['body']`, um `console` com o marcador e um `navigation` com o marcador em `data['arguments']`; pelo `beforeSend` real, um evento com `DioException` cujo `requestOptions.data` tem o marcador; nenhuma saída contém o marcador (resposta ao R-02).
- [x] **Etapa 6 — `Preferences` com a marca da pausa** (`lib/core/storage/preferences.dart`; NFR3.3). `triagePauseKey = 'runmind_triage_pause'` entra em `keys`; `readTriagePause()`, `writeTriagePause(String json)`, `clearTriagePause()`. Testes antes (4), em `test/core/storage/preferences_triage_pause_test.dart`: grava e lê; `clearTriagePause` apaga só essa chave; chave está na allowlist; valor corrompido lido como nulo.
- [x] **Etapa 7 — DTOs e `PlanApi`** (`lib/features/plan/data/`; functional-spec "Endpoints usados"; performance-design NFR4.5, NFR4.8). Testes antes (8), em `test/features/plan/data/plan_api_test.dart`: `semana-atual` lê os 12 campos do dia e `numero`, aceita chaves a mais; 404 `NOT_CLASSIFIED` → `ApiError.invalid(code: NOT_CLASSIFIED)`; corpo exato do `skip` e 204 → `Ok`; 500 no `skip` → `server` com 1 chamada (sem repetir); reteste faz `GET` e depois `POST` com o perfil inteiro e só `teste3kmSegundos` trocado; `GET` do perfil falha → `POST` não chamado; `POST` falha → `Err`; timeout de 30 s → `timeout`.
- [x] **Etapa 8 — `TriageApi` e `TriageRequest`** (`lib/features/triage/data/`; Fluxo 5; NFR3.1, NFR3.2). Testes antes (6), em `test/features/triage/data/triage_api_test.dart`: corpo exato `{sinal}`; pedido sai com `extra['runmind.sensitive']`; 201 com `status: restrito` → `restricted: true`; outro status → `false`; `TriageRequest.toString()` sem o marcador; 500 → `ApiError` cujo `toString()` não contém o marcador.
- [x] **Etapa 9 — Interfaces e implementações dos repositories** (`domain/plan_repository.dart`, `data/plan_repository_impl.dart`, `domain/triage_repository.dart`, `data/triage_repository_impl.dart`). Testes antes (5), em `test/features/plan/data/plan_repository_impl_test.dart` (3) e `test/features/triage/data/triage_repository_impl_test.dart` (2): semana atual devolve `numero` e dias do domínio; `planoDias` vazio → semana vazia; erro do `ApiClient` passa como está; relato devolve `TriageResult`; erro passa sem o texto.
- [x] **Etapa 10 — Validadores** (`triage_validator.dart`, `retest_validator.dart`; security-design NFR2.7). Testes antes (11): `test/features/triage/domain/triage_validator_test.dart` (5) — 0, só espaços, 1, 2.000 e 2.001 caracteres (aparado); `test/features/plan/domain/retest_validator_test.dart` (6) — 5:59, 6:00, 40:00, 40:01, segundos ≥ 60 recusados, conversão mm:ss → segundos.
- [x] **Etapa 11 — `WeekView.derive`** (`domain/week_view.dart`, `day_state.dart`; máquina de estados; performance-design NFR9.2, NFR4.6). Função pura com dias, `PauseMark?` e hoje (pelo `clock`). Testes antes (8), em `test/features/plan/domain/week_view_test.dart`: ordem concluído → pulado → readaptado → pausado → a fazer; `canSkip` só em dia futuro não concluído, não pulado e não pausado; hoje e passado sem `canSkip`; pausado a partir da data do relato e só não concluídos; readaptado vence pausado; marca de outra semana ignorada; `canReport` falso em dia pausado; 7 dias sempre em ordem.
- [x] **Etapa 12 — `PauseMarker`** (`domain/pause_marker.dart`, `data/pause_marker_impl.dart`; NFR3.3; Fluxo 6; Q1 "A"). Testes antes (8), em `test/features/plan/data/pause_marker_test.dart`: grava só `{sub, semana, data}` (o JSON gravado tem exatamente essas três chaves); segundo `restrito` na mesma semana mantém a data mais antiga; semana exibida diferente → apaga; dia com `ajustadoMotivo` em data ≥ `data` → apaga; `sub` diferente → ignora e apaga; `SessionEnded` em `Session.changes` → `clearTriagePause()`; leitura que falha → sem pausa; nenhum método recebe texto (assinatura conferida pelo teste com o dublê de `Preferences` sem o marcador).
- [x] **Etapa 13 — Usecases** (`plan/domain/usecases/`, `triage/domain/usecases/report_pain.dart`; FR6.1 a FR6.4). Testes antes (8), em `test/features/plan/domain/usecases_test.dart` (6) e `test/features/triage/domain/report_pain_test.dart` (2): `LoadCurrentWeek` aplica a marca e apaga a marca vencida; `SkipDay` recusa `diaIndex` 7, `semana` 0 e dia sem `canSkip` sem chamar a API; `Retest3km` valida antes de chamar; `ReportPain` com `restricted` grava a marca com a semana exibida e a data do dia; sem `restricted` não grava.
- [x] **Etapa 14 — `PlanController`** (`presentation/plan_controller.dart`, `plan_state.dart`; Fluxos 1 a 3; NFR4.5, NFR4.6, NFR4.9). Testes antes (9), em `test/features/plan/presentation/plan_controller_test.dart`: timeout, sem conexão e 500 → `failed`; `NOT_CLASSIFIED` → `notClassified`; `planoDias` vazio → `notClassified`; 1 chamada ao abrir; `skip` 204 → pulado na hora + 1 releitura; `skip` com falha → dia igual e erro exposto; toque duplo → 1 `skip`; reteste com sucesso → relê `GET /corredor/grupo`; `SessionEnded` → estado descartado.
- [x] **Etapa 15 — `TriageController`** (`triage/presentation/`; Fluxo 5; ADR-006; NFR3.1, NFR4.7, NFR8.2). Dono único do texto; `autoDispose`. Testes antes (9), em `test/features/triage/presentation/triage_controller_test.dart`, com o marcador e dublês de `Preferences`, `SecureStore` e `ErrorReporter` que gravam tudo que recebem: 201 limpa o texto e passa a `sent`; falha mantém o texto e passa a `failed`; [ Tentar de novo ] reenvia o mesmo texto; toque duplo → 1 `POST`; `restrito` grava a marca e invalida o `PlanController`; falha chama `reportApiFailure('triage.report_failed', …)`; depois de sucesso e de falha, nenhum dublê de `Preferences`/`SecureStore`/`ErrorReporter` contém o marcador; `toString()` do estado sem o marcador; descartar o provider deixa o texto inacessível.
- [x] **Etapa 16 — Prova estática do ADR-006** (NFR3.1, NFR3.2). Testes antes (3), em `test/features/triage/adr006_no_persistence_test.dart`, que leem os arquivos de `lib/features/triage/`: nenhum importa `preferences.dart`, `secure_store.dart`, `shared_preferences`, `path_provider` nem `sentry_flutter`; nenhum chama `print`, `debugPrint`, `log(` nem `Sentry.`; o único arquivo que menciona `sinal` além do DTO é o `triage_api.dart`.

### Telas, com testes de widget depois

- [x] **Etapa 17 — Tela do Plano** (`plan_screen.dart` e `widgets/`; G3/G4, G6; AC6.1.1, AC6.1.2; NFR9.2, NFR10.2). `GroupHeader` com nível, distância, status e o link "Refazer o teste de 3 km"; `WeekViewList` com 7 `DayRow` (estado em texto e ícone, nunca só cor); `NotClassifiedView` com [ Fazer o onboarding ] (`AppRoute.onboarding`) e reteste; `Retest3kmSheet`; `ConfirmDialog` antes de pular; `StatusBanner` com [ Tentar de novo ]; `ErrorState`. Chaves `plan_week`, `plan_day_<i>`, `plan_skip_<i>`, `plan_retest`, `day_paused_<i>`. Testes depois (8), em `test/features/plan/presentation/plan_screen_test.dart`: API atrasada 2 s → esqueleto no primeiro quadro e 1 chamada; G6 com a semana; pular só aparece em dia futuro; confirmar pular marca pulado; falha mostra faixa e o dia não muda; G3/G4 leva ao onboarding; reteste com tempo inválido desliga Enviar; dia pausado com ícone e texto "Treino pausado — o responsável técnico vai revisar" e sem pular/relatar.
- [x] **Etapa 18 — Detalhe do dia, relato e resultado** (`day_sheet.dart`, `pain_report_sheet.dart`, `pain_report_result.dart`, `clinical_notice.dart`, `privacy_curtain.dart`; G7, G8, G10; AC6.1.3 a AC6.1.5; NFR2.8, NFR3.1). Chaves `day_pain`, `pain_text`, `pain_send`, `pain_retry`, `pain_result_grave`. Testes depois (10), em `test/features/plan/presentation/day_sheet_test.dart` (2) e `test/features/triage/presentation/pain_report_test.dart` (6) e `clinical_notice_test.dart` (2): readaptado mostra o planejado riscado, o ajustado e o motivo; `Semantics` lê "planejado: …, ajustado para: …"; `TextField` sem `restorationId`, com `enableIMEPersonalizedLearning: false` e `maxLength: 2000`; texto vazio desliga Enviar; falha mantém o texto e mostra [ Tentar de novo ]; `AppLifecycleState.inactive` mostra o `PrivacyCurtain`; G10 com ícone e o texto de pausa; não grave mostra "Registrado — o responsável técnico vai revisar."; aviso clínico em G8 e G10 em PT; e em EN.
- [x] **Etapa 19 — Textos** (`lib/core/l10n/arb/app_pt.arb`, `app_en.arb`; NFR6.2). Estados dos dias, confirmação de pular, reteste, G3/G4, `triageClinicalNotice`, resultados grave e não grave, pausa. `make codegen` regenera `lib/core/l10n/generated/`. Coberto pelos testes de widget das Etapas 17 e 18.
- [x] **Etapa 20 — Rota e casca** (`lib/app/route_screens.dart`). `AppRoute.plan` monta `PlanScreen` em vez de "Em breve". Teste depois (1), em `test/app/plan_route_test.dart`: a aba Plano abre a `PlanScreen`. Os testes atuais de `test/app/` que esperam "Em breve" no Plano passam a esperar a tela, sem mudar o resto.

### Integração

- [x] **Etapa 21 — Testes de integração completos** (`test/integration/u9_plan_triage_test.dart`; AC6.1.2, AC6.1.5; NFR3.1, NFR3.3). Além dos 2 das Etapas 2 e 3, 3 testes: pular um dia futuro de ponta a ponta; relato grave → G10 → fechar e reabrir o Plano (novo `AppHarness` com as mesmas `Preferences`) → dias pausados; relato com 500 mantém o texto, e depois do fluxo inteiro o `FakeSecureStore`, as `Preferences` simuladas e o transporte de Sentry simulado não contêm o marcador, e sair da conta apaga `runmind_triage_pause`.

### Verificação

- [x] **Etapa 22 — Análise e cobertura da unidade.** `make codegen`, `flutter analyze` sem avisos novos (`very_good_analysis`, `riverpod_lint`), o comando de testes da U9 e, em comando à parte, a cobertura dos testes da U9 (o piso de 60% é checado pelo Build and Test na suíte inteira, com `scripts/check_coverage.sh 60`; NFR5.5). Registrar o resultado em `code-summary.md`.

## Rastreio história → etapas

| ID | Etapas |
|---|---|
| AC6.1.1 / FR6.1 | 2, 7, 9, 11, 13, 14, 17 |
| AC6.1.2 / FR6.2, FR6.3 | 7, 10, 11, 13, 14, 17, 21 |
| AC6.1.3 | 11, 18 |
| AC6.1.4 / FR6.4 | 3, 8, 10, 13, 15, 18 |
| AC6.1.5 / FR6.5 | 6, 11, 12, 13, 17, 21 |
| ADR-006, NFR3.1, NFR3.2 | 4, 5, 8, 15, 16, 18, 21 |
| NFR3.3 | 6, 12, 21 |
| NFR2.7, NFR2.8 | 10, 18 |
| NFR4.5–NFR4.9, NFR9.2, NFR10.2 | 7, 11, 14, 17, 18 |
| NFR8.1, NFR8.2 | 5, 15 |
| NFR6.2, NFR5.4, NFR5.5 | 19, todas as etapas RED/GREEN, 22 |

## Pontos para o usuário decidir

1. **API do `ErrorReporter`.** O security-design pede `reportFailure(code, ApiError)`, mas o código atual (U10) tem `reportFailure(code, tags)`, já usado pela U6, U10 e U12. O plano **acrescenta** `reportApiFailure(code, ApiError)` por cima, sem mudar a assinatura existente. Alternativa: trocar a assinatura e ajustar as outras unidades (mais risco, sem ganho de privacidade).
2. **Prova estática do ADR-006 (Etapa 16).** Um teste que lê o código-fonte de `lib/features/triage/` e falha se aparecer import de armazenamento, Sentry ou chamada de log. É uma rede extra além dos testes de comportamento; pode ser retirada se parecer frágil.
3. **Teclado do iOS.** O iOS não permite desligar o aprendizado do teclado por campo (`[assumption]` do security-design); no Android usamos `enableIMEPersonalizedLearning: false`. Aceitar esse limite ou pedir outra mitigação.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "custom",
  "source": "team",
  "ordering": "no app Flutter, a lógica (domínio, estado e serviços) tem o teste escrito antes da implementação, primeiro falhando e depois passando, e as telas recebem testes de widget/integração depois de prontas; no app web não há suíte automatizada e cada fase é verificada manualmente, com os itens registrados como UAT ao final da fase.",
  "scope": "mvp",
  "test_strategy": "standard",
  "project_type": "brownfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "- **Methodology**: custom\n- **Ordering**: no app Flutter, a lógica (domínio, estado e serviços) tem o teste escrito antes da implementação, primeiro falhando e depois passando, e as telas recebem testes de widget/integração depois de prontas; no app web não há suíte automatizada e cada fase é verificada manualmente, com os itens registrados como UAT ao final da fase.\n- **Methodology evidence**: `custom` porque as duas bases seguem cadências\n  diferentes. Web: zero arquivos `*.test.*`/`*.spec.*`, nenhum framework de\n  teste, nenhum script `test` no `package.json` (confirmado em\n  `aidlc/spaces/default/codekb/runmid-app/technology-stack.md` e\n  `aidlc/spaces/default/codekb/runmid-app/code-quality-assessment.md`).\n  Flutter: 62 arquivos `*_test.dart` (unit, widget, golden, integração) e\n  cerca de 373 testes verdes; pares de commit\n  `test(...): add failing tests ... (RED)` → `feat(...): ... (GREEN)` na\n  maioria dos planos de domínio/estado (ex.: `b98903f` → `05c7d44`);\n  `mocktail` + `http_mock_adapter`.\n- **Web:** nenhuma suíte automatizada nova; a revisão manual e o UAT por\n  fase seguem como gate principal.\n- **Flutter — cobertura:** mínimo de 60% das linhas. Este é o piso do time\n  para o app e substitui o padrão de 80% do escopo `mvp`.\n- **Flutter — onde a cobertura é checada:** um script local roda os testes\n  e checa os 60% antes de criar a tag de versão e buildar. Não há CI para o\n  app; a tag só é criada com o script verde.\n- **Flutter — verificação em aparelho:** uma rodada única em aparelho de\n  verdade antes do envio às lojas. Isso é diferente, de propósito, do UAT\n  por fase da web: no app, as fases avançam com a suíte automatizada verde,\n  e a verificação humana em aparelho acontece uma vez, antes da publicação."
    }
  ],
  "obligations": {
    "strategy": "standard",
    "strategy_volume": [
      "Five to eight tests per component.",
      "Unit tests plus integration tests for key boundaries.",
      "Add E2E, performance, or security tests when requirements demand them."
    ],
    "scope_floor": [
      "Meet an 80% line-coverage floor.",
      "Run the selected tests in CI before merge."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "custom",
    "runner_step": "Verify the existing test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Verify the existing test runner/configuration and record the exact unit-scoped command.",
      "Custom ordering - no app Flutter, a lógica (domínio, estado e serviços) tem o teste escrito antes da implementação, primeiro falhando e depois passando, e as telas recebem testes de widget/integração depois de prontas; no app web não há suíte automatizada e cada fase é verificada manualmente, com os itens registrados como UAT ao final da fase.",
      "Implementation and tests - preserve that exact ordering; do not convert it to layer-local TDD.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:e8203f9dda86681a82af22b1f97e836b8c42f9e9ba62691d9294c8e6844df441",
  "contract_sha256": "sha256:4630f7c7de302603a75b7e2a6fad7b109c312d533b897ab229e020b526a2bfe9"
}
```
