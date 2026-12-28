<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-12-27T18:12:00Z — Etapa 3, Android: sem a `CallbackActivity` do `flutter_web_auth_2`. Só a `MainActivity` declara `runmind://oauth`, e o `app_links` entrega o link ao ProviderReturns, inclusive no arranque a frio (R7a). No Android o `flutter_web_auth_2` termina como cancelado quando o app volta ao primeiro plano; o ProviderReturns espera 3 s por um link antes de contar como cancelamento (R9).
- 2026-12-27T18:20:00Z — Etapa 14 (conferido antes de escrever código): no `runmid-chat-agent` (`internal/adapters/incoming/http/dto/chat_dto.go`), o pedido é `{message, conversationId?}` e a resposta é `{response, timestamp, conversationId, title?}`. Sem `conversationId`, o handler cria a conversa e devolve o identificador; a assumption da functional-spec se confirma. `GET /api/v1/auth/google` do `runmid-api` devolve `{url}`; o refresh do `cara-cracha` recebe `{refreshToken}` e devolve `{accessToken, refreshToken}`; o JWT traz `sub`, `username`, `email` e `exp`.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->
- 2026-12-27T18:10:00Z — Etapa 2: `custom_lint` ficou fora do `pubspec.yaml`. O resolvedor recusa a combinação: `riverpod_lint` 3.1+ usa `analysis_server_plugin`/`analyzer_plugin ^0.14` e todo `custom_lint` 0.7.4+ exige `analyzer_plugin ^0.13` (ou `freezed_annotation ^2`). O `riverpod_lint` não depende mais do `custom_lint`, então a checagem do Riverpod continua.
- 2026-12-27T18:12:00Z — Etapa 3: o filtro `runmind.staging://` do Android e o `$(RUNMIND_URL_SCHEME)` do iOS (que dava `runmind.staging` no sabor staging) foram trocados pelo esquema fixo `runmind` nos dois sabores, porque o `runmid-api` só emite `runmind://oauth/callback` (contrato 5). O `RUNMIND_URL_SCHEME` do `staging.xcconfig` e o marcador `Info-staging.plist` ficaram sem uso e não foram mexidos.
- 2026-12-27T19:40:00Z — Etapa 15: o Flutter 3.50 marca `package:flutter/material.dart` (e os delegates Material/Cupertino do `flutter_localizations`) como deprecados em favor do pacote `material_ui`, que não está no plano e cujas classes são cópias separadas, incompatíveis com o `go_router`, o `sentry_flutter` e o `flutter_localizations` atuais. Cada import ganhou um `// ignore: deprecated_member_use` documentado na linha; o `analysis_options.yaml` não mudou.
- 2026-12-27T19:40:00Z — Etapa 15: as fontes Manrope/Poppins não entraram. Não há arquivos de fonte no repositório e o `google_fonts` (download em tempo de execução) não está no plano; o tema usa a fonte do sistema e o `RunMindTheme` registra onde entram as famílias. Logo e "G" do Google são desenhados em código até os assets chegarem.
- 2026-12-27T19:45:00Z — Etapa 12: os testes do filtro chamam `ErrorReporter.beforeSend`/`beforeBreadcrumb` direto, sem o transporte em memória do Sentry citado nas instruções de teste; a unidade testada é o filtro de lista de permissão.
- 2026-12-27T19:50:00Z — Etapa 21: o alvo `codegen` do `Makefile` passou a rodar `flutter gen-l10n` e `flutter pub run build_runner …`; o `dart` no PATH desta máquina é o do Homebrew (3.9.4) e recusava o SDK `^3.10.4`.
- 2026-12-27T20:00:00Z — Etapa 22: `flutter build ios` aplicou migrações próprias do Flutter (UIScene no `Info.plist`, `AppDelegate.swift` com `FlutterImplicitEngineDelegate`, Swift Package Manager no `project.pbxproj`, `Podfile.lock`, `AppFrameworkInfo.plist`, `prod.xcscheme`, pastas `swiftpm/`). Ficaram no working tree sem commit, para o mantenedor decidir. O `Info.plist` migrado mantém `runmind` e `FlutterDeepLinkingEnabled=false`.
- 2026-12-27T18:14:00Z — Etapa 4: `env/example.json` (chaves antigas, inclusive RevenueCat) foi removido do git; os modelos novos são `env/staging.example.json` e `env/prod.example.json`. Mantê-lo faria o `check_secrets.sh` acusar um `env/*.json` rastreado.

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-12-27T19:00:00Z — Etapa 9: uma chamada cancelada porque a sessão terminou volta como `ApiError.unauthorized`, em vez de uma variante nova (`cancelled`) que o contrato 6 não lista.
- 2026-12-27T19:00:00Z — Etapa 8: além de 401/400, qualquer outro 4xx do refresh conta como recusa (encerra a sessão); só sem rede, tempo limite e 5xx são transitórios. A alternativa (4xx desconhecido como transitório) deixaria o corredor preso com token vencido.
- 2026-12-27T19:20:00Z — Etapa 12: a rede de segurança troca por `[removido]` sequências de mais de 32 caracteres só do alfabeto de token (`[A-Za-z0-9_\-+=]`), para manter caminhos de URL legíveis nos breadcrumbs HTTP.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-12-27T19:00:00Z — O `apiClient.ts` da web diz que, em produção, `/api/auth/refresh` devolve 404 (falha de roteamento). Se valer para a URL do `cara-cracha` usada pelo app, todo token vencido encerra a sessão (L1 com a faixa). Confirmar a URL e o caminho do refresh de produção antes da U2.
- 2026-12-27T20:00:00Z — Etapa 22: a abertura a frio não foi medida. Não há aparelho Android nem emulador nesta máquina (`flutter devices`/`flutter emulators` sem nenhum). Falta medir no sabor `prod`, release, num Android intermediário.
