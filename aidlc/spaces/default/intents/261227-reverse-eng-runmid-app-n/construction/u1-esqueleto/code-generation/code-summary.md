# Resumo do código — U1 u1-esqueleto

Repositório: `/Users/douglas.mesquita/Documents/runmid/runmind-app-flutter`, branch `main`. São 31 commits locais, de `b008188` a `fb399b7`, todos **sem push**: o push depende do mantenedor.

## O que foi construído

- **Base nova do app Flutter**, que substitui o código antigo (o histórico continua no git):
  - `BuildConfig` por sabor, que exige `https://` e falha nomeando a chave que falta;
  - `SecureStore` e `Preferences`;
  - `Session`, com renovação única compartilhada e número de sessão;
  - `NetworkCore`, com clientes dio por serviço, nova tentativa após a renovação, `REAUTH_REQUIRED`, 426, prazos de 30 s e 120 s e `ApiError`;
  - `ProviderReturns`, com porta única para `flutter_web_auth_2` e `app_links`, validação em ordem e deduplicação;
  - guarda de rotas e versão mínima (M1);
  - `ErrorReporter` com Sentry, filtrado por lista de permissão.
- **Fatia de ponta a ponta:** login com Google (L1/L4) → chat mínimo (C2) → resposta do coach.
- **Telas e casca:**
  - design system com tokens claro e escuro e componentes compartilhados;
  - menu C9, `SettingsShell` com quatro abas e `ComingSoonScreen`;
  - ARB em PT-BR e EN;
  - `Key` nos controles interativos.
- **Scripts e build:**
  - `scripts/check_coverage.sh <piso>` e `scripts/check_secrets.sh`;
  - alvos `check` e `secrets` no `Makefile`;
  - `make version-gate` mantido.

## Arquivos

- **Apagados:**
  - `lib/` e `test/` antigos, incluindo `test/version_gate_test.sh`;
  - `codemagic.yaml`;
  - `env/example.json`, que tinha as chaves antigas do RevenueCat e faria o `check_secrets.sh` falhar.
- **Alterados:**
  - `.gitignore`, `Makefile`, `pubspec.yaml`, `pubspec.lock`;
  - `android/app/build.gradle.kts`, `android/app/src/main/AndroidManifest.xml`;
  - `ios/Podfile`, `ios/Runner.xcodeproj/project.pbxproj`, `ios/Runner/Info.plist`.
- **Criados:**
  - `lib/app/`, `lib/core/{config,design_system,l10n,network,observability,provider_returns,routing,session,storage}/`, `lib/core/providers.dart`;
  - `lib/features/{chat,force_update,login}/`, `lib/main.dart`;
  - `test/{app,core,features,helpers,integration}/`;
  - `env/staging.example.json`, `env/prod.example.json`;
  - `android/app/src/main/res/xml/data_extraction_rules.xml`.
- **Gerados, fora do git:** `*.freezed.dart`, `*.g.dart`, `lib/core/l10n/generated/`.
- **Sem commit, para o mantenedor decidir.** São migrações que o próprio `flutter build ios` aplicou:
  - `ios/Runner/Info.plist` (UIScene; o esquema `runmind` e `FlutterDeepLinkingEnabled=false` continuam);
  - `ios/Runner/AppDelegate.swift`;
  - `ios/Runner.xcodeproj/project.pbxproj` (Swift Package Manager);
  - `ios/Podfile.lock`, `ios/Flutter/AppFrameworkInfo.plist`, `xcschemes/prod.xcscheme`;
  - as pastas `swiftpm/`.

`.planning/` (com a alteração já existente em `.planning/config.json`), `README.md` e `CLAUDE.md` ficaram intocados.

## Como rodar

- Antes, copiar `env/staging.example.json` para `env/staging.json` (ou fazer o mesmo com `prod`) e preencher as URLs `https://`, o `SENTRY_DSN` (opcional), `APP_STORE_ID`, `PLAY_PACKAGE` e `FLAVOR`.
- Staging: `flutter run --flavor staging --dart-define-from-file=env/staging.json`
- Prod: `flutter run --flavor prod --dart-define-from-file=env/prod.json`
- Verificação local antes da tag: `make codegen && make check && make version-gate && make secrets`

## Testes

- São 72 testes, e todos passam com o comando escopado de `unit-test-instructions.md`:
  - 47 de lógica em `test/core`;
  - 9 de controller (4 de login e 5 de chat);
  - 14 de widget;
  - 2 de integração com servidor dio simulado.
