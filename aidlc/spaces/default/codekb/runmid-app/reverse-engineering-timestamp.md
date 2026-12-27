# Reverse Engineering Timestamp

## Run Record

- Date: 2026-12-27
- Commit: e2473df4ed5f8444a328149a137892c18eaa256b
- Tipo: varredura completa (full rescan), profundidade Standard, substituição integral dos 9 artefatos.
- Intent: reverse-eng-runmid-app-n (reescrita do app mobile RunMind em Flutter; este código é referência).
- Observação: a árvore de trabalho tinha alterações não commitadas no momento da varredura (`src/features/integration-alert/` novo; `Chat.tsx`, `portal-trainer/*`, `globals.css`, `tailwind.config.ts` modificados); a análise reflete os arquivos como estavam no disco.

## Scope of Analysis

```yaml
scope_version: 1
kind: full
intent: reverse-eng-runmid-app-n
fingerprint: 22741b3be1b0c663bebab25d463efb77f83dcb03
analyzed:
  paths:
    - ./
  components:
    - app-routes
    - shared
    - components-ui
    - lib
    - public-pwa
    - deploy
    - auth
    - onboarding
    - chat
    - my-group
    - events
    - training
    - settings
    - strava
    - garmin
    - google-health
    - integration-alert
    - subscription
    - runPoints
    - promoCode
    - triage
    - whatsapp-cta
    - whatsapp-device
    - account
    - landing
    - waitlist
    - portal-auth
    - portal-accounts
    - portal-events
    - portal-promo-codes
    - portal-waitlist
    - portal-trainer
    - portal-coaching
shallow:
  paths:
    - .planning/
    - Product-Definition/
    - docs/
    - public/brand/
    - public/images/
    - public/icons/
    - .agents/skills/
    - .junie/skills/
    - .qwen/skills/
```
