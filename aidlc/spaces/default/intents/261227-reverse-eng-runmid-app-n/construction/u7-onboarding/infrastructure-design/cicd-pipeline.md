# Entrega — U7 u7-onboarding

Fontes: `construction/u7-onboarding/nfr-design/security-design.md` (security-design) e `performance-design.md` (performance-design), mais o `reviews/review-01.md`; `logical-components.md` (logical-components); `construction/u7-onboarding/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary), contrato 10; `construction/u1-esqueleto/infrastructure-design/cicd-pipeline.md` (caminho local); `team.md` (Testing Posture e Deployment); `runmind-app-flutter/Makefile` (conferido).

O app não tem CI. A U7 usa o caminho local da U1 sem mudança: sem dependência nova, sem chave de configuração, sem arquivo de plataforma.

## Etapas e gates

| # | Etapa | Comando | Falha bloqueia |
|---|---|---|---|
| 1 | Geração de código | `make codegen` (freezed do `SaveProfileRequest`, ARB) | sim |
| 2 | Verificação da unidade | `make check` (analyze, testes com cobertura, 60%) | sim |
| 3 | Segredos | `make secrets` | sim, no Build and Test |
| 4 | Número de build | `make version-gate` | sim, antes da tag |
| 5 | Tag, build e envio | como na U1; na U14 | — |

## Ordem dos commits

1. Mudanças na U1 com teste antes: métodos do rascunho no `SecureStore` e `clear()` com a chave nova; `reportFailure` só se ainda não existir (ver infrastructure-specification).
2. Lógica da U7 com teste antes: `ProfileRequestMapper` (golden contra a web), `QuestionValidator`, `OnboardingDraft`, `TrainingProfileGate`, `OnboardingController`.
3. Troca do `ProvisionalProfileGate` pelo `TrainingProfileGate` em `startup.dart`/`providers.dart`, num commit próprio: é a mudança que altera a rota de entrada de todo o app.
4. Telas O0–O12 com testes de widget depois.

## Verificação em aparelho (rodada única antes das lojas)

Itens da U7 para a lista da U14:

- conta nova cai no onboarding; conta com perfil cai no chat;
- fechar o app no meio e reabrir retoma na primeira pergunta sem resposta;
- no iOS, desinstalar e reinstalar com outra conta: o rascunho antigo não aparece;
- modo avião no arranque: o app chega ao chat em até cerca de 5 s.

## Promoção e volta atrás

- Igual à U1. Se o `runmid-api` falhar no arranque, o gate abre o chat (falha aberta), então um problema de backend não prende o corredor na tela inicial.
- Volta atrás do app: pausar o rollout, 426 e corrigir para frente; backend congelado na janela (`project.md`).

## Segredos

Nenhum novo.