- Os testes de lógica vieram primeiro, em pares de commit RED → GREEN. Todos os RED falharam por compilação, porque o código ainda não existia.
- A cobertura foi de **83,73%** (1096 de 1309 linhas, sem código gerado), contra o piso do time de 60%. Build and Test confere o piso na suíte completa.
- `lib/main.dart` não é carregado por nenhum teste e por isso fica fora do lcov.
- Testes escritos e não executados: nenhum.
- Outros resultados:
  - `flutter analyze`: sem issues;
  - `make version-gate`: OK (1000 > 6);
  - `make secrets`, `make crashlytics-gate` e `make codegen`: OK;
  - `flutter build apk --debug --flavor prod` e `flutter build ios --debug --no-codesign --flavor prod`: os dois compilaram.

## Medição da abertura a frio (NFR5.2, NFR9.1)

**Não medida.** `flutter devices` e `flutter emulators` não acham nenhum Android nem emulador nesta máquina. Não há número registrado. A medição fica para a rodada em aparelho de verdade (`team.md`, Testing Posture), e a Etapa 22 do plano fica sem marcar por isso. As demais verificações da Etapa 22 rodaram e passaram.

## Decisões e desvios do plano

- **`custom_lint` fora do pubspec.** O resolvedor recusa a combinação com `riverpod_lint` 3.1+ (exigem versões diferentes do `analyzer_plugin`). O `riverpod_lint` continua ativo.
- **Material deprecado no Flutter 3.50.** O Flutter 3.50 marca `package:flutter/material.dart` e os delegates Material/Cupertino como deprecados em favor do `material_ui`. Esse pacote não está no plano e é incompatível com `go_router`, `flutter_localizations` e `sentry_flutter`. Cada import tem um `// ignore: deprecated_member_use` com o motivo escrito; o `analysis_options.yaml` não mudou.
- **Esquema `runmind` fixo nos dois sabores.** Saíram o `runmind.staging` e o `$(RUNMIND_URL_SCHEME)`, porque o backend só emite `runmind://oauth/callback`.
- **Sem a `CallbackActivity` do `flutter_web_auth_2` no Android.** O `app_links` entrega o retorno, inclusive no arranque a frio. O "cancelado" do plugin espera 3 s por um link antes de contar como cancelamento (R9).
- **Fontes e logos.** Manrope/Poppins não entraram: não há arquivos de fonte no repositório e o `google_fonts` não está no plano. O tema usa a fonte do sistema; o logo e o "G" do Google são desenhados em código.
- **Cancelamento por fim de sessão.** Uma chamada cancelada porque a sessão terminou volta como `ApiError.unauthorized`. Nenhuma variante nova foi criada fora do contrato 6.
- **Refresh.** Qualquer 4xx do refresh, e não só 401 e 400, conta como recusa e encerra a sessão.
- **Testes do `ErrorReporter`.** Chamam os filtros `beforeSend`/`beforeBreadcrumb` direto, sem o transporte em memória do Sentry.
- **Alvo `codegen` do Makefile.** Agora usa `flutter gen-l10n` e `flutter pub run build_runner`. O `dart` do Homebrew (3.9.4) recusa o SDK `^3.10.4`.
- **`json_annotation` em `^4.12.0`.** O json_serializable avisava com `^4.9.0`.
- **Estruturas de apoio.** Há alguns tipos internos que o plano não nomeia: `ChatMessage`, `ChatState`, `LoginState`, `UpgradeSignal`, `RouteGuardState`, `ReturnRejection` e a variante `ReturnFailed`. São estado de tela e mecanismo; nenhum dado de domínio ou campo de backend novo foi criado.
- **Ordem de commits.** O arranque (`main`/`startup`, Etapa 21) teve um commit antes dos testes das Etapas 17 e 18, que dependiam dele.

## Itens externos usados

- O formato do `chat-agent` (`{message, conversationId?}` → `{response, timestamp, conversationId, title?}`) foi conferido no código do `runmid-chat-agent` e confere com a functional-spec.

## Em aberto

- O `apiClient.ts` da web diz que `/api/auth/refresh` dá 404 em produção. Se isso valer para a URL do `cara-cracha` usada pelo app, todo token vencido manda o corredor de volta para a L1. Vale confirmar antes da U2.
