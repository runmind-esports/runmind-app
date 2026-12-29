# Plano de geração de código — U7 u7-onboarding

## Summary

- Builds: o onboarding do app Flutter (O0 boas-vindas, 10 perguntas com "Passo n de 10", Conectar apps com o provedor do login já conectado, teste de 3 km com "Ainda não fiz o teste", O10c com [ Tentar de novo ], revelação O11/O12 e ida ao chat), o `TrainingProfileGate` real do contrato 10 (falha aberta, 1 GET por sessão) e o rascunho das respostas no `SecureStore` ligado ao `sub`; em camadas `data/` / `domain/` / `presentation/`
- Touches: `../runmind-app-flutter` — cria `lib/features/onboarding/`, `test/features/onboarding/` e `test/integration/u7_onboarding_test.dart`; ajusta `lib/core/storage/secure_store.dart` (chave `runmind_onboarding_draft`), `lib/app/startup.dart` (gate real e reconsulta a cada nova sessão), `lib/app/route_screens.dart` (rota `onboarding`), `lib/core/l10n/arb/app_{pt,en}.arb` e o helper de teste `test/helpers/app_harness.dart`
- Tests: cerca de 98 testes novos — 71 de unidade da lógica (escritos antes, falhando primeiro), 22 de widget das telas (depois) e 5 de integração com o servidor simulado; mais os testes atuais de `test/core/storage`, `test/core/routing`, `test/app` e das integrações das outras unidades rodando junto

Fontes: `functional-design/functional-spec.md` (endpoints, "Perguntas e conversão", Fluxos 1 a 4, máquina de estados, casos de borda) e `frontend-components.md` (hierarquia, componentes, chaves de teste, acessibilidade); `nfr-requirements/` (security-requirements, performance-requirements, tech-stack-decisions); `nfr-design/` (logical-components, performance-design, security-design); `infrastructure-design/` (infrastructure-specification, monitoring-design, cicd-pipeline); `inception/contract-design/contract-summary.md` (contratos 5, 6, 8 e 10); `inception/units-generation/unit-of-work.md` (U7: US3.1); `inception/user-stories/stories.md` (AC3.1.1 a AC3.1.6); `inception/requirements-analysis/requirements.md` (FR3.1 a FR3.5).

Testing Contract: `custom` (`sha256:4630f7c7de302603a75b7e2a6fad7b109c312d533b897ab229e020b526a2bfe9`). Lógica (domínio, estado, serviços) com teste escrito antes, falhando, e depois passando; telas com testes de widget e de integração depois de prontas. Estratégia Standard: 5 a 8 testes por componente. O piso de 60% de linhas é medido pelo Build and Test na suíte inteira.

