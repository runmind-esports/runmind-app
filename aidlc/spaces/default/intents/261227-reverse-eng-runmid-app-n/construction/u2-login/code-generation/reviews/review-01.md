## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-28T12:00:51Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u2-login/code-generation/unit-test-instructions.md > Testes de integração | A verificação dos App Links (`autoVerify` nos manifestos `src/prod` e `src/staging`) depende do `assetlinks.json` da U5 no host e só pode ser conferida em aparelho (`adb shell pm get-app-links`). Nenhum teste automatizado cobre isso. Os manifestos (hosts `runmind.com.br` e `staging.runmind.com.br`, caminhos exatos `/auth/strava/callback` e `/auth/garmin/callback`) estão corretos no código, e o `runmind://oauth` do manifesto principal não foi tocado. | Manter o roteiro em aparelho (Android, e Universal Links no iOS com os entitlements já existentes) como item obrigatório da rodada única antes do envio às lojas. | New |
| R-02 | Minor | runmind-app-flutter/lib/core/provider_returns/provider_returns.dart > `_handleHttps` | Um `state` divergente devolve `stateMismatch` mas mantém o fluxo pendente até os 5 minutos. É seguro, porque o link forjado é recusado e o fluxo legítimo segue vivo. Em compensação, o runner que cair numa página de retorno antiga espera o tempo todo sem aviso. | Opcional: decidir se `stateMismatch` repetido deve encerrar o fluxo como falha. Não bloqueia. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| `flutter test test/features/login test/core/config test/core/network test/core/observability test/core/provider_returns test/integration/u2_login_test.dart test/integration/u1_login_chat_test.dart test/integration/u1_session_refresh_test.dart test/app/app_shell_test.dart` (comando de `unit-test-instructions.md`) | PASS: 181 testes, "All tests passed!" (há só um aviso de `tap()` fora do alvo em `app_shell_test`, sem falha) | A suíte da U2 e os testes da U1, U10 e U12 sobre os arquivos compartilhados (`api_client`, `error_reporter`) continuam verdes. |
| `flutter analyze` | PASS: No issues found | Sem regressão estática. |

### Summary

A segurança OAuth confere no código. O `state` tem 32 bytes aleatórios e é comparado em tempo constante. O PKCE usa S256 e o verifier só vai no `/auth/garmin`. A recusa de host errado e de caminho inexato fica em `ProviderReturns._handleHttps`, e o código só é aceito com fluxo pendente do mesmo provedor e com menos de 5 minutos. O nonce do Apple vai com hash SHA-256 para a Apple e cru para o `/auth/apple`. O `RecentAppleAuthorizationCode` fica só em memória, expira em 5 minutos e é entregue uma única vez. O `ErrorReporter` aceita só as tags `failure.*` listadas e limpa URLs de callback, pares `code=`/`state=`/`nonce=` e e-mails. O `authenticated: false` não manda `Authorization`, trata 401 como `ApiError.invalid` sem refresh e deixa o padrão `true` para os outros usos. A camada `data/domain/presentation` tem interface de repository e usecases.
