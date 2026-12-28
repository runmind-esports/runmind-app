# Dependências externas — app RunMind em Flutter

Fontes: `inception/contract-design/contract-summary.md` (contract-summary), "Open questions"; `inception/requirements-analysis/requirements.md` (requirements), "Open questions" e restrições; `inception/units-generation/unit-of-work.md` (unit-of-work) e `unit-of-work-dependency.md` (unit-of-work-dependency); `inception/domain-design/components.md` (components), "Open items"; `inception/practices-discovery/team-practices.md` (team-practices), Deployment; `bolt-plan.md`; resposta Q7 de `delivery-planning-questions.md`.

Um **Bolt** é uma passada de construção sobre uma unidade de trabalho que termina em algo que roda. Aqui estão os itens fora do código que podem segurar um Bolt.

**Regra [Q7]:** o mantenedor resolve cada item antes do Bolt que precisa dele. Até lá, o Bolt é construído e testado com dublês. O item só bloqueia a demo real e a publicação.

| # | Item | Dono | Prazo de obtenção (estimado) | Bolt que bloqueia | Se atrasar |
|---|---|---|---|---|---|
| D1 | Team ID da Apple (prod e staging) para o AASA | Mantenedor (Apple Developer) | imediato, se a conta existe | B2 (U5); demo de B5, B6 | U5 sai só com `assetlinks.json`; retorno no iOS testado só com dublê |
| D2 | SHA-256 da chave de assinatura do Play (prod e staging) para o `assetlinks.json` | Mantenedor (Play Console) | imediato, se o app já está no Play | B2 (U5); demo de B5, B6 | U5 sai só com o AASA; retorno no Android testado só com dublê |
| D3 | `redirect_uri` `https://runmind.com.br/auth/garmin/callback` registrado para o app no portal do Garmin | Mantenedor (Garmin Connect Developer) | dias (depende do Garmin) | demo de B5 (U2) e B6 (U6) | Garmin fica atrás de dublê; Strava e Apple seguem |
| D4 | Client ID do Strava de produção certo (263776 em `cloudbuild.yaml` vs 165299 em `scripts/deploy.sh`) | Mantenedor | imediato | demo de B5, B6, B12 | Bloqueia a conexão real com o Strava em produção; staging segue |
| D5 | Credenciais do Sign in with Apple (Team ID, Key ID, chave) no Secret Manager | Mantenedor | imediato | B3 (U3) | U3 testada só com tokens de teste; U2 sem Apple real |
| D6 | Product IDs por plataforma e o tier de cada um | Mantenedor (App Store Connect e Play Console) | dias (aprovação dos produtos nas lojas) | B4 (U4), B7 (U12) | U4 e U12 com IDs de teste; não publica sem eles |
| D7 | Conta de serviço da Google Play Developer API, com permissão no Play Console, e tópico do Pub/Sub para as notificações | Mantenedor (Google Cloud e Play Console) | 1 a 2 dias (a permissão do Play demora a valer) | B4 (U4) | Android validado só em sandbox; webhooks do Google testados com mensagens fabricadas |
| D8 | Chave da App Store Server API e URL das notificações V2 configurada no App Store Connect | Mantenedor | imediato | B4 (U4) | iOS validado só em sandbox |
| D9 | Contas de teste de sandbox nas duas lojas | Mantenedor | imediato | demo de B7 (U12) | Compra testada só com dublês |
| D10 | Como a U7 sabe que a conta tem perfil: 404 de `GET /api/v1/training/profile` ou um campo da resposta (contrato 10) | Functional Design da U7 (conferir no `runmid-api`) | na etapa | B10 (U7) | `ProfileGate` provisório (sempre true) continua |
| D11 | DSN do Sentry por sabor | Mantenedor | imediato | B1 (U1) | Sentry desligado no esqueleto; volta antes da U14 |
| D12 | Janela de rollout: backend congelado (C-O2, `project.md`, Forbidden) | Mantenedor | — | B3, B4 têm de estar em produção antes do B14 | Adiar o envio às lojas; nunca subir backend na janela |
| D13 | Revisão das lojas (App Store e Google Play) | Apple e Google | 1 a 7 dias por envio | B14 (U14) | Corrigir e reenviar; o rollout só começa depois do aceite |

Prazos são estimativas, não compromissos [assumption].
