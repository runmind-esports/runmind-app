# Desenho de segurança — U10 u10-eventos

Fontes: `construction/u10-eventos/nfr-requirements/security-requirements.md` (security-requirements), `performance-requirements.md` (performance-requirements) e `tech-stack-decisions.md` (tech-stack-decisions), mais o `reviews/review-01.md` (R-01 e R-02); `construction/u10-eventos/functional-design/functional-spec.md` (functional-spec), endpoint, Fluxo 3 e casos de borda; `construction/u10-eventos/functional-design/frontend-components.md` (frontend-components), `RegistrationLauncher` e `EventsApi`; `inception/contract-design/contract-summary.md` (contract-summary), contrato 6; código conferido em 27/dez/2026: `runmind-app-flutter/android/app/src/main/AndroidManifest.xml`, `lib/features/force_update/store_launcher.dart`, `lib/core/observability/error_reporter.dart`.

A U10 herda da U1 o `ApiClient` só HTTPS (NFR2.3), os tokens no `SecureStore` (NFR2.1) e o filtro do Sentry (NFR8.1). O risco próprio está nas duas URLs que vêm do servidor.

## Normalização e filtro de URL (NFR2.7, NFR2.8, resposta ao R-02)

O `SafeUrl` fica em `lib/core/links/safe_url.dart`, compartilhado com a U8 (quem chegar primeiro cria). Regras, em ordem:

| Passo | Regra | Exemplo |
|---|---|---|
| 1 | `trim()` nas pontas | `"  https://x.com/a "` → aceito como `https://x.com/a` |
| 2 | recusa se sobrar espaço, tabulação ou caractere de controle no meio | `"https://x .com"` → recusado |
| 3 | `Uri.tryParse`; `null` → recusado | `"http://["` → recusado |
| 4 | esquema comparado em minúsculas (o `Uri` do Dart já normaliza) | `"HTTPS://X.com"`, `"Https://x.com"` → aceitos |
| 5 | link de inscrição: só `http` ou `https`; capa: só `https` | `javascript:`, `intent:`, `file:`, `runmind:`, `data:` → recusados |
| 6 | `host` não vazio | `"https:///a"` → recusado |

URL vazia ou nula é recusada no passo 1.

## Abrir a inscrição (NFR2.7, resposta ao R-01)

- **Só `launchUrl`:** o `RegistrationLauncher` chama `launchUrl(uri, mode: LaunchMode.externalApplication)` e não usa `canLaunchUrl`, como o `StoreLauncher` da U1 já faz. `false` ou exceção mostra a faixa "Não foi possível abrir a inscrição", e a tela fica como estava.
- **`<queries>` no Android:** o `AndroidManifest.xml` hoje só declara a consulta `PROCESS_TEXT` (conferido). A U10 acrescenta, no mesmo bloco `<queries>`:

```xml
<intent>
  <action android:name="android.intent.action.VIEW" />
  <category android:name="android.intent.category.BROWSABLE" />
  <data android:scheme="https" />
</intent>
```

  Isso deixa o Android 11+ achar o navegador mesmo que um caminho futuro use `canLaunchUrl`, e serve também aos links da U8. Não declara `http`: um link `http` ainda abre pelo `launchUrl`, e a declaração não é exigida para isso [assumption: conferido na rodada em aparelho].
- **Relato:** falha ao abrir vai ao `ErrorReporter.reportFailure('events.open_registration_failed', ...)` só com o código, nunca com a URL.

## Capa (NFR2.8)

`EventCover` passa a URL pelo `SafeUrl` com regra de mídia (só `https`). Recusada, vazia ou com erro de carga: placeholder com a cor da marca. Sem `cached_network_image`, então nada vai para disco.

## Texto puro (NFR2.9)

Título, descrição, local, distâncias e `discountLabel` vão direto para `Text`. Não há parser de HTML ou Markdown, nem WebView (o `pubspec_forbidden_test.dart` da U8 vale para o app todo).

## Só memória (NFR2.10)

O `EventsController` é `autoDispose`: ao sair da tela, a lista some da memória. Nada usa `Preferences`, `SecureStore` nem arquivo.

## Relatos de erro (NFR8.2, NFR8.1)

| Situação | O que vai ao `ErrorReporter` |
|---|---|
| Falha do `GET /events` | `events.list_failed`, variante do `ApiError`, status |
| Item com `eventDate` ilegível | `events.invalid_item` com o `id` do item (cortado em 64 caracteres) |
| Falha ao abrir inscrição | `events.open_registration_failed` |

Nunca vão `registrationUrl`, `coverImageUrl` nem o texto do evento. O filtro `beforeSend` da U1 continua como rede de segurança.

## Ameaças e controles

| Ameaça | Controle | Requisito |
|---|---|---|
| Esquema perigoso na inscrição | `SafeUrl` (trim, sem espaço interno, só http/https, host) + `launchUrl` externo | NFR2.7 |
| Capa por `http` | `SafeUrl` só `https` | NFR2.8 |
| HTML no texto | só `Text`; sem WebView | NFR2.9 |
| Lista em disco | `autoDispose`, sem cache em disco | NFR2.10 |
| URL no Sentry | `reportFailure` só com código e `id` | NFR8.2, NFR8.1 |
| Token em trânsito | `ApiClient` da U1, só HTTPS; tokens no `SecureStore` | NFR2.3, NFR2.1 |

## Testes de segurança (escritos antes, NFR5.4)

| Teste | O que prova |
|---|---|
| `safe_url_test.dart`: `https, http, HTTPS://, Https://, com espaços nas pontas → aceitos`; `espaço no meio, javascript:, intent:, file:, runmind:, data:, vazio, sem host → recusados` | NFR2.7 |
| `safe_url_test.dart`: `capa http → recusada` | NFR2.8 |
| `registration_launcher_test.dart`: `launchUrl false → faixa`; `exceção → faixa`; `canLaunchUrl nunca chamado` | NFR2.7 |
| `event_card_test.dart` (widget): `<b>x</b> literal`; `capa http e vazia → placeholder` | NFR2.9, NFR2.8 |
| `events_api_test.dart`: `item inválido → relato com id, sem a URL de teste` | NFR8.2 |
| `events_controller_test.dart`: `dispose descarta o estado` | NFR2.10 |
