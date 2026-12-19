# Unit of Work — Portal do Treinador (RunMind)

As 5 Units abaixo realizam os 5 componentes definidos em `components.md` e cobrem os
requisitos funcionais de `requirements.md` (FR1–FR5).

| Unit ID | Directory | Kind | Complexity | Repos |
|---|---|---|---|---|
| U1 | u1-classification | service | L | runmid-api/internal/classification |
| U2 | u2-group-management | service | M | runmid-api/internal/groupmanagement |
| U3 | u3-clinical-triage | service | M | runmid-api/internal/clinicaltriage |
| U4 | u4-exceptions-queue | service | S | runmid-api/internal/exceptionsqueue |
| U5 | u5-portal-trainer-ui | ui | L | runmid-app/src/features/portal-trainer (novo) |

## U1 — u1-classification (ClassificationComponent)

- **Responsibilities**: processar anamnese + teste de 3km; aplicar cortes/fórmula de zonas
  configuráveis; registrar `Classification` (automática/falha) por corredor.
- **Deployment**: embutida no deployable `runmid-api` existente (sem novo serviço).
- **Complexity**: L — parâmetros de método ainda pendentes do Joelson (ver raid-log.md R1),
  integração com Strava/Garmin.
- **Implementation notes**: expor os cortes/fórmula como configuração, não hardcoded (FR2.2).

## U2 — u2-group-management (GroupManagementComponent)

- **Responsibilities**: manter os 12 `Grupo` fixos e seus planos-base; resolver
  `CoachingProfile` por nível (ADR-001); atribuição manual de corredor a grupo (fallback).
- **Deployment**: embutida no `runmid-api` existente.
- **Complexity**: M.
- **Implementation notes**: edição de plano-base é retroativa e imediata, sem versionamento
  (FR3.2).

## U3 — u3-clinical-triage (ClinicalTriageComponent)

- **Responsibilities**: registrar e acompanhar `TriageCase`; status aguardando laudo/liberado/
  restrito; sem SLA formal.
- **Deployment**: embutida no `runmid-api` existente.
- **Complexity**: M — dado sensível (LGPD), requer atenção a controle de acesso.

## U4 — u4-exceptions-queue (ExceptionsQueueComponent)

- **Responsibilities**: agregação em tempo real de pendências de U1/U2/U3 (sem entidade
  própria, ADR-002).
- **Deployment**: embutida no `runmid-api` existente.
- **Complexity**: S — lógica de consulta/agregação, sem modelo de dados próprio.

## U5 — u5-portal-trainer-ui (frontend)

- **Responsibilities**: navegação lateral nova (Dashboard, Grupos, Fila de Exceções, Triagem)
  substituindo as abas do `TrainerPortal.tsx`; as 4 telas refinadas (mockups.md/
  interaction-spec.md), incluindo os estados de erro/loading/vazio/parcial.
- **Deployment**: embutida no `runmid-app` existente (módulo de feature novo
  `portal-trainer`, reaproveitando `portal-coaching` já existente para o editor de
  perfis/regras dentro da tela de Grupo).
- **Complexity**: L — 4 telas novas + integração com 4 APIs de backend novas.

## Assumptions & Open Questions

None.