Código conferido em 28/dez/2026, só leitura (`runmind-app-flutter`; `runmid-api` e a web só lidos):
- `lib/core/routing/profile_gate.dart`: `ProfileGate.hasTrainingProfile()` e `ProvisionalProfileGate` (sempre `true`); `lib/core/providers.dart` registra o provisório em `profileGateProvider`.
- `lib/app/startup.dart`: `startApp({ProfileGate profileGate = const ProvisionalProfileGate(), ...})` consulta o gate **só no arranque** e só com sessão; o `ApiClient` do `runmid-api` é criado depois do gate. Hoje, quem entra pela L1 na mesma execução do app nunca é consultado e cai no chat.
- `lib/core/routing/route_guard.dart`: `RouteGuardState.hasProfile` com setter que chama `notifyListeners()`; `guardRedirect` leva a `onboarding` quando `hasProfile` é falso.
- `lib/core/storage/secure_store.dart`: chaves `runmind_*`, `clear()` apaga tokens, `runmind_login_provider` e fluxos pendentes; `_read` com uma repetição e `SecureStoreReadException`.
- `lib/core/integrations/integration_status.dart`: contrato 8 (`isConnected`, `anyConnected`, `changes`); a implementação `integrationStatusProvider` e o usecase `connectIntegrationProvider` (`ConnectIntegration(ProviderKind)` → `ConnectOutcome`, com `ProviderReturns.register(..., FlowPurpose.connect)`) estão em `lib/features/integrations/integrations_providers.dart`.
- `lib/core/observability/error_reporter.dart`: `reportFailure(code, tags)` e `reportApiFailure(String code, ApiError error)` já existem (U10/U9); `code` restrito a `[a-z0-9_.]`.
- `lib/core/network/api_client.dart`: `get`/`post` com `timeout:` opcional; padrão 30 s.
- `lib/core/routing/app_routes.dart`: `AppRoute.onboarding('/onboarding')` e `AppRoute.chat` existem; `route_screens.dart` não monta tela para `onboarding` ("Em breve").
- `lib/core/design_system/`: `AppTheme.dark()`, `LoadingSkeleton`, `StatusBanner`, `ErrorState`.
- `runmid-api/internal/training/adapters/dto.go`: `SaveProfileRequest` com `injuriesHistory` como `json.RawMessage`, sem limite; `handler.go` responde 404 com `{"code": "PROFILE_NOT_FOUND"}`.
- Web `src/features/onboarding/hooks/useOnboarding.ts` (`mapAnswersToRequest`, linhas 42–101): `injuriesHistory` é `{hasInjury: <bool>, details?: <texto aparado>}`. A functional-spec escreve `{has, ...}`; vale a forma da web, que é a decidida (`hasInjury`) e a que o golden compara. `QuestionStep.tsx`: valores das opções (`goal`: `run5k`, `run10k`, `run21k`, `run42k`, `improve5k`, `improve10k`, `improve21k`, `improve42k`; `otherActivities`: `cycling`, `swimming`, `gym`, `functional`, `yogaPilates`, `walking`, `trail`, `capoeira`, `soccer`, `other`). `utils/goalToDistancia.ts`: tabela `GOAL_TO_DISTANCIA`. `AhaMomentScreen.tsx`: marcos a cada 820 ms a partir de 80 ms, celebração de 1.200 ms (cerca de 3,7 s no total).

Repositório de destino: `/Users/douglas.mesquita/Documents/runmid/runmind-app-flutter`, em `main`, push direto (`team.md`). Commits no formato `tipo(u7-NN): descrição (IDs)`, só com `git add` de caminhos explícitos (nenhum `git add -A`; há mudanças de outras unidades no repo). **Backend intocado** (C-T1): o app usa `GET` e `POST /api/v1/training/profile` como estão. **Não toca:** `ios/`, `android/`, `pubspec.yaml` (nenhum pacote novo), `lib/features/{events,subscription,consumption,login,integrations,plan,triage,account,whatsapp,chat}/`, `lib/core/routing/route_guard.dart` (só o setter que já existe é usado). Não depende da U11 (adiada). Nenhum segredo, nenhuma chave nova em `env/*.json`.

## Estrutura da feature

`project.md`: toda feature do app em `data/` / `domain/` / `presentation/`, com interface de repository e usecases. Testes espelhados em `test/features/onboarding/`.

```
lib/features/onboarding/
  onboarding_providers.dart            # composição Riverpod; único arquivo que lê providers da U6
  data/
    onboarding_api.dart                # hasProfile({timeout}) e saveProfile(request)
    onboarding_repository_impl.dart
    onboarding_draft_impl.dart         # sobre SecureStore; fila "último vence"
    training_profile_gate.dart         # implementa ProfileGate (contrato 10)
  domain/
    onboarding_answers.dart            # freezed + enums das opções; toString sem campos
    save_profile_request.dart          # freezed + json_serializable; InjuriesHistory; toString sem campos
    profile_request_mapper.dart        # função pura, igual a mapAnswersToRequest da web
    question_validator.dart            # função pura, igual ao canProceed da web + 500 caracteres
    onboarding_question.dart           # enum das 10 perguntas, na ordem da web
    onboarding_repository.dart         # interface
    onboarding_draft.dart              # interface + DraftRecord {sub, savedAt, answers}
    provider_connector.dart            # typedef ProviderConnector = Future<void> Function(ProviderKind)
    usecases/
      resume_onboarding.dart
      submit_profile.dart
      connect_chosen_providers.dart
  presentation/
    onboarding_state.dart              # freezed: loading | asking | sending | sendFailed | connecting | finished
    onboarding_controller.dart         # Notifier
    profile_gate_sync.dart             # reconsulta o gate a cada nova sessão e ajusta RouteGuardState.hasProfile
    onboarding_screen.dart             # rota onboarding; sempre AppTheme.dark()
    widgets/{progress_bar,welcome_step,question_step,option_button,chip_select,scale_input,yes_no_input,textarea_input,time_input,connect_apps_step,provider_choice_card,test_3km_step,send_error_banner,reveal_step}.dart
```

