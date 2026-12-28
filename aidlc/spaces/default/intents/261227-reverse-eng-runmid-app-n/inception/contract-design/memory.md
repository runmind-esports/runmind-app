<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

- 2026-12-27T19:33:09Z — tratei os endpoints existentes do backend como contratos conformistas (tabela, sem spec completa); o backend está congelado (C-T1) e o Functional Design de cada unidade confere o formato que usa.
- 2026-12-27T19:33:09Z — as interfaces internas do app entraram como um bloco shared-schema único (contratos 6 a 10), porque mudam juntas no mesmo repositório e no mesmo commit.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->
- 2026-12-27T19:33:09Z — não trouxe o apoio de plataforma AWS listado na etapa: o projeto é só Google Cloud (C-T3) e os colaboradores estão desligados nesta peça de trabalho.

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-12-27T19:33:09Z — retorno do Google sem state: aceitar só com fluxo pendente de 5 min reduz, mas não elimina, o risco de outro app registrar runmind://; a correção real pede mudar o backend, o que não é permitido. Registrado como risco aceito no contrato 5.
- 2026-12-27T19:33:09Z — verify é a única chamada com repetição automática, porque é idempotente pela transactionId e perder uma compra custa mais que repetir.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-12-27T19:33:09Z — no código, /mana/history?days=7 já existe no chat-agent (fecha R-05) e o login Garmin já aceita {code, codeVerifier, redirectUri}; falta confirmar o redirect_uri registrado no portal do Garmin.
