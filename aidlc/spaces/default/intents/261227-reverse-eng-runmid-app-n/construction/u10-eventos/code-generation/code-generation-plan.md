# Plano de geração de código — U10 u10-eventos

## Summary

- Builds: a tela de Eventos do app Flutter (lista de `GET /api/v1/events` em cards, skeleton, vazio, erro, puxar para atualizar e "Inscreva-se" no navegador externo), em camadas `data/` / `domain/` / `presentation/`, começando por uma fatia mínima de ponta a ponta
- Touches: `../runmind-app-flutter` — cria `lib/features/events/` e `lib/core/links/safe_url.dart`; ajusta `lib/core/network/api_client.dart` e `call_deadline.dart` (cancelamento pelo chamador), `lib/core/observability/error_reporter.dart` (`reportFailure`, só se a U9 ainda não o criou), `lib/app/route_screens.dart`, `lib/core/l10n/arb/app_{pt,en}.arb`, `android/app/src/main/AndroidManifest.xml`, `test/helpers/app_harness.dart` e `test/app/app_shell_test.dart`
- Tests: cerca de 78 testes — 54 de unidade da lógica (escritos antes, falhando primeiro; 5 deles só se a Etapa 4 criar o `reportFailure`), 21 de widget das telas (depois) e 3 de integração com servidor simulado

Fontes: `functional-design/functional-spec.md` e `frontend-components.md`; `nfr-requirements/` (performance, security, tech-stack-decisions); `nfr-design/` (logical-components, performance-design, security-design); `infrastructure-design/` (infrastructure-specification, monitoring-design, cicd-pipeline); `inception/contract-design/contract-summary.md` (contrato 6, "Erros, tempos limite e repetição"); `inception/domain-design/components.md` (componente `Events`); `inception/units-generation/unit-of-work.md` (U10) e `unit-of-work-story-map.md`; `inception/requirements-analysis/requirements.md` (FR5.1–FR5.3, NFR5, NFR6, NFR10); `inception/user-stories/stories.md` (US5.1); o Testing Contract do time (no fim deste arquivo); `project.md` (camadas nas features novas do Flutter; walking skeleton em cada capacidade; referência visual "Runmind Android: fluxo de telas", telas E1–E4).

Código conferido em 27/dez/2026: `runmind-app-flutter/lib/core/network/{api_client,call_deadline,api_error}.dart`, `lib/core/observability/error_reporter.dart`, `lib/core/providers.dart`, `lib/app/{router,route_screens,app_shell}.dart`, `lib/features/force_update/store_launcher.dart`, `test/helpers/{app_harness,mock_server}.dart`, `test/app/app_shell_test.dart`, `android/app/src/main/AndroidManifest.xml`, `pubspec.yaml`, `Makefile`; e o backend, só para leitura: `runmid-api/internal/event/adapters/{dto,handler,postgres_repo}.go`.

Repositório de destino: `/Users/douglas.mesquita/Documents/runmid/runmind-app-flutter`, em `main`, push direto (`team.md`). Commits no formato `tipo(u10-NN): descrição (IDs)`. Nenhuma mudança no backend (C-T1): o app consome `GET /api/v1/events` como está. Nenhuma dependência nova no `pubspec.yaml` (`intl`, `url_launcher`, `dio`, `freezed`, `json_serializable` e `riverpod_generator` já estão lá). As mudanças iOS não commitadas do repositório (`ios/Podfile.lock`, `project.pbxproj`, `Info.plist`, `AppDelegate.swift`, `prod.xcscheme`, `AppFrameworkInfo.plist`, pastas `swiftpm/`) são do usuário: nenhuma etapa toca nelas nem as inclui num commit (só `git add` de caminhos explícitos).

## Estrutura da feature

