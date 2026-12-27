# Avaliação — User Stories

- **Decisão:** Execute.
- **Por quê:** o app é inteiro voltado ao corredor, com 12 grupos de requisitos funcionais (`inception/requirements-analysis/requirements.md`, FR1–FR12) e regras de negócio não triviais: sessão com refresh único, compras nativas validadas no servidor, triagem de dor/lesão, limite diário do chat, reautenticação em ações sensíveis. O corredor chega ao app em situações diferentes (novo, gratuito, assinante, vindo do app Capacitor), descritas em `aidlc/spaces/default/codekb/runmid-app/business-overview.md`.
- **Fatores considerados:**
  - Tipo de projeto: reescrita de cliente com paridade total, não refatoração; cada tela do app atual (`aidlc/spaces/default/codekb/runmid-app/component-inventory.md`) precisa de critério de aceite verificável.
  - Escopo voltado ao usuário: 10 das 12 capacidades são telas do corredor; fundação e lançamento são do mantenedor (Q2).
  - Prática do time: walking skeleton em cada capacidade e testes antes da lógica no Flutter (`inception/practices-discovery/team-practices.md`); uma história por capacidade casa com essa fatia.
- **Onde as histórias agregam mais:**
  - Prioridade por critério de aceite (Q5, Q9), que diz ao Delivery Planning o que segura o lançamento e o que pode sair se o prazo apertar.
  - Caminhos de erro escritos para cada capacidade, incluindo sem rede e tempo limite (Q7, Q8), que os requisitos deixaram em aberto.
  - Situações de migração do app Capacitor (aviso de reescrita, restauração da assinatura) escritas como critérios verificáveis.
