# Plano de geração de código — U1 u1-esqueleto

## Summary

- Builds: a base nova do app Flutter (sabores, roteador com guarda, sessão com renovação única, clientes HTTP, retorno do Google por `runmind://`, M1, Sentry, tema e idioma) e a fatia de ponta a ponta login com Google → mensagem ao coach
- Touches: `../runmind-app-flutter` — troca `lib/` e `test/` pelo código novo; ajusta `pubspec.yaml`, `android/app/src/main/AndroidManifest.xml`, `ios/Runner/Info.plist`, `Makefile`; cria `scripts/check_coverage.sh`, `scripts/check_secrets.sh`, `env/*.example.json`
- Tests: cerca de 62 testes — 46 de unidade da lógica (escritos antes, falhando primeiro), 14 de widget das telas e 2 de integração com servidor simulado

Fontes: `functional-design/functional-spec.md` e `frontend-components.md`; `nfr-requirements/` (security, performance, tech-stack); `nfr-design/` (security-design, performance-design, logical-components); `infrastructure-design/` (infrastructure-specification, monitoring-design, cicd-pipeline); `inception/contract-design/contract-summary.md` (contratos 5, 6 e 10); `inception/units-generation/unit-of-work.md` e `unit-of-work-story-map.md`; `inception/requirements-analysis/requirements.md`; o Testing Contract do time (lógica com teste antes; telas com teste de widget depois; 60% de linhas).

Repositório de destino: `/Users/douglas.mesquita/Documents/runmid/runmind-app-flutter`, em `main`, push direto (`team.md`). Commits no formato `tipo(u1-NN): descrição (IDs)`.

## O que sai e o que fica do repositório atual

Units Generation Q8: a U1 troca o código atual pelo novo; o histórico antigo continua no git.

| Caminho | Decisão | Por quê |
|---|---|---|
| `lib/`, `test/` | sai inteiro | construção do zero; o plano GSD é a spec |
| `integration_test/` (se existir), `test/version_gate_test.sh` | sai | substituídos pelos testes novos |
| `codemagic.yaml` | sai | fora do fluxo (`team.md`, Deployment) |
| `purchases_flutter`, `flutter_dotenv`, `dio_smart_retry`, `talker_dio_logger`, `fl_chart`, `flutter_widget_from_html`, `shimmer`, `sign_in_with_apple`, `uuid`, `crypto` no `pubspec.yaml` | sai da U1 | não são da U1; cada unidade que precisar acrescenta (`sign_in_with_apple`, `crypto` na U2; `fl_chart` etc. na U8) |
| `android/`, `ios/` (projetos nativos, sabores `staging`/`prod`, bundle IDs, `scripts/patch_ios_flavors.rb`) | fica, com ajustes da Etapa 3 | os sabores e IDs já estão certos (`com.br.runmind.app`, `.staging`) |
| `scripts/version_gate.sh`, alvo `version-gate` do `Makefile` | fica | FR1.2 já atendido; o `MIN_BUILD=6` segue o Capacitor |
| `analysis_options.yaml` | fica | `very_good_analysis` estrito e `riverpod_lint`, como o time pede |
| `l10n.yaml` | fica | ARB em `lib/core/l10n/arb`, PT-BR modelo |
| `.planning/` | fica, sem mudança | registro do plano GSD; é do mantenedor |
| `README.md`, `CLAUDE.md` | ficam, sem mudança | são do mantenedor |
| `Makefile` | fica, com o alvo `crashlytics-gate` mantido e o alvo novo `check` | ver Etapa 15 |

## Etapas

### Base e configuração