```
lib/features/events/
  events_providers.dart            composição: liga as implementações de data/ às interfaces de domain/
  domain/
    event.dart                     modelo Event (freezed)
    events_repository.dart         interface EventsRepository
    registration_opener.dart       interface RegistrationOpener
    usecases/list_upcoming_events.dart
    usecases/open_registration.dart
  data/
    event_dto.dart                 EventDto (json_serializable) e EventDto.toDomain()
    events_api.dart                EventsApi: GET /api/v1/events pelo ApiClient da U1
    events_repository_impl.dart    ApiEventsRepository: decodifica item por item
    registration_launcher.dart     RegistrationLauncher: launchUrl em modo externo
  presentation/
    events_state.dart              EventsState (freezed) e EventsBanner
    events_controller.dart         EventsController (riverpod_generator, autoDispose)
    events_screen.dart             EventsScreen
    widgets/event_card.dart
    widgets/event_cover.dart
    widgets/discount_badge.dart
```

Testes espelham em `test/features/events/{data,domain,presentation}/`. Usecases e controller são testados com dublês (`mocktail`) do `EventsRepository`, do `RegistrationOpener` e dos usecases; `data/` é testada com o servidor dio simulado (`test/helpers/mock_server.dart`).

## Elementos de dados

Todos só em memória; nada vai para disco (NFR2.10). Nenhum elemento novo além do que o upstream pede.

- **`Event`** (`domain/event.dart`, freezed, só leitura; frontend-components, "`Event`"; FR5.1, AC5.1.1):
  - `id` (`String`) — chave do item e das `Key` dos controles;
  - `title` (`String`), `description` (`String`) — título e descrição até 3 linhas;
  - `coverImageUrl` (`String?`) — capa; vazio vira `null`;
  - `eventDate` (`DateTime`) — data e hora, mostrada no fuso e no idioma do aparelho;
  - `location` (`String?`) — cidade/UF como vem; vazio vira `null` (casos de borda: a linha some);
  - `distances` (`List<String>`) — chips; `null` no JSON vira lista vazia (o `[]string` do Go sai `null` quando vazio);
  - `registrationUrl` (`String`) — destino do "Inscreva-se", validado só no toque (`SafeUrl`);
  - `discountEnabled` (`bool`), `discountLabel` (`String?`) — selo; sem rótulo, "Desconto RunMind".
- **`EventDto`** (`data/event_dto.dart`, json_serializable; functional-spec, "Endpoint usado"): os mesmos dez campos com os nomes do JSON (`id`, `title`, `description`, `coverImageUrl`, `eventDate` como `String`, `location`, `distances`, `registrationUrl`, `discountEnabled`, `discountLabel`). `active`, `createdBy`, `createdAt` e campos desconhecidos são ignorados (contrato 6; `disallowUnrecognizedKeys` desligado).
- **`EventsState`** (`presentation/events_state.dart`, freezed; frontend-components, "`EventsState`"; performance-design, "Estados do `EventsController`"):
  - `loading`;
  - `loaded(List<Event> events, bool refreshing, EventsBanner? banner)`;
  - `empty(bool refreshing, EventsBanner? banner)`;
  - `error(ApiError error)`.
- **`EventsBanner`** (enum, mesmo arquivo): `refreshFailed` (Fluxo 2, NFR4.6) e `registrationFailed` (Fluxo 3, NFR2.7). É a forma tipada da faixa `bannerError` de frontend-components, que serve aos dois casos.

## Etapas

### Prontidão e mudanças compartilhadas

- [x] **Etapa 1 — Prontidão dos testes.** No `runmind-app-flutter`, rodar `make codegen` e o comando de prontidão de `unit-test-instructions.md` (`flutter test test/core/runner_ready_test.dart`, já existente da U1) e anotar que executa. Conferir se `ErrorReporter.reportFailure` já existe em `lib/core/observability/error_reporter.dart` (a U9 é dona; ver Etapa 4) e anotar o resultado no diário da etapa. Sem commit. (Testing Contract: runner verificado antes do primeiro teste)

Cada etapa de lógica abaixo tem dois commits: `test(u10-NN): add failing tests … (RED)`, com a saída do `flutter test` falhando anotada no diário, e `feat(u10-NN): … (GREEN)`.

