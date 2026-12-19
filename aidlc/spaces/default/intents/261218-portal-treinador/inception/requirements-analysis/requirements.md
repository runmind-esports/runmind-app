# Requirements — Portal do Treinador (RunMind)

## Intent Analysis

O objetivo de negócio é dar ao Joelson (Responsável Técnico, CREF) um canal estruturado pra
registrar, revisar e aprovar o método de treino aplicado pela IA em escala — por grupo, não
por corredor — cumprindo a exigência legal do CREF e viabilizando o lançamento de 04/01/2027.
As 4 capacidades desta intent (classificação automática, prescrição por grupo, triagem
clínica, fila de exceções) não existem hoje em nenhuma forma no código (codekb/runmid-app/
business-overview.md); o objetivo não é "construir uma feature a mais" no `TrainerPortal.tsx`
existente, e sim dar ao Portal do Treinador uma navegação própria que comporte esse novo
escopo. [Q1], [Q2]

## Functional Requirements

### FR1 — Navegação do Portal do Treinador

- **FR1**: O sistema deve substituir as abas internas atuais do `TrainerPortal.tsx` por uma
  navegação lateral própria do Portal do Treinador, com 4 itens: Dashboard, Grupos, Fila de
  Exceções, Triagem de Segurança. [Q2]
  - **FR1.1**: O Dashboard deve exibir, com destaque acima do grid de grupos, a contagem de
    casos pendentes na fila de exceções, priorizados por urgência clínica. [wireframes.md —
    Screen 1]
  - **FR1.2**: O Dashboard deve exibir o status de cada um dos 12 grupos (aprovado/pendente).
    [wireframes.md — Screen 1]
  - **FR1.3**: O editor de perfis e regras já construído (hoje em `TrainerPortal.tsx`) passa a
    viver dentro da tela de cada grupo, junto com o plano-base do grupo (item "Grupos" da nova
    navegação) — não ganha item próprio nem permanece fora desta navegação. [Douglas, decisão
    direta]

### FR2 — Classificação Automática de Corredores

- **FR2**: O sistema deve classificar automaticamente cada corredor em 1 de 12 grupos de
  largada (3 níveis × 4 distâncias), a partir da anamnese esportiva e do resultado do teste de
  3km (via Strava/Garmin). [intent-statement.md, scope-document.md]
  - **FR2.1**: A classificação automática deve ser implementada como um módulo novo no backend
    `runmid-api` (ex.: `internal/classification/`), com `portal-coaching` apenas consumindo o
    resultado. [Q4]
  - **FR2.2**: Os cortes de tempo do teste de 3km (por nível/distância) e a fórmula de
    conversão de pace em zonas de treino devem ser parâmetros configuráveis no backend, não
    valores fixos no código — o status de definição desses valores pelo Joelson é incerto no
    momento deste intake. [Q3, assumption]
  - **FR2.3**: Quando a classificação automática falhar ou não puder ser calculada para um
    corredor, o sistema deve permitir a atribuição manual de grupo (já construída) como
    fallback, sem bloquear o fluxo do corredor. [scope-document.md — Dependency Chain]
  - **FR2.4**: O Joelson deve poder ver, na tela de detalhe do grupo, os corredores
    classificados automaticamente e os atribuídos manualmente dentro do mesmo grupo
    (estado misto). [rough-mockups — review R-03]

### FR3 — Prescrição por Grupo (Plano de 12 Semanas)

- **FR3**: O sistema deve permitir que o Joelson revise e aprove um plano-base de treino de 12
  semanas por grupo (não por atleta individual). [intent-statement.md]
  - **FR3.1**: O plano-base deve ser editável como texto livre por semana (markdown/texto
    corrido), sem campos estruturados — mesmo padrão hoje usado em `Rule`/`CoachingProfile`.
    [Q7]
  - **FR3.2**: Após o Joelson aprovar (ou ajustar) o plano-base de um grupo, todo novo corredor
    classificado nesse grupo deve receber o plano aprovado diretamente, sem revisão individual.
    Quando o Joelson edita e republica um plano-base já aprovado, a edição é **retroativa e
    imediata**: substitui o plano em vigor para todos os corredores já classificados naquele
    grupo, não só para os que entrarem depois. O sistema não precisa manter um histórico de
    versões anteriores do plano-base. [intent-statement.md; Douglas, decisão direta]
  - **FR3.3**: O Joelson pode editar e publicar o plano-base de um grupo sem exigir aprovação
    adicional de nenhum outro papel (ex.: Marcos); cada publicação aplica-se imediatamente a
    todo o grupo, conforme FR3.2. [Q5]

### FR4 — Triagem de Segurança Clínica

- **FR4**: O sistema deve apresentar uma aba dedicada de triagem de segurança clínica para
  sinais reportados por corredores (ex.: lesão, pós-cirurgia). [scope-document.md]
  - **FR4.1**: Cada caso de triagem deve ter um campo para anexar laudo médico/liberação e um
    status (`aguardando laudo` / `liberado` / `restrito`). [Q6]
  - **FR4.2**: O sistema não impõe um SLA formal de resposta nem escalonamento automático a um
    segundo responsável — a resposta é best-effort do Joelson, neste MVP. [Q6]
  - **FR4.3**: Toda tela de triagem deve exibir um disclaimer de não responsabilidade clínica,
    sempre visível ao abrir um caso. [wireframes.md — Screen 3]

