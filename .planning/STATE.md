---
gsd_state_version: 1.0
milestone: v1.1
milestone_name: Onboarding
status: executing
stopped_at: Completed 21-02-PLAN.md
last_updated: "2026-12-14T13:22:08.975Z"
last_activity: 2026-12-14
progress:
  total_phases: 17
  completed_phases: 13
  total_plans: 27
  completed_plans: 24
  percent: 76
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-04-22)

**Core value:** Do cadastro a planilha personalizada em menos de 5 minutos -- onboarding que converte visitante em corredor ativo.
**Current focus:** Phase 21 - WhatsApp Device Settings & Re-link OTP Flow (2/3 plans executed)

## Current Position

Phase: 21 (WhatsApp Device Settings & Re-link OTP Flow) — **IN PROGRESS (2/3 plans)**
Plan: 21-02 (UI layer: UnlinkConfirmModal + 3-state WhatsAppDeviceCard + WhatsAppDeviceSection) — shipped
Status: Phase 21 in progress -- Plan 21-02 shipped (build + lint clean); the INVALID_CODE/WRONG_PASSWORD naming gap flagged by 21-01 is now resolved (renamed to INVALID_OTP/INVALID_PASSWORD); next up is 21-03 (barrel export + settings page wiring)
Last activity: 2026-12-14

Progress: [█████████░] 89%

## Performance Metrics

**Velocity:**

- Total plans completed: 16 (v1.0)
- Average duration: ~2.6 min
- Total execution time: ~13 min

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 01 | 2 | - | - |
| 02 | 2 | 4min | 2min |
| 03 | 2 | 6min | 3min |
| 04 | 1 | 3min | 3min |
| 05 | 2 | - | - |
| 06 | 1 | - | - |
| 07 | 1 | - | - |
| 17 | 3 | - | - |
| 18 | 2 | - | - |
| 19 | 2 (planned) | - | - |
| 21 | 1/3 (in progress) | 12min | 12min |

**Recent Trend:**

- Last 5 plans: 2min, 2min, 4min, 2min, 3min
- Trend: Stable

| Phase 17 P01 | 1min | 2 tasks | 5 files |
| Phase 21 P01 | 12min | 3 tasks | 4 files |
| Phase 21 P02 | 15min | 2 tasks | 5 files |

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- [v1.1]: Backend already has RunnerProfile domain model with fields (FitnessLevel, WeeklyKmCapacity, etc.) -- build API on existing model
- [v1.1]: Onboarding flow: Signup -> Step 1 (confirm name) -> Step 2 (11-question form) -> Planilha download -> Chat
- [v1.1]: Multi-repo: frontend (Next.js here) + backend (Go at /Documents/runmid/runmid-api)
- [Phase 17]: Subscription feature module follows existing stravaApi pattern with service object + React Query hooks
- [Phase 19]: WhatsApp CTA é web-only (sem Capacitor). Renderização adaptativa via Tailwind responsive classes (sem UA detection). 23h cache no token (1h margin under 24h backend TTL). Retry: false em 429/503 (sem auto-retry, mensagem específica por errorCode).
- [Phase 19]: Divergência consciente de D-F4 documentada — não existe "step de seleção Free" no onboarding atual; usar `PlanilhaScreen` como o catch-all do funil Free.
- [Phase 19]: Analytics tracker (`whatsapp_cta_clicked`) deferido — runmid-app ainda não tem SDK de tracking instalado; componente expõe prop `onCtaClick` mas não dispara nenhum evento.
- [Phase 19 Plan 02]: Theme contrast Opção B — override Tailwind arbitrary variants (`[&_a]:!bg-[#14162E] [&_a]:!text-white`) no callsite da PlanilhaScreen para forçar legibilidade sobre `bg-white`. Componente WhatsAppCTA permanece frozen. Reversível em 1 linha.
- [Phase 19 Plan 02]: showQR=false no settings success modal (modal max-w-sm não cabe layout side-by-side QR+botão). Desktop pega QR na PlanilhaScreen.
- [Phase 19 Plan 02]: Smoke test (`19-02-SMOKE-TEST.md`) é checkpoint humano — operador roda 6 cenários e sinaliza approval; agent não executa.
- [Phase 21]: [Phase 21 Plan 01] Kept whatsapp-device error-code names (INVALID_CODE/WRONG_PASSWORD) consistent with already-authored Plan 21-02 instead of runmid-api's shipped codes (INVALID_OTP/INVALID_PASSWORD) -- flagged for coordinated follow-up fix before go-live
- [Phase 21]: Resolved the INVALID_CODE/WRONG_PASSWORD cross-plan naming gap flagged by 21-01 -- renamed WhatsAppDeviceErrorCode union to INVALID_OTP/INVALID_PASSWORD matching runmid-api's shipped sentinels, before executing 21-02's UI tasks