- [x] **Etapa 2 — `SafeUrl`** (`lib/core/links/safe_url.dart`; dona: U10, a U8 reaproveita — infrastructure-specification, "Shared Infrastructure"). Função pura com duas regras: `SafeUrl.link(String?)` aceita `http`/`https`; `SafeUrl.media(String?)` aceita só `https`. Passos em ordem: `trim()`; recusa espaço, tabulação ou caractere de controle no meio; `Uri.tryParse`; esquema em minúsculas; esquema permitido; `host` não vazio. Testes antes (8), em `test/core/links/safe_url_test.dart`: `https` aceito; `http` aceito em `link`; `HTTPS://` e `Https://` aceitos; espaços nas pontas aceitos e removidos; espaço no meio recusado; `javascript:`, `intent:`, `file:`, `runmind:` e `data:` recusados; vazio, `null` e sem host (`https:///a`) recusados; `http` recusado em `media`. (NFR2.7, NFR2.8; security-design, "Normalização e filtro de URL")
- [x] **Etapa 3 — Cancelamento pelo chamador no `ApiClient`** (ajuste mínimo no `core`, pedido por performance-design e infrastructure-specification; dono do arquivo: U1). `ApiClient.get` e `post` ganham o parâmetro opcional `CancelToken? cancel`; `runWithDeadline` ganha o parâmetro opcional `CancelToken? caller` ao lado do `parent` da sessão, e cancelar qualquer um dos dois cancela a chamada. O cancelamento do chamador usa a razão nova `callerCancelReason` (`api_error.dart`), que `apiErrorFromTransport` traduz para `ApiError.noConnection()`, e não para `unauthorized`: sair de uma tela não pode parecer fim de sessão. Nenhuma variante nova em `ApiError` (contrato 6 fica igual). Testes antes (5), em `test/core/network/api_client_cancel_test.dart`: token do chamador cancela a chamada em curso; token da sessão continua cancelando (`unauthorized`); cancelamento do chamador vira `noConnection` e não encerra a sessão; token do chamador já cancelado não envia o pedido; sem `cancel`, o comportamento da U1 fica igual. O `test/core/network/api_client_test.dart` da U1 continua verde. (NFR4.8)
- [x] **Etapa 4 — `ErrorReporter.reportFailure`, só se ainda não existir.** O monitoring-design da U10 diz que a U9 constrói este método e a U10 reaproveita; a U9 e a U10 estão no mesmo lote e a U9 ainda não tem código. Se a Etapa 1 achou o método, esta etapa só confere a assinatura e é marcada como feita sem código. Se não achou, cria o mínimo: `static Future<void> reportFailure(String code, {Map<String, String> tags = const {}})`, que manda `Sentry.captureMessage(code)` com a tag `failure.code` e as tags dadas; desligado sem DSN; acrescenta a `_allowedTags` só `failure.code`, `failure.variant`, `failure.status` e `failure.id`; o `scrub` continua passando em tudo. Testes antes (5), em `test/core/observability/error_reporter_failure_test.dart`: código vai como mensagem e como `failure.code`; tags permitidas passam; tag fora da lista some no `beforeSend`; uma URL `https://…` com query colocada numa tag sai sem a query e sem token; sem DSN não faz nada. O `test/core/observability/error_reporter_test.dart` da U1 continua verde. (NFR8.2, NFR8.1)
- [x] **Etapa 5 — `<queries>` `https` no Android.** Acrescentar ao bloco `<queries>` existente de `android/app/src/main/AndroidManifest.xml` o `intent` com `android.intent.action.VIEW`, `android.intent.category.BROWSABLE` e `<data android:scheme="https" />`, como está em security-design. Commit próprio `build(u10-05): declare https browser query for Android 11+ (NFR1.2, NFR2.7)`. `Info.plist` não muda. (NFR1.2, NFR2.7)

### Fatia mínima de ponta a ponta (walking skeleton da capacidade)

