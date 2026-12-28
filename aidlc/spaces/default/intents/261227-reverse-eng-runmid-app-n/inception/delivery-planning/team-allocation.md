# Alocação dos Bolts — app RunMind em Flutter

Fontes: `bolt-plan.md`; `inception/units-generation/unit-of-work.md` (unit-of-work) e `unit-of-work-dependency.md` (unit-of-work-dependency); `inception/requirements-analysis/requirements.md` (requirements); `inception/domain-design/components.md` (components); `inception/practices-discovery/team-practices.md` (team-practices); respostas Q6, Q7 e Q9 de `delivery-planning-questions.md`.

Um **Bolt** é uma passada de construção sobre uma unidade de trabalho que termina em algo que roda. Um **mob** é o grupo que constrói um Bolt junto. O Team Formation não rodou neste escopo (mvp), então há um mob só: o agente desenvolvedor (IA), que escreve o código, com o mantenedor revisando e aprovando cada verificação.

## Quem faz o quê

| Papel | Quem | O que faz |
|---|---|---|
| Construção | `aidlc-developer-agent` (IA) | Código, testes e documentação de todos os Bolts |
| Revisão e aprovação | Mantenedor | Aprova o plano de código de cada Bolt e cada verificação de unidade; faz a rodada em aparelho real antes do envio |
| Itens externos | Mantenedor | Resolve cada item de `external-dependency-map.md` antes do Bolt que precisa dele [Q7] |
| Deploy de backend e web | Mantenedor | Sobe U3 e U4 no Cloud Run e U5 com o deploy da web, antes da janela de rollout (C-O2) |
| Envio às lojas | Mantenedor | Build local a partir da tag e envio ao TestFlight e ao Play Console (`team.md`, Deployment) |

## Bolts por mob

| Bolt | Unidade | Repositório | Mob | Verificação da unidade |
|---|---|---|---|---|
| B1 | U1 u1-esqueleto | runmind-app-flutter | aidlc-developer-agent | comando do Flutter com 60% + demo em aparelho |
| B2 | U5 u5-web-associacao | runmid-app | aidlc-developer-agent | conferida à mão pelo mantenedor (validadores da Apple e do Google) [Q9] |
| B3 | U3 u3-api-apple | runmid-api | aidlc-developer-agent | `make test` no Build and Test [Q9] |
| B4 | U4 u4-api-compras | runmid-api | aidlc-developer-agent | `make test` no Build and Test [Q9] |
| B5 | U2 u2-login | runmind-app-flutter | aidlc-developer-agent | comando do Flutter com 60% |
| B6 | U6 u6-integracoes | runmind-app-flutter | aidlc-developer-agent | comando do Flutter com 60% |
| B7 | U12 u12-assinatura-consumo | runmind-app-flutter | aidlc-developer-agent | comando do Flutter com 60% |
| B8 | U9 u9-plano-triagem | runmind-app-flutter | aidlc-developer-agent | comando do Flutter com 60% |
| B9 | U10 u10-eventos | runmind-app-flutter | aidlc-developer-agent | comando do Flutter com 60% |
| B10 | U7 u7-onboarding | runmind-app-flutter | aidlc-developer-agent | comando do Flutter com 60% |
| B11 | U8 u8-chat | runmind-app-flutter | aidlc-developer-agent | comando do Flutter com 60% |
| B12 | U11 u11-atividades | runmind-app-flutter | aidlc-developer-agent | comando do Flutter com 60% |
| B13 | U13 u13-conta-whatsapp | runmind-app-flutter | aidlc-developer-agent | comando do Flutter com 60% |
| B14 | U14 u14-publicacao-lojas | runmind-app-flutter | aidlc-developer-agent | comando do Flutter com 60% + rodada em aparelho real |

## Carga e paralelismo

- Com a execução em paralelo por etapa [Q6], o lote 2 (oito unidades) roda a mesma etapa ao mesmo tempo. Cada unidade fica numa cópia de trabalho própria do repositório, mesclada localmente em `main` (`team.md`, Way of Working).
- O gargalo não é a construção: é a revisão do mantenedor. O lote 2 pede oito aprovações de plano por etapa. Se pesar, dá para voltar a construir uma unidade por vez a qualquer momento.
- U3 e U4 mexem no mesmo repositório (`runmid-api`) e podem tocar no mesmo pacote de rotas. A mesclagem delas fica para o mantenedor conferir junto.
