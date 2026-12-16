---
phase: 19-whatsapp-deep-link-handler
verified: 2026-05-22T00:00:00Z
status: human_needed
score: 8/8 must-haves verified (1 still requires operator smoke test)
overrides_applied: 0
re_verification:
  previous_status: none
  previous_score: n/a
  gaps_closed: []
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "Smoke test runbook (.planning/phases/19-whatsapp-deep-link-handler/19-02-SMOKE-TEST.md) — 6 cenários"
    expected: "Mobile e desktop renderizam corretamente em ambas surfaces; QR scanneável; error states 429/503/500 mostram i18n correto; CTA abre wa.me em nova aba."
    why_human: "Validação visual (contraste em bg-white), comportamento real do `<a target=\"_blank\">` em mobile (abre app WhatsApp), QR readable por câmera de celular real, mocking de respostas 429/503 no DevTools — nada disso é testável programaticamente sem rodar `npm run dev` + browser."
  - test: "Cross-repo end-to-end real (Cenário 6 do smoke test)"
    expected: "Quando runmid-api Phase 5 estiver deployada, `POST /api/v1/whatsapp/init-token` retorna `{token, walink, expiresAt}` e o botão abre WhatsApp com mensagem `runmid-init-{token}` pré-preenchida."
    why_human: "Requer deploy do runmid-api (Phase 5 está code-complete mas SUMMARY do runmid-app declara 'pendente de deploy'). Sem backend up, não dá pra validar o fluxo real end-to-end."
---

# Phase 19: WhatsApp Conversion CTA Verification Report

**Phase Goal (ROADMAP.md):** Componente `<WhatsAppCTA />` em `src/features/whatsapp-cta/` que chama `POST /api/v1/whatsapp/init-token` no runmid-api, renderiza botão "Conversar no WhatsApp" (mobile abre WhatsApp via wa.me; desktop mostra QR via qrcode.react). Aparece em pós-checkout Stripe + pós-seleção Free (PlanilhaScreen). Next.js puro, sem Capacitor.

**Verified:** 2026-05-22
**Status:** human_needed
**Re-verification:** No — initial verification

---

## Veredito

**APROVADO PARA SMOKE TEST HUMANO.** Todos os 8 Success Criteria do ROADMAP estão satisfeitos no código shippado; 16/16 decisões locked (D-F1..D-F16) estão honradas; build e lint passam clean; scope fence respeitada (sem Capacitor, sem `runmind://`, sem tela `/link?t=...`, sem settings unlink). Resta apenas o checkpoint humano (smoke test em 6 cenários documentado em `19-02-SMOKE-TEST.md`) e o end-to-end real depende do deploy de runmid-api Phase 5.

---

## Goal Achievement

### Observable Truths (Success Criteria from ROADMAP)

