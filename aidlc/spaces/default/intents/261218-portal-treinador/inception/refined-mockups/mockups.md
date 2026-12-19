# Refined Mockups — Portal do Treinador (RunMind)

Mid-fidelidade, desktop apenas, Radix UI + Tailwind CSS + CVA. Evolui os wireframes de baixa
fidelidade (ideation/rough-mockups) com os 5 estados de tela e as decisões desta etapa.

## Tela 1 — Dashboard dos 12 Grupos (US1.1)

- **Sucesso**: contador de fila de exceções em destaque (topo, por urgência) + grid de 12
  cards de grupo (status aprovado/pendente).
- **Carregando**: skeleton screens nos cards de grupo e no bloco do contador. [Q4]
- **Erro**: se o contador da fila falhar ao carregar, um banner de erro aparece no topo da
  tela com um botão "Tentar novamente"; o contador mantém o último valor conhecido, marcado
  visualmente como desatualizado, até que o retry tenha sucesso. [Q5; AC1.1.5]
- **Vazio**: não se aplica (os 12 grupos sempre existem).
- **Clique num card**: navega para a página de detalhe do grupo (`/portal/trainer/groups/[id]`).
  [Q3]

## Tela 2 — Detalhe do Grupo (US1.2, US1.3)

- **Sucesso**: abas "Plano-base" / "Classificação" / "Casos deste grupo"; editor de
  perfis/regras já existente vive aqui (FR1.3).
- **Editar plano-base**: botão "Editar plano" abre um **modal dedicado** com o texto completo
  das 12 semanas (texto livre por semana). [Q2]
- **Estado misto** (classificação automática + manual no mesmo grupo): cada corredor na lista
  exibe um badge — "🤖 Automático" ou "✋ Manual". [Q6]
- **Erro/fallback**: se a classificação automática falhar para um corredor, aviso inline com
  ação "Atribuir manualmente".
- **Carregando**: skeleton na lista de corredores e no bloco do plano-base.

## Tela 3 — Triagem de Segurança Clínica (US1.4)

- **Sucesso**: tabela de casos (corredor, sinal, status, ação).
- **Abrir um caso**: abre em **modal** sobre a lista, com disclaimer de não responsabilidade
  clínica sempre visível, campo de laudo/liberação e status (`aguardando laudo` /
  `liberado` / `restrito`), sem SLA formal. [Q7]
- **Vazio**: "Nenhum sinal clínico reportado no momento."
- **Carregando**: skeleton na tabela.

## Tela 4 — Fila de Exceções Consolidada (US1.5)

- **Sucesso**: lista filtrável por urgência e grupo; cada item abre o caso na tela de origem.
- **Vazio**: "Nenhuma exceção pendente — tudo em dia."
- **Carregando**: skeleton na lista.
- **Erro**: mesmo padrão de banner + botão "Tentar novamente" + último valor conhecido da
  Tela 1 (a contagem desta tela e o destaque do Dashboard compartilham a mesma fonte de dados).
  [AC1.1.5]

## Assumptions & Open Questions

None.