`domain/` e `presentation/` só conhecem a interface `IntegrationStatus` (core, contrato 8) e o `ProviderConnector` (tipo da própria feature). Só `onboarding_providers.dart` lê `integrationStatusProvider` e `connectIntegrationProvider` da U6 (ver "Pontos para o usuário decidir", 1). O cartão de provedor é próprio (`ProviderChoiceCard`), sem importar widget da U6.

## Elementos de dados

| Elemento | Onde | Quem pede |
|---|---|---|
| `OnboardingAnswers {goal, fitness, running, weeklyKm, raced, days, otherActivities, injury, injuryDetails, strength, integrations, teste3km}` (freezed; enums `Goal`, `WeeklyKmRange`, `TrainingDays`, `OtherActivity` com o valor de fio da web; `integrations` como `Set<ProviderKind>`; `teste3km` em segundos, `0` = "Ainda não fiz o teste"; `toString()` sem campos) | `lib/features/onboarding/domain/onboarding_answers.dart` | functional-spec "Perguntas e conversão"; security-design "Validação das entradas" e "`toString()` dos modelos" (NFR2.9, NFR2.7) |
| `SaveProfileRequest {goals, fitnessLevel, weeklyKmCapacity, pace5kSeconds, teste3kmSegundos, distanciaObjetivo, preferredDays, otherActivities, injuriesHistory, hasRacedBefore, trainingPreference, includeStrengthTraining}` (freezed + json_serializable; `pace5kSeconds: 0` e `trainingPreference: "any"` fixos; `toString()` sem campos) | `domain/save_profile_request.dart` | functional-spec "Perguntas e conversão"; tech-stack-decisions "Modelo do pedido"; AC3.1.2, FR3.2 |
| `InjuriesHistory {hasInjury, details?}` (`details` só com `hasInjury` e texto aparado não vazio) | `domain/save_profile_request.dart` | `useOnboarding.ts` linhas 76–81 (forma decidida); AC3.1.2 |
| Tabela `GOAL_TO_DISTANCIA` (8 objetivos → `5km`, `10km`, `21km`, `42km`) e mapas de `weeklyKmCapacity` e `preferredDays` | `domain/profile_request_mapper.dart` | functional-spec "Perguntas e conversão"; `goalToDistancia.ts` |
| Chave `runmind_onboarding_draft` em `SecureStore`, com `readOnboardingDraft()`, `writeOnboardingDraft(String json)`, `deleteOnboardingDraft()` e `clear()` apagando a chave | `lib/core/storage/secure_store.dart` | security-design "Onde fica cada dado" e "API do `SecureStore`" (NFR3.1, NFR2.6); infrastructure-specification "Shared Infrastructure" |
| Valor do rascunho: JSON `{sub, savedAt, answers}`; `DraftRecord` no domínio | `domain/onboarding_draft.dart`, `data/onboarding_draft_impl.dart` | security-design "Resposta ao R-02" (`sub` + `savedAt` de 30 dias, NFR2.8) |
| Cache do gate `Map<String, bool>` (no máximo 1 entrada) e `Future` em curso por `sub`, só em memória | `data/training_profile_gate.dart` | performance-design "Guarda do perfil" (NFR9.3, NFR4.6) |
| Códigos de falha `onboarding.save_failed` (por `reportApiFailure`) e `onboarding.draft_failed` (por `reportFailure` só com `failure.variant` = `runtimeType`); nenhuma tag nova | `presentation/onboarding_controller.dart`, `data/onboarding_draft_impl.dart` | monitoring-design "Metrics & KPIs"; security-design (NFR2.7, NFR8.2) |
| Parâmetro de teste `hasProfile` em `AppHarness.start` (responde `GET /api/v1/training/profile` com 200 ou 404) | `test/helpers/app_harness.dart` | necessário porque o gate real passa a rodar no arranque (contrato 10); só teste |

