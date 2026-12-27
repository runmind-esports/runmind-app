<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-12-27T17:11:44Z — o documento de design (~57 telas, fluxos L/O/C/G/E) é a referência para os fluxos que cobre; wireframes aqui só para o que falta (Q1). A aba "Instalar" das configurações atuais é coisa de app web (instalar PWA) e não tem sentido num app nativo; tratei como fora do Flutter e marquei como suposição.
- 2026-12-27T17:11:44Z — o fluxo G do documento de design (G1–G12) corresponde à tela /group (Meu Grupo) do app atual e inclui a triagem (G8–G10), conforme o próprio REQUIREMENTS.md do plano GSD.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->
- 2026-12-27T17:11:44Z — Q7 (só PT-BR) diverge do plano GSD (FOUND-11 pede PT-BR + EN); registrado como decisão do Douglas, o plano GSD vai precisar ser corrigido. Q2 (menu lateral, sem barra de abas) também diverge de FOUND-08 e segue o app atual, como manda a regra da feasibility Q1.

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-12-27T17:11:44Z — a lista de espera (backlog item 12) só aparece na landing page do app atual (WaitlistModal em LandingPage), que está fora do escopo. Não há tela de lista de espera dentro do app logado; fica em aberto se o item 12 tem tela no Flutter.
