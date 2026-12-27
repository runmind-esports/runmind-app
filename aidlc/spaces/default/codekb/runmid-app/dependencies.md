# Dependências — runmid-app

Versões das bibliotecas npm: ver `technology-stack.md`.

## Serviços externos em tempo de execução

| Serviço | Como é alcançado | Para quê |
|---|---|---|
| runmid-api | `NEXT_PUBLIC_RUNMID_API_URL` (`runmidApiClient`, `portalApiClient`) | OAuth, perfil, grupo, eventos, integrações, assinatura, WhatsApp, conta, portal |
| chat-agent | `NEXT_PUBLIC_CHAT_API_URL` | chat com IA, projetos, mana |
| cara-cracha | `NEXT_PUBLIC_AUTH_API_URL` | refresh de token |
| backoffice | `NEXT_PUBLIC_BACKOFFICE_API_URL` | cliente declarado, sem uso |
| API geral | `NEXT_PUBLIC_API_URL` | cliente declarado, sem uso |
| Strava | `strava.com/oauth/authorize`, `strava.com/api/v3`; `NEXT_PUBLIC_STRAVA_CLIENT_ID` | login, conexão, atividades |
| Garmin, Google (OAuth e Google Health) | via runmid-api | login e integrações |
| Stripe | via runmid-api (URLs de checkout/portal) | cobrança |
| WhatsApp | `wa.me/{número}?text=runmid-init-{token}` | canal do coach |
| YouTube | links/miniaturas nos blocos `video` do chat | conteúdo |

## Variáveis de ambiente
`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_AUTH_API_URL`, `NEXT_PUBLIC_RUNMID_API_URL`, `NEXT_PUBLIC_CHAT_API_URL`, `NEXT_PUBLIC_BACKOFFICE_API_URL`, `NEXT_PUBLIC_STRAVA_CLIENT_ID`, `NEXT_PUBLIC_STRAVA_REDIRECT_URI` (`.env.example`). Em build, `.env.production` (versionado, só valores públicos) é a fonte; o CI ainda passa 6 build-args e o Cloud Build 5.

Divergências entre caminhos de deploy:
- Strava client ID: `263776` (`cloudbuild.yaml`) vs `165299` (`scripts/deploy.sh`).
- cara-cracha e chat-agent: `us-central1` (`cloudbuild.yaml`) vs `southamerica-east1` (`scripts/deploy.sh`).

## Dependências internas entre módulos

```mermaid
flowchart LR
  appRoutes[app-routes] --> chat & onboarding & auth & settings & myGroup[my-group] & events & training & landing & portal[portal-*]
  chat --> auth & onboarding & integrationAlert[integration-alert]
  integrationAlert --> strava & garmin & googleHealth[google-health]
  settings --> strava & garmin & googleHealth & subscription & promoCode
  appRoutes --> runPoints & whatsappCta[whatsapp-cta] & whatsappDevice[whatsapp-device] & account
  training --> strava
  auth --> strava & garmin
  chat & onboarding & auth & settings & myGroup & events & training & strava & garmin & googleHealth & subscription & runPoints & promoCode & triage & whatsappCta & whatsappDevice & account & waitlist & portal --> shared
  shared --> axios[(axios)]
```

Texto alternativo: as rotas dependem dos módulos de feature; o chat depende de auth, onboarding e integration-alert; integration-alert depende de strava, garmin e google-health; settings depende das integrações, de subscription e de promoCode; a página de configurações também usa runPoints, whatsapp-cta, whatsapp-device e account; training e auth dependem de strava (e auth de garmin); todos os módulos usam `shared`, que usa axios. Não há dependência circular evidente entre módulos.

## Dependências de build e entrega
- GitHub Actions: `actions/checkout@v4`, `actions/setup-node@v4`, `google-github-actions/auth@v2`, `setup-gcloud@v2`, `deploy-cloudrun@v2`; segredo `GCP_SA_KEY`, variáveis `vars.NEXT_PUBLIC_*`.
- Cloud Build: `gcr.io/cloud-builders/docker`, `gcr.io/google.com/cloudsdktool/cloud-sdk`.
