# Project-Level Rules

> Project-specific specialisation and corrections. Loaded after `org.md` and
> `team.md` as strict-additive guidance.
> Populated by practices-discovery and the self-learning loop.
>
> Use sparingly: most teams don't need a project layer. Reach for it
> only when this specific project needs stable, durable guidance beyond the
> team practice (for example, package-specific release checks or an additional
> regression suite for a legacy component).

## Way of Working

<!-- Project-specific specialisation. Example: -->
<!-- This monorepo requires package-scoped branch names and a package owner -->
<!-- review in addition to the team's normal merge policy. -->
<!-- A project that merges into another branch than team.md names says so on its own line, read before team.md's: -->
<!-- - **Integration branch**: develop -->

## Walking Skeleton

<!-- Project-specific specialisation. Example: -->
<!-- The walking skeleton must exercise the legacy service adapter as well -->
<!-- as the new service boundary. -->

## Testing Posture

<!-- Project-specific specialisation. -->

## Guard Policy

<!-- Project-specific. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

<!-- Project-specific specialisation. -->

## Code Style

<!-- Project-specific specialisation. -->

## Tech Stack

<!-- Technology choices locked for this project. -->

## Decided

<!-- Decisions made in earlier stages that should not be re-asked. -->
<!-- Format: DECIDED: [decision] (Stage [slug], [date]) -->

## Scope Overrides

<!-- Custom scope rules for this project. -->

## Forbidden

<!-- Populated by practices-discovery affirmation gate. -->
<!-- Format: - NEVER [behavior] (affirmed [date]) -->
<!-- Example: - NEVER throw exceptions across service layer boundaries (affirmed 2026-05-17) -->

- NEVER fazer deploy de backend (`runmid-api`, `cara-cracha`, `chat-agent`, `backoffice`) durante a janela de rollout escalonado do app nas lojas (Internal → 20% → 100%); nessa janela o único mecanismo permitido é a atualização forçada do app (HTTP 426). (Q8, resposta A; origem C-O2 do constraint-register e REL-06 do `ROADMAP.md` do Flutter) (affirmed 2026-12-27)

- NEVER mudar o backend para o app Flutter além das duas exceções combinadas: o endpoint de Sign in with Apple e a validação de compras nativas no `runmid-api`. (Q8, resposta A; origem C-T1 do constraint-register) (affirmed 2026-12-27)

- NEVER provisionar infraestrutura ou serviços do RunMind fora do Google Cloud. (Q8, resposta A; origem C-T3 do constraint-register) (affirmed 2026-12-27)

## Mandated

<!-- Populated by practices-discovery affirmation gate. -->
<!-- Format: - ALWAYS [behavior] (affirmed [date]) -->
<!-- Example: - ALWAYS use Result<T,E> for fallible operations in service layer (affirmed 2026-05-17) -->

- ALWAYS construir uma fatia mínima fim-a-fim (walking skeleton) para cada capacidade nova desta feature — classificação automática, prescrição em grupo, triagem clínica, fila de exceções — antes de entrar em implementação de detalhe. Afirmado explicitamente na entrevista (Q2, resposta A: "Sim, sempre"), sem exceção por tamanho da capacidade (a opção "depende do tamanho" foi descartada em favor de "sempre"). (affirmed 2026-12-19)

- ALWAYS construir uma fatia mínima que funcione de ponta a ponta (walking skeleton) antes de entrar no detalhe de cada capacidade nova do app Flutter — Strava, Saúde, Garmin, compras, Meu Grupo, WhatsApp e as que vierem —, não só no primeiro pedaço da reescrita. (Q7, resposta A: "Sim, sempre, em cada capacidade do app") (affirmed 2026-12-27)

- ALWAYS usar como referência visual das telas do app RunMind o design "Runmind Android: fluxo de telas" (https://claude.ai/artifact/PWYt9rrjjqfFwvDNEdj5bA), que já desenha o app atual (L, O, C, G, E e S1–S19). (learned 2026-12-27) <!-- cid:261227-reverse-eng-runmid-app-n:refined-mockups:c8261e6fdaa2ea4fb8910d22a09b10dadc464280593d5016aaeb839a8d09c6f2 -->

## Corrections

<!-- Project-specific corrections from human feedback. -->
<!-- Format: NEVER/ALWAYS [behavior] (learned [date]) -->