- [x] **Etapa 6 — Abrir Eventos e ver os títulos.** A menor fatia que liga menu → rota `events` → controller → repository → `GET /api/v1/events` → lista na tela, antes do detalhe (`project.md`, Mandated). Cria, já nas camadas finais:
  - `domain/event.dart` (`Event`, os dez campos), `domain/events_repository.dart` (`abstract interface class EventsRepository { Future<Result<List<Event>>> list({CancelToken? cancel}); }`), `domain/usecases/list_upcoming_events.dart` (`ListUpcomingEvents`, devolve o que o repository devolve);
  - `data/event_dto.dart`, `data/events_api.dart` (`EventsApi.fetch({CancelToken? cancel})` → `ApiClient.get('/api/v1/events', …)` do `runmidApiProvider`), `data/events_repository_impl.dart` (`ApiEventsRepository`, caminho feliz);
  - `presentation/events_state.dart`, `presentation/events_controller.dart` (`loading` → `loaded`/`empty`), `presentation/events_screen.dart` mínima (skeleton e uma `ListView` com os títulos);
  - `events_providers.dart`; entrada `AppRoute.events: (_, _) => const EventsScreen()` em `lib/app/route_screens.dart`.

  Testes de unidade, antes (2): `ApiEventsRepository` converte um item completo vindo do servidor simulado em `Event` com os dez campos; `EventsController` sai de `loading` para `loaded` com a lista do usecase. Depois da tela, teste de integração (1) em `test/integration/u10_events_test.dart` com o `AppHarness`: corredor com sessão abre o menu, toca em `menu.events` e vê os títulos de dois eventos do `runmid-api` simulado.

  Ajustes de teste da U1 que esta etapa exige (a rota `events` deixa de ser "Em breve"):
  - `test/app/app_shell_test.dart`, teste de fonte em 200%: trocar `AppRoute.events` por `AppRoute.training`, que continua "Em breve" até a U11;
  - mesmo arquivo, teste de EN: registrar `GET /api/v1/events` no `harness.runmid` respondendo `{events: []}`, para a tela de Eventos abrir em Vazio em vez de chamar uma rota não simulada;
  - `test/helpers/app_harness.dart`: `start` e `pump` ganham `List<Override> overrides = const []`, somados ao `storeLauncherProvider`, para os testes da U10 trocarem o `RegistrationOpener`.

  Rastreia AC5.1.1, FR5.1.

### Lógica, com teste escrito antes (falha primeiro, passa depois)

- [x] **Etapa 7 — `EventsApi` e `ApiEventsRepository` completos** (`data/`). `EventsApi.fetch`: corpo precisa ser um mapa com `events`; `events` `null` vira lista vazia; outro formato lança dentro do `decode` e vira `ApiError.invalid(invalid_response)` pelo `ApiClient`; passa o `cancel` adiante. `ApiEventsRepository.list`: decodifica item por item dentro de `try`; item com `eventDate` que não passa em `DateTime.tryParse`, ou sem um campo obrigatório, é ignorado e reportado com `ErrorReporter.reportFailure('events.invalid_item', tags: {'failure.id': <id cortado em 64>})`, nunca com `registrationUrl`, `coverImageUrl` nem texto; `coverImageUrl` e `location` vazios viram `null`; `distances` `null` vira `[]`; ordem do servidor mantida. Testes antes (10):
  - `test/features/events/data/events_api_test.dart` (5): `GET /api/v1/events` com o token da sessão devolve a lista; `events: null` → lista vazia; corpo que não é mapa → `invalid(invalid_response)`; 500 → `server(500)`; `cancel` cancelado durante a chamada → `noConnection`;
  - `test/features/events/data/events_repository_impl_test.dart` (5): 3 itens, um com data inválida → 2 itens na ordem recebida; o relato do item inválido tem só o `id` e nenhuma das URLs de teste; `active`, `createdBy`, `createdAt` e um campo desconhecido são ignorados; `coverImageUrl`/`location` vazios → `null` e `distances: null` → `[]`; `Err` do `EventsApi` passa adiante sem mudar.

  Rastreia FR5.1, AC5.1.1, NFR4.7, NFR8.2.
