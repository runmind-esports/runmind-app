# Resumo do código — U10 u10-eventos

Repositório: `runmind-app-flutter` (`main`, sem commit — o brief desta geração proíbe commit, push, deploy e envio às lojas). Plano: `code-generation-plan.md` desta pasta, etapas 1 a 16 marcadas. Nenhuma mudança no backend, nenhuma dependência nova no `pubspec.yaml`, nenhum arquivo iOS tocado.

## O que foi construído

A tela de Eventos (E1–E4) do app Flutter, em camadas, como pede o `project.md`:

- `lib/features/events/domain/`: `Event` (freezed, dez campos), `EventsRepository` e `RegistrationOpener` (interfaces), usecases `ListUpcomingEvents` e `OpenRegistration` (passa a URL pelo `SafeUrl.link`; recusada → `false` sem abrir; falha do sistema → `false` e relato `events.open_registration_failed` só com o código).
- `lib/features/events/data/`: `EventDto` (json_serializable; `active`, `createdBy`, `createdAt` e campos desconhecidos ignorados; `toDomain()` devolve `null` com data ilegível; capa, local e rótulo vazios viram `null`; `distances: null` vira `[]`), `EventsApi` (`GET /api/v1/events` pelo `ApiClient` da U1, com `cancel`; `events: null` → lista vazia; corpo fora do formato → `invalid(invalid_response)`), `ApiEventsRepository` (decodifica item por item; item ruim é ignorado e reportado como `events.invalid_item` com `failure.id` cortado em 64), `RegistrationLauncher` (só `launchUrl` em `LaunchMode.externalApplication`; exceção → `false`).
- `lib/features/events/presentation/`: `EventsState` (freezed: `loading`, `loaded`, `empty`, `error`) e `EventsBanner`; `EventsController` (`@riverpod`, autoDispose; `loading` síncrono no `build()`; uma busca por vez via `_inFlight`; `refresh()` com falha mantém Lista/Vazio com `refreshFailed`; `CancelToken` próprio cancelado no `onDispose`; `ref.mounted` antes de cada mudança; `events.list_failed` com `failure.variant`/`failure.status`, menos `unauthorized` e `upgradeRequired`; `openRegistration` e `dismissBanner`); `EventsScreen`, `EventCard`, `EventCover` (`SafeUrl.media`, `cacheWidth`, placeholder azul-marinho da marca), `DiscountBadge`.
- `lib/features/events/events_providers.dart`: composição das implementações de `data/` com as interfaces de `domain/`.
- Rota `AppRoute.events` registrada em `lib/app/route_screens.dart`.

### Ajustes no `core` (só os que o plano nomeia)

- `lib/core/links/safe_url.dart` (novo): `SafeUrl.link` (`http`/`https`) e `SafeUrl.media` (só `https`), com trim, recusa de espaço/controle no meio, `Uri.tryParse`, esquema em minúsculas e host obrigatório.
- `lib/core/network/api_client.dart`, `call_deadline.dart`, `api_error.dart`: parâmetro opcional `CancelToken? cancel` em `get`/`post` (repassado no repeat após 401), `caller` em `runWithDeadline`, razão `callerCancelReason` traduzida para `ApiError.noConnection()`. Token do chamador já cancelado não envia o pedido. Nenhuma variante nova em `ApiError`.
- `lib/core/observability/error_reporter.dart`: **decisão da Etapa 4** — o `reportFailure` não existia (a U9 ainda não tem código), então foi criado o mínimo, como o usuário decidiu: `static Future<void> reportFailure(String code, {Map<String, String> tags = const {}})`, `Sentry.captureMessage(code)` com nível `warning`, tag `failure.code` e as tags dadas, desligado sem DSN e sem nunca lançar exceção. `_allowedTags` ganhou só `failure.code`, `failure.variant`, `failure.status` e `failure.id`. O `scrub` continua passando em tudo.
- **Id do evento no Sentry:** conforme o usuário decidiu, o filtro de segurança não foi afrouxado. Um UUID de 36 caracteres em `failure.id` continua saindo como `[removido]` pelo `_longTokenPattern`.

### Outros arquivos alterados

- `lib/core/l10n/arb/app_pt.arb` e `app_en.arb`: `eventsEmpty`, `eventsRetry`, `eventsRegister`, `eventsRegisterSemantics` (com `{title}`), `eventsDiscountDefault`, `eventsRegistrationFailed`, com descrição no PT; as duas línguas ficam com as mesmas chaves.
- `android/app/src/main/AndroidManifest.xml`: `<intent>` `VIEW` + `BROWSABLE` + `https` no bloco `<queries>` existente.
- `test/helpers/app_harness.dart`: `start` e `pump` ganharam `List<Override> overrides = const []`, somados ao `storeLauncherProvider`.
- `test/app/app_shell_test.dart`: teste de 200% usa `AppRoute.training` em vez de `AppRoute.events`; o teste de EN registra `GET /api/v1/events` com `{events: []}` (ver desvio 7).