Nada mais é guardado. A resposta do `POST` não é lida além do status; o perfil, o plano e a Semana 1 ficam no servidor.

## Etapas

### Prontidão

- [x] **Etapa 1 — Prontidão dos testes.** No `runmind-app-flutter`, rodar `make codegen` e o comando de prontidão de `unit-test-instructions.md` (`flutter test test/core/runner_ready_test.dart`); depois os testes atuais de `test/core/storage`, `test/core/routing`, `test/app` e `test/integration` para registrar a linha de base (brownfield). Nenhum pacote novo: `mocktail`, `http_mock_adapter`, `fake_async`, `freezed`, `json_serializable` e `riverpod_generator` já estão.

### Fatia mínima de ponta a ponta (walking skeleton)

- [x] **Etapa 2 — Conta sem perfil responde, envia e chega ao chat** (`project.md`/`team.md`: walking skeleton por capacidade; AC3.1.1, AC3.1.2, FR3.1, FR3.2, contrato 10). Primeiro o teste de integração falhando (`test/integration/u7_onboarding_test.dart`, "conta sem perfil vai ao onboarding, envia o perfil e chega ao chat", com o `AppHarness` e `GET /training/profile` → 404 `PROFILE_NOT_FOUND`), depois o mínimo em cada camada:
  - commit próprio, por mudar a rota de entrada de todo o app (cicd-pipeline "Ordem dos commits", 3): `TrainingProfileGate` mínimo (200 → `true`, 404 → `false`, erro → `true`) e `startup.dart` criando o `ApiClient` do `runmid-api` antes do gate e usando `TrainingProfileGate` quando `profileGate` não é passado (o parâmetro passa a `ProfileGate?`); `AppHarness.start({bool hasProfile = true})` responde o `GET` com 200, para as integrações das outras unidades seguirem como estão. Commit `feat(u7-02): register TrainingProfileGate at startup (AC3.1.1)`;
  - `OnboardingApi.saveProfile` → `OnboardingRepository` → `SubmitProfile` → `OnboardingController` → `OnboardingScreen` com O0 e as 10 perguntas em controles simples, "Continuar" no fim → `POST` → `RouteGuardState.hasProfile = true` → `chat`; entrada `AppRoute.onboarding` em `lib/app/route_screens.dart`. Commit `feat(u7-02): onboarding end to end (AC3.1.1, AC3.1.2)`.

### Lógica, com teste escrito antes (falha primeiro, passa depois)

Cada etapa: commit `test(u7-NN): add failing tests ... (RED)` com os testes falhando, depois `feat(u7-NN): ... (GREEN)`.