- [x] **Etapa 8 — Usecases** (`domain/usecases/`). `ListUpcomingEvents.call({CancelToken? cancel})`: devolve a lista do repository sem filtrar nem reordenar (o servidor já manda só eventos ativos e futuros). `OpenRegistration.call(String rawUrl)` → `bool`: passa por `SafeUrl.link`; recusada → `false` sem chamar o `RegistrationOpener`; aceita → `opener.open(uri)`; `false` ou exceção → `false` e `reportFailure('events.open_registration_failed')`, só com o código. Testes antes (10):
  - `test/features/events/domain/list_upcoming_events_test.dart` (4): ordem do repository mantida; evento com data passada não é filtrado no app; `Err` passa adiante; o `CancelToken` chega ao repository;
  - `test/features/events/domain/open_registration_test.dart` (6): `https` abre e devolve `true`; `http` abre; `javascript:`, `intent:`, `file:` e `runmind:` não chamam o opener e devolvem `false`; URL vazia devolve `false`; opener `false` → `false` e um relato sem a URL; opener que lança → `false`.

  Rastreia FR5.2, FR5.3, AC5.1.3, NFR2.7, NFR8.2.
- [x] **Etapa 9 — `RegistrationLauncher`** (`data/registration_launcher.dart`, implementa `RegistrationOpener`). Chama só `launchUrl(uri, mode: LaunchMode.externalApplication)`, nunca `canLaunchUrl`, como o `StoreLauncher` da U1; recebe a função de abrir por construtor (padrão: `launchUrl`) para os testes. Exceção vira `false`. Testes antes (4), em `test/features/events/data/registration_launcher_test.dart`: abre com `LaunchMode.externalApplication` e a URI recebida; `false` do sistema → `false`; exceção → `false`; `canLaunchUrl` nunca é chamado (função dublê de `canLaunchUrl` com contador zero). (FR5.3, AC5.1.3, NFR2.7)
- [x] **Etapa 10 — `EventsController` completo** (`presentation/events_controller.dart`, `@riverpod`, autoDispose). Estado inicial `loading`, montado de forma síncrona no `build()`, que dispara `load()`; `load()` e `refresh()` devolvem o mesmo `Future` se há busca em curso (`_inFlight`); `refresh()` marca `refreshing` e, na falha, mantém `loaded`/`empty` com `banner: refreshFailed`; na primeira carga, qualquer `ApiError` vai para `error`; `events.list_failed` é reportado com `failure.variant` e `failure.status`, menos para `unauthorized` e `upgradeRequired`, que a U1 trata e a tela não mostra como próprio; um `CancelToken` por controller, com `ref.onDispose(token.cancel)`, e `ref.mounted` conferido antes de cada mudança de estado; `openRegistration(Event)` chama `OpenRegistration` e, com `false`, põe `banner: registrationFailed` sem mudar a lista; `dismissBanner()` limpa a faixa. Testes antes (10), em `test/features/events/presentation/events_controller_test.dart`, com dublês dos usecases:
  - estado inicial `loading`;
  - 200 com itens → `loaded`;
  - 200 vazio → `empty`;
  - `timeout`, `noConnection`, `server(500)` e `invalid(invalid_response)` na carga → `error` (um teste com os quatro casos);
  - `load` + `refresh` + `refresh` durante a busca → 1 chamada;
  - `refresh` com falha em `loaded` mantém a lista e põe `refreshFailed`;
  - `refresh` com falha em `empty` volta a `empty` com `refreshFailed`;
  - `dispose` durante a busca cancela o `CancelToken`, o estado não muda e a lista some da memória;
  - falha da carga reporta `events.list_failed` com variante e status, e `unauthorized` não reporta;
  - `openRegistration` com `false` → `registrationFailed`, lista igual.

  Rastreia AC5.1.2, FR5.2, NFR4.5, NFR4.6, NFR4.8, NFR2.10, NFR8.2.

### Telas, com teste de widget depois

