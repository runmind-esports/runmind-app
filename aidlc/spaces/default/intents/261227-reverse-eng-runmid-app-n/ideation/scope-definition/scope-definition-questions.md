# Scope Definition — Perguntas

Base: `intent-statement.md` (paridade total do app RunMind, sem landing/Portal/páginas legais), `feasibility-assessment.md` e `constraint-register.md` (só 2 mudanças de backend; app atual vale em divergência com o GSD). O escopo mínimo já está decidido: tudo o que o app atual tem.

## Q1. [Entrega] O que já foi construído no runmind-app-flutter entra como ponto de partida?

O plano GSD tem a Fase 0 feita e a Fase 1 (Auth & HTTP) em curso, com código e testes já no repositório runmind-app-flutter.

A. Sim: o código já construído fica, e o backlog começa de onde o GSD parou
B. Não: recomeçar do zero neste trabalho
C. Manter só parte (diga qual)
D. Not yet defined
X. Other (please specify)

[Answer]: B

## Q2. [Produto] Estas partes do app atual entram no backlog mesmo não aparecendo claramente nas fases do GSD? (select all that apply)

Comparei os módulos do runmid-app com as fases do ROADMAP do Flutter. Não achei fase explícita para: "Meu Grupo" (`my-group`), códigos promocionais (`promoCode`), lista de espera (`waitlist`), alerta de integração (`integration-alert`), CTA do WhatsApp (`whatsapp-cta`) e triagem (`triage`).

A. Todas entram (paridade)
B. Só algumas (diga quais)
C. Algumas são só web ou já estão no GSD com outro nome (diga quais)
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q3. [Produto] Tudo é obrigatório para o lançamento, ou algo pode vir depois dos 100%?

A. Tudo é obrigatório (Must) para o rollout chegar a 100%
B. Algumas partes podem vir depois do lançamento (diga quais)
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Q4. [Entrega] Qual ordem de construção você prefere?

A. A ordem do plano GSD (Auth → Chat → Eventos/Plano → Strava/Health/Garmin → Assinatura → Treino/Configurações/Onboarding → WhatsApp → Lançamento)
B. Risco primeiro: lojas, compras no app e OAuth antes das telas
C. Valor primeiro: as telas mais usadas pelos corredores antes
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q5. [Entrega] Alguma capacidade tem prazo próprio?

A. None: nenhuma capacidade tem prazo próprio
B. Sim (diga qual e quando)
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Ponto de partida (Q1): recomeçar do zero; o código já feito no runmind-app-flutter não é reaproveitado (o plano GSD continua sendo a spec).
- Lacunas (Q2): Meu Grupo, códigos promocionais, lista de espera, alerta de integração, CTA do WhatsApp e triagem entram no backlog.
- Prioridade (Q3): tudo é Must para o rollout chegar a 100%.
- Ordem (Q4): a ordem do plano GSD (Auth → Chat → Eventos/Plano → Strava/Health/Garmin → Assinatura → Treino/Configurações/Onboarding → WhatsApp → Lançamento).
- Prazos (Q5): nenhuma capacidade tem prazo próprio.

- Looks correct
- Request changes

[Answer]: Looks correct
