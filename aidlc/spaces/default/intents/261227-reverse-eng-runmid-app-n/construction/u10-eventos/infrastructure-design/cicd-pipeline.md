# Entrega — U10 u10-eventos

Fontes: `construction/u10-eventos/nfr-design/security-design.md` (security-design) e `performance-design.md` (performance-design), mais o `reviews/review-01.md`; `logical-components.md` (logical-components); `construction/u10-eventos/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary); `construction/u1-esqueleto/infrastructure-design/cicd-pipeline.md` (caminho local); `team.md` (Testing Posture e Deployment); `runmind-app-flutter/Makefile` (conferido).

O app não tem CI. A U10 usa o caminho local da U1; a única mudança fora de `lib/` é o `<queries>` do `AndroidManifest.xml`.

## Etapas e gates

| # | Etapa | Comando | Falha bloqueia |
|---|---|---|---|
| 1 | Geração de código | `make codegen` | sim |
| 2 | Verificação da unidade | `make check` (analyze, testes com cobertura, 60%) | sim |
| 3 | Segredos | `make secrets` | sim, no Build and Test |
| 4 | Número de build | `make version-gate` | sim, antes da tag |
| 5 | Tag, build e envio | como na U1; na U14 | — |

## Ordem dos commits

1. Mudanças compartilhadas, com teste antes: `SafeUrl` (`safe_url_test.dart`), `CancelToken` do chamador no `ApiClient` (`api_client_cancel_test.dart`, os dois tokens).
2. `<queries>` `https` no `AndroidManifest.xml`, num commit próprio.
3. Lógica da U10 com teste antes: `EventsApi.list()`, `EventsController`, `RegistrationLauncher`.
4. Telas com os testes de widget depois.

## Verificação em aparelho (rodada única antes das lojas)

Itens da U10 para a lista da U14:

- no Android 11+, tocar "Inscreva-se" abre o navegador do sistema (prova do `<queries>` e da suposição sobre `http`);
- no iOS, o mesmo toque abre o Safari;
- capa por `https` aparece; evento sem capa mostra o placeholder.

## Promoção e volta atrás

- Igual à U1. Um evento com dado ruim se corrige no portal, sem nova versão do app.
- Volta atrás do app: pausar o rollout, 426 e corrigir para frente.

## Segredos

Nenhum novo.
