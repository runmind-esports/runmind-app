# Requirements Analysis — Questions

## Q1. O que já está respondido pelos artefatos anteriores e pelo CodeKB

- Papéis e autenticação do portal: `admin` e `trainer`, JWT próprio de 7 dias sem refresh, separado da identidade do corredor. (codekb/runmid-app/architecture.md)
- As 4 capacidades desta intent não existem em nenhuma forma no código hoje: classificação automática, "plano de treino" estruturado (hoje `Rule`/`CoachingProfile` são só texto pro prompt da IA), triagem clínica, fila de exceções consolidada. (codekb/runmid-app/business-overview.md)
- Padrão arquitetural a replicar para as novas telas: serviço Axios + hook React Query + invalidação de cache, como já feito em `coachingApi.ts`/`useCoaching.ts`. (codekb/runmid-app/architecture.md)
- Práticas do time pra esta feature: push direto em main, walking skeleton sempre (fatia mínima fim-a-fim por capacidade), test-after com revisão manual/UAT, sem suite nova. (team-practices.md)
- Fronteira de escopo (scope-document.md) e sequenciamento risco-primeiro (classificação automática entra primeiro).

- A. All correct
- B. Some need changing (say which and how)
- X. Other (please specify)

[Answer]: A. All correct

## Q2. [Design/Arquitetura] O portal do treinador hoje tem uma navegação fragmentada (`TrainerPortal.tsx` com abas internas, sem um shell lateral único). Os wireframes desta intent desenham uma navegação lateral própria com 4 itens (Dashboard, Grupos, Fila de Exceções, Triagem de Segurança). Isso deve:

A. Criar uma navegação lateral nova e própria do Portal do Treinador, substituindo as abas internas atuais do `TrainerPortal.tsx`
B. Reaproveitar a estrutura de abas já existente em `TrainerPortal.tsx`, adicionando as 4 áreas novas como abas
C. Not yet defined
X. Other (please specify)

[Answer]: A. Criar uma navegação lateral nova e própria do Portal do Treinador, substituindo as abas internas atuais do `TrainerPortal.tsx`

## Q3. [Produto] As pendências do Joelson sobre a classificação automática — cortes de tempo do teste de 3km por nível/distância (OQ-B-9) e fórmula de conversão de pace em zonas (OQ-B-3) — ainda estão em aberto, ou foram resolvidas desde a reunião de 18/12?

A. Ainda em aberto — o requisito funcional precisa prever que esses valores são configuráveis/editáveis depois, não hardcoded
B. Já foram resolvidas — vou fornecer os valores agora (especifique)
C. Not yet defined
X. Other (please specify)

[Answer]: C. Not yet defined

## Q4. [Arquitetura] Hoje não existe nenhum contrato de API pras 4 capacidades novas. A classificação automática do corredor (anamnese + teste de 3km) deveria, como requisito funcional, ser implementada como:

A. Novo módulo no backend `runmid-api` (ex.: `internal/classification/`), com `portal-coaching` apenas consumindo o resultado
B. Extensão do módulo `portal-coaching` existente, adicionando a lógica de classificação ali
C. Not yet defined — fica para a fase de arquitetura (Domain Design) decidir
X. Other (please specify)

[Answer]: A. Novo módulo no backend `runmid-api` (ex.: `internal/classification/`), com `portal-coaching` apenas consumindo o resultado

## Q5. [Produto] Nível de autonomia do Joelson (OQ-B-12): ele pode editar e publicar mudanças em perfis/grupos/planos de treino sem aprovação adicional, ou toda mudança precisa de aprovação do Marcos antes de valer pros corredores?

A. Autonomia total — Joelson edita e publica sem aprovação adicional
B. Toda mudança de grupo/plano precisa de aprovação do Marcos antes de valer
C. Not yet defined
X. Other (please specify)

[Answer]: A. Autonomia total — Joelson edita e publica sem aprovação adicional

## Q6. [Produto] Processo de escalonamento clínico (OQ-B-10): quando um sinal clínico grave é reportado, quais campos/SLA mínimos este requisito precisa cobrir?

A. Campo pra anexar laudo médico/liberação + status (aguardando/liberado/restrito) + sem SLA formal de resposta definido ainda (best-effort do Joelson)
B. O mesmo de A, mais um SLA de resposta definido (ex.: 24h) e notificação a um segundo responsável se o SLA estourar
C. Not yet defined
X. Other (please specify)

[Answer]: A. Campo pra anexar laudo médico/liberação + status (aguardando/liberado/restrito) + sem SLA formal de resposta definido ainda (best-effort do Joelson)

## Q7. [Produto] O "plano de treino de 12 semanas por grupo" é hoje só texto (prompt da IA). Que nível de estrutura o Joelson precisa pra revisar/editar um plano-base?

A. Texto livre por semana (markdown/texto corrido), sem campos estruturados — mais rápido de implementar, replica o padrão atual de `Rule`
B. Estrutura por semana com campos (tipo de treino, distância/duração, intensidade) — mais trabalho de implementação, mas dá mais controle e permite validação
C. Not yet defined
X. Other (please specify)

[Answer]: A. Texto livre por semana (markdown/texto corrido), sem campos estruturados — mais rápido de implementar, replica o padrão atual de `Rule`

## Q8. [NFR] O scope-document.md já prioriza segurança/LGPD, disponibilidade e latência como não funcionais do MVP, mas sem números. Há algum alvo concreto (ex.: tempo de resposta da Kili, % de disponibilidade) que você já tem em mente, ou isso fica em aberto pra Build and Test decidir com base no que a infraestrutura atual (Cloud Run, 1 instância) já entrega?

A. Sem alvo numérico específico — manter qualitativo por enquanto (segurança/LGPD, disponibilidade, latência "aceitável")
B. Tenho números em mente (especifique)
C. Not yet defined
X. Other (please specify)

[Answer]: A. Sem alvo numérico específico — manter qualitativo por enquanto (segurança/LGPD, disponibilidade, latência "aceitável")

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
