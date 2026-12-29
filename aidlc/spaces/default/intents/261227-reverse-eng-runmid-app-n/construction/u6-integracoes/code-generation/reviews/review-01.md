## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-28T12:37:42Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | runmind-app-flutter/lib/core/observability/error_reporter.dart > `integrationFailed` | O `core/` importa `IntegrationAction` e `IntegrationErrorClass` de `features/integrations/domain`. A direção de dependência fica invertida (core para feature), e o `code-summary.md` registra isso como desvio 8. Os dois tipos são só enums de tag. | Mover os dois enums para `core/` (ou fazer `integrationFailed` receber `String`) quando a próxima unidade tocar o `ErrorReporter`. Não bloqueia. | New |
| R-02 | Minor | runmind-app-flutter/lib/features/integrations/presentation/connect_return_handler.dart > `_handle` | O código já foi trocado no servidor quando `_orphans == null` é checado depois do `exchange`. Se a sessão acabar durante a troca, o resultado é descartado sem relatório nem releitura. O cancelamento em `_onSessionEnded` só cobre fluxos ainda pendentes. A janela é de até 30 s. | Verificar o estado da sessão antes de chamar o `exchange`. Registrar um `statusMismatch` ou `cancelled` quando o resultado for descartado. | New |
| R-03 | Minor | runmind-app-flutter/test (desvios 5 e 6 do `code-summary.md`) | O prazo de 30 s da troca e do `DELETE` não tem teste com `fake_async`; só o mapeamento do `timeout` é conferido. Os testes de integração da Etapa 17 foram escritos fora da ordem do contrato. | Aceitável. Se a pessoa quiser, adicionar um teste de timeout no `ApiClient` para `DELETE`. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Comando de teste de `unit-test-instructions.md` (`flutter test` nas pastas da U6, `login`, `app` e integração) | PASS: 249 testes, "All tests passed!" | Confere com o `code-summary.md`. |
| `flutter analyze` | PASS: "No issues found!" | Sem avisos. |
| Revisão do código (não rodei `make secrets`) | `integrationFailed` só leva provedor, ação e classe. Nenhum `print`/`log` em `features/integrations`. | Sem token, `code`, `state` ou verifier em log. |

### Summary

Os controles de segurança do connect estão corretos. O `state` é comparado em tempo constante, o retorno exige host e caminho exatos, e o fluxo expira em 5 min e é consumido de forma síncrona. O verifier PKCE fica guardado com o fluxo. Há um fluxo por provedor, e os fluxos `connect` são cancelados quando a sessão termina. A migração da chave antiga só grava na chave do provedor se ela estiver vazia e ainda válida, e sempre apaga a antiga. O `DELETE /api/v1/{strava\|garmin}/disconnect` bate com o `functional-spec.md` (2xx = desconectado). Restam só achados Minor.
