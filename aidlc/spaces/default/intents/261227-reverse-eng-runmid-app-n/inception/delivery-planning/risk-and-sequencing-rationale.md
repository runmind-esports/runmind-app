# Por que esta ordem — app RunMind em Flutter

Fontes: `bolt-plan.md`; `inception/units-generation/unit-of-work.md` (unit-of-work), `unit-of-work-dependency.md` (unit-of-work-dependency) e `unit-of-work-story-map.md` (unit-of-work-story-map); `inception/requirements-analysis/requirements.md` (requirements); `inception/user-stories/stories.md` (stories); `inception/refined-mockups/mockups.md` (mockups); `inception/domain-design/components.md` (components) e `decisions.md`; `inception/contract-design/contract-summary.md` (contract-summary); `inception/practices-discovery/team-practices.md` (team-practices); respostas Q1–Q9 de `delivery-planning-questions.md`.

Um **Bolt** é uma passada de construção sobre uma unidade de trabalho que termina em algo que roda. O **walking skeleton** é a menor fatia que funciona de ponta a ponta, construída antes do detalhe.

## Heurística usada

- **Primeiro o walking skeleton** (Cockburn): a U1 vai antes de tudo. É regra do time e do projeto, sem exceção (`team.md` e `project.md`).
- **Depois, riscos primeiro** (Boehm, modelo espiral) [Q1]: o que depende de coisas fora do app entra cedo, para que surpresas apareçam antes de as telas dependerem delas.
- **No resto, a jornada do corredor**: com os riscos tratados, as unidades restantes seguem a ordem em que o corredor usa o app.
- **Sem nota numérica** [Q3]: a ordem é justificada por escrito. Não foi usado WSJF (valor + urgência + redução de risco, dividido pelo tamanho).

## Argumento, Bolt por Bolt

| Bolt | Unidade | Por que nesta posição |
|---|---|---|
| B1 | U1 | Walking skeleton. Prova a base e o retorno do Google sem `state`, a parte mais frágil dos retornos [Q2] |
| B2 | U5 | Maior preocupação [Q2]: sem os arquivos de associação, os retornos de Strava e Garmin não chegam ao app. É pequena, e o deploy da web é rápido. Vem antes de U3 e U4 por isso |
| B3 | U3 | Backend logo depois da U1 [Q5]. O Sign in with Apple é exigido pela App Store; quanto antes estiver no ar, antes a U2 é testada de verdade |
| B4 | U4 | Backend logo depois da U1 [Q5]. A maior unidade de backend (L), com webhooks, idempotência e duas lojas. Precisa estar no ar antes da janela de rollout (C-O2) |
| B5 | U2 | Risco: três provedores e dois mecanismos de retorno. Destrava a U13 (reautenticação) |
| B6 | U6 | Risco: compartilha o retorno do Strava com o login. Destrava U7, U8 e U11 |
| B7 | U12 | Risco: compra nativa nas duas lojas com validação no servidor [Q1] |
| B8 | U9 | Jornada: o plano é o que o corredor usa toda semana, e a triagem tem dado sensível (ADR-006) |
| B9 | U10 | Menor unidade, só leitura. Fecha o lote 2 |
| B10 | U7 | Jornada: primeira coisa que uma conta nova vê; troca o `ProfileGate` provisório pelo real |
| B11 | U8 | Jornada: o chat completo, a tela mais usada, sobre o envio mínimo da U1 |
| B12 | U11 | Jornada: treino e histórico, depende do estado do Strava da U6 |
| B13 | U13 | Conta e WhatsApp; exclusão de conta é exigência da App Store |
| B14 | U14 | Empacota tudo; só pode vir no fim |

## Desvio da ordem topológica

Nenhum. Toda aresta de `unit-of-work-dependency.md` é respeitada.

- A U8 (chat), que pela jornada viria logo depois do onboarding, espera a U6 de qualquer jeito, por causa do alerta de integração.
- U3, U4 e U5 não têm arestas. Ficam no lote 2 porque o grafo as libera desde o início, e a escolha foi colocá-las logo depois da U1 [Q5].
- Com a execução em paralelo [Q6], o grafo pode rodar a mesma etapa para todo o lote 2 de uma vez. A ordem acima diz o que priorizar dentro do lote: na revisão, nos itens externos e em caso de pausa.

## Riscos e o que fazemos

| Risco | Probabilidade | Impacto | Mitigação | Bolt |
|---|---|---|---|---|
| Outro app que registre `runmind://` recebe os tokens do Google (sem `state`, risco aceito no contrato 5) | Baixa | Alto | Aceitar só com fluxo pendente de menos de 5 minutos; nunca levar a URL para log; correção definitiva fica para quando o backend puder mudar | B1 |
| Universal Links/App Links não verificam (Team ID, SHA-256, redirecionamento, cache da Apple) | Média | Alto | U5 cedo e primeiro em staging; validadores da Apple e do Google na demo | B2, B5, B6 |
| O Garmin não aceita o `redirect_uri` de `runmind.com.br` para o app | Média | Médio | Registrar no portal antes do B5; até lá, dublês | B5, B6 |
| Client ID do Strava de produção errado (263776 vs 165299) | Alta | Alto | Mantenedor decide o valor certo antes do B5 e corrige o caminho de deploy da web que estiver errado | B5, B6 |
| Compras: notificação fora de ordem, compra repetida ou loja fora do ar mudam o tier errado | Média | Alto | Idempotência por `transactionId`/`notificationUUID`/`messageId`; consulta à loja antes de mudar o tier; compra só concluída depois do 200 | B4, B7 |
| Deploy de backend cair dentro da janela de rollout | Baixa | Alto | U3 e U4 cedo; proibido deploy de backend na janela (`project.md`, Forbidden) | B3, B4, B14 |
| Rejeição na loja (Sign in with Apple, exclusão de conta, privacidade) | Média | Alto | U3 e U13 antes da U14; notas de revisão na U14 | B3, B13, B14 |
| Oito unidades em paralelo sobrecarregam a revisão do mantenedor | Média | Médio | Seguir a prioridade acima dentro do lote; voltar a uma unidade por vez se pesar | lote 2 |
| `/strava/activities` não traz os campos das telas | Média | Médio | Conferir no Functional Design da U11; o que faltar vem do Strava com o token curto | B12 |
| A verificação só do Flutter não pega erro no backend ou na web | Média | Médio | `make test` do `runmid-api` no Build and Test para U3 e U4; U5 conferida à mão [Q9] | B2, B3, B4 |