## Testes

### RED → GREEN (lógica, teste escrito antes)

| Etapa | Arquivo(s) de teste | RED (primeira execução, antes da implementação) | GREEN |
|---|---|---|---|
| 2 | `test/core/links/safe_url_test.dart` (8) | falha de carregamento: `lib/core/links/safe_url.dart` não existia | 8/8 |
| 3 | `test/core/network/api_client_cancel_test.dart` (5) | `Error: No named parameter with the name 'cancel'` (4 ocorrências), compilação falhou | 5/5, mais os 8 do `api_client_test.dart` da U1 verdes |
| 4 | `test/core/observability/error_reporter_failure_test.dart` (5) | `Error: Member not found: 'ErrorReporter.reportFailure'` (5 ocorrências) | 5/5, mais os 4 do `error_reporter_test.dart` da U1 verdes |
| 6 | `events_repository_impl_test.dart` (1) e `events_controller_test.dart` (1) | `Error when reading 'lib/features/events/data/events_repository_impl.dart'` e `.../domain/event.dart`: arquivos não existiam | 2/2 |
| 7 | `events_api_test.dart` (5) e `events_repository_impl_test.dart` (+5) | 4 falhas: `events: null is an empty list`; `3 items, one with an invalid date`; `the report of an invalid item carries only the id`; `empty cover and location become null` (os outros 7 já passavam pelo caminho feliz da Etapa 6) | 11/11 |
| 8 | `list_upcoming_events_test.dart` (4) e `open_registration_test.dart` (6) | `open_registration`: `Error when reading 'lib/features/events/domain/usecases/open_registration.dart'`; `list_upcoming_events`: 4 passaram de primeira (usecase criado na Etapa 6, como o plano manda) | 10/10 |
| 9 | `registration_launcher_test.dart` (4) | `Error: Method not found: 'RegistrationLauncher'` | 4/4 |
| 10 | `events_controller_test.dart` (10 no total) | `Undefined name 'openRegistrationProvider'`; `The method 'load' / 'refresh' / 'openRegistration' / 'dismissBanner' isn't defined` | 10/10 |

Total de unidade da U10: 53 (o plano previa 54; o teste "200 com itens → `loaded`" da Etapa 10 é o mesmo teste da Etapa 6, então não foi duplicado).

### Telas e integração (depois)

- `test/features/events/presentation/events_screen_test.dart`: 12/12 (skeleton no primeiro quadro com API atrasada 2 s; lista com e sem desconto; vazio com o texto exato; erro com "Tentar novamente"; puxar com falha mantém a lista e mostra a faixa; "Inscreva-se" chama o `RegistrationOpener` com a URL; falha ao abrir mostra a faixa; segundo puxão sem outra chamada; EN sem texto em português; 200% com o botão visível; `Semantics` do card como um bloco e botão "Inscreva-se em <título>"; `androidTapTargetGuideline` e `textContrastGuideline`).
- `test/features/events/presentation/event_card_test.dart`: 9/9.
- `test/integration/u10_events_test.dart`: 3/3 (menu → Eventos → títulos; puxar → lista nova → "Inscreva-se" pelo dublê; 401 com renovação recusada → L1 com a faixa de sessão encerrada, sem `events_error`).

### Comandos rodados e resultado

| Comando (no `runmind-app-flutter`) | Resultado |
|---|---|
| `make codegen` | ok (gen-l10n e build_runner) |
| `flutter test test/core/runner_ready_test.dart` (prontidão, Etapa 1) | 1/1 |
| Linha de base antes de editar: `flutter test` / `flutter analyze` | 72 testes verdes / sem problemas |
| `flutter test test/core/links test/core/network test/core/observability test/features/events test/integration/u10_events_test.dart test/app/app_shell_test.dart` | 96/96 |
| `flutter analyze` | `No issues found!` |
| `flutter test --coverage` (suíte inteira) | 149/149 (72 da linha de base + 77 da U10) |
| `./scripts/check_coverage.sh 60` | `Line coverage: 86.78% (1451 of 1672 lines; floor 60%)` — OK |
| `make secrets` | `OK: no secrets found in tracked files` |
| `make version-gate` | `OK: build number 1000 > 6` |
| `make crashlytics-gate` | `OK: no firebase_crashlytics references` |

Cobertura dos arquivos da U10 (sem gerados), lida do `coverage/lcov.info` da suíte inteira: 471 de 509 linhas, 92,5% (`lib/features/events/**` e `safe_url.dart` entre 89% e 100%; `api_client.dart` 43/57, `error_reporter.dart` 109/125, `call_deadline.dart` 14/15). O piso de 60% vale para a suíte inteira e é julgado no Build and Test; nenhum limite foi alterado.