- [x] **Etapa 11 — Textos em ARB.** Chaves novas em `lib/core/l10n/arb/app_pt.arb` e `app_en.arb`, com descrição: `eventsEmpty` ("Nenhum evento no momento. Volte em breve!"), `eventsRetry` ("Tentar novamente"), `eventsRegister` ("Inscreva-se"), `eventsRegisterSemantics` ("Inscreva-se em {title}"), `eventsDiscountDefault` ("Desconto RunMind"), `eventsRegistrationFailed` ("Não foi possível abrir a inscrição"). A mensagem do `ErrorState` e da faixa de atualização reaproveita `bannerError` da U1. As duas línguas ficam com as mesmas chaves (o teste de EN da U1 confere). `make codegen` regenera `lib/core/l10n/generated/`. (NFR6.2)
- [x] **Etapa 12 — Telas E1–E4** (`presentation/`), com o layout do design "Runmind Android: fluxo de telas" sem mudança (`project.md`):
  - `EventsScreen`: `RefreshIndicator` cujo `onRefresh` devolve o `Future` da busca em curso; corpo por estado — `LoadingSkeleton` ×3 em forma de card, `EmptyState` com `eventsEmpty`, `ErrorState` com `eventsRetry` chamando `load()`, `ListView.builder` (`addAutomaticKeepAlives: false`, sem `itemExtent`) de `EventCard`; `StatusBanner` de erro para `refreshFailed` (com "Tentar novamente" chamando `refresh()`) e para `registrationFailed`; um `DateFormat.MMMEd(locale)` criado uma vez por lista, aplicado a `eventDate.toLocal()`;
  - `EventCard`: capa, título, data, local (some quando `null`), descrição em 3 linhas com reticências, chips de distância (somem com lista vazia), `DiscountBadge` só com `discountEnabled`, botão "Inscreva-se" com alvo de 48 dp; tudo com `Text` puro, sem HTML, Markdown nem WebView; `MergeSemantics` no bloco título/data/local/desconto e rótulo `eventsRegisterSemantics` no botão;
  - `EventCover`: URL pelo `SafeUrl.media`; `Image.network` com `cacheWidth = (largura do card × devicePixelRatio).round()`, `errorBuilder` e `frameBuilder` com o placeholder da cor da marca; recusada ou vazia → placeholder;
  - `DiscountBadge`: texto do `discountLabel` ou `eventsDiscountDefault`; nunca só cor;
  - `Key` nos controles: `events_list`, `events_empty`, `events_error`, `events_retry`, `event_card_<id>`, `event_register_<id>` (Critical Rules: identificadores de teste nos controles).

  Rastreia AC5.1.1, AC5.1.2, AC5.1.3, FR5.1–FR5.3, NFR2.8, NFR2.9, NFR9.2, NFR10.2.
- [x] **Etapa 13 — Testes de widget (21)**, commit `test(u10-13): widget tests for E1-E4 … (IDs)`:
  - `test/features/events/presentation/events_screen_test.dart` (12): carregando mostra o skeleton no primeiro quadro com a API atrasada 2 s; lista com dois eventos, um com desconto e outro sem; vazio com o texto exato; erro com "Tentar novamente" refaz a busca; puxar com falha mantém a lista e mostra a faixa; "Inscreva-se" chama o `RegistrationOpener` com a URL do evento; falha ao abrir mostra "Não foi possível abrir a inscrição" e a lista fica; segundo puxão durante a busca não faz outra chamada; Lista, Vazio e Erro em EN sem texto em português; fonte em 200% com o "Inscreva-se" visível e sem exceção; `Semantics` do card lida como um bloco e botão com "Inscreva-se em <título>"; `meetsGuideline(androidTapTargetGuideline)` e `meetsGuideline(textContrastGuideline)`;
  - `test/features/events/presentation/event_card_test.dart` (9): `<b>x</b>` no título aparece literal; capa `http` → placeholder; capa vazia → placeholder; capa `https` usa `ResizeImage` (`cacheWidth`); `discountEnabled: false` sem selo mesmo com rótulo; selo sem rótulo diz "Desconto RunMind"; `distances` vazia sem chips; `location` `null` sem a linha; descrição longa corta em 3 linhas.

  Rastreia AC5.1.1–AC5.1.3, NFR2.8, NFR2.9, NFR6.2, NFR9.2, NFR10.2.
