# Rough Mockups & Concept Visualization — Questions

## Q1. O que já está respondido pelos artefatos anteriores

- Design system do portal: Radix UI + Tailwind CSS + CVA, já em uso (editor de perfis/regras, CRUD de usuários do portal, login). (Product-Definition/technical-environment.md — Frameworks and Libraries)
- Telas já construídas: login (admin/treinador), CRUD de usuários do portal, editor de perfis/grupos e regras de progressão, atribuição manual de grupo por atleta. (intent-backlog.md — item 6, item 2)
- Telas novas que este MVP precisa (do intent-backlog.md): revisão da classificação automática (item 1), prescrição por grupo com aceite do Joelson (item 3), aba de triagem de segurança clínica (item 4), fila de exceções consolidada (item 5).
- Usuário principal do portal: o Joelson (RT), com Marcos e Douglas como usuários administrativos. (stakeholder-map.md)

- A. All correct
- B. Some need changing (say which and how)
- X. Other (please specify)

[Answer]: A. All correct

## Q2. [Design] Qual o fluxo principal (happy path) do Joelson no dia a dia, depois do lançamento?

A. Login → fila de exceções consolidada (ponto de entrada único) → abre um caso → revisa/decide (classificação, prescrição ou alerta clínico)
B. Login → dashboard por grupo (12 grupos) → entra em um grupo → revisa a prescrição e os casos daquele grupo
C. Not yet defined
X. Other (please specify)

[Answer]: B. Login → dashboard por grupo (12 grupos) → entra em um grupo → revisa a prescrição e os casos daquele grupo

## Q3. [Design] Qual a hierarquia de informação mais importante na tela principal do Joelson — o que ele precisa ver primeiro ao abrir o portal?

A. Quantidade de casos pendentes na fila de exceções (priorizados por urgência clínica)
B. Status dos 12 grupos (quantos planos-base já aprovados vs. pendentes)
C. Ambos com peso igual, lado a lado
D. Not yet defined
X. Other (please specify)

[Answer]: A. Quantidade de casos pendentes na fila de exceções (priorizados por urgência clínica)

## Q4. [Design] Que dispositivo/form factor o portal do treinador precisa suportar?

A. Desktop apenas — o Joelson revisa no computador, sem necessidade de versão mobile
B. Desktop com layout responsivo básico para tablet (sem necessidade de mobile completo)
C. Mobile-first — o Joelson pode precisar revisar pelo celular com frequência
D. Not yet defined
X. Other (please specify)

[Answer]: A. Desktop apenas — o Joelson revisa no computador, sem necessidade de versão mobile

## Q5. [Acessibilidade] Há requisito de acessibilidade específico além do padrão WCAG 2.1 AA já assumido pelo framework (ex.: suporte a leitor de tela, navegação só por teclado)?

A. Não, WCAG 2.1 AA padrão é suficiente — só o Joelson/Marcos/Douglas usam o portal, sem requisito adicional conhecido
B. Sim, há um requisito adicional (especifique)
C. Not yet defined
X. Other (please specify)

[Answer]: A. Não, WCAG 2.1 AA padrão é suficiente — só o Joelson/Marcos/Douglas usam o portal, sem requisito adicional conhecido

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
