# Units Generation — Plano e Perguntas

## Plano proposto

- **Estratégia de fronteira**: 1 Unit por componente de domain-design (exceto PortalCoaching,
  já existente e não alterado), mais 1 Unit de frontend para as 4 telas do portal.
- **Granularidade**: média — cada Unit backend é um pacote Go novo dentro do runmid-api
  (sibling repo); o frontend é uma única Unit (as 4 telas + navegação lateral são fortemente
  acopladas pela mesma navegação nova).
- **Units propostas** (5):
  1. `u1-classification` (service) — ClassificationComponent
  2. `u2-group-management` (service) — GroupManagementComponent
  3. `u3-clinical-triage` (service) — ClinicalTriageComponent
  4. `u4-exceptions-queue` (service) — ExceptionsQueueComponent (depende das 3 acima)
  5. `u5-portal-trainer-ui` (ui) — navegação + 4 telas no runmid-app (depende das 4 acima)
- **Modelo de deploy**: todas as 4 Units de backend fazem parte do mesmo deployable
  (`runmid-api`, já existente); a Unit de UI faz parte do deployable `runmid-app` existente.
  Nenhuma Unit introduz um novo serviço implantável separado nesta intent.

## Q1. A estratégia e a lista de 5 Units acima fazem sentido?

A. Approve Plan
B. Revise Plan (diga o que mudar)

[Answer]: A. Approve Plan

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