- [x] **Etapa 3 — `SecureStore` com o rascunho** (`lib/core/storage/secure_store.dart`; NFR3.1, NFR2.6). `onboardingDraftKey = 'runmind_onboarding_draft'`; `readOnboardingDraft()`, `writeOnboardingDraft(String json)`, `deleteOnboardingDraft()`; `clear()` apaga também a chave nova. Testes antes (4), em `test/core/storage/secure_store_onboarding_draft_test.dart`: grava e lê; `deleteOnboardingDraft` apaga só essa chave; `clear()` apaga `runmind_onboarding_draft`; leitura que falha duas vezes → `SecureStoreReadException` sem apagar nada.
- [x] **Etapa 4 — Modelos** (`domain/onboarding_answers.dart`, `save_profile_request.dart`; NFR2.7, NFR2.9). Testes antes (5), em `test/features/onboarding/domain/onboarding_models_test.dart`: valor de fio desconhecido em cada enum → sem resposta; `OnboardingAnswers.toJson`/`fromJson` ida e volta; `toString()` de `OnboardingAnswers` não contém o marcador `"joelho-teste-123"`; `toString()` de `SaveProfileRequest` não contém `injuryDetails` nem o marcador; JSON do pedido tem exatamente as 12 chaves (sem `longestRunKm`, `longRunDay`, `runningExpMonths`).
- [x] **Etapa 5 — `ProfileRequestMapper` com golden contra a web** (`domain/profile_request_mapper.dart`; AC3.1.2, FR3.2, NFR2.9). Os fixtures em `test/features/onboarding/fixtures/web_golden/` trazem, cada um, as respostas e o JSON que `mapAnswersToRequest` (`useOnboarding.ts` linhas 42–101) produz para elas, conferido linha a linha com a função da web. A comparação é por valor decodificado (a web escreve `40`, o Dart `40.0`). Testes antes (8), em `test/features/onboarding/domain/profile_request_mapper_test.dart`: iniciante que não corre, sem lesão, sem teste (`fitnessLevel` `beginner`, `weeklyKmCapacity` 0, `teste3kmSegundos` 0); intermediário com `11to20` e `3days`; avançado (fitness 5) com `over30`, `5plus` e tempo de 3 km; lesão com texto aparado → `{hasInjury: true, details}`; lesão "sim" com texto só de espaços → `{hasInjury: true}`; "não" com texto deixado → `{hasInjury: false}` sem `details`; os 8 objetivos → `distanciaObjetivo` da tabela; várias `otherActivities` → mapa `{<atividade>: true}`, nenhuma → `{}`.
- [x] **Etapa 6 — `QuestionValidator`** (`domain/question_validator.dart`; security-design "Validação das entradas"; NFR2.9). Igual ao `canProceed` da web, mais o limite de 500. Testes antes (8), em `test/features/onboarding/domain/question_validator_test.dart`: pergunta sem resposta inválida; `otherActivities` e `integrations` vazias válidas; `running` = sim sem `weeklyKm` inválida; lesão sim com texto vazio ou só espaços inválida; 500 caracteres válida; 501 inválida; tempo 0 só com "Ainda não fiz o teste"; tempo > 0 válido.
- [x] **Etapa 7 — `OnboardingApi`** (`data/onboarding_api.dart`; functional-spec "Endpoints"; performance-design NFR4.5). Testes antes (6), em `test/features/onboarding/data/onboarding_api_test.dart`: 200 → `Ok(true)`; 404 `PROFILE_NOT_FOUND` → `Ok(false)`; 404 sem corpo (`http_404`) → `Ok(false)`; 500 → `Err(server)`; `hasProfile(timeout: 5 s)` passa o tempo ao `ApiClient` e estoura em `timeout`; `saveProfile` envia o corpo exato do `SaveProfileRequest` e 200 → `Ok`, com 1 chamada só depois de 500.
- [x] **Etapa 8 — Interface e implementação do repository** (`domain/onboarding_repository.dart`, `data/onboarding_repository_impl.dart`). Testes antes (3), em `test/features/onboarding/data/onboarding_repository_impl_test.dart`: `hasProfile` devolve o booleano do domínio; `saveProfile` monta o pedido pelo mapper; erro do `ApiClient` passa como está, sem o corpo do pedido no `toString()`.
- [x] **Etapa 9 — `TrainingProfileGate`** (`data/training_profile_gate.dart`; contrato 10; performance-design "Guarda do perfil"; NFR4.6, NFR9.3, NFR2.10). Testes antes (8), em `test/features/onboarding/data/training_profile_gate_test.dart`: 200 → `true`; 404 → `false`; 500 → `true` sem gravar no cache; timeout → `true`; 3 avaliações → 1 `GET`; depois de `markHasProfile(sub)` → 0 `GET` e `true`; `SessionEnded` ou outro `sub` em `session.changes` → novo `GET`; 2 avaliações simultâneas → 1 `GET`.
- [x] **Etapa 10 — `OnboardingDraft`** (`domain/onboarding_draft.dart`, `data/onboarding_draft_impl.dart`; security-design "Ciclo de vida do rascunho"; NFR3.1, NFR2.8, NFR4.8, NFR9.2). Testes antes (8), em `test/features/onboarding/data/onboarding_draft_test.dart`: grava só no `SecureStore` e nada nas `Preferences` (dublê gravador); `load(sub)` devolve as respostas; `sub` diferente → apaga e devolve nada; `savedAt` com mais de 30 dias → apaga e devolve nada; JSON ilegível → apaga e devolve nada; falha de leitura → nada, e o `ErrorReporter` recebe só o `runtimeType` (sem o marcador); 3 `save` seguidos com o `SecureStore` atrasado → 1 escrita final com as últimas respostas; `delete()` apaga a chave.
- [x] **Etapa 11 — Usecases** (`domain/usecases/`; Fluxos 2 a 4; FR3.3 a FR3.5). Testes antes (6), em `test/features/onboarding/domain/usecases_test.dart`: `ResumeOnboarding` abre na primeira pergunta sem resposta, com as anteriores preenchidas; sem rascunho abre em O0; `SubmitProfile` com 200 apaga o rascunho e marca o gate; com falha não apaga; `ConnectChosenProviders` chama o `ProviderConnector` só para provedores escolhidos e não conectados (pelo `IntegrationStatus`), um de cada vez e na ordem Strava, Garmin; uma conexão que lança ou cancela não impede a próxima nem lança para fora (NFR4.7).
- [x] **Etapa 12 — `OnboardingController`** (`presentation/onboarding_controller.dart`, `onboarding_state.dart`; máquina de estados; NFR4.5, NFR4.7, NFR2.7, NFR8.2, NFR9.2). Testes antes (10), em `test/features/onboarding/presentation/onboarding_controller_test.dart`: "Continuar" desligado enquanto a pergunta é inválida; "Voltar" mantém as respostas; `running` = não apaga `weeklyKm`; `injury` = não apaga `injuryDetails`; avançar não espera a gravação do rascunho; envio com timeout, sem conexão, 500 e 422 → `sendFailed`, rascunho intacto, 1 chamada; [ Tentar de novo ] reenvia as mesmas respostas; toque duplo em "Enviar" → 1 `POST`; 200 com tempo de 3 km → `finished(showReveal: true)` depois das conexões, e sem tempo → `finished(showReveal: false)`; falha do envio chama `reportApiFailure('onboarding.save_failed', …)` e nenhum evento ou `debugPrint` gravado contém o marcador `"joelho-teste-123"`.
- [x] **Etapa 13 — `ProfileGateSync`** (`presentation/profile_gate_sync.dart`, ligado em `lib/app/startup.dart`; Fluxo 1, passo 2; contrato 10). Escuta `session.changes`: em `Authenticated` com `sub` novo, consulta o gate (5 s) e faz `RouteGuardState.hasProfile = <resultado>`; em `SessionEnded`, volta `hasProfile` ao padrão `true` (a guarda já leva à L1). Testes antes (5), em `test/features/onboarding/presentation/profile_gate_sync_test.dart`: login de conta sem perfil → `hasProfile` falso; com perfil → verdadeiro; gate com erro → verdadeiro (falha aberta); mesmo `sub` emitido de novo → sem novo `GET`; `SessionEnded` → `true` e cache limpo.