| #   | Truth (ROADMAP SC)                                                                                                                                                                                          | Status     | Evidence                                                                                                                                                                                       |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Existe `src/features/whatsapp-cta/` com types, service `whatsappCtaApi`, hook `useWhatsAppInitToken` (TanStack Query 23h, retry: false), i18n pt/en, e 3 componentes (`WhatsAppCTAButton`, `WhatsAppQR`, `WhatsAppCTA`) | VERIFIED | Diretório existe; 8 arquivos shipped: `types/whatsapp-cta.types.ts`, `services/whatsappCtaApi.ts`, `hooks/useWhatsAppInitToken.ts`, `i18n/translations.ts`, `components/{WhatsAppCTAButton,WhatsAppQR,WhatsAppCTA}.tsx`, `index.ts`. |
| 2   | `qrcode.react` instalado como dependency em package.json                                                                                                                                                     | VERIFIED   | `package.json:23: "qrcode.react": "^4.2.0"`.                                                                                                                                                   |
| 3   | `<WhatsAppCTA />` aparece dentro do success modal de `/settings?subscription=success`                                                                                                                       | VERIFIED   | `src/app/settings/page.tsx:13` import; `:78` `<WhatsAppCTA variant="primary" showQR={false} className="mb-5" />` dentro do bloco `{showSuccessModal && (...)}` (linha 47).                       |
| 4   | `<WhatsAppCTA />` aparece em `PlanilhaScreen` (final do onboarding) entre o botão de download e o link "Ir para o chat"                                                                                       | VERIFIED   | `src/features/onboarding/components/PlanilhaScreen.tsx:9` import; `:82-86` render entre o botão Download (`:49`) e o link "Ir para o chat" (`:90`).                                            |
| 5   | Mobile (< 768px) mostra apenas o botão CTA; desktop (>= 768px) mostra botão + QR — controlado por classes Tailwind responsive (sem UA detection, per D-F9)                                                  | VERIFIED   | `WhatsAppCTA.tsx:88` (`flex flex-col ... md:flex-row md:items-center md:justify-center md:gap-8`); `:99` (`<div className="hidden md:block">` wraps QR). Zero `navigator.userAgent` ou `navigator.platform` em `src/features/whatsapp-cta/`. |
| 6   | Loading state e error states (rate-limited / unavailable / generic) renderizam mensagens i18n distintas; hook não auto-retry em 429/503 (per D-F13)                                                          | VERIFIED   | `WhatsAppCTA.tsx:47-57` loading skeleton; `:59-78` error banner com switch em `errorCode`; i18n keys `errorRateLimited`, `errorUnavailable`, `errorGeneric` em `translations.ts:6-8`. Hook `useWhatsAppInitToken.ts:61: retry: false`. |
| 7   | Anchor do botão usa `target="_blank" rel="noopener noreferrer"` (segurança + sem leak de referrer pro wa.me)                                                                                                  | VERIFIED   | `WhatsAppCTAButton.tsx:38-42`: `<a href={walink} target="_blank" rel="noopener noreferrer">`. Mitiga T-19-01 e T-19-02.                                                                          |
| 8   | `npm run build` e `npm run lint` passam limpos                                                                                                                                                              | VERIFIED   | `npm run build`: `✓ Compiled successfully`, 17 static pages, zero TS errors. `npm run lint`: 6 warnings preexistentes de `<img>` em outras features (nenhum erro, nenhum warning novo em whatsapp-cta). |

**Score:** 8/8 Success Criteria automatically verified. Smoke test humano (Task 3 do Plan 02 = `checkpoint:human-verify`) é o passo restante para approval operacional.

---

## Locked Decisions Compliance (D-F1..D-F16)

