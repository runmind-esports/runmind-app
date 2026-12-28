## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-27T22:29:11Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u8-chat/functional-design/functional-spec.md > Endpoints usados, linha "Renomear" | A spec diz `PUT /api/v1/chat/conversations/{id}/title`, mas a web (`src/features/chat/services/chatApi.ts`, `updateConversationTitle`) usa `PATCH` nessa rota. A spec afirma que os endpoints "são os mesmos da web", então o verbo está errado. | Trocar para `PATCH` (ou confirmar no `chat-agent` e registrar a fonte). | New |
| R-02 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u8-chat/functional-design/functional-spec.md > Endpoints usados, linha "Mover para projeto" | A spec diz `POST /conversations/{id}/move`, mas a web (`projectsApi.ts`, `moveConversation`) usa `PATCH`. Quem implementar pela spec chamará um verbo que a web não usa. | Trocar para `PATCH` e conferir o corpo da requisição. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u8-chat/functional-design/functional-spec.md > Fluxo 4 e Fluxo 7 | O cartão C8 usa o rótulo "Fazer upgrade" (spec, AC4.1.5), enquanto `unit-of-work.md` U8 diz "Ver planos". Além disso, a conexão "Conectar" do W13 abre a aba Integrações sem citar a rota nem o contrato que a nomeia. | Alinhar o rótulo ao mockup C8 e citar a rota de Integrações do contrato 6. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u8-chat/functional-design/functional-spec.md > Fluxo 3 e Máquina de estados | Os campos de cada um dos 19 tipos de bloco não estão definidos. Também falta dizer como "saldo esgotado" é detectado numa resposta 200. | Deixar explícito, no plano de código, a conferência dos campos e do sinal de saldo no `chat-agent`. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Conferência manual de endpoints contra `src/features/chat/services` | 2 verbos divergentes (rename, move) | Dois Major; os demais endpoints e as regras de `imageValidation.ts` (tipos, 20 MB, 32 MB, 5 arquivos) batem. |
| Cobertura de AC4.1.1 a AC4.1.8 | Todas mapeadas na spec e em `traceability.json` | Sem critério órfão. |

### Summary

A spec cobre todos os critérios da US4.1 e sustenta o desenho, mas dois verbos HTTP (renomear e mover) divergem da web que ela diz espelhar. São dois Major, dentro do limite para READY, e devem ser corrigidos antes do código.