- [x] **Etapa 1 — Limpeza do código antigo.** Apagar `lib/`, `test/`, `codemagic.yaml` e `test/version_gate_test.sh`. Commit `chore(u1-01): remove legacy app code for the rewrite`. (Units Generation Q8)
- [x] **Etapa 2 — `pubspec.yaml` novo.** Manter nome, `version: 2.0.0+1000` e SDK; dependências da U1: `flutter_riverpod`, `riverpod_annotation`, `go_router`, `dio`, `freezed_annotation`, `json_annotation`, `flutter_secure_storage`, `shared_preferences`, `flutter_web_auth_2`, `app_links`, `url_launcher`, `sentry_flutter`, `package_info_plus`, `flutter_localizations`, `intl`; dev: `build_runner`, `riverpod_generator`, `riverpod_lint`, `custom_lint`, `freezed`, `json_serializable`, `very_good_analysis`, `mocktail`, `http_mock_adapter`, `fake_async`. Versões fixadas pelo `pubspec.lock` commitado. (tech-stack-decisions)
- [x] **Etapa 3 — Ajustes nativos.**
  - Android: `android:allowBackup="false"` e `dataExtractionRules` vazias; `flutter_deeplinking_enabled=false`; intent-filter do esquema `runmind` (host `oauth`); `minSdk 28`.
  - iOS: `FlutterDeepLinkingEnabled=false`; `CFBundleURLTypes` com `runmind`; `IPHONEOS_DEPLOYMENT_TARGET 15.0`.
  - Rastreia NFR1.1, NFR2.1, R7a.
- [x] **Etapa 4 — Configuração por sabor.** `env/staging.example.json` e `env/prod.example.json` com as chaves:
  - `RUNMID_API_URL`, `CARA_CRACHA_URL`, `CHAT_AGENT_URL` e `BACKOFFICE_URL` (todas `https://`);
  - `SENTRY_DSN` (pode ficar vazio);
  - `APP_STORE_ID` e `PLAY_PACKAGE`;
  - `FLAVOR`.

  `.gitignore` cobre `env/*.json`, menos os `*.example.json`. (NFR2.4, infrastructure-specification)
- [x] **Etapa 5 — Prontidão dos testes.** Criar `test/helpers/` (dublês de `SecureStore`, `Preferences`, servidor dio com `http_mock_adapter`) e um teste vazio `test/core/runner_ready_test.dart`. Rodar o comando escopado de `unit-test-instructions.md` e confirmar que executa. (Testing Contract: runner antes do primeiro teste)

### Lógica, com teste escrito antes (falha primeiro, passa depois)

Cada etapa abaixo tem dois commits: `test(u1-NN): add failing tests … (RED)` e `feat(u1-NN): … (GREEN)`.