| ID    | Decision                                                                                                       | Status     | Evidence                                                                                                                                                                                       |
| ----- | -------------------------------------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D-F1  | Next.js 14 + TanStack Query + Tailwind; NO Capacitor                                                            | VERIFIED   | `package.json` busca por `@capacitor/*` retorna zero matches em deps e lock; `useQuery` de `@tanstack/react-query` no hook; Tailwind classes em todos componentes.                              |
| D-F2  | Não adicionar nada nativo; apenas `qrcode.react`                                                                | VERIFIED   | Única dep nova: `qrcode.react ^4.2.0`. Nenhum `@capacitor`, nenhum `react-native`.                                                                                                              |
| D-F3  | CTA em success modal pós-checkout Stripe                                                                       | VERIFIED   | `src/app/settings/page.tsx:78` dentro do `{showSuccessModal && ...}` (gatilho via `searchParams.get('subscription') === 'success'`, linha 33).                                                  |
| D-F4  | CTA na seleção/onboarding Free → **divergência consciente:** PlanilhaScreen                                     | VERIFIED   | Divergência documentada em `19-02-PLAN.md:119-138` e ratificada em `19-02-SUMMARY.md` `key-decisions`. Razão sólida: step "Free seleção" não existe; PlanilhaScreen é o último ponto autenticado do onboarding (100% novos users). Aceitável. |
| D-F5  | Settings unlink → OUT of scope                                                                                  | VERIFIED   | Diretório `src/app/settings/whatsapp/` não existe. Nenhum código de unlink em `src/`.                                                                                                          |
| D-F6  | Componente em `src/features/whatsapp-cta/components/WhatsAppCTA.tsx` com props `variant` + `showQR`               | VERIFIED   | Arquivo existe; `WhatsAppCTAProps` (linha 10-26) tem `variant?: WhatsAppCTAVariant`, `showQR?: boolean`, `className?`, `onCtaClick?`. Defaults `variant='primary'`, `showQR=true`.            |
| D-F7  | TanStack Query `staleTime: 23h`, queryKey per-user                                                              | VERIFIED   | `useWhatsAppInitToken.ts:60: staleTime: 23 * 60 * 60 * 1000`; `:58: queryKey: ['whatsapp-init-token', userKey]` com `userKey = tokenStorage.getUsername() ?? 'anonymous'` (linha 43).            |
| D-F8  | `qrcode.react` usado (não outra lib)                                                                            | VERIFIED   | `WhatsAppQR.tsx:3: import { QRCodeSVG } from 'qrcode.react'`.                                                                                                                                  |
| D-F9  | CSS media query (`hidden md:block`), NOT UA detection                                                          | VERIFIED   | `WhatsAppCTA.tsx:99: <div className="hidden md:block">`; `grep -rn "navigator.userAgent\|navigator.platform" src/features/whatsapp-cta/` = zero matches.                                       |
| D-F10 | i18n em per-feature `i18n/translations.ts` (adapted from CONTEXT's `src/locales/`)                              | VERIFIED   | `src/features/whatsapp-cta/i18n/translations.ts` com `translations.ptBR` + `translations.en` (mesma shape) + `getTranslations()` helper. Adaptação documentada no Plan 01 `<interfaces>` block. |
| D-F11 | Error code RATE_LIMITED mapeado                                                                                 | VERIFIED   | `useWhatsAppInitToken.ts:30: if (code === 'RATE_LIMITED' ...)`; `WhatsAppCTA.tsx:61: errorCode === 'RATE_LIMITED' ? t.errorRateLimited`; mensagem i18n em `translations.ts:7`.                  |
| D-F12 | Error code WHATSAPP_NOT_CONFIGURED mapeado                                                                      | VERIFIED   | `useWhatsAppInitToken.ts:30: \|\| code === 'WHATSAPP_NOT_CONFIGURED'`; `WhatsAppCTA.tsx:63: errorCode === 'WHATSAPP_NOT_CONFIGURED' ? t.errorUnavailable`; mensagem em `translations.ts:8`.   |
| D-F13 | `retry: false` no useQuery                                                                                      | VERIFIED   | `useWhatsAppInitToken.ts:61: retry: false`.                                                                                                                                                    |
| D-F14 | Componente assume auth (uses tokenStorage)                                                                       | VERIFIED   | `useWhatsAppInitToken.ts:53-54: const isAuthenticated = typeof window !== 'undefined' && !!tokenStorage.getAccessToken()`; `:62: enabled: isAuthenticated`. PlanilhaScreen tem auth guard (`PlanilhaScreen.tsx:18-22`). Settings modal só abre via JWT-protected route. |
| D-F15 | Analytics deferred (prop `onCtaClick` exposed mas sem SDK call)                                                | VERIFIED   | `WhatsAppCTA.tsx:25: onCtaClick?: () => void` prop existe; `:96: onClick={onCtaClick}` passado pro botão. Nenhum import de tracker/analytics SDK em `src/features/whatsapp-cta/`. Documentado em SUMMARY linha 109. |
| D-F16 | Settings unlink = OUT of scope                                                                                  | VERIFIED   | Mesma evidência que D-F5: `src/app/settings/whatsapp/` não existe; sem código de unlink.                                                                                                       |

**Locked decisions compliance:** 16/16 honored.

---

## Required Artifacts

| Artifact                                                              | Expected                                          | Status   | Details                                                                                              |
| --------------------------------------------------------------------- | ------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------- |
| `src/features/whatsapp-cta/types/whatsapp-cta.types.ts`              | `InitTokenResponse`, `WhatsAppCTAVariant`         | VERIFIED | 22 linhas; exporta os 2 tipos esperados; campos `token`, `walink`, `expiresAt`, `qrPayload?`.       |
| `src/features/whatsapp-cta/services/whatsappCtaApi.ts`               | POST `/api/v1/whatsapp/init-token` via runmidApiClient | VERIFIED | 20 linhas; `whatsappCtaApi.initToken()` chama `runmidApiClient.post(...)` com body `{}`.            |
| `src/features/whatsapp-cta/hooks/useWhatsAppInitToken.ts`            | TanStack Query 23h, retry:false, per-user key, enabled gate | VERIFIED | 79 linhas; todas as características presentes (linhas 58-63); errorCode narrowing sem `any`.        |
| `src/features/whatsapp-cta/i18n/translations.ts`                     | pt-BR + en, getTranslations()                    | VERIFIED | 30 linhas; 6 chaves em ambos locales; helper `getTranslations()` retorna pt-BR estático.            |
| `src/features/whatsapp-cta/components/WhatsAppCTAButton.tsx`         | `<a target="_blank" rel="noopener noreferrer">` | VERIFIED | 53 linhas; anchor com atributos de segurança; ícone MessageCircle; variants primary/secondary.       |
| `src/features/whatsapp-cta/components/WhatsAppQR.tsx`                | `QRCodeSVG` from qrcode.react                    | VERIFIED | 38 linhas; SVG com bg branco + fg `#14162E` (legível mesmo em dark mode).                          |
| `src/features/whatsapp-cta/components/WhatsAppCTA.tsx`               | Composição com loading + error + adaptive layout | VERIFIED | 106 linhas; loading skeleton, error banner por errorCode, layout flex responsivo; QR só em md+ com showQR=true. |
| `src/features/whatsapp-cta/index.ts`                                  | Barrel exports                                    | VERIFIED | Exporta WhatsAppCTA, WhatsAppCTAButton, WhatsAppQR, useWhatsAppInitToken, whatsappCtaApi, types, getWhatsAppCtaTranslations. |
| `package.json`                                                        | qrcode.react dep                                  | VERIFIED | Linha 23: `"qrcode.react": "^4.2.0"`.                                                              |
| `src/app/settings/page.tsx`                                          | WhatsAppCTA renderizado no success modal          | VERIFIED | Import linha 13, render linha 78 dentro de `{showSuccessModal && ...}`.                              |
| `src/features/onboarding/components/PlanilhaScreen.tsx`              | WhatsAppCTA renderizado antes do "Ir para o chat" | VERIFIED | Import linha 9, render linhas 82-86 entre o botão Download e o link "Ir para o chat".                |

---

## Key Link Verification

| From                                                              | To                                                  | Via                                                                                       | Status |
| ---------------------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------ |
| `services/whatsappCtaApi.ts`                                     | `@/shared/lib/apiClient` (runmidApiClient)         | `runmidApiClient.post<InitTokenResponse>('/api/v1/whatsapp/init-token', {})` (linha 14)  | WIRED  |
| `hooks/useWhatsAppInitToken.ts`                                  | `services/whatsappCtaApi.ts`                       | `queryFn: () => whatsappCtaApi.initToken()` (linha 59)                                   | WIRED  |
| `hooks/useWhatsAppInitToken.ts`                                  | `@/shared/lib/apiClient` (tokenStorage)            | `tokenStorage.getAccessToken()` (enabled gate) + `tokenStorage.getUsername()` (queryKey) | WIRED  |
| `components/WhatsAppCTA.tsx`                                     | `hooks/useWhatsAppInitToken.ts`                    | `const { walink, qrValue, isLoading, error, errorCode } = useWhatsAppInitToken()` (linha 45) | WIRED  |
| `components/WhatsAppCTA.tsx`                                     | `i18n/translations.ts`                              | `const t = getTranslations()` (linha 44)                                                  | WIRED  |
| `components/WhatsAppCTA.tsx`                                     | `components/WhatsAppCTAButton.tsx` + `WhatsAppQR.tsx` | Imports + render (linha 7-8, 92-103)                                                       | WIRED  |
| `components/WhatsAppQR.tsx`                                      | `qrcode.react`                                      | `import { QRCodeSVG } from 'qrcode.react'` (linha 3)                                      | WIRED  |
| `src/app/settings/page.tsx`                                      | `@/features/whatsapp-cta`                           | `import { WhatsAppCTA } from '@/features/whatsapp-cta'` (linha 13) + render (linha 78)    | WIRED  |
| `src/features/onboarding/components/PlanilhaScreen.tsx`         | `@/features/whatsapp-cta`                           | `import { WhatsAppCTA } from '@/features/whatsapp-cta'` (linha 9) + render (linhas 82-86) | WIRED  |

Todos os 9 links críticos verificados como WIRED.

---

## Data-Flow Trace (Level 4)

| Artifact                                  | Data Variable          | Source                                                            | Produces Real Data | Status     |
| ----------------------------------------- | ---------------------- | ----------------------------------------------------------------- | ------------------ | ---------- |
| `WhatsAppCTA.tsx`                        | `walink`, `qrValue`    | `useWhatsAppInitToken()` → `whatsappCtaApi.initToken()` → POST `/api/v1/whatsapp/init-token` | Sim (quando backend up) | FLOWING (cross-repo conditional) |
| `WhatsAppCTAButton.tsx`                  | `href={walink}`        | Prop direta de WhatsAppCTA                                        | Sim                 | FLOWING    |
| `WhatsAppQR.tsx`                         | `value={qrValue}`      | Prop direta de WhatsAppCTA (qrPayload ?? walink fallback)        | Sim                 | FLOWING    |
| Settings success modal                    | `<WhatsAppCTA />`      | Self-contained: hook fetches automaticamente quando autenticado  | Sim (idem)          | FLOWING    |
| PlanilhaScreen                           | `<WhatsAppCTA />`      | Idem                                                              | Sim (idem)          | FLOWING    |

**Observação cross-repo:** o data-flow é correto, mas o backend (`POST /api/v1/whatsapp/init-token` da runmid-api Phase 5) é **code-complete mas pendente de deploy** (conforme SUMMARY do Plan 02). Sem deploy, em produção o hook vai retornar erro de network/connection → estado `error` com `errorCode=null` → render do banner com `t.errorGeneric`. Isso é o comportamento esperado pela arquitetura (defensive), mas o end-to-end real só pode ser validado após o deploy.

---

## Behavioral Spot-Checks

| Behavior                                                                                       | Command                                                                                                          | Result                                                                       | Status |
| ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------ |
| `npm run build` produz bundle sem erro                                                         | `cd /Users/douglas.mesquita/Documents/runmid/runmid-app && npm run build`                                       | `✓ Compiled successfully`, 17 static pages, zero TS errors                  | PASS   |
| `npm run lint` passa                                                                           | `cd /Users/douglas.mesquita/Documents/runmid/runmid-app && npm run lint`                                        | 6 warnings preexistentes de `<img>` em outras features; nenhum novo erro    | PASS   |
| `qrcode.react` é dependency                                                                    | `grep -n '"qrcode.react"' package.json`                                                                          | `"qrcode.react": "^4.2.0"` na linha 23                                       | PASS   |
| Zero Capacitor                                                                                  | `grep -n "@capacitor" package.json package-lock.json`                                                            | Nenhum match                                                                  | PASS   |
| Zero `runmind://` scheme                                                                         | `grep -rn "runmind://" src/`                                                                                     | Nenhum match                                                                  | PASS   |
| Zero UA detection em whatsapp-cta                                                              | `grep -rn "navigator.userAgent\|navigator.platform" src/features/whatsapp-cta/`                                  | Nenhum match                                                                  | PASS   |
| Zero `any` em código (apenas comentário)                                                       | `grep -rn ": any\b\| as any\b\|: any\[" src/features/whatsapp-cta/`                                              | 1 match em comentário JSDoc (`useWhatsAppInitToken.ts:14`); zero em código  | PASS   |
| Tela `/link?t=...` não existe                                                                  | `ls src/app/link 2>/dev/null`                                                                                     | Não existe                                                                    | PASS   |
| Settings unlink page não existe                                                                | `ls src/app/settings/whatsapp 2>/dev/null`                                                                       | Não existe                                                                    | PASS   |
| Both integration sites import barrel                                                           | `grep -rn "WhatsAppCTA" src/ | grep -v "/whatsapp-cta/"`                                                          | 2 imports + 2 renders nos 2 arquivos esperados                              | PASS   |

---

## Probe Execution

Phase 19 não declara probes shellscript em `scripts/*/tests/probe-*.sh`; verificação roda via build/lint/grep como acima. SKIPPED (no shell probes declared).

---

## Anti-Patterns Found

Nenhum anti-pattern detectado em arquivos modificados desta phase:

- Zero `TODO|FIXME|XXX|HACK|PLACEHOLDER` em `src/features/whatsapp-cta/` ou nos 2 sites de integração modificados.
- Zero `console.log` apenas-render.
- Zero stub patterns (`return null` em código não-defensivo, `=> {}` handlers vazios).
- Único `return null` em `WhatsAppCTA.tsx:82` é **defensivo intencional** documentado no SUMMARY (linha 67): query disabled / no data — render nothing rather than a broken anchor. Não é stub, é guard.

---

## Scope Fence Audit (OUT of scope items)

| OUT of scope item                                  | Status   | Evidence                                                                |
| -------------------------------------------------- | -------- | ----------------------------------------------------------------------- |
| Capacitor / native build                            | RESPECTED | Zero `@capacitor/*` deps                                                |
| Scheme `runmind://`                                 | RESPECTED | Zero matches em `src/`                                                  |
| Tela `/link?t=...`                                  | RESPECTED | `src/app/link/` não existe                                              |
| Settings tela de unlink WhatsApp                    | RESPECTED | `src/app/settings/whatsapp/` não existe                                 |
| Webhook Meta, Meta client, AI runtime (chat-agent) | RESPECTED | Domínio fora do runmid-app                                              |
| Endpoint `/whatsapp/init-token` (runmid-api)        | RESPECTED | runmid-app só consome; implementação está no runmid-api Phase 5         |
| Magic-link generation / validation                  | RESPECTED | Idem                                                                    |
| Notificações push pós-vínculo                       | RESPECTED | Nenhuma referência                                                      |
| A/B test do componente                              | RESPECTED | Nenhum tracker/A-B framework integrado                                  |
| Analytics SDK call                                  | RESPECTED | Prop `onCtaClick` exposta mas nenhum import de tracker (D-F15)         |

---

## Cross-Repo Contract Audit

**runmid-api Phase 5 (`POST /api/v1/whatsapp/init-token`):**

| Contract Element        | runmid-api Phase 5 (D-A8)                                                                | runmid-app `InitTokenResponse`                                          | Match  |
| ----------------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------ |
| Endpoint path           | `POST /api/v1/whatsapp/init-token`                                                       | `whatsappCtaApi.ts:15: '/api/v1/whatsapp/init-token'`                  | YES    |
| Request body            | `{}` (empty)                                                                              | `whatsappCtaApi.ts:16: {}`                                              | YES    |
| Auth                    | JWT user Bearer (ProtectedGroup)                                                          | Injetado via runmidApiClient interceptor                                 | YES    |
| Response field `token`  | `string`                                                                                  | `whatsapp-cta.types.ts:8: token: string`                                | YES    |
| Response field `walink` | `string` (`https://wa.me/{numero}?text=runmid-init-{token}`)                              | `whatsapp-cta.types.ts:10: walink: string`                              | YES    |
| Response field `expiresAt` | `ISO 8601`                                                                              | `whatsapp-cta.types.ts:12: expiresAt: string`                           | YES    |
| Response field `qrPayload` | `?string` (= walink quando presente)                                                   | `whatsapp-cta.types.ts:14: qrPayload?: string`                          | YES    |
| Error 429 code          | `{"code": "RATE_LIMITED"}`                                                                | Mapeado em `useWhatsAppInitToken.ts:30`                                 | YES    |
| Error 503 code          | `{"code": "WHATSAPP_NOT_CONFIGURED"}`                                                    | Mapeado em `useWhatsAppInitToken.ts:30`                                 | YES    |
| Error 401               | Refresh-token flow                                                                       | Tratado transparentemente pelo `runmidApiClient` response interceptor   | YES    |

**Contrato 1:1 com runmid-api Phase 5 (D-A8 do CONTEXT em `~/Documents/runmid/runmid-api/.planning/phases/05-whatsapp-linking-endpoints/05-CONTEXT.md`).** Sincronia cross-repo perfeita.

**Deploy status:** runmid-api Phase 5 está code-complete (testes em `internal/whatsapp/adapters/handler_test.go` cobrem o endpoint), mas o SUMMARY do Plan 02 do runmid-app declara que está "pendente de deploy". Sem deploy do backend, smoke test Cenário 6 fica deferred.

---

## Algorithmic / UX Correctness

| Check                                                                                                                                              | Result    | Evidence                                                                                                                                |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Mobile/desktop adaptive via Tailwind `hidden md:block`                                                                                              | OK        | `WhatsAppCTA.tsx:99`                                                                                                                   |
| Container flex responsive `flex flex-col ... md:flex-row md:items-center md:justify-center md:gap-8`                                                | OK        | `WhatsAppCTA.tsx:88`                                                                                                                   |
| Settings modal passa `showQR={false}` (espaço pequeno: `max-w-sm` ≈ 320px área útil)                                                              | OK        | `src/app/settings/page.tsx:78: <WhatsAppCTA variant="primary" showQR={false} className="mb-5" />`                                       |
| PlanilhaScreen passa `showQR={true}` (default, QR side-by-side OK em desktop)                                                                       | OK        | `PlanilhaScreen.tsx:82-86: <WhatsAppCTA variant="secondary" showQR={true} ...>`                                                        |
| PlanilhaScreen tem theme override para bg-white (Option B documentada)                                                                              | OK        | `PlanilhaScreen.tsx:85: className="[&_a]:!bg-[#14162E] [&_a]:!text-white [&_a]:hover:!bg-[#1F2240] [&_p]:!text-[#6B7088]"`              |
| Error states renderizam com switch por errorCode (RATE_LIMITED → errorRateLimited, WHATSAPP_NOT_CONFIGURED → errorUnavailable, default → errorGeneric) | OK        | `WhatsAppCTA.tsx:60-65`                                                                                                                 |
| `enabled: isAuthenticated` gate na query                                                                                                            | OK        | `useWhatsAppInitToken.ts:62`                                                                                                            |
| Defensive null render quando query disabled / no data                                                                                                | OK        | `WhatsAppCTA.tsx:81-83`                                                                                                                 |
| Per-user queryKey impede cache bleed cross-user (T-19-06)                                                                                            | OK        | `useWhatsAppInitToken.ts:58` `['whatsapp-init-token', userKey]` com `userKey = tokenStorage.getUsername() ?? 'anonymous'`                |
| QR usa SVG (não Canvas) para DPI-independent + zero canvas fingerprinting                                                                            | OK        | `WhatsAppQR.tsx:3,25` `QRCodeSVG`                                                                                                       |
| QR tem bg branco + fg `#14162E` para legibilidade em dark mode default                                                                              | OK        | `WhatsAppQR.tsx:24,28-29`                                                                                                               |

---

## Requirements Coverage

ROADMAP Phase 19 declara `Requirements: TBD (sem requirement IDs formais ainda)`. Plans 19-01 e 19-02 ambos têm `requirements: []`. Nenhum REQ-ID a verificar.

---

## Human Verification Required

### 1. Smoke Test Runbook (6 cenários)

**Test:** Executar os 6 cenários documentados em `.planning/phases/19-whatsapp-deep-link-handler/19-02-SMOKE-TEST.md`:

1. Settings modal mobile (375px) — só botão, sem QR.
2. Settings modal desktop (≥ 1280px) — só botão (showQR=false força).
3. PlanilhaScreen mobile — só botão, contraste sobre `bg-white` legível.
4. PlanilhaScreen desktop — botão + QR side-by-side, scanneável.
5. Error states (mocking 429/503/500 via DevTools/MSW) — i18n correto.
6. Cross-repo end-to-end real (depende de deploy do runmid-api Phase 5).

**Expected:**
- Cenários 1-4: layout correto, sem console errors, anchor abre wa.me em nova aba.
- Cenário 5: três banners vermelhos com cópias distintas (rate-limited / unavailable / generic).
- Cenário 6: walink real funciona, abre WhatsApp com mensagem `runmid-init-{token}` pré-preenchida.

**Why human:** Validação visual (contraste em `bg-white` da PlanilhaScreen), comportamento real do `<a target="_blank">` em device mobile (abre app WhatsApp), QR legível por câmera de celular real, mocking dinâmico de respostas HTTP — nada disso é testável só com grep/build/lint.

### 2. Cross-Repo End-to-End (Cenário 6)

**Test:** Quando runmid-api Phase 5 for deployada, repetir Cenários 1-4 sem mock e confirmar que o backend retorna `{token, walink, expiresAt}` e o WhatsApp abre conversa direta.

**Expected:** Token único por chamada, formato `https://wa.me/<numero>?text=runmid-init-<token>`, app WhatsApp abre.

**Why human:** Requer deploy do runmid-api (code-complete mas pendente de deploy conforme SUMMARY). Sem backend up, smoke test Cenário 6 fica `deferred`.

---

## Handoff Status

| Item                                                                  | Status                                                              |
| --------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Software shipped (commits)                                            | DONE — 6 commits no main: `03e6f18`, `7df5ac3`, `a4d7a39` (Plan 01) + `91bc97c`, `4396df8`, `aed2c3b` (Plan 02) |
| Smoke test runbook escrito                                            | DONE — `19-02-SMOKE-TEST.md` com 6 cenários                         |
| Smoke test executado pelo operador                                    | PENDING — aguarda operador rodar `npm run dev` + browser            |
| Cross-repo: runmid-api Phase 5 endpoint deployado                     | PENDING DEPLOY — Phase 5 está code-complete (handlers + tests) mas SUMMARY do runmid-app declara "pendente de deploy" |
| Cross-repo: chat-agent Phase 15 consumindo `runmid-init-{token}`     | OUT OF SCOPE — separate phase em outro repo                         |

---

## Gaps Summary

**Nenhum gap bloqueante na entrega de software desta Phase 19.**

Todos os 8 Success Criteria do ROADMAP estão verificados no código shippado. Todas as 16 locked decisions (D-F1..D-F16) honradas. Build, lint, TypeScript strict, scope fence, cross-repo contract — tudo limpo.

**Pendências legítimas (não-gaps):**

1. **Smoke test humano (Task 3 do Plan 02 = `checkpoint:human-verify`):** Por design, esta task é executada pelo operador, não pelo agente. Runbook em `19-02-SMOKE-TEST.md` está completo.
2. **Deploy do runmid-api Phase 5:** Code-complete, mas backend ainda não está rodando em produção. Sem isso, o usuário final vê erro de network em produção. Não é problema do runmid-app — é coordenação cross-repo de deploy.

Status `human_needed` reflete que o trabalho automatizado está pronto e aguarda validação operacional (smoke test) + deploy cross-repo.

---

_Verified: 2026-05-22_
_Verifier: Claude (gsd-verifier)_
