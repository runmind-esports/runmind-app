<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-12-27T17:29:30Z — team-practices.md cobre web (runmid-app) e Flutter juntos porque a promoção substitui as cinco seções do team.md; omitir a web apagaria a prática afirmada para ela.
- 2026-12-27T17:29:30Z — a regra ALWAYS de walking skeleton em project.md foi lida como restrita ao Portal do Treinador ("esta feature" + lista de capacidades do Portal); não foi reescrita nem duplicada em discovered-rules.md.
- 2026-12-27T17:29:30Z — Methodology rascunhada como custom: web test-after sem suíte, Flutter majoritariamente RED→GREEN para lógica com widget/integração depois.
- 2026-12-27T17:36:39Z — Step 5: com build local e envio manual (Q3), a aprovação de cada degrau do rollout foi lida como do próprio mantenedor no console das lojas; cadência e reversão (pausar, 426, corrigir para frente) mantidas da evidência.
- 2026-12-27T17:36:39Z — Step 5: PRs #5–#10 da web registradas como fato observado que corrige a frase antiga do baseline, sem virar regra; Changes reach main segue by direct push.
- 2026-12-27T17:36:39Z — Step 5: Code Style do Flutter descrito como estado atual (very_good_analysis estrito, sem dart format obrigatório), sem obrigação nova, porque a entrevista não tratou do tema e o resumo confirmou "práticas seguem como estão".
- 2026-12-27T17:36:39Z — Step 5: regra ALWAYS nova limitada às capacidades do app Flutter para não duplicar a regra do Portal já em project.md.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-12-27T17:29:30Z — três NEVER (backend congelado no rollout, só duas mudanças de backend, só Google Cloud) entraram no rascunho a partir das respostas de Ideation, marcadas para confirmação; alternativa seria deixá-las só no constraint-register, mas aí não viram regra durável.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-12-27T17:29:30Z — scope-document diz "construção do zero, código do runmind-app-flutter não é reaproveitado", mas o repo teve commits hoje (Fase 02.1); confirmar se o novo código vive no mesmo repo, o que muda o peso das evidências do Flutter.
- 2026-12-27T17:29:30Z — conflito baseline x Flutter: UAT por fase antes de avançar (team.md) contra verificação em aparelho adiada para o fim (ROADMAP.md do Flutter).
- 2026-12-27T17:36:39Z — resolvido por Q6: rodada única em aparelho antes do envio às lojas no Flutter; UAT por fase segue só na web.
- 2026-12-27T17:36:39Z — ainda aberto (Construction): se o script local de pré-tag também roda flutter analyze, version-gate e crashlytics-gate, antes no Codemagic.