### Telas, com testes de widget depois

- [x] **Etapa 14 — O0, barra de progresso e perguntas** (`onboarding_screen.dart`, `widgets/{progress_bar,welcome_step,question_step,option_button,chip_select,scale_input,yes_no_input,textarea_input}.dart`; AC3.1.1; NFR10.2, NFR2.9). Sempre `AppTheme.dark()`; referência visual: design "Runmind Android: fluxo de telas" (O0 a O9). `TextField` da lesão com `maxLength: 500` e contador "n / 500". Chaves `onboarding_progress`, `onboarding_next`, `onboarding_back`, `onboarding_option_<v>`. Testes depois (8), em `test/features/onboarding/presentation/onboarding_screen_test.dart`: O0 mostra boas-vindas e "Continuar"; a terceira pergunta diz "Passo 3 de 10" (R-03); selecionar opção liga "Continuar"; `Semantics(selected: true)` na opção marcada e mudança de ícone/borda, não só de cor; "Voltar" mostra a resposta anterior marcada; lesão com 500 caracteres mostra "500 / 500" e não aceita mais; reabrir com rascunho abre na primeira pergunta sem resposta, e com o `SecureStore` atrasado 500 ms a próxima pergunta aparece antes da gravação; fonte em 200% quebra as opções em linhas e "Continuar" fica visível, com `androidTapTargetGuideline` e `textContrastGuideline`.
- [x] **Etapa 15 — Conectar apps** (`widgets/{connect_apps_step,provider_choice_card}.dart`; Fluxo 3; AC3.1.3, FR3.3, ADR-007). Strava e Garmin; a Saúde fica fora pelo ADR-007. Testes depois (4), em `test/features/onboarding/presentation/connect_apps_step_test.dart`: provedor que o `IntegrationStatus` dá como conectado aparece "Conectado" e marcado, sem desmarcar; o outro pode ser marcado e desmarcado; `IntegrationStatus` sem resposta (`null`) → cartão comum, sem "Conectado"; seguir sem nada marcado é permitido.
- [x] **Etapa 16 — Teste de 3 km, envio e O10c** (`widgets/{time_input,test_3km_step,send_error_banner}.dart`; Fluxo 4; AC3.1.4, AC3.1.5, FR3.4). Chaves `onboarding_skip_3km`, `onboarding_retry`. Testes depois (5), em `test/features/onboarding/presentation/send_flow_test.dart`: tempo inválido desliga "Continuar"; "Ainda não fiz o teste" envia `teste3kmSegundos: 0` e vai direto ao chat, sem revelação; durante o envio "Continuar" fica desligado com indicador; falha mostra O10c com `StatusBanner` e [ Tentar de novo ], e as respostas continuam ao voltar; [ Tentar de novo ] com sucesso segue.
- [x] **Etapa 17 — Revelação O11/O12** (`widgets/reveal_step.dart`; Fluxo 4, passo 3; AC3.1.6, FR3.5). `AnimationController` com os tempos da `AhaMomentScreen.tsx` (marcos PERFIL, NÍVEL, PLANO e SEMANA 1 a cada 820 ms a partir de 80 ms, celebração de 1.200 ms); com `MediaQuery.disableAnimations`, já no estado final. Chave `onboarding_go_chat`. Testes depois (3), em `test/features/onboarding/presentation/reveal_step_test.dart`: os 4 marcos aparecem até o fim da animação; com animações desligadas aparecem no primeiro quadro; "Ir para o chat" leva à rota `chat`.
- [x] **Etapa 18 — Textos** (`lib/core/l10n/arb/app_pt.arb`, `app_en.arb`; NFR6.2). Perguntas, opções, "Passo {n} de {total}", "{n} / 500", "Ainda não fiz o teste", "Conectado", erro do envio, [ Tentar de novo ], marcos e "Ir para o chat". `make codegen` regenera `lib/core/l10n/generated/`. Teste depois (1), em `test/features/onboarding/presentation/onboarding_i18n_test.dart`: com o app em EN, cada passo de O0 a O12 sem texto em português.
- [x] **Etapa 19 — Rota e casca** (`lib/app/route_screens.dart`). `AppRoute.onboarding` monta `OnboardingScreen` em vez de "Em breve" (já ligada na Etapa 2; aqui com a tela completa). Teste depois (1), em `test/app/onboarding_route_test.dart`: com `hasProfile` falso a guarda abre a `OnboardingScreen`; os testes atuais de `test/app/` seguem iguais.

