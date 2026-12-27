# Intent Backlog — Reescrita do app RunMind em Flutter

Entradas: `intent-statement.md`, `feasibility-assessment.md`, `constraint-register.md`. Prioridade MoSCoW: tudo é Must (Q3). A ordem segue o plano GSD (Q4). Cada item é uma capacidade vertical, construída do zero (Q1) e verificada por UAT ao final, conforme as práticas do time.

| # | Capacidade (proto-Unit) | MoSCoW | Depende de | Fase GSD de referência |
|---|-------------------------|--------|-----------|------------------------|
| 1 | Fundação: app base com sabores, assinatura e build para as duas lojas | Must | — | Fase 0 |
| 2 | Login social (Google, Strava, Garmin, Apple no iOS), sessão e renovação de token | Must | 1 | Fase 1 |
| 3 | Chat com o coach | Must | 2 | Fase 2 |
| 4 | Eventos | Must | 2 | Fase 02.1 |
| 5 | Plano de treino | Must | 2 | Fase 02.1.1 |
| 6 | Strava: conexão e sincronização de atividades | Must | 2 | Fase 3a |
| 7 | Saúde: HealthKit e Health Connect | Must | 2 | Fase 3b |
| 8 | Garmin: conexão e sincronização de atividades | Must | 2 | Fase 3c |
| 9 | Assinatura com compras nativas, RunPoints, códigos promocionais | Must | 2 | Fase 4 (+ Q2) |
| 10 | Treino, configurações, onboarding, links legais | Must | 2, 6, 7, 8 | Fase 5 |
| 11 | Meu Grupo | Must | 2 | sem fase (Q2) |
| 12 | Lista de espera, alerta de integração, triagem | Must | 2 | sem fase (Q2) |
| 13 | WhatsApp: vínculo de dispositivo e CTA | Must | 2 | Fase 05.1 (+ Q2) |
| 14 | Lançamento: conformidade nas lojas e rollout escalonado até 100% | Must | 1–13 | Fase 6 |

## Notas

- O app atual vale quando o plano GSD omitir algo ou divergir dele, e o plano GSD é corrigido (feasibility Q1).
- Os itens 11 e 12 não têm fase no plano GSD. Vão precisar de spec a partir do app atual, usado como referência (Q2).