- [x] **Etapa 6 — `BuildConfig`** (`lib/core/config/`): lê as chaves da Etapa 4; falha no arranque nomeando a chave que falta ou que não é `https://`. Testes (5): chaves completas; chave faltando; URL `http://` recusada; `SENTRY_DSN` vazio aceito; sabor desconhecido recusado. (AC1.1.1, R1, NFR2.3)
- [x] **Etapa 7 — `SecureStore` e `Preferences`** (`lib/core/storage/`): leitura e escrita de tokens, fluxo pendente, tema, idioma e versão mínima; falha de leitura tenta de novo uma vez e não apaga nada. Testes (6): gravar e ler tokens; `clear()` apaga os três tokens e o fluxo; fluxo pendente sem token; tema/idioma padrão; versão mínima gravada e apagada; falha de leitura com nova tentativa. (NFR2.1, NFR2.5, R10, R15)
- [x] **Etapa 8 — `Session`** (`lib/core/session/`): estados `unauthenticated`/`authenticated`/`ended(reason)`; perfil do JWT; renovação única com `Future` compartilhado; número de sessão que muda a cada `clear()`; resultado do refresh descartado se a sessão mudou; recusa (401/400) encerra; falha transitória mantém. Testes (9): perfil lido do JWT; JWT ilegível recusado; 10 × 401 simultâneos → 1 refresh; 401 tardio com token já renovado → sem novo refresh; refresh recusado → `ended(expired)`; refresh com 5xx → tokens mantidos; refresh sem rede → tokens mantidos; refresh que termina depois do `clear()` não grava; `signOut` publica `ended(signedOut)`. (AC1.1.3, AC2.1.5, NFR4.1, NFR4.2, NFR2.6, R11–R13a)
- [x] **Etapa 9 — `NetworkCore`** (`lib/core/network/`): clientes dio por serviço; interceptador de token com a geração do token; repetição única depois da renovação; segundo 401 encerra; `REAUTH_REQUIRED` vira `ApiError.reauthRequired`; 426 vira `upgradeRequired` e publica o sinal; temporizador total de 30 s e 120 s; `CancelToken` da sessão; tradução para `ApiError`. Testes (8): token injetado; 401 → renova e repete uma vez; segundo 401 → `unauthorized` e sessão encerrada; `REAUTH_REQUIRED` não repete; 426 publica a versão; tempo total estourado → `timeout`; sem rede → `noConnection`; sessão encerrada cancela as chamadas. (FR1.3, NFR4.3, NFR4.4, AC1.2.1, contrato 6 `ApiError`)
- [x] **Etapa 10 — `ProviderReturns`** (`lib/core/provider_returns/`): `register(google, login)` grava o fluxo; temporizador de 5 min reagendado no arranque; porta única para `flutter_web_auth_2` e `app_links`; validação em ordem; segundo link igual descartado; cancelamento apaga o fluxo. Testes (9): retorno aceito; sem fluxo; expirado; parâmetro faltando; JWT ilegível; username diferente do JWT; arranque a frio com fluxo gravado aceito; link duplicado pelas duas vias processado uma vez; cancelamento apaga o fluxo. (AC2.1.2, R7, R7a, R9, NFR2.5, contrato 5)
- [x] **Etapa 11 — Guarda de rotas e versão mínima** (`lib/core/routing/`): `AppRoutes` com todas as rotas do contrato 6; `redirect` do go_router com as quatro situações; `ProfileGate` provisório (sempre `true`); M1 quando a versão instalada é menor que a guardada. Testes (5): versão abaixo → só `forceUpdate`; sem sessão → só `login`; com sessão e perfil → `chat`; com sessão e sem perfil → `onboarding`; versão alcançada apaga o valor guardado. (R4, R5, R14, R15, contrato 10)
- [x] **Etapa 12 — `ErrorReporter`** (`lib/core/observability/`): Sentry com `environment` = sabor; `beforeSend` e `beforeBreadcrumb` por lista de permissão; rede de segurança para JWT, refresh token e `runmind://`; só `sub` como `user.id`; desligado sem DSN. Testes (4): evento com JWT e refresh token sai sem eles; `DioException` sai sem corpo e sem query; breadcrumb com `runmind://` descartado; `user` só com `id`. (AC1.1.5, NFR2.2, NFR8.1)

### Fatia de ponta a ponta

- [x] **Etapa 13 — Login com Google** (`lib/features/login/`): controller com estados `pronto`/`abrindo`; pede a URL a `GET /api/v1/auth/google`; abre com `flutter_web_auth_2`; [ Cancelar ] na L4; falha ou expiração → `StatusBanner` error na L1. Testes de unidade, antes (4): toque abre um fluxo; segundo toque em `abrindo` não abre outro; cancelamento volta a `pronto` sem mensagem; falha volta a `pronto` com erro. (AC2.1.2, AC2.1.7, R6, R9)
- [x] **Etapa 14 — Chat mínimo** (`lib/features/chat/`): controller com `vazio`/`enviando`/`respondido`/`falhou`; conversa nova por abertura, identificador em memória; `POST /api/v1/chat/message` com 120 s; texto vazio não envia; duplo toque não reenvia; reenvio usa o identificador se a primeira resposta o trouxe. Testes de unidade, antes (5): envio e resposta; texto vazio; 120 s → `falhou` com o texto mantido; duplo toque; segunda mensagem na mesma conversa. Antes da Etapa 14, conferir no código do `chat-agent` o formato de pedido e resposta (assumption da functional-spec) e ajustar o modelo freezed. (AC4.1.1, AC4.1.3, FR4.3)

### Telas, com teste de widget depois

