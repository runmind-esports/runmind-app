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

- ALWAYS organizar módulos novos do backend `runmid-api` em clean architecture, como os existentes: `internal/<modulo>/{domain,ports,usecases,adapters}` (domínio e erros; interfaces de repositório e de clientes externos; casos de uso testados com fakes das portas; handlers HTTP, repositórios Postgres e clientes externos). Nunca criar pacote plano. (learned 2026-12-28) <!-- cid:261227-reverse-eng-runmid-app-n:code-generation:2145cfe0673d75a7c96eef2f5d8b9809ceef739c590f3ccf9f5e973b633d84d9 -->

- ALWAYS construir as features novas do app Flutter (`runmind-app-flutter`) em camadas: `data/` (API e implementação do repository), `domain/` (models, interface do repository e usecases) e `presentation/` (controller Riverpod e screens). As features que já existem (`chat/`, `login/`, `force_update/`) só mudam de estrutura quando forem tocadas por esse motivo. (learned 2026-12-28) <!-- cid:261227-reverse-eng-runmid-app-n:code-generation:8ebd780e9d572ea83d59da771a7f4f5d9d64c16608f7518d7108bc6357fe180c -->

- ALWAYS manter TODAS as features do app Flutter em camadas `data/` / `domain/` / `presentation/` (com interface de repository e usecases), inclusive as que já existem: `login/` é reorganizada na u2 e `chat/` na u8; só `force_update/` (uma tela e um launcher, sem dados) fica plana. Isso substitui a exceção anterior que deixava as features existentes como estavam. (learned 2026-12-28) <!-- cid:261227-reverse-eng-runmid-app-n:code-generation:c04345b9ae8b53155c7c4b4edb8f2a059ac36c54162cf820a1407973298ed5c7 -->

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

- NEVER mudar o backend para o app Flutter além das três exceções combinadas: o endpoint de Sign in with Apple, a validação de compras nativas e a revogação do token da Apple na exclusão de conta que já existe (`DELETE /users/me` com `appleAuthorizationCode`), todas no `runmid-api`. (Q8, resposta A; origem C-T1 do constraint-register) (affirmed 2026-12-27; revogação da Apple aprovada como Change Request na u3 e incluída na regra em 2026-12-28)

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