- [x] **Etapa 14 — Testes de integração completos** em `test/integration/u10_events_test.dart`, com o `AppHarness` e o `runmid-api` simulado (2, somados ao da Etapa 6): abrir Eventos → puxar para atualizar → lista nova → tocar "Inscreva-se" abre a URL pelo `RegistrationOpener` dublê; `GET /api/v1/events` com 401, renovação recusada → L1 com a faixa de sessão encerrada, sem tela de erro própria da U10. (AC5.1.2, AC5.1.3, NFR4.5)

### Verificação e registro

- [x] **Etapa 15 — Verificação local.** No `runmind-app-flutter`: `make codegen`; `flutter analyze` sem erro (`very_good_analysis` estrito e `riverpod_lint`); o comando da U10 de `unit-test-instructions.md` verde; o comando de verificação da intent (`cd ../runmind-app-flutter && flutter analyze && flutter test --coverage && ./scripts/check_coverage.sh 60`) verde; `make secrets` e `make version-gate` verdes. Sem build, sem tag, sem envio às lojas. (NFR5.4, NFR5.5)
- [x] **Etapa 16 — Registro.** `code-summary.md` (o que foi construído, a decisão da Etapa 4, os ajustes nos testes da U1 e os itens da U10 para a rodada em aparelho da U14: "Inscreva-se" abre o navegador no Android 11+ e o Safari no iOS; capa `https` aparece; evento sem capa mostra o placeholder), `traceability.json` e `source-manifest.json` com todos os caminhos criados, alterados e apagados no `runmind-app-flutter`.

## Rastreio história → etapas

| História / critério | Etapas |
|---|---|
| US5.1 — AC5.1.1 (cards com capa, título, data, cidade/UF, descrição, distâncias, desconto) | 6, 7, 12, 13 |
| US5.1 — AC5.1.2 (skeleton, vazio, "Tentar novamente", puxar para atualizar) | 3, 10, 11, 12, 13, 14 |
| US5.1 — AC5.1.3 ("Inscreva-se" no navegador externo) | 2, 5, 8, 9, 10, 12, 13, 14 |
| NFR4.5–NFR4.8 (tempo, falha, item ilegível, uma busca, cancelamento) | 3, 7, 10, 14 |
| NFR2.7–NFR2.10, NFR8.2 (URLs, texto puro, memória, relatos) | 2, 4, 7, 8, 9, 10, 12, 13 |
| NFR1.2, NFR5.4, NFR5.5, NFR6.2, NFR9.2, NFR10.2 | 1, 5, 11, 12, 13, 15 |

## Pontos para o usuário decidir

- **Etapa 4, assinatura de `reportFailure`:** a U9 é a dona e ainda não tem plano de código. Se a U10 for gerada antes, cria a assinatura acima e a U9 passa a usá-la. Se você preferir que a U10 espere a U9, a Etapa 4 vira só conferência.
- **Id do evento nos relatos:** o `id` é um UUID de 36 caracteres (`postgres_repo.go`, `gen_random_uuid()`), e a rede de segurança da U1 (`_longTokenPattern`, 33 caracteres ou mais) troca esse valor por `[removido]` em qualquer tag. Do jeito que o plano está, `events.invalid_item` chega ao Sentry sem o id legível; o plano não enfraquece esse filtro. As alternativas são mandar só os 8 primeiros caracteres do id, ou liberar na tag `failure.id` um valor no formato exato de UUID. Esta é uma mudança num controle de segurança, então só entra se você pedir.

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

O piso de 80% e o CI do escopo `mvp` são substituídos, para o app Flutter, pela regra do time (`team.md`): 60% de linhas, checados pelo script local; não há CI para o app.
