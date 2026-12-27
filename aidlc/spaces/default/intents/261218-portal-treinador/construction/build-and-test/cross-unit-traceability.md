# Cross-Unit Final Coverage Gate — Portal do Treinador (RunMind)

Saída de `aidlc engine sensor-traceability --stage build-and-test`, com verificação de que os
arquivos apontados existem de fato em disco (conferido nesta etapa).

## Verdito

**PASS, com ressalva** — os 15 FRs e as 21 ACs estão com cobertura `OK`. O sensor reporta
`pass: false` apenas por NFR1–NFR4 não terem linha própria neste gate (eles não têm
sub-requisitos `NFR{n}.{m}`, então não são auto-detectáveis pela mesma lógica); são tratados
explicitamente na Target Verification Matrix de `build-and-test-summary.md`, com evidência e
veredito individual — nenhum é um gap real sem explicação.

## Cobertura FR → AC

| FR | Coberto via | Status |
|---|---|---|
| FR1.1 | AC1.1.1–AC1.1.5 | OK |
| FR1.2 | AC1.1.1–AC1.1.5 | OK |
| FR1.3 | AC1.1.1–AC1.1.5 | OK |
| FR2.1 | AC1.2.1–AC1.2.4 | OK |
| FR2.2 | AC1.2.1–AC1.2.4 | OK |
| FR2.3 | AC1.2.1–AC1.2.4 | OK |
| FR2.4 | AC1.2.1–AC1.2.4 | OK |
| FR3.1 | AC1.3.1–AC1.3.4 | OK |
| FR3.2 | AC1.3.1–AC1.3.4 | OK |
| FR3.3 | AC1.3.1–AC1.3.4 | OK |
| FR4.1 | AC1.4.1–AC1.4.4 | OK |
| FR4.2 | AC1.4.1–AC1.4.4 | OK |
| FR4.3 | AC1.4.1–AC1.4.4 | OK |
| FR5.1 | AC1.5.1–AC1.5.4 | OK |
| FR5.2 | AC1.5.1–AC1.5.4 | OK |

## Cobertura por critério de aceitação

| AC | Owning stage | Arquivo | Existe em disco? |
|---|---|---|---|
| AC1.1.1 | code-generation | `src/features/portal-auth/components/PortalSidebar.tsx` | ✅ |
| AC1.1.2 | code-generation | `src/features/portal-trainer/components/ExceptionsCounter.tsx` | ✅ |
| AC1.1.3 | code-generation | `src/features/portal-trainer/components/GroupsDashboard.tsx` | ✅ |
| AC1.1.4 | code-generation | `src/features/portal-trainer/components/GroupDetailPage.tsx` | ✅ |
| AC1.1.5 | code-generation | `src/features/portal-trainer/components/ExceptionsCounter.tsx` | ✅ |
| AC1.2.1 | code-generation | `runmid-api/internal/classification/usecases/classify.go` | ✅ |
| AC1.2.2 | code-generation | `runmid-api/internal/classification/adapters/config.go` | ✅ |
| AC1.2.3 | code-generation | `runmid-api/internal/groupmanagement/usecases/assign_manual.go` | ✅ |
| AC1.2.4 | code-generation | `src/features/portal-trainer/components/AthleteRow.tsx` | ✅ |
| AC1.3.1 | code-generation | `src/features/portal-trainer/components/PlanEditModal.tsx` | ✅ |
| AC1.3.2 | code-generation | `runmid-api/internal/groupmanagement/domain/grupo.go` | ✅ |
| AC1.3.3 | code-generation | `runmid-api/internal/groupmanagement/usecases/update_plan.go` | ✅ |
| AC1.3.4 | code-generation | `runmid-api/internal/groupmanagement/usecases/update_plan.go` | ✅ |
| AC1.4.1 | code-generation | `runmid-api/internal/clinicaltriage/usecases/update_case.go` | ✅ |
| AC1.4.2 | code-generation | `runmid-api/internal/clinicaltriage/domain/triage_case.go` | ✅ |
| AC1.4.3 | code-generation | `src/features/portal-trainer/components/TriageCaseModal.tsx` | ✅ |
| AC1.4.4 | code-generation | `src/features/portal-trainer/components/TriagePage.tsx` | ✅ |
| AC1.5.1 | code-generation | `src/features/portal-trainer/components/ExceptionsQueueList.tsx` | ✅ |
| AC1.5.2 | code-generation | `src/features/portal-trainer/components/ExceptionsQueueList.tsx` | ✅ |
| AC1.5.3 | code-generation | `src/features/portal-trainer/components/ExceptionsCounter.tsx` | ✅ |
| AC1.5.4 | code-generation | `src/features/portal-trainer/components/ExceptionsQueuePage.tsx` | ✅ |

Nenhum item entregue (`handed_off`) a outra Unit — não há Unit nesta construção (zero-Unit,
escopo `express`).

## NFRs (sem sub-requisito, tratados fora deste formato FR/AC)

Ver `build-and-test-summary.md` → Target Verification Matrix: NFR1 (Met), NFR2 (Met,
qualitativo), NFR3 (N/A, fora do escopo da feature), NFR4 (Met).

## Elementos não cobertos

Nenhum FR ou AC descoberto. O único gap reportado pelo sensor (NFR1–NFR4 sem linha própria) é
tratado e explicado acima — não é um elemento de requisito funcional ou critério de aceitação
sem código correspondente.
