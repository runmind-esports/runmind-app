## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-28T02:44:23Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u10-eventos/code-generation/code-summary.md > Desvios 3 e 4 (rótulo do botão de nova tentativa) | A faixa "atualização falhou" mostra "Tentar de novo" (rótulo fixo do `StatusBanner`), e não "Tentar novamente" como a chave `eventsRetry` define para a tela. O app fica com dois rótulos diferentes para a mesma ação na mesma tela (erro de primeira carga vs faixa). | Alinhar o rótulo (parâmetro opcional de rótulo no `StatusBanner`) ou aceitar a diferença e confirmá-la com o design E1/E4. | New |
| R-02 | Minor | runmind-app-flutter/lib/features/events/domain/usecases/open_registration.dart (import de `core/observability/error_reporter.dart`) | O usecase de domínio chama o `ErrorReporter` estático, que depende do Sentry. A direção continua para dentro (domain → core), mas o domínio fica acoplado a um SDK e o teste precisa ligar o Sentry (`sentry_capture.dart`). | Opcional: injetar um relator por interface no usecase, ou registrar a decisão de que `ErrorReporter` é um utilitário de `core` aceito pelo domínio. | New |
| R-03 | Minor | runmind-app-flutter/lib/features/events/data/events_repository_impl.dart > `_reportInvalid` e `error_reporter.dart` `failure.id` | Com o filtro mantido (decisão do usuário), todo UUID de evento sai `[removido]` no relato `events.invalid_item`: o relato não identifica qual evento veio quebrado. A tag `failure.id` só serve para ids curtos. | Registrar como limitação conhecida ou, depois, tratar a lista de permissões para UUID em outra decisão; nenhuma mudança agora. | New |
| R-04 | Minor | runmind-app-flutter/test/features/events/events_fixtures.dart (`eventDate = '2027-03-14T07:00:00Z'`) | O código usa `.toLocal()` e a spec pede data "no fuso do aparelho", mas a fixture (07:00Z) cai no mesmo dia em UTC-3; nenhum teste cobre o evento perto da meia-noite UTC que muda de dia no fuso do aparelho. | Adicionar um teste de widget com `eventDate` como `2027-03-14T01:00:00Z` e fuso do teste negativo, ou registrar a lacuna para a rodada em aparelho da U14. | New |
| R-05 | Minor | runmind-app-flutter/test/features/events/data/registration_launcher_test.dart (teste "nunca chama canLaunch") | O teste lê o texto-fonte do arquivo e exige que não contenha `canLaunch`: é frágil (passa com o nome em outro arquivo ou com comentário que cite o termo) e não prova comportamento. O desvio 5 já o declara. | Aceitável como está; se possível, trocar por um teste de comportamento quando o pacote de plataforma do `url_launcher` puder ser dublado. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| `cd ../runmind-app-flutter && flutter test test/core/links test/core/network test/core/observability test/features/events test/integration/u10_events_test.dart test/app/app_shell_test.dart` (comando de `unit-test-instructions.md`) | `+96: All tests passed!` | Confere com o `code-summary.md` (96/96); inclui os testes da U1 nos arquivos alterados (`api_client_test`, `error_reporter_test`, `app_shell_test`). |
| `flutter analyze` (no `runmind-app-flutter`) | `No issues found!` | Limpo, com `very_good_analysis` estrito. |
| Revisão do diff de `api_client.dart`, `call_deadline.dart`, `api_error.dart` | `cancel` é opcional e posicional-nomeado; sem ele o comportamento anterior se mantém (`caller` nulo, `follow` retorna). Cancelamento do chamador vira `noConnection` e nunca `unauthorized`; um token do chamador já cancelado não envia o pedido e o repeat após 401 repassa o token. Cancelamento de sessão e prazo seguem o mesmo mapeamento de antes. | Sem regressão nos outros usos. |
| Revisão de `safe_url.dart` | `link` aceita só `http`/`https`, `media` só `https`; recusa espaço/controle, esquema ilegível (`javascript:`, `data:`, `file:`) e host vazio; esquema comparado em minúsculas. | Atende ao filtro de segurança. |
| Revisão de `error_reporter.dart` (`reportFailure`) | Só `failure.code/variant/status/id` na lista de permissões; `scrub` aplicado depois de `_urlsWithoutQuery`; sem DSN não faz nada; erro engolido. As chamadas só passam código, variante, status e id (sem URL nem texto). | Sem vazamento observável; o filtro não foi afrouxado. |
| Revisão do `AndroidManifest.xml` | `<intent>` `VIEW` + `BROWSABLE` + `https` dentro do `<queries>` existente. Alteração mínima. | Adequado ao Android 11+. |
| Contrato `GET /api/v1/events` | `EventsApi` lê `{events: [...]}`, `null` vira lista vazia, corpo fora do formato vira `invalid_response`; DTO ignora `active/createdBy/createdAt`; item com data ilegível é pulado e reportado sem URL; ordem do servidor preservada. | Aderente à functional-spec; a data mostrada é só o dia, como pede a spec ("data, no fuso e no idioma do aparelho"). |
| Camadas | `domain` (entidade, interfaces, usecases) não importa `data` nem `presentation`; `events_providers.dart` compõe as implementações; o controller lê usecases, não o repository. | Direção de dependência correta (ver Minor sobre o `ErrorReporter` no domínio). |

### Summary

A unidade segue data/domain/presentation com interface de repository e usecases, o contrato da lista está coberto e o `ApiClient` ganhou cancelamento do chamador sem mudar os outros usos; 96 testes e o `flutter analyze` passam. Só restam pontos menores (rótulo de nova tentativa, acoplamento do usecase ao `ErrorReporter`, cobertura de fuso e o teste de leitura de fonte), nenhum bloqueante.