### Integração

- [x] **Etapa 20 — Testes de integração completos** (`test/integration/u7_onboarding_test.dart`; AC3.1.3 a AC3.1.6; NFR2.8, NFR4.7, NFR4.8). Além do da Etapa 2, 4 testes: fechar no meio (novo `AppHarness` com o mesmo `FakeSecureStore`) e reabrir na primeira pergunta sem resposta; envio com 500 → O10c → [ Tentar de novo ] → 200 → revelação → chat, com o corpo do `POST` igual ao fixture golden; Strava escolhido e não conectado → depois do 200 abre a conexão pela U6 (`FakeBrowserLauncher`), cancelada → segue ao chat e o perfil continua salvo; entrar pela L1 com conta sem perfil na mesma execução do app → onboarding (Etapa 13), e sair da conta apaga `runmind_onboarding_draft`.

### Verificação

- [x] **Etapa 21 — Análise e cobertura da unidade.** `make codegen`, `flutter analyze` sem avisos novos (`very_good_analysis`, `riverpod_lint`), o comando de testes da U7 e, em comando à parte, a cobertura dos testes da U7 (o piso de 60% é checado pelo Build and Test na suíte inteira, com `scripts/check_coverage.sh 60`; NFR5.5). Conferir que `pubspec.yaml` não mudou (NFR1.2). Registrar o resultado em `code-summary.md`.
- [x] **Etapa 22 — Manifesto de fontes.** Escrever `source-manifest.json` da U7 com cada arquivo criado ou alterado no `runmind-app-flutter`, um por linha (nunca uma pasta), só os que o git não ignora (conferido com `git check-ignore`).

