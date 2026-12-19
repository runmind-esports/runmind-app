# Refined Mockups & UX Design — Questions

## Q1. O que já está respondido pelos artefatos anteriores

- Design system: Radix UI + Tailwind CSS + CVA, já em uso no portal. (team-practices.md, wireframes.md)
- Dispositivo: desktop apenas, sem versão mobile. (rough-mockups-questions.md)
- Acessibilidade: WCAG 2.1 AA padrão, sem requisito adicional. (rough-mockups-questions.md)
- As 5 histórias (US1.1–US1.5) e seus critérios de aceitação, incluindo os 3 pontos sinalizados pela revisão dos wireframes (falta estado de erro na fila/dashboard, falta estado de carregamento, falta estado misto automático+manual). (stories.md, rough-mockups reviews)

- A. All correct
- B. Some need changing (say which and how)
- X. Other (please specify)

[Answer]: A. All correct

## Q2. [Design] Como deve funcionar a edição do plano-base de 12 semanas (texto livre por semana, FR3.1)?

A. Inline — o texto de cada semana é editável diretamente na própria tela do grupo, sem modal
B. Modal dedicado — clicar em "Editar plano" abre um modal com o texto completo das 12 semanas
C. Not yet defined
X. Other (please specify)

[Answer]: B. Modal dedicado — clicar em "Editar plano" abre um modal com o texto completo das 12 semanas

## Q3. [Design] Ao clicar num card de grupo no Dashboard, o que acontece?

A. Navega para uma página de detalhe do grupo (nova rota, ex.: `/portal/trainer/groups/[id]`)
B. Expande inline no próprio Dashboard, sem navegação
C. Not yet defined
X. Other (please specify)

[Answer]: A. Navega para uma página de detalhe do grupo (nova rota, ex.: `/portal/trainer/groups/[id]`)

## Q4. [Design] Estado de carregamento: qual padrão visual pros cards de grupo e pra lista da fila de exceções enquanto os dados carregam?

A. Skeleton screens (blocos cinza no formato do conteúdo final) — padrão recomendado no guia de wireframing
B. Spinner simples centralizado
C. Not yet defined
X. Other (please specify)

[Answer]: A. Skeleton screens (blocos cinza no formato do conteúdo final) — padrão recomendado no guia de wireframing

## Q5. [Design] Estado de erro no contador da fila de exceções (achado da revisão dos wireframes, R-01): como deve aparecer?

A. Mensagem inline no lugar do contador, com botão "Tentar novamente"
B. Banner de erro no topo da tela, contador permanece com o último valor conhecido (marcado como desatualizado)
C. Not yet defined
X. Other (please specify)

[Answer]: B. Banner de erro no topo da tela, contador permanece com o último valor conhecido (marcado como desatualizado)

## Q6. [Design] Estado misto (corredores classificados automaticamente e manualmente no mesmo grupo — achado R-03): como distinguir visualmente?

A. Badge/ícone por linha de corredor (ex.: "🤖 Automático" / "✋ Manual")
B. Duas seções separadas dentro da tela do grupo (uma lista "Automáticos", outra "Manuais")
C. Not yet defined
X. Other (please specify)

[Answer]: A. Badge/ícone por linha de corredor (ex.: "🤖 Automático" / "✋ Manual")

## Q7. [Design] Ao abrir um caso de triagem de segurança clínica (FR4), a interação é:

A. Modal — abre um modal sobre a lista da aba de Triagem
B. Página dedicada — navega para uma página própria do caso
C. Not yet defined
X. Other (please specify)

[Answer]: A. Modal — abre um modal sobre a lista da aba de Triagem

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