### FR5 — Fila de Exceções Consolidada

- **FR5**: O sistema deve consolidar, numa fila única, os casos pendentes de qualquer um dos
  fluxos (classificação com falha, prescrição pendente, triagem clínica), filtráveis por
  urgência e por grupo. [scope-document.md, wireframes.md — Screen 4]
  - **FR5.1**: Cada item da fila deve indicar a urgência (alta/média/baixa) e permitir abrir o
    caso correspondente diretamente na tela de origem. [wireframes.md — Screen 4]
  - **FR5.2**: A contagem total da fila deve alimentar o destaque do Dashboard (FR1.1).

## Non-Functional Requirements

- **NFR1 (Segurança/LGPD)**: Dados de saúde (anamnese, condições clínicas) são dado sensível
  sob a LGPD; o acesso a eles deve ser restrito aos papéis `admin`/`trainer` do portal, sem
  meta numérica adicional definida neste intake. [Q8, scope-document.md]
- **NFR2 (Disponibilidade)**: O portal deve estar disponível durante o período de lançamento
  ao vivo (04/01/2027), sem meta numérica (% de uptime) definida neste intake — fica para Build
  and Test avaliar com base na infraestrutura atual (Cloud Run, instância única). [Q8]
- **NFR3 (Latência)**: Respostas da Kili no WhatsApp devem ocorrer em tempo hábil, sem meta
  numérica (ms/segundos) definida neste intake. [Q8]
- **NFR4 (Manutenibilidade)**: O código deve seguir as convenções já afirmadas do time — sem
  ORM no backend Go, módulos por feature no frontend com barrel `index.ts`, ESLint
  (`next/core-web-vitals`) como único gate de lint, sem formatter adicional. [team-practices.md]

## Constraints

- Stack obrigatória: TypeScript/Next.js 14 (frontend), Go/Gin (backend), Postgres via Neon,
  GCP (Cloud Run). [codekb/runmid-app/technology-stack.md]
- Prazos: code freeze em 31/12/2026, go/no-go em 02/01/2027, lançamento em 04/01/2027.
  [intent-statement.md]
- Deploy: dois caminhos legítimos coexistem (GitHub Actions automático + script manual) —
  qualquer novo código deve funcionar nos dois. [team-practices.md]
- Jeito de trabalhar: push direto em `main`, sem processo de PR, nem para esta feature.
  [team-practices.md]
- Walking skeleton obrigatório: cada capacidade nova (FR2–FR5) deve começar por uma fatia
  mínima fim-a-fim antes de entrar em detalhe. [project.md — Mandated]
- Metodologia de teste: test-after, revisão manual/UAT como gate, sem suite automatizada nova
  nesta feature. [team-practices.md]
- Disponibilidade do Joelson limitada a ~8h/semana na Fase 1, período que cai sobre o Natal/Ano
  Novo — risco aceito, sem mudança no plano de entrega. [raid-log.md — R4]

## Assumptions

- Os cortes de tempo do teste de 3km e a fórmula de conversão de pace em zonas continuam
  pendentes de definição do Joelson; o sistema trata esses valores como configuráveis, não
  hardcoded, até que sejam fornecidos. [FR2.2]
- Nenhum SLA formal de resposta existe para a triagem clínica neste MVP; a resposta é
  best-effort do Joelson. [FR4.2]
- O Joelson tem autonomia total para editar/publicar perfis, grupos e planos, sem aprovação
  adicional de Marcos. [FR3.3]

## Out of Scope

- Biblioteca de treinos completa (25-40 templates) — pós-beta.
- Voz do Joelson (respostas por áudio) integrada à Kili — pós-lançamento.
- Rastreamento de conformidade regra×treino prescrito — Fase 2+.
- Subgrupos de refinamento dentro dos 12 grupos — após o 1º ciclo completo.
- Planos de montanha/ultra — fase própria, depois.
- Extração do Portal para app/serviço próprio (monorepo split) — débito técnico documentado,
  fora de escopo deste MVP. [constraint-register.md]
- Formalização de revisão por PR, introdução de Prettier, ou lint no caminho de deploy manual —
  o time confirmou que nenhum desses deve mudar nesta feature. [team-practices.md]

## Open Questions

- OQ-B-9 / OQ-B-3: cortes de tempo do teste de 3km por nível/distância e fórmula de conversão
  de pace em zonas — status de definição pelo Joelson incerto neste intake (Q3: "Not yet
  defined"). Precisa ser resolvido antes do Code Generation do módulo de classificação.
- OQ-B-5: se corredores de 21km/42km precisam de reavaliação no meio do ciclo de 12 semanas —
  não coberto por este intake; permanece em aberto em `Product-Definition/open-questions.md`.
- OQ-B-10 (parcial): o processo de escalonamento clínico detalhado (quem é notificado, em que
  ordem, se um caso não é respondido) permanece sem SLA formal (ver FR4.2) — o time pode querer
  revisitar isso após observar o volume real de casos pós-lançamento.