- [x] **Etapa 15 — DesignSystem e casca** (`lib/core/design_system/`, `lib/app/`):
  - tema claro e escuro com os tokens de `design-system-mapping.md`;
  - `StatusBanner` (offline, error, sessionEnded, retrying), `ConfirmDialog`, `LoadingSkeleton`, `EmptyState`, `ErrorState` e `StagingRibbon`;
  - menu lateral C9, `SettingsShell` com as quatro abas, `ComingSoonScreen`;
  - ARB `app_pt.arb` e `app_en.arb`.
  - Referência visual: o design "Runmind Android: fluxo de telas" (`project.md`).
  - Rastreia AC1.2.2, AC1.2.3, AC1.2.4, AC4.1.1, AC10.1.1 e NFR10.1.
- [x] **Etapa 16 — Telas M1, L1/L4 e C2** (`lib/features/force_update/`, `login/`, `chat/`), com `data-testid` como `Key` nos controles (Critical Rules).
- [x] **Etapa 17 — Testes de widget (14):**
  - M1 sem voltar, com [ Abrir a loja ];
  - L1 só com Google, mais L1 com a faixa de sessão encerrada;
  - L4 com [ Cancelar ];
  - C2 enviando, falhou e respondido;
  - menu com os cinco itens;
  - `ComingSoonScreen` volta ao chat;
  - `SettingsShell` com as quatro abas;
  - faixa STAGING só em staging;
  - tema escuro seguindo o sistema;
  - app em EN sem texto em português;
  - fonte em 200% sem cortar ações.
- [x] **Etapa 18 — Testes de integração (2)** em `test/integration/`, com servidor dio simulado:
  - arranque → login Google (retorno simulado) → envio de mensagem → resposta;
  - token vencido no arranque → refresh → chat; refresh recusado → L1 com faixa.

### Scripts, build e documentação

- [x] **Etapa 19 — `scripts/check_coverage.sh <piso>`:** lê `coverage/lcov.info`, ignora `*.g.dart`, `*.freezed.dart` e `lib/core/l10n/generated/`, e falha abaixo do piso, mostrando a porcentagem. (NFR5.1, AC1.1.8)
- [x] **Etapa 20 — `scripts/check_secrets.sh`:** procura `client_secret` com valor, `BEGIN … PRIVATE KEY`, `"type": "service_account"` e `env/*.json` reais rastreados pelo git; ignora `*.example.json` e o próprio script; sai com 1 e lista os arquivos. (NFR2.4)
- [x] **Etapa 21 — `Makefile` e `main.dart`.** Alvos `check` (analyze + test com cobertura + 60%) e `secrets`. `main.dart` com sabor, `ErrorReporter`, `ProviderScope` e o roteador. `make version-gate` segue passando. (FR1.2, cicd-pipeline)
- [ ] **Etapa 22 — Verificação local.** `make codegen`, `flutter analyze` sem erro, o comando de verificação da intent verde e `make version-gate` verde. Medir o tempo da abertura a frio até a primeira tela num Android intermediário (sabor `prod`, release) e anotar em `code-summary.md`. (NFR5.2, NFR9.1)
- [x] **Etapa 23 — Registro.** `code-summary.md` (o que foi construído, como rodar cada sabor, a medição de abertura e os itens externos usados), `traceability.json` e `source-manifest.json` com todos os caminhos criados, alterados e apagados.

## Rastreio história → etapas

| História / critério | Etapas |
|---|---|
| US1.1 (AC1.1.1–AC1.1.8) | 3, 4, 6–9, 12, 19, 21, 22 |
| US1.2 (AC1.2.1–AC1.2.4) | 9, 11, 15–17 |
| US2.1, parte Google e sessão (AC2.1.2, AC2.1.5, AC2.1.7) | 8, 10, 13, 16–18 |
| US4.1, parte mínima (AC4.1.1, AC4.1.3) | 11, 14, 16–18 |
| US10.1, casca (AC10.1.1) | 15, 17 |

## Assumptions

- A Etapa 5 cria `test/helpers/` com dublês em vez de reaproveitar os do código antigo, que sai na Etapa 1.
- A M1 abre a loja pelo `APP_STORE_ID` (iOS) e pelo `PLAY_PACKAGE` (Android) da configuração do sabor; sem um deles, o `BuildConfig` falha no arranque (Etapa 6).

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