### Pending Todos

- Phase 19 Plan 19-01 ✅ executado (3 commits: 03e6f18, 7df5ac3, a4d7a39).
- Phase 19 Plan 19-02 ✅ executado (3 commits: 91bc97c, 4396df8, aed2c3b). Smoke test handoff pendente operador.
- **Cross-repo gating**: runmid-api Phase 5 (`POST /api/v1/whatsapp/init-token`) ainda pendente — smoke test cenário 6 deferred until backend ships, cenários 1-5 cobrem via mock.
- Phase 21 Plan 21-01 ✅ executado (3 commits: 627333b, 3777052, b740a1b). Build + lint limpos.
- Phase 21 Plan 21-02 ✅ executado (3 commits: 8546518 fix preliminar + 5a11306, 8b110d2). Build + lint limpos. Próximo: 21-03 (barrel export + settings page wiring).
- **RESOLVIDO**: whatsapp-device's `WhatsAppDeviceErrorCode` union draft names (`INVALID_CODE`/`WRONG_PASSWORD`) renamed to runmid-api's shipped sentinel codes (`INVALID_OTP`/`INVALID_PASSWORD`) as a preliminary fix before 21-02 execution — see 21-02-SUMMARY.md. No longer a pending follow-up; `grep -rn "INVALID_CODE\|WRONG_PASSWORD" src/` in whatsapp-device now returns 0 matches (an unrelated `GOOGLE_HEALTH_INVALID_CODE` substring match in a different feature remains, out of scope).

### Roadmap Evolution

- Phase 8 added: Subscription Checkout UI — Conectar frontend ao módulo de subscription do runmid-api
- Phase 18 added: Tela de Consumo de Mana — seção nas configurações com consumo diário
- Phase 19 added: WhatsApp Conversion CTA — botão "Conversar no WhatsApp" pós-checkout e pós-onboarding

### Blockers/Concerns

- Backend Go repo needs to be explored for existing RunnerProfile model before Phase 5 planning
- **Cross-repo dependency (Phase 19):** `POST /api/v1/whatsapp/init-token` é entregue pela runmid-api Phase 5 (`~/Documents/runmid/runmid-api/.planning/phases/05-whatsapp-linking-endpoints/`). Plan 19-01 pode rodar a qualquer momento (build/lint são suficientes); Plan 19-02 smoke test real precisa do backend up — alternativa: mock via DevTools/MSW.

## Quick Tasks Completed

| ID | Date | Task | Commits | Status |
|---|---|---|---|---|
| 260619-fv3 | 2026-06-19 | Landing PWA install (manifest + SW + Instalar app button + iOS modal) | `ec431a9`, `8cf7da1`, `fa61dae` | |
| 261211-kvn | 2026-12-11 | RunPoints explainer na landing (seção Planos) + fix copy "calorias" leftover no LowRunPointsCard | `7ff2c95`, `293c7c7` | |
| 261211-lc6 | 2026-12-11 | Esconder auth Google + integração Google Health (flag `GOOGLE_INTEGRATION_ENABLED`) + ajuste de copy na landing | `a3c1e8e`, `956aaf4` | Verified |
| 261211-o0n | 2026-12-11 | Redesign da seção "Integrações" (card cheio da Strava + "em breve") e nova seção FAQ na landing | `e48e2ad`, `9e445c4` | |
| 261211-o8d | 2026-12-11 | Fix de 2 respostas da FAQ com claims incorretos (compartilhamento de dados, suporte via WhatsApp) | `92e3407` | |
| 261212-fh3 | 2026-12-12 | Landing polish (crítica Fable): CTA invisível, passos interativos de verdade, ticker honesto, prova social fabricada removida, links mortos do rodapé consertados, pricing consolidado 3→1 card + toggle | `0f68414`, `05be1c4`, `4d4348f` | Verified |
| 261212-rdr | 2026-12-12 | Fix bug de onboarding: Chat.tsx reavalia existência do runner_profile a cada carregamento (antes só checava 1x no callback OAuth) — usuário resetado no banco ficava preso no /chat | `36aca63` | Needs human check |
| 261212-rsp | 2026-12-12 | scripts/deploy.sh: deploy_prod() agora builda a imagem Docker local (push manual pro Artifact Registry) em vez de Cloud Build, pra reusar cache de camadas e deploys ficarem mais rápidos | `67a66b4` | |

## Session Continuity

Last session: 2026-12-14T13:20:07.364Z
Stopped at: Completed 21-02-PLAN.md
Resume file: None
