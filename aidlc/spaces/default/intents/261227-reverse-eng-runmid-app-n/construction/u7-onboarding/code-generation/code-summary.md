# Resumo do código — U7 u7-onboarding

Repositório: `runmind-app-flutter` (sem commit, como pedido; as unidades u2, u6, u9, u10, u12, u13 e a remoção da u11 continuam no repo sem commit e com os testes verdes). Backend intocado; `pubspec.yaml`, `ios/` e `android/` não foram tocados pela U7.

## O que foi construído

- **Feature `lib/features/onboarding/`** em `data/` / `domain/` / `presentation/`, como no plano:
  - `domain/`: `OnboardingAnswers` (freezed, enums com o valor de fio da web, JSON escrito à mão para que valor desconhecido vire "sem resposta", `toString()` sem campos), `SaveProfileRequest` e `InjuriesHistory` (`{hasInjury, details?}`, 12 chaves, `toString()` sem campos), `ProfileRequestMapper` (igual ao `mapAnswersToRequest` da web e ao `GOAL_TO_DISTANCIA`), `QuestionValidator` (`canProceed` da web mais o limite de 500), `OnboardingQuestion`, interfaces `OnboardingRepository` e `OnboardingDraft` + `DraftRecord`, `ProviderConnector` e os usecases `ResumeOnboarding`, `SubmitProfile`, `ConnectChosenProviders`.
  - `data/`: `OnboardingApi` (`GET`/`POST /api/v1/training/profile`; `POST` como requisição sensível), `ApiOnboardingRepository`, `SecureStoreOnboardingDraft` (fila "último vence", 30 dias, `sub`) e `TrainingProfileGate` (contrato 10: falha aberta, 5 s, cache de 1 entrada por `sub`, `Future` compartilhado).
  - `presentation/`: `OnboardingController` (máquina de estados), `ProfileGateSync` (reconsulta a cada nova sessão), `OnboardingScreen` sempre escura e os 14 widgets do plano.
  - `onboarding_providers.dart`: único arquivo que lê `integrationStatusProvider` e `connectIntegrationProvider` da U6 (decisão 1).
- **Core**: `SecureStore` ganhou `runmind_onboarding_draft` (`read/write/deleteOnboardingDraft`), e `clear()` apaga a chave.
- **App**: `startup.dart` cria o `ApiClient` do `runmid-api` antes do gate, usa `TrainingProfileGate` quando nenhum gate é passado e liga o `ProfileGateSync` (decisão 2: com login na mesma execução, a guarda pode mostrar o chat por até 5 s antes de trocar). A `route_screens.dart` monta a `OnboardingScreen`.
- **Textos**: chaves `onb*` em `app_pt.arb` / `app_en.arb`.
- **Revelação**: usa os tempos da web, com marcos a cada 820 ms a partir de 80 ms e celebração de 1,2 s, num total de 3.740 ms (decisão 3). Com "reduzir movimento", abre já no estado final.

## Testes (lógica antes, telas depois)

Cada etapa de lógica teve um RED registrado antes do GREEN. Saídas curtas:
- E2 (integração do skeleton): `Error when reading 'lib/features/onboarding/data/onboarding_api.dart'`, depois GREEN.
- E3: `Member not found: 'onboardingDraftKey'`. E4: `Member not found: 'OnboardingAnswers.fromJson'`. E5: `Undefined name 'ProfileRequestMapper'`. E6: `Undefined name 'QuestionValidator'`.
- E7: `No named parameter with the name 'timeout'` / `Member not found: 'gateTimeout'`. E8: `No named parameter with the name 'timeout'` no repository.
- E9: `Too many positional arguments` / `markHasProfile isn't defined`. E10: `'SecureStoreOnboardingDraft' isn't a type`. E11: `connect_chosen_providers.dart: No such file`.
- E12: `The getter 'ready' isn't defined` / `'canContinue' isn't defined`. E13: `'ProfileGateSync' isn't a type`.
- As telas (E14 a E19) e a integração (E20) tiveram os testes escritos depois das telas prontas.

Números: 99 testes novos da U7, sendo 71 de lógica, 21 de widget e i18n, 5 de integração e 2 de rota. O comando da U7 roda 136 testes, e a suíte inteira tem 857.

## Resultados (Etapa 21)

| Comando | Resultado |
|---|---|
| `make codegen` | ok |
| `flutter analyze` | No issues found |
| `flutter test test/features/onboarding test/core/storage test/core/routing test/app test/integration/u7_onboarding_test.dart` | +136, todos passando (rodado 2 vezes) |
| `flutter test --coverage` da U7 (comando à parte) | +136 passando; feature `onboarding` com 94,5% das linhas (920/974) |
| `flutter test --coverage` (suíte inteira) + `./scripts/check_coverage.sh 60` | +857 passando; 92,17% (5370/5826), "OK: coverage floor met" |
| `flutter test test/integration` (regressão das outras unidades) | verde dentro da suíte inteira |
| `pubspec.yaml` | não tocado pela U7 (o diff existente é de outras unidades) |

## Desvios e notas

- **Tema**: o plano fala em `AppTheme.dark()`, mas o nome real no código é `RunMindTheme.dark()`, que é o que foi usado.
- **Retomada do rascunho**: as perguntas 6 e 9 são opcionais e por isso sempre "válidas". A retomada vai para a primeira pergunta *inválida*, então um rascunho que respondeu até a 8 reabre na 10, e "Voltar" mostra a 9.
- **Integração "conexão cancelada"**: foi simulada com o `FakeBrowserLauncher` sem abrir (`opens = false`), em que a U6 devolve uma falha sem código. Esse é o mesmo caminho de "qualquer resultado segue para o chat". Um cancelamento por retorno ao app sem link não foi simulado.
- **Integração "entrar pela L1"**: foi simulada com `session.save(...)`, que é o que a L1 faz depois do login. O fluxo de navegador da U2 não foi refeito nesse teste.
- **Ajuste fora da U7**: em `test/integration/u2_login_test.dart`, a asserção `runmid.requests.single` passou a filtrar a rota `/api/v1/auth/apple`, porque o login agora também faz `GET /training/profile` (Etapa 13). O comportamento da U2 não mudou.
- **Helper de teste**: `test/helpers/fake_secure_store.dart` ganhou `writeDelay` e `writtenKeys`, que são o dublê pedido em `unit-test-instructions.md`.
- **Sem commits**, como pedido. As mensagens `tipo(u7-NN)` do plano ficam para quem fizer o commit.
- **Por último rodou o `--coverage` só da U7**, então o `coverage/lcov.info` local reflete apenas a U7. Para ter o número da suíte inteira de novo, é preciso rodar `flutter test --coverage` outra vez.
