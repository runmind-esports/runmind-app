# Entrega — U13 u13-conta-whatsapp

Fontes: `construction/u13-conta-whatsapp/nfr-design/security-design.md` (security-design) e `performance-design.md` (performance-design), com a revisão `nfr-design/reviews/review-01.md` (R-03 tratado aqui); `logical-components.md` (logical-components), "Dependências de outras unidades"; `construction/u13-conta-whatsapp/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contratos 6 e 7); `team.md` (Testing Posture, Deployment) e `project.md` (Forbidden); o `Makefile` do `runmind-app-flutter`, conferido em 27/dez/2026.

O app não tem CI. A U13 usa o caminho local da U1, sem etapa nova.

## Etapas locais

| # | Etapa | Comando | Falha bloqueia |
|---|---|---|---|
| 1 | Geração de código | `make codegen` | sim |
| 2 | Verificação da unidade | `make check` | sim |
| 3 | Sem dependência nova | diff do `pubspec.yaml` sem pacote novo (NFR1.4) | sim |
| 4 | Segredos no código | `make secrets` (Build and Test) | sim |
| 5 | Exclusão de conta em `staging` | rodada em aparelho da U14, com conta descartável, nos dois sistemas | sim, antes do envio |

- **Lógica com teste antes:** `DeleteAccountController`, `AccountDataWiper`, ajuste em `Session.end`/`restore()`, `WhatsAppApi` (máscara); telas depois (`team.md`).

## Ordem com o backend (R-03)

| Momento | O que precisa estar no ar | Onde se confere |
|---|---|---|
| Antes da rodada em `staging` | U3 no ambiente do `env/staging.json`, para a exclusão com Sign in with Apple revogar de verdade | rodada em aparelho (U14) |
| Antes do degrau Internal | U3 em produção (`DELETE /users/me` lendo `appleAuthorizationCode`), com a data do último deploy anotada | item obrigatório em `store/release-checklist.md` (U14) |
| Na janela de rollout | nenhum deploy de backend | `project.md`, Forbidden |

Sem a U3 em produção, a conta é apagada sem revogar na Apple, e a App Store pede essa revogação; por isso a U3 é condição de entrada do Internal, não um ajuste posterior.

## Volta atrás

- Pausar o rollout, 426 e correção para frente (`team.md`, Deployment).

## Segredos no build

- Nenhum segredo novo. O código de autorização da Apple só existe em memória, em tempo de execução.
