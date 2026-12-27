# Regras Descobertas — RunMind (app Flutter)

> Só entram aqui restrições rígidas confirmadas pela pessoa na entrevista
> desta stage. Na promoção, elas são anexadas, com carimbo, a
> `aidlc/spaces/default/memory/project.md`. A regra `ALWAYS` de walking
> skeleton do Portal do Treinador, já presente em `project.md` (afirmada em
> 2026-12-19), continua valendo e não é repetida aqui.

## Mandated

- ALWAYS construir uma fatia mínima que funcione de ponta a ponta (walking skeleton) antes de entrar no detalhe de cada capacidade nova do app Flutter — Strava, Saúde, Garmin, compras, Meu Grupo, WhatsApp e as que vierem —, não só no primeiro pedaço da reescrita. (Q7, resposta A: "Sim, sempre, em cada capacidade do app")

## Forbidden

- NEVER fazer deploy de backend (`runmid-api`, `cara-cracha`, `chat-agent`, `backoffice`) durante a janela de rollout escalonado do app nas lojas (Internal → 20% → 100%); nessa janela o único mecanismo permitido é a atualização forçada do app (HTTP 426). (Q8, resposta A; origem C-O2 do constraint-register e REL-06 do `ROADMAP.md` do Flutter)
- NEVER mudar o backend para o app Flutter além das duas exceções combinadas: o endpoint de Sign in with Apple e a validação de compras nativas no `runmid-api`. (Q8, resposta A; origem C-T1 do constraint-register)
- NEVER provisionar infraestrutura ou serviços do RunMind fora do Google Cloud. (Q8, resposta A; origem C-T3 do constraint-register)