### Não executado, com motivo

- Rodada em aparelho de verdade: é da U14 (verificação única antes das lojas, `team.md`). Itens da U10 para essa rodada: "Inscreva-se" abre o navegador no Android 11+ e o Safari no iOS; capa `https` aparece; evento sem capa mostra o placeholder; e conferir que um link `http` abre sem a declaração `http` em `<queries>` (`[assumption]` de security-design).
- Build de Android/iOS, tag e envio às lojas: fora do escopo (plano e brief).
- Pacote `integration_test` (aparelho): não usado nesta unidade, como dizem as instruções de teste.

## Desvios do plano

1. **Sem commits.** O plano previa commits `test(u10-NN) … (RED)` / `feat(u10-NN) … (GREEN)` e o `build(u10-05)`; o brief desta geração proíbe commit. As saídas RED estão na tabela acima, e não no diário da etapa (`memory.md`), que é mantido pelo engine e não é editado à mão.
2. **`reportFailure` remove a query de URLs dentro dos valores de tag** (`_urlsWithoutQuery`, aplicado às tags permitidas antes do `scrub`). O teste da Etapa 4 pede que uma URL `https://…?token=…` numa tag saia sem a query; só o `scrub` não removia `token=SEGREDO-TESTE` (curto demais para o `_longTokenPattern`). É um reforço do filtro, não um afrouxamento; o teste da U1 continua verde.
3. **Erro da primeira carga (E4) com widget próprio** em `events_screen.dart`, no lugar do `ErrorState` da U1: o `ErrorState` tem rótulo fixo ("Tentar de novo") e chave fixa (`errorState.retry`), e o plano pede `eventsRetry` com a chave `events_retry`. A mensagem reaproveita `bannerError`, como o plano diz; o `core/design_system` não foi alterado.
4. **Faixa de atualização com falha:** o botão vem do `StatusBanner` da U1, cujo rótulo é fixo em `retry` ("Tentar de novo"), e não "Tentar novamente". O botão chama `refresh()` como o plano pede. Mudar o rótulo exigiria alterar o `StatusBanner`, que o plano não nomeia.
5. **`canLaunchUrl` nunca chamado (Etapa 9):** em vez de uma função dublê de `canLaunchUrl` com contador (exigiria injetar no `RegistrationLauncher` uma função que ele não usa, ou importar `url_launcher_platform_interface`, que não é dependência direta), o teste lê a fonte de `registration_launcher.dart` e exige que ela não contenha `canLaunch`. Os outros três testes usam uma função dublê de `launchUrl`.
6. **Arquivos auxiliares de teste** não listados no plano: `test/features/events/events_fixtures.dart`, `sentry_capture.dart` (liga o Sentry com DSN falso e lê os eventos depois do `beforeSend`, como pedem as instruções de teste), `data/data_harness.dart` e `presentation/screen_host.dart`.
7. **Teste de EN da U1 (`app_shell_test.dart`):** além de registrar `GET /api/v1/events`, o `pumpAndSettle` depois de tocar em `menu.events` passou a ser precedido de `settleNetwork(tester)`: o skeleton anima até a resposta simulada chegar no relógio real, e sem isso o `pumpAndSettle` estourava o tempo.
8. **`discountLabel` vazio também vira `null`** (o selo mostra "Desconto RunMind"), como já acontece com capa e local vazios.
9. **Data só com dia:** o formato é `DateFormat.MMMEd(locale)`, como o plano manda ("sáb., 14 de mar."). A tabela de campos da functional-spec fala em "data e hora"; a hora não aparece no card. Ponto para confirmar com o design E1.
10. **Codegen:** `dart run build_runner …` falhou porque o `dart` do PATH é de outro SDK (aviso já documentado no `Makefile`); usei `make codegen`, que roda o build_runner pelo `flutter`.

## Fontes

- Plano e instruções de teste desta pasta; `functional-design/`, `nfr-requirements/`, `nfr-design/`, `infrastructure-design/` da U10.
- Código conferido no `runmind-app-flutter`: `lib/core/network/*`, `lib/core/observability/error_reporter.dart`, `lib/core/providers.dart`, `lib/app/{router,route_screens,app_shell,app}.dart`, `lib/core/design_system/*`, `lib/features/force_update/store_launcher.dart`, `test/helpers/*`, `test/app/app_shell_test.dart`, `test/integration/u1_*`.
- Referência visual: layout do card da web atual (`src/features/events/components/EventCard.tsx`), que o design "Runmind Android: fluxo de telas" reproduz em E1–E4.
