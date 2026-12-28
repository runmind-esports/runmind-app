# Desenho de segurança — U9 u9-plano-triagem

Fontes: `construction/u9-plano-triagem/nfr-requirements/security-requirements.md` (security-requirements), `performance-requirements.md` (performance-requirements) e `tech-stack-decisions.md` (tech-stack-decisions), mais o `reviews/review-01.md` (R-01 a R-03); `construction/u9-plano-triagem/functional-design/functional-spec.md` (functional-spec), Fluxos 2, 3, 5 e 6; `construction/u9-plano-triagem/functional-design/frontend-components.md` (frontend-components); `inception/domain-design/decisions.md`, ADR-006; `inception/contract-design/contract-summary.md` (contract-summary), contrato 6; código conferido em 27/dez/2026: `runmind-app-flutter/lib/core/network/api_client.dart`, `lib/core/observability/error_reporter.dart`, `lib/core/storage/preferences.dart` e `secure_store.dart`.

A regra principal é a do ADR-006: o texto do relato de dor existe só na memória do app até o 201 e vai só para o servidor. A U9 herda da U1 o `ApiClient`, o filtro do Sentry e o `clear()` da sessão (NFR2.2, NFR2.6, NFR8.1).

## Caminho do texto do relato

```
TextField (G8)  -- só memória -->  TriageController.text
   restorationId: nenhum                 |
   enableIMEPersonalizedLearning: false  v
                               TriageApi.report(text)
                                 ApiClient.post(..., sensitive: true)
                                   -> HTTPS -> runmid-api
                               201 -> controller limpa o texto; autoDispose ao sair
                               Err -> ErrorReporter.reportFailure('triage.report_failed', erro)
                                      (só código, variante e status)
```

<!-- Text fallback: o texto vai do campo para o TriageController, só em memória; o TriageApi envia pelo ApiClient marcado como sensível, por HTTPS; no 201 o texto é limpo; na falha o ErrorReporter recebe só código, variante e status. -->

## Como o `ApiClient` marca a chamada sensível (NFR3.2, resposta ao R-01)

Hoje o `ApiClient` não tem marcador: tem `get` e `post` e grava em `RequestOptions.extra` só o token levado (`TokenInterceptor.tokenExtraKey`). A U9 acrescenta:

| Peça | Mudança | Efeito |
|---|---|---|
| `ApiClient.post(..., sensitive: bool = false)` (e os outros métodos) | põe `extra['runmind.sensitive'] = true` nas `Options` | marca o pedido, inclusive na repetição depois do 401 |
| `ApiClient._send` | num `DioException` de pedido sensível, troca `requestOptions.data` por `null` antes de criar o `ApiError` | o corpo não fica preso em nenhum objeto de erro |
| `ApiError.invalid` de pedido sensível | `message` vazio (não copia o `error` do corpo da resposta) | nada da resposta sai do `TriageApi` |
| Log de depuração (`staging` + debug, da U1) | se existir, pula corpo de pedido e de resposta quando `extra['runmind.sensitive']` | o texto não vai ao console |

Hoje não há `LogInterceptor` no app (conferido); a regra fica para quando ele entrar. A marca não muda o caminho do token nem da renovação.

## Só memória, nunca disco (NFR3.1)

- **Estado:** o texto vive só no `TextEditingController` de G8 e no `TriageController` (`autoDispose`). Nenhum dos dois toca `Preferences`, `SecureStore`, arquivo ou cache.
- **Restauração do sistema:** o app não usa `restorationScopeId` (conferido) e o campo não tem `restorationId`, então o Android não guarda o texto no estado salvo da activity.
- **Teclado:** `TextField(enableIMEPersonalizedLearning: false)`, para o teclado do Android não aprender as palavras do relato. No iOS o campo segue o padrão do sistema [assumption: o iOS não oferece desligar o aprendizado do teclado por campo].
- **Miniatura do multitarefa:** enquanto G8 está aberta, um `PrivacyCurtain` cobre a tela quando o app vai a `AppLifecycleState.inactive`, para a captura do seletor de apps (gravada em disco pelo iOS e pelo Android) não mostrar o texto.
- **201:** `controller.clear()` e o `TriageController` passa a `sent`, sem o texto; ao sair da tela, `autoDispose` descarta tudo.
- **`toString()`:** `TriageRequest` sobrescreve `toString()` sem o `sinal`.

## Relatos de erro (NFR8.2, NFR8.1, NFR2.2)

- **API nova no `ErrorReporter` (U1):** `reportFailure(String code, ApiError error)`. O `code` só aceita `[a-z0-9_.]` (asserção e teste); o evento leva `code`, a variante do `ApiError` e o status de `server(status)`. Não há parâmetro de texto livre, então não há como passar o relato. U7 e U8 usam a mesma API.
- **Sem `captureMessage` com texto:** nenhuma unidade chama `Sentry.captureMessage` direto; só o `ErrorReporter`.
- **Filtro real da U1 continua:** `beforeSend` troca a mensagem da exceção pelo tipo; `beforeBreadcrumb` deixa só navegação (`from`/`to`) e HTTP (URL sem query, método, status) e descarta o resto.

