# Componentes lógicos — U10 u10-eventos

Fontes: `construction/u10-eventos/nfr-requirements/tech-stack-decisions.md` (tech-stack-decisions), `security-requirements.md` (security-requirements) e `performance-requirements.md` (performance-requirements); `construction/u10-eventos/functional-design/functional-spec.md` (functional-spec) e `frontend-components.md` (frontend-components); `inception/contract-design/contract-summary.md` (contract-summary), contrato 6; `performance-design.md` e `security-design.md` desta etapa.

A U10 é uma unidade `ui`: não tem servidor nem infraestrutura própria e não acrescenta dependência. Os componentes ficam em `lib/features/events/`, menos as mudanças marcadas.

| Componente | Responsabilidade NFR | Depende de | Se falhar | Alcance |
|---|---|---|---|---|
| `EventsApi` | `GET /api/v1/events`, decodificação item por item | `ApiClient` (runmid-api) | `ApiError`; item ruim ignorado | a chamada |
| `EventsController` (`Notifier`, `autoDispose`) | estados, 1 busca por vez, `CancelToken` no `onDispose`, `ref.mounted` | `EventsApi`, `ErrorReporter` | Erro ou faixa | tela de Eventos |
| `EventCard` / `EventCover` | texto puro, capa `https` com `cacheWidth` e placeholder | `SafeUrl` | placeholder | um card |
| `RegistrationLauncher` | só `launchUrl` externo, faixa na falha | `SafeUrl`, `url_launcher` | faixa "Não foi possível abrir a inscrição" | um toque |
| `SafeUrl` (`lib/core/links/`, compartilhado com a U8) | trim, sem espaço interno, esquema em minúsculas, host | — (função pura) | URL recusada | links e mídia |
| `ApiClient` (U1, **mudança**) | parâmetro `CancelToken? cancel` junto do token da sessão | dio, `runWithDeadline` | igual à U1 | todo o app |
| `AndroidManifest.xml` (**mudança**) | `<queries>` com `VIEW` + `https` | — | sem ela, só `canLaunchUrl` falharia; a U10 não o usa | Android 11+ |

## Isolamento

- **Um item não derruba a lista:** a decodificação é por item.
- **Sem tela de outra unidade:** a rota `events` é da tabela da U1; a U10 não importa outras telas.
- **URLs nunca chegam ao `ErrorReporter`:** ele recebe só códigos e o `id`.

## Recursos compartilhados

- **Cliente do `runmid-api`:** o `ApiClient` da U1, com o parâmetro novo de cancelamento.
- **`SafeUrl`:** mesmo código para a U8 e a U10.
- **Cache de imagens:** o `imageCache` global do Flutter, em memória.

## Cobertura, i18n e acessibilidade

- **Testes:** os das listas de `performance-design.md` e `security-design.md`, mais os 6 de widget de frontend-components; `scripts/check_coverage.sh 60` (NFR5.5).
- **Textos:** os da tela em `app_pt.arb` e `app_en.arb`; dados do evento como vêm (NFR6.2).
- **Acessibilidade:** card lido como um bloco com `MergeSemantics`; "Inscreva-se em <título>" como rótulo; selo de desconto com texto (NFR10.2).