## Rastreio história → etapas

| ID | Etapas |
|---|---|
| AC3.1.1 / FR3.1 | 2, 9, 11, 12, 13, 14, 19, 20 |
| AC3.1.2 / FR3.2 | 2, 4, 5, 7, 8, 20 |
| AC3.1.3 / FR3.3 | 11, 15, 20 |
| AC3.1.4 / FR3.4 | 5, 6, 12, 16 |
| AC3.1.5 / FR3.4 | 7, 12, 16, 20 |
| AC3.1.6 / FR3.5 | 12, 17, 20 |
| Contrato 10, NFR4.6, NFR9.3, NFR2.10 | 2, 9, 13 |
| NFR3.1, NFR2.6, NFR2.8 | 3, 10, 20 |
| NFR2.7, NFR8.2 | 4, 8, 10, 12 |
| NFR2.9 | 4, 5, 6, 14 |
| NFR4.5, NFR4.7, NFR4.8, NFR9.2 | 7, 10, 11, 12, 14, 20 |
| NFR6.2, NFR10.2 | 14, 18 |
| NFR5.4, NFR5.5, NFR1.2 | todas as etapas RED/GREEN, 21 |

## Pontos para o usuário decidir

1. **Como a U7 abre a conexão da U6.** O tech-stack-decisions diz que "a U7 não importa a U6", mas a conexão precisa das URLs e dos segredos OAuth que só a U6 (com a U2) monta, e a implementação do `IntegrationStatus` também é um provider da U6. **Padrão recomendado:** só `onboarding_providers.dart` lê `integrationStatusProvider` e `connectIntegrationProvider`; `domain/` e `presentation/` veem só a interface `IntegrationStatus` do core e o tipo `ProviderConnector` da própria feature, e o cartão de provedor é próprio. Alternativa: subir esses dois providers para `lib/core/` (mexe na U6, que fica fora desta unidade).
2. **Login na mesma execução do app (Etapa 13).** Hoje o gate só roda no arranque; sem a Etapa 13, uma conta nova que entra pela L1 iria ao chat. **Padrão recomendado:** o `ProfileGateSync` consulta o gate a cada nova sessão; enquanto a resposta não chega (até 5 s), a guarda mostra o chat e depois troca para o onboarding se não houver perfil. Alternativa: segurar a navegação na L1 até o gate responder, o que exige mudar o login da U2.
3. **Duração da revelação.** O performance-design fala em "até 3 s", mas os tempos da web somam cerca de 3,7 s. **Padrão recomendado:** os mesmos tempos da web (paridade visual); com "reduzir movimento", estado final na hora. Alternativa: comprimir para 3 s.
4. **Prazo do rascunho.** O security-design escolheu 30 dias como `[assumption]`. **Padrão recomendado:** 30 dias. Alternativa: prazo menor (por exemplo 7 dias), com mais chance de o corredor perder a retomada.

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