## A marca da pausa (NFR3.3)

| Campo guardado | Valor |
|---|---|
| chave | `runmind_triage_pause` (entra em `Preferences.keys`) |
| valor | JSON `{"sub": "...", "semana": 12, "data": "2027-01-14"}` |
| nada mais | sem texto, id do caso ou status |

| Evento | Ação |
|---|---|
| 201 com `restrito` | grava; se já existe da mesma semana, fica a data mais antiga |
| semana exibida ≠ `semana` guardada | apaga |
| semana relida com `ajustadoMotivo` em dia ≥ `data` | apaga |
| `sub` atual ≠ `sub` guardado | ignora e apaga |
| sair da conta, sessão expirada, conta excluída | o `PauseMarker` escuta `session.changes` e, em `ended`, chama `Preferences.clearTriagePause()`; a troca de `sub` acima cobre o caso de o app fechar antes disso |

## Validação das entradas (NFR2.7)

| Entrada | Regra | Onde |
|---|---|---|
| `sinal` | aparado, 1 a 2.000 caracteres; `TextField(maxLength: 2000)`; vazio desliga "Enviar" | `TriageValidator` |
| Tempo do reteste | 6:00 a 40:00 (360 a 2.400 s), inteiros | `RetestValidator` |
| `skip` | `semana ≥ 1`, `diaIndex` 0 a 6, só com `canSkip` | `PlanController.skip` |

## Aviso clínico fixo (NFR2.8)

O texto "A Runmind não presta atendimento clínico; isso não substitui avaliação médica." é um widget `ClinicalNotice` sem parâmetro de esconder, montado sempre em G8, G10 e no resultado não grave. O texto vem da chave `triageClinicalNotice` em `app_pt.arb` e `app_en.arb`.

## Herança da U1 (resposta ao R-03)

NFR2.2 (nada de token ou auth em log), NFR2.6 (`clear()` no fim da sessão) e NFR8.1 (filtro do Sentry) valem como na U1. HTTPS e tempo limite vêm do `ApiClient` da U1; a U9 não cria cliente próprio.

## Ameaças e controles

| Ameaça | Controle | Requisito |
|---|---|---|
| Relato em disco | só memória, sem `restorationId`, sem aprendizado do teclado, `PrivacyCurtain` | NFR3.1 |
| Relato em log ou Sentry | `sensitive: true`, corpo limpo no erro, `reportFailure` sem texto livre, filtro da U1 | NFR3.2, NFR8.2, NFR8.1 |
| Pausa guarda demais ou vaza para outra conta | só `{sub, semana, data}`, apagada nos 5 eventos | NFR3.3, NFR2.6 |
| Entrada fora do limite | validadores | NFR2.7 |
| App parece atendimento clínico | `ClinicalNotice` fixo | NFR2.8 |
| Token em log | herdado da U1 | NFR2.2 |

## Testes de segurança (escritos antes, NFR5.4)

Texto marcador usado em todos: `"dor-joelho-marcador-7731"`.

| Teste | O que prova |
|---|---|
| `triage_controller_test.dart`: `201 limpa`, `falha mantém`, dublês de `Preferences`/`SecureStore`/`ErrorReporter` sem o marcador | NFR3.1 |
| `api_client_sensitive_test.dart`: `pedido sensível com timeout, 500 e 422 → requestOptions.data null e ApiError sem o marcador`; `repetição após 401 mantém a marca` | NFR3.2 |
| `error_reporter_filter_test.dart` (**filtro real**, resposta ao R-02): passa por `ErrorReporter.beforeBreadcrumb` um breadcrumb `http` com o marcador na query e em `data['body']`, um `console` com o marcador na mensagem e um `navigation` com o marcador em `data['arguments']`; passa por `ErrorReporter.beforeSend` um evento com `DioException` cujo `requestOptions.data` tem o marcador. Nenhuma saída contém o marcador | NFR3.2, NFR8.1 |
| `error_reporter_test.dart`: `reportFailure recusa code com espaço`; `evento leva só code, variante e status` | NFR8.2 |
| `triage_screen_test.dart` (widget): `TextField sem restorationId e com enableIMEPersonalizedLearning false`; `inactive mostra PrivacyCurtain` | NFR3.1 |
| `pause_marker_test.dart`: `grava só sub, semana e data`, `troca de semana`, `readaptação`, `signOut`, `troca de sub` | NFR3.3 |
| `triage_validator_test.dart` e `retest_validator_test.dart`: `0, 1, 2.000, 2.001`; `5:59, 6:00, 40:00, 40:01`; `diaIndex 7` | NFR2.7 |
| `clinical_notice_test.dart` (widget): aviso em G8 e G10, em PT e EN | NFR2.8 |
